import { CAM_Z, FOCAL } from './liquidGlassConfig';

/**
 * Жидкое стекло — один полноэкранный проход, без второго render target.
 *
 * Ограничение аппроксимации:
 * за сгустками нет геометрии сцены, поэтому «фон» — чистая функция
 * (почти чёрный #111114 и едва заметный градиент справа). Её можно
 * сэмплировать по смещённому UV без feedback loop.
 * Оптическая толщина считается вдоль луча взгляда, не вдоль преломлённого
 * луча. Преломление — screen-space сдвиг UV по нормали и толщине.
 * Оптика повторяет MeshPhysicalMaterial: transmission, thickness, ior,
 * roughness и затухание по толщине (attenuation). Отдельный transmission
 * pass Three не используется: за квадом нет геометрии сцены.
 * Цвет геля: Beer–Lambert гасит фон, in-scattering даёт лавандовое тело.
 * Отражения — процедурные прямоугольные световые панели, не cubemap.
 * Несколько сгустков — один SDF со smooth union, без сортировки прозрачности.
 */

export const liquidVertexShader = `
void main() {
  gl_Position = vec4(position, 1.0);
}
`;

export const liquidFragmentShader = `
uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uMouse;
uniform vec3 uClick;
uniform vec4 uBlobs[6];
uniform vec4 uBound;
uniform float uReduced;
uniform float uMaxSteps;
uniform float uThickStep;
uniform float uIor;
uniform float uRoughness;
uniform float uAbsorption;
uniform float uRefractionStrength;
uniform float uFresnelStrength;
uniform float uHighlightIntensity;
uniform float uExposure;
uniform float uSmooth;
uniform float uDeform;
uniform vec3 uTint;

const vec3 BG = vec3(0.00518, 0.00518, 0.00655);
const float SCATTER_GAIN = 0.34;

float smin(float a, float b, float k) {
  float kk = max(k, 0.0001);
  float h = max(kk - abs(a - b), 0.0) / kk;
  return min(a, b) - h * h * kk * 0.25;
}

float sdBlob(vec3 p, vec4 b) {
  vec2 aim = uMouse.xy - b.xy;
  float aimLen = length(aim);
  vec2 aimN = aimLen > 0.001 ? aim / aimLen : vec2(0.0);
  float reach = exp(-aimLen * aimLen / 0.95) * uMouse.z * (1.0 - uReduced);
  vec3 c = b.xyz;
  c.xy += aimN * reach * min(aimLen, 0.22);

  vec2 clickDelta = c.xy - uClick.xy;
  float swell = uClick.z * exp(-dot(clickDelta, clickDelta) * 1.35) * 0.055;
  vec3 d = p - c;
  float lateral = dot(d.xy, vec2(-aimN.y, aimN.x));
  d.xy -= vec2(-aimN.y, aimN.x) * lateral * reach * 0.14;
  return length(d) - (b.w + swell + reach * 0.03);
}

float map(vec3 p) {
  vec3 q = p;
  float wave = uDeform * (1.0 - uReduced);
  q.x += sin(q.y * 1.15 + uTime * 0.31) * wave;
  q.y += cos(q.x * 0.95 - uTime * 0.27) * wave * 0.85;

  float d = sdBlob(q, uBlobs[0]);
  d = smin(d, sdBlob(q, uBlobs[1]), uSmooth);
  d = smin(d, sdBlob(q, uBlobs[2]), uSmooth);
  d = smin(d, sdBlob(q, uBlobs[3]), uSmooth);
  d = smin(d, sdBlob(q, uBlobs[4]), uSmooth);
  d = smin(d, sdBlob(q, uBlobs[5]), uSmooth);

  vec2 ripple = q.xy - uClick.xy;
  d -= uClick.z * exp(-dot(ripple, ripple) * 0.85) * 0.09 * (1.0 - uReduced);
  return d;
}

vec3 calcNormal(vec3 p) {
  float h = 0.0018;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * map(p + k.xyy * h) +
    k.yyx * map(p + k.yyx * h) +
    k.yxy * map(p + k.yxy * h) +
    k.xxx * map(p + k.xxx * h)
  );
}

bool hitBounds(vec3 ro, vec3 rd, out float t0, out float t1) {
  vec3 oc = ro - uBound.xyz;
  float b = dot(oc, rd);
  float c = dot(oc, oc) - uBound.w * uBound.w;
  float h = b * b - c;
  if (h < 0.0) return false;
  h = sqrt(h);
  t0 = -b - h;
  t1 = -b + h;
  if (t1 < 0.0) return false;
  t0 = max(t0, 0.0);
  return true;
}

float thicknessAlongRay(vec3 ro, vec3 rd, float tEnter) {
  float stepLen = max(uThickStep, 0.02);
  float t = tEnter;
  float prevD = -0.01;
  for (int i = 0; i < 20; i++) {
    t += stepLen;
    float d = map(ro + rd * t);
    if (d > 0.0) {
      float span = prevD - d;
      float h = abs(span) > 0.0001 ? prevD / span : 1.0;
      return max((t - stepLen) + stepLen * clamp(h, 0.0, 1.0) - tEnter, 0.02);
    }
    prevD = d;
  }
  return max(t - tEnter, 0.02);
}

vec3 background(vec2 uv) {
  vec3 col = BG;
  col += vec3(0.0014, 0.0012, 0.0022) * (1.0 - uv.y);
  float right = smoothstep(0.38, 0.72, uv.x);
  float aspect = uResolution.y > 1.0 ? uResolution.x / uResolution.y : 1.0;
  vec2 p = (uv - vec2(0.7, 0.5));
  p.x *= aspect;
  float wash = exp(-dot(p, p) * 1.35);
  col += vec3(0.006, 0.0045, 0.011) * wash * right;
  float leak = exp(-pow((uv.y - 0.62) * 7.5, 2.0));
  col += vec3(0.026, 0.028, 0.042) * leak * right;
  float top = exp(-pow((uv.y - 0.22) * 7.0, 2.0));
  col += vec3(0.01, 0.012, 0.018) * top * right;
  return col;
}

float panel(vec3 rd, vec3 axis, vec2 size, float feather) {
  vec3 a = normalize(axis);
  float facing = dot(rd, a);
  vec3 up = abs(a.y) > 0.85 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(up, a));
  vec3 bitangent = cross(a, tangent);
  vec2 p = vec2(dot(rd, tangent), dot(rd, bitangent));
  p /= max(facing, 0.18);
  vec2 q = abs(p) - size;
  float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  float mask = 1.0 - smoothstep(0.0, max(feather, 0.001), dist);
  float front = smoothstep(0.0, 0.2, facing);
  return mask * front;
}

vec3 environment(vec3 rd, float rough) {
  float key = panel(rd, vec3(-0.18, 0.94, 0.3), vec2(0.32, 0.15) + rough * 0.8, 0.1 + rough * 1.15);
  float kick = panel(rd, vec3(0.94, 0.08, 0.22), vec2(0.055, 0.26) + rough * 0.25, 0.04 + rough * 0.7);
  float fill = panel(rd, vec3(-0.45, -0.28, 0.55), vec2(0.8, 0.5), 0.5);
  vec3 col = vec3(0.016, 0.018, 0.026);
  col += vec3(1.0, 0.985, 0.96) * key * uHighlightIntensity;
  col += vec3(0.45, 0.68, 1.0) * kick * uHighlightIntensity * 0.95;
  col += uTint * fill * 0.08;
  return col;
}

vec3 shade(vec3 rd, vec3 pos, float thick) {
  vec3 n = calcNormal(pos);
  if (dot(n, rd) > 0.0) n = -n;

  float rough = clamp(uRoughness, 0.0, 0.85);
  float ior = max(uIor, 1.01);
  float ndv = clamp(dot(n, -rd), 0.0, 1.0);
  float f0 = (ior - 1.0) / (ior + 1.0);
  f0 *= f0;
  float fres = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);
  fres = clamp(fres * uFresnelStrength, 0.0, 1.0);

  float optical = clamp(thick, 0.0, 3.2);
  vec3 sigma = (vec3(1.0) - clamp(uTint, vec3(0.0), vec3(1.0))) * max(uAbsorption, 0.0);
  vec3 transmit = exp(-sigma * optical);
  float density = 1.0 - exp(-max(uAbsorption, 0.0) * optical);
  float shell = exp(-optical * 2.05);

  vec2 suv = gl_FragCoord.xy / max(uResolution.xy, vec2(1.0));
  vec2 offset = n.xy * uRefractionStrength * (0.22 + optical * 0.4);
  vec3 bg = background(clamp(suv + offset, vec2(0.002), vec2(0.998)));

  vec3 pale = vec3(0.82, 0.86, 0.96);
  vec3 through = bg * transmit;
  vec3 gel = mix(pale, uTint, clamp(optical * 0.7, 0.0, 1.0));
  through += gel * density * SCATTER_GAIN;
  float edge = pow(1.0 - ndv, 1.5);
  through += pale * shell * 0.18 * (1.0 - fres);
  through += pale * edge * 0.05;

  vec3 rdir = normalize(mix(reflect(rd, n), n, rough * 0.55));
  vec3 env = environment(rdir, rough);

  vec3 refrDir = refract(rd, n, 1.0 / ior);
  if (dot(refrDir, refrDir) < 0.0001) refrDir = rdir;
  vec3 inner = environment(normalize(mix(refrDir, -rd, 0.25)), rough + 0.12);
  through += inner * transmit * (0.08 + shell * 0.12) * uHighlightIntensity;

  vec3 rim = mix(env, vec3(0.78, 0.88, 1.0), 0.28);
  vec3 color = mix(through, rim, fres);
  color += env * (1.0 - fres) * 0.3;
  color *= max(uExposure, 0.0);

  vec3 over = max(color - vec3(1.0), vec3(0.0));
  color = min(color, vec3(1.0)) + over / (vec3(1.0) + over * 0.8);
  return color;
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution.xy) / max(uResolution.y, 1.0);
  vec2 suv = gl_FragCoord.xy / max(uResolution.xy, vec2(1.0));
  vec3 color = background(suv);

  vec3 ro = vec3(0.0, 0.0, ${CAM_Z.toFixed(2)});
  vec3 rd = normalize(vec3(uv, -${FOCAL.toFixed(2)}));

  float t0;
  float t1;
  if (hitBounds(ro, rd, t0, t1)) {
    float t = t0;
    float minD = 100.0;
    vec3 closest = ro;
    bool hit = false;
    float tHit = t0;

    for (int i = 0; i < 48; i++) {
      if (float(i) >= uMaxSteps) break;
      vec3 pos = ro + rd * t;
      float d = map(pos);
      if (d < minD) {
        minD = d;
        closest = pos;
      }
      if (d < 0.002) {
        hit = true;
        tHit = t;
        break;
      }
      t += max(d * 0.72, 0.003);
      if (t > t1) break;
    }

    float coverage = hit ? 1.0 : (1.0 - smoothstep(0.0, 0.012, minD));
    if (coverage > 0.001) {
      vec3 pos = hit ? ro + rd * tHit : closest;
      float thick = hit ? thicknessAlongRay(ro, rd, tHit) : 0.04;
      color = mix(color, shade(rd, pos, thick), coverage);
    }
  }

  gl_FragColor = linearToOutputTexel(vec4(color, 1.0));
}
`;
