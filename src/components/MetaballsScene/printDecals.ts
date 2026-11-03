import * as THREE from 'three';
import { printScales, type PrintPlacement, type PrintSide } from './editorDesign';
import type { HeroStory } from './heroStory';

type PartMesh = {
  motion: { id: string };
  meshes: THREE.Mesh[];
};

type Surface = {
  center: THREE.Vector3;
  x: THREE.Vector3;
  y: THREE.Vector3;
  side: THREE.Vector3;
  spanX: number;
  spanY: number;
  shellOuter: number;
  shellInner: number;
};

type Sheet = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
};

const surfaces = new Map<string, Surface>();
const sheets = new Map<string, { outer: Sheet; inner: Sheet }>();
const images = new Map<string, HTMLImageElement>();
const quaternion = new THREE.Quaternion();
const projected = new THREE.Vector3();
const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
blank.needsUpdate = true;

export const PRINT_SHIFT = 0.35;
export const PRINT_SIZE = 0.8;

type LocalSurface = {
  key: string;
  center: THREE.Vector3;
  spanX: number;
  spanY: number;
  shellOuter: number;
  shellInner: number;
};

const localSurfaces = new Map<string, LocalSurface>();
const inverseRoot = new THREE.Matrix4();
const localPoint = new THREE.Vector3();
const worldPoint = new THREE.Vector3();
const worldNormal = new THREE.Vector3();
const raycaster = new THREE.Raycaster();
const rayDir = new THREE.Vector3();

function sheetFor(partId: string, side: PrintSide) {
  let pair = sheets.get(partId);
  if (!pair) {
    pair = { outer: makeSheet(), inner: makeSheet() };
    sheets.set(partId, pair);
  }
  return pair[side];
}

function makeSheet(): Sheet {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return { canvas, context, texture };
}

function imageFor(source: string) {
  let image = images.get(source);
  if (!image) {
    image = new Image();
    image.src = source;
    images.set(source, image);
  }
  return image;
}

function rootQuaternion(mesh: THREE.Object3D, target: THREE.Quaternion) {
  let carrier: THREE.Object3D | null = mesh;
  while (carrier && carrier.name !== 'SneakerRoot') carrier = carrier.parent;
  (carrier ?? mesh).getWorldQuaternion(target);
  return target;
}

function findRoot(mesh: THREE.Object3D) {
  let carrier: THREE.Object3D | null = mesh;
  while (carrier && carrier.name !== 'SneakerRoot') carrier = carrier.parent;
  return carrier ?? mesh;
}

function localSurface(mesh: THREE.Mesh, partId: string) {
  mesh.updateMatrix();
  const key = mesh.matrix.elements.map((value) => value.toFixed(4)).join(',');
  const cached = localSurfaces.get(partId);
  if (cached?.key === key) return cached;
  const root = findRoot(mesh);
  root.updateWorldMatrix(true, false);
  mesh.updateWorldMatrix(true, false);
  inverseRoot.copy(root.matrixWorld).invert();
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  const bounds = mesh.geometry.boundingBox;
  if (!bounds) {
    return cached ?? { key, center: new THREE.Vector3(), spanX: 0.1, spanY: 0.1, shellOuter: 0, shellInner: 0 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const ix of [bounds.min.x, bounds.max.x]) {
    for (const iy of [bounds.min.y, bounds.max.y]) {
      for (const iz of [bounds.min.z, bounds.max.z]) {
        localPoint.set(ix, iy, iz).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverseRoot);
        minX = Math.min(minX, localPoint.x);
        maxX = Math.max(maxX, localPoint.x);
        minY = Math.min(minY, localPoint.y);
        maxY = Math.max(maxY, localPoint.y);
        minZ = Math.min(minZ, localPoint.z);
        maxZ = Math.max(maxZ, localPoint.z);
      }
    }
  }
  const centerZ = (minZ + maxZ) * 0.5;
  const next = {
    key,
    center: new THREE.Vector3((minX + maxX) * 0.5, (minY + maxY) * 0.5, centerZ),
    spanX: Math.max(maxX - minX, 0.02),
    spanY: Math.max(maxY - minY, 0.02),
    shellOuter: centerZ - minZ,
    shellInner: centerZ - maxZ,
  };
  localSurfaces.set(partId, next);
  return next;
}

function measure(mesh: THREE.Mesh, partId: string): Surface {
  const local = localSurface(mesh, partId);
  const root = findRoot(mesh);
  root.updateWorldMatrix(true, false);
  rootQuaternion(mesh, quaternion);
  return {
    center: local.center.clone().applyMatrix4(root.matrixWorld),
    x: new THREE.Vector3(1, 0, 0).applyQuaternion(quaternion).normalize(),
    y: new THREE.Vector3(0, 1, 0).applyQuaternion(quaternion).normalize(),
    side: new THREE.Vector3(0, 0, -1).applyQuaternion(quaternion).normalize(),
    spanX: local.spanX,
    spanY: local.spanY,
    shellOuter: local.shellOuter,
    shellInner: local.shellInner,
  };
}

