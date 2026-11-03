import { useLayoutEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as THREE from 'three';
import { pickPrint, syncPrints } from './printDecals';
import {
  assembleBlend,
  FEATURED,
  featureMix,
  focusBlend,
  canvasAmount,
  galleryAmount,
  lookColor,
  openAmount,
  PART_MOTIONS,
  partBlend,
  STORY,
  type HeroStory,
  type PartMotion,
} from './heroStory';

export const HERO_MODEL_URL = './models/Seen.glb';

const FEATURED_SHOE = 'Seen_low_L';
const VIEW_DIR = new THREE.Vector3(-0.48, 0.32, -0.82).normalize();
const INTRO_YAW = 0.2;
const INTRO_DOLLY = 0.14;
const INTRO_TURN = 1.75;
const INTRO_DOLLY_TIME = 2.05;

const DESKTOP_FRAME = { fov: 30, widthTarget: 1.2, heightLimit: 1.16, ndcX: 0.1, ndcY: 0.02, margin: 1 };
const COMPACT_FRAME = { fov: 30, widthTarget: 1.12, heightLimit: 1.08, ndcX: 0.16, ndcY: 0.02, margin: 1.06 };
const MOBILE_FRAME = { fov: 32, widthTarget: 1.38, heightLimit: 0.74, ndcX: 0, ndcY: -0.32, margin: 1.08 };

const scratchOffset = new THREE.Vector3();
const scratchLook = new THREE.Vector3();
const scratchCorner = new THREE.Vector3();
const scratchFocus = new THREE.Vector3();
const scratchFacing = new THREE.Vector3();
const scratchAimed = new THREE.Vector3();
const scratchEuler = new THREE.Euler();
const scratchPose = new THREE.Quaternion();
const inverseRoot = new THREE.Matrix4();

const PART_FACE: Record<string, [number, number, number, number]> = {
  side: [0, 0.05, -1, 1.12],
  upper: [-0.25, 0.35, -1, 1.08],
  toe: [-1, 0.08, -0.2, 1.14],
  heel: [1, 0.12, -0.15, 1.12],
  sole: [0.05, -1, -0.2, 1.08],
  cushion: [0.1, -0.45, -1, 1.06],
  tongue: [-0.15, 1, -0.35, 1.14],
  collar: [0.45, 0.85, -0.2, 1.1],
  laces: [-0.1, 0.9, -0.45, 1.16],
  insole: [0.05, 1, -0.1, 1.12],
  buckle: [-0.55, 0.2, -1, 1.18],
  overlay: [0.05, 0.1, -1, 1.12],
};

const poseMemory = { key: '', yaw: 0, pitch: 0, zoom: 1 };
const centerMemory = new Map<string, THREE.Vector3>();

function poseToward(facing: THREE.Vector3, cameraDir: THREE.Vector3) {
  let best = -2;
  let yaw = 0;
  let pitch = 0;
  for (let stepYaw = -Math.PI; stepYaw <= Math.PI + 0.001; stepYaw += 0.09) {
    for (let stepPitch = -1.2; stepPitch <= 1.15; stepPitch += 0.09) {
      scratchEuler.set(stepPitch, stepYaw, 0, 'XYZ');
      scratchPose.setFromEuler(scratchEuler);
      scratchAimed.copy(facing).applyQuaternion(scratchPose);
      const score = scratchAimed.dot(cameraDir);
      if (score > best) {
        best = score;
        yaw = stepYaw;
        pitch = stepPitch;
      }
    }
  }
  for (let stepYaw = yaw - 0.1; stepYaw <= yaw + 0.1; stepYaw += 0.02) {
    for (let stepPitch = pitch - 0.1; stepPitch <= pitch + 0.1; stepPitch += 0.02) {
      scratchEuler.set(stepPitch, stepYaw, 0, 'XYZ');
      scratchPose.setFromEuler(scratchEuler);
      scratchAimed.copy(facing).applyQuaternion(scratchPose);
      const score = scratchAimed.dot(cameraDir);
      if (score > best) {
        best = score;
        yaw = stepYaw;
        pitch = stepPitch;
      }
    }
  }
  return { yaw, pitch };
}

type FrameRecipe = {
  key: string;
  fov: number;
  distance: number;
  viewDir: THREE.Vector3;
  right: THREE.Vector3;
  up: THREE.Vector3;
  ndcX: number;
  ndcY: number;
  margin: number;
};

type PartRuntime = {
  motion: PartMotion;
  meshes: THREE.Mesh[];
  rests: THREE.Vector3[];
  anchor: THREE.Vector3;
  box: THREE.Box3;
};

type PreparedModel = {
  object: THREE.Object3D;
  bounds: THREE.Box3;
  parts: PartRuntime[];
};

type HeroSneakerProps = {
  reduced: MutableRefObject<boolean>;
  parallaxEnabled: MutableRefObject<boolean>;
  pointer: MutableRefObject<{ yaw: number; pitch: number }>;
  story: MutableRefObject<HeroStory>;
  onReady: () => void;
};

const scratchView = new THREE.Vector3();
const scratchRight = new THREE.Vector3();
const scratchUp = new THREE.Vector3();
const scratchQuat = new THREE.Quaternion();
const scratchScale = new THREE.Vector3();
const scratchDelta = new THREE.Vector3();
const scratchWorld = new THREE.Vector3();
const scratchFrom = new THREE.Color();
const scratchTo = new THREE.Color();
const scratchGlow = new THREE.Color();
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();

function smoothstep(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function presentMaterial(source: THREE.Material | THREE.Material[], partId: string) {
  const list = Array.isArray(source) ? source : [source];
  const cloned = list.map((material) => {
    const next = material.clone() as THREE.MeshStandardMaterial;
    if (typeof next.roughness === 'number') {
      next.roughness = Math.min(0.7, Math.max(0.45, next.roughness * 0.86));
    }
    if (typeof next.envMapIntensity === 'number') next.envMapIntensity = 1;
    if (next.emissive) {
      next.emissive = new THREE.Color('#f4f1ea');
      next.emissiveIntensity = 0;
    }
    if (next.color) next.userData.baseColor = next.color.clone();
    next.userData.partId = partId;
    return next;
  });
  return Array.isArray(source) ? cloned : cloned[0];
}

function prepareModel(source: THREE.Object3D): PreparedModel {
  const object = source.clone(true);
  object.name = 'ImportedModel';
  object.traverse((child) => {
    if ((child as THREE.Light).isLight) child.visible = false;
    if (child.name === 'Seen_low_R') child.visible = false;
  });

  object.updateMatrixWorld(true);
  const shoe = object.getObjectByName(FEATURED_SHOE) ?? object;
  const measured = new THREE.Box3().setFromObject(shoe);
  const center = measured.getCenter(new THREE.Vector3());
  object.position.sub(center);

  const size = measured.getSize(new THREE.Vector3());
  const bounds = new THREE.Box3(
    new THREE.Vector3(-size.x / 2, -size.y / 2, -size.z / 2),
    new THREE.Vector3(size.x / 2, size.y / 2, size.z / 2),
  );

  const byName = new Map<string, THREE.Mesh>();
  shoe.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    byName.set(mesh.name, mesh);
  });

  const parts = PART_MOTIONS.flatMap((motion) => {
    const mesh = byName.get(motion.mesh);
    if (!mesh) return [];
    mesh.material = presentMaterial(mesh.material, motion.id);
    mesh.userData.partId = motion.id;
    return [{
      motion,
      meshes: [mesh],
      rests: [mesh.position.clone()],
      anchor: new THREE.Vector3(),
      box: new THREE.Box3(),
    }];
  });

  return { object, bounds, parts };
}

function projectBounds(camera: THREE.PerspectiveCamera, bounds: THREE.Box3) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let corner = 0; corner < 8; corner += 1) {
    scratchCorner.set(
      corner & 1 ? bounds.max.x : bounds.min.x,
      corner & 2 ? bounds.max.y : bounds.min.y,
      corner & 4 ? bounds.max.z : bounds.min.z,
    );
    scratchCorner.project(camera);
    minX = Math.min(minX, scratchCorner.x);
    maxX = Math.max(maxX, scratchCorner.x);
    minY = Math.min(minY, scratchCorner.y);
    maxY = Math.max(maxY, scratchCorner.y);
  }

  return { width: maxX - minX, height: maxY - minY };
}

function frameLayout(width: number, mobile: boolean) {
  if (mobile) return MOBILE_FRAME;
  if (width < 1180) return COMPACT_FRAME;
  return DESKTOP_FRAME;
}

function solveFrame(
  camera: THREE.PerspectiveCamera,
  bounds: THREE.Box3,
  aspect: number,
  width: number,
  mobile: boolean,
): FrameRecipe {
  const layout = frameLayout(width, mobile);
  const focus = scratchLook.set(0, 0, 0);
  let low = 0.2;
  let high = 8;

  camera.fov = layout.fov;
  camera.aspect = aspect;
  camera.near = 0.05;
  camera.far = 40;
  camera.up.set(0, 1, 0);

  for (let step = 0; step < 24; step += 1) {
    const distance = (low + high) / 2;
    camera.position.copy(focus).addScaledVector(VIEW_DIR, distance);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const projected = projectBounds(camera, bounds);
    if (projected.width > layout.widthTarget || projected.height > layout.heightLimit) low = distance;
    else high = distance;
  }

  const distance = ((low + high) / 2) * layout.margin;
  camera.position.copy(focus).addScaledVector(VIEW_DIR, distance);
  camera.lookAt(focus);
  camera.updateMatrixWorld();

  return {
    key: '',
    fov: layout.fov,
    distance,
    viewDir: VIEW_DIR.clone(),
    right: new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0),
    up: new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1),
    ndcX: layout.ndcX,
    ndcY: layout.ndcY,
    margin: layout.margin,
  };
}