function paintSheet(partId: string, side: PrintSide, prints: PrintPlacement[]) {
  const sheet = sheetFor(partId, side);
  const { context, canvas, texture } = sheet;
  context.clearRect(0, 0, canvas.width, canvas.height);
  const mine = prints.filter((print) => print.partId === partId && print.side === side);
  mine.forEach((print) => {
    const image = imageFor(print.image);
    if (!image.complete || image.naturalWidth === 0) return;
    const cu = 0.5 + print.offsetU * PRINT_SHIFT;
    const cv = 0.5 + print.offsetV * PRINT_SHIFT;
    const scales = printScales(print);
    const width = PRINT_SIZE * scales.x * canvas.width;
    const height = PRINT_SIZE * scales.y * canvas.height;
    context.save();
    context.translate(cu * canvas.width, (1 - cv) * canvas.height);
    context.rotate(print.rotation);
    context.drawImage(image, -width / 2, -height / 2, width, height);
    context.restore();
  });
  texture.needsUpdate = true;
  return mine.length > 0;
}

function installPrintShader(material: THREE.MeshStandardMaterial) {
  if (material.userData.printUniforms) return;
  const uniforms = {
    uPrintCenter: { value: new THREE.Vector3() },
    uPrintX: { value: new THREE.Vector3(1, 0, 0) },
    uPrintY: { value: new THREE.Vector3(0, 1, 0) },
    uPrintSide: { value: new THREE.Vector3(0, 0, -1) },
    uPrintSpan: { value: new THREE.Vector2(1, 1) },
    uPrintOuter: { value: blank as THREE.Texture },
    uPrintInner: { value: blank as THREE.Texture },
    uPrintAmount: { value: 0 },
  };
  material.userData.printUniforms = uniforms;
  material.customProgramCacheKey = () => 'surface-print';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPrintWorld;\nvarying vec3 vPrintNormal;')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vPrintWorld = worldPosition.xyz;
        vPrintNormal = normalize(mat3(modelMatrix) * objectNormal);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uPrintCenter;
        uniform vec3 uPrintX;
        uniform vec3 uPrintY;
        uniform vec3 uPrintSide;
        uniform vec2 uPrintSpan;
        uniform sampler2D uPrintOuter;
        uniform sampler2D uPrintInner;
        uniform float uPrintAmount;
        varying vec3 vPrintWorld;
        varying vec3 vPrintNormal;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        if (uPrintAmount > 0.5) {
          vec3 printLocal = vPrintWorld - uPrintCenter;
          float printU = dot(printLocal, uPrintX) / max(uPrintSpan.x, 0.0001) + 0.5;
          float printV = dot(printLocal, uPrintY) / max(uPrintSpan.y, 0.0001) + 0.5;
          if (printU >= 0.0 && printU <= 1.0 && printV >= 0.0 && printV <= 1.0) {
            float printFace = dot(normalize(vPrintNormal), normalize(uPrintSide));
            vec4 printStamp = printFace >= 0.0
              ? texture2D(uPrintOuter, vec2(printU, printV))
              : texture2D(uPrintInner, vec2(printU, printV));
            diffuseColor.rgb = mix(diffuseColor.rgb, printStamp.rgb, printStamp.a);
          }
        }`,
      );
  };
  material.needsUpdate = true;
}

function pushUniforms(material: THREE.MeshStandardMaterial, surface: Surface, active: boolean) {
  const uniforms = material.userData.printUniforms as {
    uPrintCenter: { value: THREE.Vector3 };
    uPrintX: { value: THREE.Vector3 };
    uPrintY: { value: THREE.Vector3 };
    uPrintSide: { value: THREE.Vector3 };
    uPrintSpan: { value: THREE.Vector2 };
    uPrintOuter: { value: THREE.Texture };
    uPrintInner: { value: THREE.Texture };
    uPrintAmount: { value: number };
  };
  uniforms.uPrintCenter.value.copy(surface.center);
  uniforms.uPrintX.value.copy(surface.x);
  uniforms.uPrintY.value.copy(surface.y);
  uniforms.uPrintSide.value.copy(surface.side);
  uniforms.uPrintSpan.value.set(surface.spanX, surface.spanY);
  const pair = sheets.get(material.userData.partId as string);
  uniforms.uPrintOuter.value = pair?.outer.texture ?? blank;
  uniforms.uPrintInner.value = pair?.inner.texture ?? blank;
  uniforms.uPrintAmount.value = active ? 1 : 0;
}

export function pickPrint(point: THREE.Vector3, normal: THREE.Vector3, partId: string | null, prints: PrintPlacement[]) {
  if (!partId) return null;
  const surface = surfaces.get(partId);
  if (!surface) return null;
  const side: PrintSide = normal.dot(surface.side) >= 0 ? 'outer' : 'inner';
  const local = point.clone().sub(surface.center);
  const u = local.dot(surface.x) / surface.spanX + 0.5;
  const v = local.dot(surface.y) / surface.spanY + 0.5;
  const hit = [...prints].reverse().find((print) => print.partId === partId && print.side === side && contains(u, v, print));
  return hit?.id ?? null;
}

function contains(u: number, v: number, print: PrintPlacement) {
  const du = u - (0.5 + print.offsetU * PRINT_SHIFT);
  const dv = v - (0.5 + print.offsetV * PRINT_SHIFT);
  const cos = Math.cos(print.rotation);
  const sin = Math.sin(print.rotation);
  const ru = du * cos + dv * sin;
  const rv = -du * sin + dv * cos;
  const scales = printScales(print);
  return Math.abs(ru) <= PRINT_SIZE * scales.x * 0.5 && Math.abs(rv) <= PRINT_SIZE * scales.y * 0.5;
}

function project(point: THREE.Vector3, camera: THREE.Camera, width: number, height: number) {
  projected.copy(point).project(camera);
  return {
    x: (projected.x * 0.5 + 0.5) * width,
    y: (-projected.y * 0.5 + 0.5) * height,
    behind: projected.z > 1,
  };
}

export function syncPrints(
  group: THREE.Group,
  parts: PartMesh[],
  story: HeroStory,
  camera: THREE.Camera,
  view: { width: number; height: number },
) {
  if (group.children.length) {
    group.children.forEach((child) => {
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      (mesh.material as THREE.Material)?.dispose();
    });
    group.clear();
  }
  story.decals = [];

  const signature = story.prints
    .map((print) => {
      const scales = printScales(print);
      return `${print.id}:${print.partId}:${print.side}:${print.offsetU.toFixed(3)}:${print.offsetV.toFixed(3)}:${scales.x.toFixed(3)}:${scales.y.toFixed(3)}:${print.rotation.toFixed(3)}:${print.image.length}:${imageFor(print.image).complete ? 1 : 0}`;
    })
    .join('|');

  parts.forEach((part) => {
    const mesh = part.meshes[0];
    const material = mesh.material as THREE.MeshStandardMaterial;
    if (!material?.isMeshStandardMaterial) return;
    installPrintShader(material);
    const surface = measure(mesh, part.motion.id);
    surfaces.set(part.motion.id, surface);
    const hasOuter = signature && story.prints.some((print) => print.partId === part.motion.id && print.side === 'outer');
    const hasInner = story.prints.some((print) => print.partId === part.motion.id && print.side === 'inner');
    if (material.userData.printKey !== signature) {
      if (hasOuter) paintSheet(part.motion.id, 'outer', story.prints);
      if (hasInner) paintSheet(part.motion.id, 'inner', story.prints);
      material.userData.printKey = signature;
    }
    pushUniforms(material, surface, Boolean(hasOuter || hasInner));
  });

  const selected = story.prints.find((print) => print.id === story.selectedPrintId);
  const surface = selected ? surfaces.get(selected.partId) : undefined;
  if (!selected || !surface || story.editor < 0.4) {
    story.gizmo.visible = false;
    return;
  }
  const cu = selected.offsetU * PRINT_SHIFT;
  const cv = selected.offsetV * PRINT_SHIFT;
  const scales = printScales(selected);
  const halfX = PRINT_SIZE * scales.x * 0.5 * surface.spanX;
  const halfY = PRINT_SIZE * scales.y * 0.5 * surface.spanY;
  const cos = Math.cos(selected.rotation);
  const sin = Math.sin(selected.rotation);
  const axisX = surface.x.clone().multiplyScalar(cos).addScaledVector(surface.y, sin);
  const axisY = surface.y.clone().multiplyScalar(cos).addScaledVector(surface.x, -sin);
  const shell = selected.side === 'outer' ? surface.shellOuter : surface.shellInner;
  const part = parts.find((item) => item.motion.id === selected.partId);
  let depth = shell;
  const probe = surface.center.clone()
    .addScaledVector(surface.side, shell + 0.08)
    .addScaledVector(surface.x, cu * surface.spanX)
    .addScaledVector(surface.y, cv * surface.spanY);
  if (part) {
    rayDir.copy(surface.side).negate();
    raycaster.set(probe, rayDir);
    raycaster.far = 0.5;
    const hit = raycaster.intersectObjects(part.meshes, false)[0];
    if (hit) depth = hit.point.clone().sub(surface.center).dot(surface.side);
  }
  const origin = surface.center.clone()
    .addScaledVector(surface.side, depth)
    .addScaledVector(surface.x, cu * surface.spanX)
    .addScaledVector(surface.y, cv * surface.spanY);
  const topLeft = origin.clone().addScaledVector(axisX, -halfX).addScaledVector(axisY, halfY);
  const topRight = origin.clone().addScaledVector(axisX, halfX).addScaledVector(axisY, halfY);
  const bottomRight = origin.clone().addScaledVector(axisX, halfX).addScaledVector(axisY, -halfY);
  const bottomLeft = origin.clone().addScaledVector(axisX, -halfX).addScaledVector(axisY, -halfY);
  const tl = project(topLeft, camera, view.width, view.height);
  const tr = project(topRight, camera, view.width, view.height);
  const br = project(bottomRight, camera, view.width, view.height);
  const bl = project(bottomLeft, camera, view.width, view.height);
  const rotation = Math.atan2(tr.y - tl.y, tr.x - tl.x);
  const ax = Math.cos(rotation);
  const ay = Math.sin(rotation);
  const centerU = 0.5 + selected.offsetU * PRINT_SHIFT;
  const centerV = 0.5 + selected.offsetV * PRINT_SHIFT;
  const halfU = PRINT_SIZE * scales.x * 0.5;
  const halfV = PRINT_SIZE * scales.y * 0.5;
  let minAlong = Infinity;
  let maxAlong = -Infinity;
  let minAcross = Infinity;
  let maxAcross = -Infinity;
  let seen = 0;
  part?.meshes.forEach((mesh) => {
    const position = mesh.geometry.attributes.position;
    const normals = mesh.geometry.attributes.normal;
    if (!position) return;
    const step = Math.max(1, Math.floor(position.count / 900));
    for (let index = 0; index < position.count; index += step) {
      if (normals) {
        worldNormal.fromBufferAttribute(normals, index).transformDirection(mesh.matrixWorld);
        const face = worldNormal.dot(surface.side);
        if (selected.side === 'outer' ? face < 0.25 : face > -0.25) continue;
      }
      worldPoint.fromBufferAttribute(position, index).applyMatrix4(mesh.matrixWorld);
      const deltaX = worldPoint.x - surface.center.x;
      const deltaY = worldPoint.y - surface.center.y;
      const deltaZ = worldPoint.z - surface.center.z;
      const u = (deltaX * surface.x.x + deltaY * surface.x.y + deltaZ * surface.x.z) / surface.spanX + 0.5;
      const v = (deltaX * surface.y.x + deltaY * surface.y.y + deltaZ * surface.y.z) / surface.spanY + 0.5;
      const du = u - centerU;
      const dv = v - centerV;
      const ru = du * cos + dv * sin;
      const rv = -du * sin + dv * cos;
      if (Math.abs(ru) > halfU || Math.abs(rv) > halfV) continue;
      const screen = project(worldPoint, camera, view.width, view.height);
      if (screen.behind) continue;
      const along = screen.x * ax + screen.y * ay;
      const across = screen.x * -ay + screen.y * ax;
      minAlong = Math.min(minAlong, along);
      maxAlong = Math.max(maxAlong, along);
      minAcross = Math.min(minAcross, across);
      maxAcross = Math.max(maxAcross, across);
      seen += 1;
    }
  });
  const fitted = seen >= 8;
  const width = fitted ? maxAlong - minAlong : Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const height = fitted ? maxAcross - minAcross : Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const centerAlong = fitted ? (minAlong + maxAlong) * 0.5 : 0;
  const centerAcross = fitted ? (minAcross + maxAcross) * 0.5 : 0;
  const facing = surface.side.dot(camera.position.clone().sub(origin).normalize()) > 0.2;
  const sideFacing = selected.side === 'outer' ? facing : !facing;
  const behind = tl.behind || tr.behind || br.behind || bl.behind;
  story.gizmo.visible = sideFacing && !behind && width > 16 && height > 16;
  story.gizmo.x = fitted ? centerAlong * ax + centerAcross * -ay : (tl.x + br.x) * 0.5;
  story.gizmo.y = fitted ? centerAlong * ay + centerAcross * ax : (tl.y + br.y) * 0.5;
  story.gizmo.width = width;
  story.gizmo.height = height;
  story.gizmo.rotation = rotation;
  story.gizmo.rightX = Math.cos(story.gizmo.rotation) * width;
  story.gizmo.rightY = Math.sin(story.gizmo.rotation) * width;
  story.gizmo.downX = -Math.sin(story.gizmo.rotation) * height;
  story.gizmo.downY = Math.cos(story.gizmo.rotation) * height;
  story.gizmo.transform = `translate(-50%, -50%) rotate(${story.gizmo.rotation}rad)`;
}