function placeCamera(
  camera: THREE.PerspectiveCamera,
  frame: FrameRecipe,
  aspect: number,
  distance: number,
  viewDir: THREE.Vector3,
  ndcX: number,
  ndcY: number,
  focus: THREE.Vector3,
) {
  camera.fov = frame.fov;
  camera.aspect = aspect;
  camera.near = 0.05;
  camera.far = 40;
  camera.up.set(0, 1, 0);
  camera.position.copy(focus).addScaledVector(viewDir, distance);
  camera.lookAt(focus);
  camera.updateMatrixWorld();

  scratchRight.setFromMatrixColumn(camera.matrixWorld, 0);
  scratchUp.setFromMatrixColumn(camera.matrixWorld, 1);
  const halfHeight = Math.tan(THREE.MathUtils.degToRad(frame.fov) / 2) * distance;
  const halfWidth = halfHeight * aspect;
  scratchLook
    .copy(focus)
    .addScaledVector(scratchRight, -ndcX * halfWidth)
    .addScaledVector(scratchUp, -ndcY * halfHeight);

  camera.position.copy(scratchLook).addScaledVector(viewDir, distance);
  camera.lookAt(scratchLook);
  camera.updateProjectionMatrix();
}

function shiftMesh(mesh: THREE.Mesh, rest: THREE.Vector3, worldDelta: THREE.Vector3) {
  const parent = mesh.parent;
  if (!parent) {
    mesh.position.copy(rest).add(worldDelta);
    return;
  }
  parent.updateWorldMatrix(true, false);
  parent.getWorldQuaternion(scratchQuat);
  parent.getWorldScale(scratchScale);
  scratchDelta.copy(worldDelta).applyQuaternion(scratchQuat.invert()).divide(scratchScale);
  mesh.position.copy(rest).add(scratchDelta);
}

const backdropMaterial = new THREE.ShaderMaterial({
  depthWrite: false,
  toneMapped: false,
  uniforms: {
    uCenter: { value: new THREE.Vector2(0.57, 0.48) },
    uTint: { value: new THREE.Color('#ff6a1a') },
    uTintAmt: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
    fragmentShader: `
    uniform vec2 uCenter;
    uniform vec3 uTint;
    uniform float uTintAmt;
    varying vec2 vUv;
    void main() {
      vec2 p = (vUv - uCenter) * vec2(1.05, 1.35);
      float glow = smoothstep(0.42, 0.0, length(p));
      vec3 lift = mix(vec3(0.086, 0.090, 0.102), uTint, uTintAmt);
      vec3 color = mix(vec3(0.043, 0.043, 0.051), lift, glow * 0.5);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
});

function StudioBackdrop({ story }: { story: MutableRefObject<HeroStory> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const width = useThree((state) => state.size.width);
  const mobile = width < 800;

  useFrame(({ camera }) => {
    const plane = mesh.current;
    const cam = camera as THREE.PerspectiveCamera;
    if (!plane) return;
    const progress = story.current.progress;
    const pull = Math.min(1, Math.max(focusBlend(progress) * (1 - assembleBlend(progress)), story.current.editor));
    const gallery = galleryAmount(progress) * (1 - story.current.editor) * (1 - story.current.viewer);
    const centerX = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(mobile ? 0.5 : 0.6, 0.52, pull),
      mobile ? 0.62 : 0.72,
      gallery,
    );
    const centerY = THREE.MathUtils.lerp(
      mobile ? 0.38 : 0.5,
      mobile ? THREE.MathUtils.lerp(0.5, 0.28, gallery) : 0.48,
      Math.max(pull, gallery),
    );
    backdropMaterial.uniforms.uCenter.value.set(centerX, centerY);
    const mix = featureMix(progress, story.current);
    const tint = backdropMaterial.uniforms.uTint.value as THREE.Color;
    const fromGlow = mix && mix.from >= 0 ? FEATURED[mix.from].glow : '#000000';
    const toGlow = mix && mix.to >= 0 ? FEATURED[mix.to].glow : '#000000';
    scratchGlow.set(fromGlow).lerp(scratchTo.set(toGlow), mix ? mix.t : 0);
    tint.copy(scratchGlow);
    const glowAmt = mix ? (mix.from >= 0 ? 1 - mix.t : 0) + (mix.to >= 0 ? mix.t : 0) : 0;
    backdropMaterial.uniforms.uTintAmt.value = glowAmt * gallery * 0.62;
    const distance = 6;
    const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * distance;
    plane.position.copy(cam.position);
    plane.quaternion.copy(cam.quaternion);
    plane.translateZ(-distance);
    plane.scale.set(viewHeight * cam.aspect, viewHeight, 1);
  });

  return (
    <mesh ref={mesh} name="hero-backdrop" renderOrder={-1} frustumCulled={false} material={backdropMaterial}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

function StudioEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.22);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.26;

    room.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => material.dispose());
    });
    pmrem.dispose();

    return () => {
      if (scene.environment === target.texture) scene.environment = null;
      target.texture.dispose();
    };
  }, [gl, scene]);

  return null;
}

function DesignLight({ story }: { story: MutableRefObject<HeroStory> }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const color = useRef(new THREE.Color('#ffffff'));

  useFrame(() => {
    const key = light.current;
    const rim = fill.current;
    if (!key || !rim) return;
    const progress = story.current.progress;
    const gallery = galleryAmount(progress) * (1 - story.current.editor) * (1 - story.current.viewer);
    const mix = featureMix(progress, story.current);
    const from = mix && mix.from >= 0 ? FEATURED[mix.from].glow : '#ffffff';
    const to = mix && mix.to >= 0 ? FEATURED[mix.to].glow : from;
    color.current.set(from).lerp(scratchTo.set(to), mix ? mix.t : 0);
    key.color.copy(color.current);
    rim.color.copy(color.current);
    key.intensity = gallery * 2.4;
    rim.intensity = gallery * 0.85;
  });

  return (
    <>
      <directionalLight ref={light} position={[0.55, 0.72, -0.95]} intensity={0} />
      <directionalLight ref={fill} position={[-0.7, 0.2, 0.55]} intensity={0} />
    </>
  );
}

function KeyLight({ mobile }: { mobile: boolean }) {
  const light = useRef<THREE.SpotLight>(null);
  const target = useRef<THREE.Object3D>(null);

  useLayoutEffect(() => {
    const current = light.current;
    const aim = target.current;
    if (!current || !aim) return;
    current.target = aim;
    current.shadow.mapSize.set(mobile ? 512 : 1024, mobile ? 512 : 1024);
    current.shadow.bias = -0.00035;
    current.shadow.normalBias = 0.018;
    const shadowCamera = current.shadow.camera as THREE.PerspectiveCamera;
    shadowCamera.near = 0.08;
    shadowCamera.far = 2.2;
    shadowCamera.fov = 36;
    shadowCamera.updateProjectionMatrix();
    current.shadow.needsUpdate = true;
  }, [mobile]);

  return (
    <>
      <object3D ref={target} position={[-0.16, 0.1, -0.01]} />
      <spotLight
        ref={light}
        position={[-0.28, 0.58, -0.14]}
        intensity={mobile ? 2.15 : 2.7}
        angle={0.46}
        penumbra={0.9}
        decay={2}
        distance={1.45}
        color="#fff6f0"
        castShadow
      />
    </>
  );
}

function paintPart(part: PartRuntime | undefined, camera: THREE.PerspectiveCamera, size: { width: number; height: number }, story: HeroStory) {
  if (!part) {
    story.paint(0, 0, null);
    return;
  }
  part.box.makeEmpty();
  part.meshes.forEach((mesh) => part.box.expandByObject(mesh));
  part.box.getCenter(part.anchor);
  part.anchor.project(camera);
  if (part.anchor.z > 1) {
    story.paint(0, 0, null);
    return;
  }
  story.paint(
    (part.anchor.x * 0.5 + 0.5) * size.width,
    (-part.anchor.y * 0.5 + 0.5) * size.height,
    part.motion.id,
  );
}

function paintColor(
  partId: string,
  base: THREE.Color | undefined,
  editing: boolean,
  partColors: Record<string, string>,
  mixT: number,
  fromIndex: number,
  toIndex: number,
) {
  if (editing) {
    const chosen = partColors[partId];
    if (chosen && chosen !== 'original') {
      scratchFrom.set(chosen);
      return scratchFrom;
    }
    if (base) return scratchFrom.copy(base);
    return scratchFrom.set('#f4f1ea');
  }
  if (fromIndex !== 0 || toIndex !== 0 || mixT > 0) {
    if (base) scratchFrom.copy(base);
    else scratchFrom.set('#ffffff');
    if (fromIndex >= 0) scratchFrom.set(lookColor(fromIndex, partId));
    scratchTo.copy(scratchFrom);
    if (toIndex >= 0) scratchTo.set(lookColor(toIndex, partId));
    else if (base) scratchTo.copy(base);
    return scratchFrom.lerp(scratchTo, mixT);
  }
  if (base) return scratchFrom.copy(base);
  return scratchFrom.set('#ffffff');
}

function ensureOutline(mesh: THREE.Mesh) {
  const existing = mesh.userData.outline as THREE.Mesh | undefined;
  if (existing) return existing;
  const outline = new THREE.Mesh(
    mesh.geometry,
    new THREE.MeshBasicMaterial({
      color: '#ffffff',
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }),
  );
  outline.name = 'part-outline';
  outline.scale.setScalar(1.035);
  outline.raycast = () => {};
  outline.visible = false;
  mesh.add(outline);
  mesh.userData.outline = outline;
  return outline;
}

function shoeFits(camera: THREE.PerspectiveCamera, root: THREE.Object3D, bounds: THREE.Box3) {
  root.updateWorldMatrix(true, false);
  for (let corner = 0; corner < 8; corner += 1) {
    scratchCorner.set(
      corner & 1 ? bounds.max.x : bounds.min.x,
      corner & 2 ? bounds.max.y : bounds.min.y,
      corner & 4 ? bounds.max.z : bounds.min.z,
    );
    scratchCorner.applyMatrix4(root.matrixWorld).project(camera);
    if (scratchCorner.x < -0.96 || scratchCorner.x > 0.96 || scratchCorner.y < -0.92 || scratchCorner.y > 0.92) return false;
    if (scratchCorner.z < -1 || scratchCorner.z > 1) return false;
  }
  return true;
}

function cropPortrait(source: HTMLCanvasElement, camera: THREE.PerspectiveCamera, root: THREE.Object3D, bounds: THREE.Box3) {
  const width = source.width;
  const height = source.height;
  root.updateWorldMatrix(true, true);
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  for (let corner = 0; corner < 8; corner += 1) {
    scratchCorner.set(
      corner & 1 ? bounds.max.x : bounds.min.x,
      corner & 2 ? bounds.max.y : bounds.min.y,
      corner & 4 ? bounds.max.z : bounds.min.z,
    );
    scratchCorner.applyMatrix4(root.matrixWorld).project(camera);
    const x = (scratchCorner.x * 0.5 + 0.5) * width;
    const y = (1 - (scratchCorner.y * 0.5 + 0.5)) * height;
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  const padX = (maxX - minX) * 0.08;
  const padY = (maxY - minY) * 0.1;
  minX = Math.max(0, minX - padX);
  minY = Math.max(0, minY - padY);
  maxX = Math.min(width, maxX + padX);
  maxY = Math.min(height, maxY + padY);
  const cropW = Math.max(1, maxX - minX);
  const cropH = Math.max(1, maxY - minY);
  const scale = Math.min(1, 720 / cropW);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(cropW * scale));
  canvas.height = Math.max(1, Math.round(cropH * scale));
  const context = canvas.getContext('2d');
  if (!context) return source.toDataURL('image/jpeg', 0.86);
  context.fillStyle = '#1B1B1E';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, minX, minY, cropW, cropH, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.86);
}

function takePortrait(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  root: THREE.Object3D,
  frame: FrameRecipe,
  bounds: THREE.Box3,
  parts: PartRuntime[],
) {
  const backdrop = scene.getObjectByName('hero-backdrop');
  const backdropVisible = backdrop?.visible ?? false;
  if (backdrop) backdrop.visible = false;
  const looks = parts.flatMap((part) => part.meshes.map((mesh) => {
    const outline = mesh.userData.outline as THREE.Mesh | undefined;
    const materials = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.MeshStandardMaterial[];
    return {
      outline,
      outlineVisible: outline?.visible ?? false,
      materials: materials.map((material) => ({ material, emissive: material.emissiveIntensity ?? 0 })),
    };
  }));
  looks.forEach((look) => {
    if (look.outline) look.outline.visible = false;
    look.materials.forEach((item) => { item.material.emissiveIntensity = 0; });
  });

  const rotation = root.rotation.clone();
  const position = camera.position.clone();
  const quaternion = camera.quaternion.clone();
  const fov = camera.fov;
  const aspect = camera.aspect;
  const near = camera.near;
  const far = camera.far;
  const clear = gl.getClearColor(new THREE.Color());
  const alpha = gl.getClearAlpha();

  let url = '';
  try {
    root.rotation.set(0.08, 0.5, 0);
    root.updateWorldMatrix(true, true);
    const focus = bounds.getCenter(new THREE.Vector3()).applyMatrix4(root.matrixWorld);
    const viewDir = frame.viewDir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.28);
    placeCamera(camera, frame, aspect, frame.distance * 0.58, viewDir, 0, 0.04, focus);
    gl.setClearColor('#1B1B1E', 1);
    gl.render(scene, camera);
    url = cropPortrait(gl.domElement, camera, root, bounds);
  } finally {
    root.rotation.copy(rotation);
    root.updateWorldMatrix(true, true);
    camera.position.copy(position);
    camera.quaternion.copy(quaternion);
    camera.fov = fov;
    camera.aspect = aspect;
    camera.near = near;
    camera.far = far;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (backdrop) backdrop.visible = backdropVisible;
    looks.forEach((look) => {
      if (look.outline) look.outline.visible = look.outlineVisible;
      look.materials.forEach((item) => { item.material.emissiveIntensity = item.emissive; });
    });
    gl.setClearColor(clear, alpha);
    gl.render(scene, camera);
  }
  return url;
}

function applyPartLook(
  parts: PartRuntime[],
  active: string | null,
  selectedId: string | null,
  exploring: boolean,
  editing: boolean,
  partColors: Record<string, string>,
  mixFrom: number,
  mixTo: number,
  mixT: number,
) {
  parts.forEach((part) => {
    const hot = editing ? selectedId === part.motion.id : active === part.motion.id;
    const hover = editing && active === part.motion.id && !hot;
    const dim = (exploring && Boolean(active) && !hot) || (editing && Boolean(selectedId) && !hot);
    part.meshes.forEach((mesh) => {
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((material) => {
        const standard = material as THREE.MeshStandardMaterial;
        const base = standard.userData.baseColor as THREE.Color | undefined;
        if (standard.color) {
          standard.color.copy(paintColor(part.motion.id, base, editing, partColors, mixT, mixFrom, mixTo));
          if (dim) standard.color.multiplyScalar(exploring ? 0.46 : 0.72);
        }
        if (standard.emissive) standard.emissiveIntensity = hot ? 0.42 : hover ? 0.12 : 0;
      });
      const outline = ensureOutline(mesh);
      outline.visible = editing && hot;
    });
  });
}

function SneakerRig({
  reduced,
  parallaxEnabled,
  pointer,
  story,
  onReady,
  prepared,
}: HeroSneakerProps & { prepared: PreparedModel }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const size = useThree((state) => state.size);
  const root = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const frame = useRef<FrameRecipe | null>(null);
  const elapsed = useRef(0);
  const tilt = useRef({ yaw: 0, pitch: 0 });
  const focusEase = useRef(new THREE.Vector3());
  const prints = useRef<THREE.Group>(null);

  useLayoutEffect(() => {
    const pivotNode = pivot.current;
    if (!pivotNode) return;
    pivotNode.add(prepared.object);
    pivotNode.rotation.y = reduced.current ? 0 : INTRO_YAW;
    onReady();
    return () => {
      pivotNode.remove(prepared.object);
    };
  }, [onReady, prepared.object, reduced]);

  useFrame((_, delta) => {
    const rootNode = root.current;
    const pivotNode = pivot.current;
    if (!rootNode || !pivotNode) return;

    const dt = Math.min(Math.max(delta, 0), 0.033);
    const mobile = size.width < 800;
    const aspect = size.width / Math.max(size.height, 1);
    const key = `${Math.round(size.width)}x${Math.round(size.height)}:${mobile ? 'm' : 'd'}`;
    const progress = story.current.progress;

    if (!frame.current || frame.current.key !== key) {
      const next = solveFrame(camera, prepared.bounds, aspect, size.width, mobile);
      next.key = key;
      frame.current = next;
    }

    const introDone = reduced.current || progress > 0.001;
    elapsed.current = introDone ? INTRO_DOLLY_TIME : Math.min(elapsed.current + dt, 4);
    const turn = introDone ? 1 : smoothstep(elapsed.current / INTRO_TURN);
    const dolly = introDone ? 1 : smoothstep(elapsed.current / INTRO_DOLLY_TIME);
    pivotNode.rotation.y = (1 - turn) * INTRO_YAW;

    const editor = story.current.editor;
    const viewer = story.current.viewer;
    const presented = focusBlend(progress);
    const opened = openAmount(progress);
    const assembled = assembleBlend(progress);
    const gallery = galleryAmount(progress) * (1 - editor) * (1 - viewer);
    const canvas = canvasAmount(progress) * (1 - editor) * (1 - viewer);
    let distanceScale = THREE.MathUtils.lerp(1, 0.74, presented);
    distanceScale = THREE.MathUtils.lerp(distanceScale, mobile ? 1.18 : 1.06, opened);
    distanceScale = THREE.MathUtils.lerp(distanceScale, 1, assembled);
    distanceScale = THREE.MathUtils.lerp(distanceScale, mobile ? 1.1 : 1.04, canvas);
    distanceScale = THREE.MathUtils.lerp(distanceScale, mobile ? 1.02 : 0.94, gallery);
    distanceScale = THREE.MathUtils.lerp(distanceScale, (mobile ? 0.92 : 0.78) / Math.max(story.current.zoom, 0.35), viewer);
    distanceScale = THREE.MathUtils.lerp(distanceScale, (mobile ? 0.9 : 0.8) / Math.max(story.current.zoom, 0.35), editor);
    const pull = Math.min(1, Math.max(presented * (1 - assembled), 0));
    let ndcX = THREE.MathUtils.lerp(frame.current.ndcX, 0, pull);
    ndcX = THREE.MathUtils.lerp(ndcX, mobile ? 0.06 : 0.3, canvas);
    ndcX = THREE.MathUtils.lerp(ndcX, mobile ? 0.1 : 0.34, gallery);
    ndcX = THREE.MathUtils.lerp(ndcX, 0, Math.max(editor, viewer));
    const ndcY = THREE.MathUtils.lerp(frame.current.ndcY, 0.02, Math.max(pull, editor, viewer));
    scratchView.copy(frame.current.viewDir).applyAxisAngle(
      scratchUp.set(0, 1, 0),
      opened * (mobile ? 0.36 : 0.58) + editor * -0.28,
    );
    const selectedPart = prepared.parts.find((part) => part.motion.id === story.current.selectedId);
    scratchOffset.set(0, 0, 0);
    scratchFocus.set(0, 0, 0);
    if (selectedPart && editor > 0.45 && !story.current.fitView) {
      const face = PART_FACE[selectedPart.motion.id] ?? PART_FACE.side;
      const poseKey = `${selectedPart.motion.id}:${story.current.faceSide}`;
      if (story.current.aiming && !story.current.orbiting) {
        if (poseMemory.key !== poseKey) {
          scratchFacing.set(face[0], face[1], face[2]).normalize();
          if (story.current.faceSide === 'inner') scratchFacing.z *= -1;
          scratchFacing.normalize();
          const pose = poseToward(scratchFacing, scratchView);
          poseMemory.key = poseKey;
          poseMemory.yaw = pose.yaw;
          poseMemory.pitch = pose.pitch;
          poseMemory.zoom = face[3];
        }
        let yaw = poseMemory.yaw;
        while (yaw - story.current.yaw > Math.PI) yaw -= Math.PI * 2;
        while (story.current.yaw - yaw > Math.PI) yaw += Math.PI * 2;
        story.current.aim.yaw = yaw;
        story.current.aim.pitch = poseMemory.pitch;
        story.current.aim.zoom = poseMemory.zoom;
      }
      const mesh = selectedPart.meshes[0];
      let center = centerMemory.get(selectedPart.motion.id);
      if (!center && mesh) {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        const box = mesh.geometry.boundingBox;
        if (box) {
          mesh.updateWorldMatrix(true, false);
          rootNode.updateWorldMatrix(true, false);
          center = box.getCenter(new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
          inverseRoot.copy(rootNode.matrixWorld).invert();
          center.applyMatrix4(inverseRoot);
          centerMemory.set(selectedPart.motion.id, center);
        }
      }
      if (center) scratchOffset.copy(center);
    }
    const follow = 1 - Math.exp(-2.8 * dt);
    focusEase.current.lerp(scratchOffset, follow);
    scratchFocus.copy(focusEase.current);

    const parallaxWeight = (1 - smoothstep(progress / STORY.heroEnd)) * (1 - Math.max(editor, viewer));
    const allowParallax = parallaxEnabled.current && !reduced.current && parallaxWeight > 0;
    if (story.current.aiming && !story.current.orbiting && editor > 0.45) {
      const aim = story.current.aim;
      const settle = 1 - Math.exp(-4.4 * dt);
      story.current.yaw += (aim.yaw - story.current.yaw) * settle;
      story.current.pitch += (aim.pitch - story.current.pitch) * settle;
      story.current.zoom += (aim.zoom - story.current.zoom) * settle;
    }

    const control = Math.max(smoothstep(editor / 0.45), smoothstep(viewer / 0.35));
    const galleryTilt = gallery > 0.6 && story.current.galleryHover ? 1 : 0;
    const targetYaw = control * story.current.yaw + (allowParallax ? pointer.current.yaw * parallaxWeight : 0) + pointer.current.yaw * 1.6 * galleryTilt;
    const targetPitch = control * story.current.pitch + (allowParallax ? pointer.current.pitch * parallaxWeight : 0) + pointer.current.pitch * 1.4 * galleryTilt;
    const blend = 1 - Math.exp(-4 * dt);
    tilt.current.yaw += (targetYaw - tilt.current.yaw) * blend;
    tilt.current.pitch += (targetPitch - tilt.current.pitch) * blend;
    if (scratchFocus.lengthSq() > 0.0001) {
      scratchEuler.set(tilt.current.pitch, tilt.current.yaw, 0, 'XYZ');
      scratchPose.setFromEuler(scratchEuler);
      scratchFocus.applyQuaternion(scratchPose);
    }
    rootNode.rotation.y = tilt.current.yaw;
    rootNode.rotation.x = tilt.current.pitch;
    const distance = frame.current.distance * (1 + INTRO_DOLLY * (1 - dolly)) * distanceScale;
    placeCamera(camera, frame.current, aspect, distance, scratchView, ndcX, ndcY, scratchFocus);
    if (editor > 0.5 && !story.current.aiming && story.current.zoom > 0.9 && !shoeFits(camera, rootNode, prepared.bounds)) {
      story.current.zoom = Math.max(0.9, story.current.zoom * 0.985);
    }

    const spread = mobile ? 0.64 : 1;
    prepared.parts.forEach((part) => {
      const amount = partBlend(progress, part.motion.from, part.motion.to);
      scratchWorld.set(part.motion.offset[0], part.motion.offset[1], part.motion.offset[2]).multiplyScalar(amount * spread);
      part.meshes.forEach((mesh, index) => {
        shiftMesh(mesh, part.rests[index], scratchWorld);
      });
    });

    rootNode.updateWorldMatrix(true, true);
    if (prints.current) syncPrints(prints.current, prepared.parts, story.current, camera, size);
    story.current.capture = () => gl.domElement.toDataURL('image/png');
    story.current.capturePortrait = () => (
      frame.current
        ? takePortrait(gl, scene, camera, rootNode, frame.current, prepared.bounds, prepared.parts)
        : gl.domElement.toDataURL('image/jpeg', 0.86)
    );

    const editing = editor > 0.35;
    const exploring = !editing && viewer < 0.2 && progress >= STORY.explodeEnd && progress < STORY.exploreEnd;
    const mix = featureMix(progress, story.current);
    let hovered: string | null = null;
    if ((exploring && story.current.inside) || editing) {
      const rect = gl.domElement.getBoundingClientRect();
      pointerNdc.set(
        ((story.current.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -((story.current.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1,
      );
      raycaster.setFromCamera(pointerNdc, camera);
      story.current.hitPrintId = null;
      const meshes = prepared.parts.flatMap((part) => part.meshes);
      const hit = raycaster.intersectObjects(meshes, false)[0];
      hovered = (hit?.object.userData.partId as string | undefined) ?? null;
      if (hit?.face && editing) {
        const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
        story.current.hitPrintId = pickPrint(hit.point, normal, hovered, story.current.prints);
      }
    }
    story.current.hoveredId = hovered;
    if (story.current.pick) {
      story.current.pick = false;
      if (exploring || editing) story.current.onPick(hovered);
    }

    const active = hovered ?? story.current.selectedId;
    applyPartLook(
      prepared.parts,
      active,
      story.current.selectedId,
      exploring,
      editing,
      story.current.partColors,
      mix?.from ?? -1,
      mix?.to ?? -1,
      mix?.t ?? 0,
    );
    const shown = prepared.parts.find((part) => part.motion.id === active);
    paintPart(exploring ? shown : undefined, camera, size, story.current);
  });

  return (
    <>
      <group ref={root} name="SneakerRoot">
        <group ref={pivot} name="PresentationPivot" />
      </group>
      <group ref={prints} name="Prints" />
    </>
  );
}

export default function HeroSneaker(props: HeroSneakerProps) {
  const { scene } = useGLTF(HERO_MODEL_URL);
  const prepared = useMemo(() => prepareModel(scene), [scene]);
  const width = useThree((state) => state.size.width);

  return (
    <>
      <StudioBackdrop story={props.story} />
      <StudioEnvironment />
      <ambientLight intensity={0.012} />
      <KeyLight mobile={width < 800} />
      <DesignLight story={props.story} />
      <directionalLight position={[0.9, 0.12, -0.15]} intensity={0.11} color="#f3ece4" />
      <directionalLight position={[0.22, 0.22, 1.45]} intensity={0.7} color="#b7c8e3" />
      <SneakerRig {...props} prepared={prepared} />
    </>
  );
}

useGLTF.preload(HERO_MODEL_URL);
