import type { BlobSeed } from './liquidGlassConfig';

export type BlobBody = {
  baseX: number;
  baseY: number;
  baseZ: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  baseRadius: number;
  phase: number;
};

const STIFFNESS = 1.15;
const DAMPING = 3.15;
const ATTRACT = 0.72;
const RANGE = 1.25;
const MAX_SPEED = 0.34;

export function createBlobs(seeds: BlobSeed[]): BlobBody[] {
  return seeds.map((seed) => ({
    baseX: seed.x,
    baseY: seed.y,
    baseZ: seed.z,
    x: seed.x,
    y: seed.y,
    z: seed.z,
    vx: 0,
    vy: 0,
    vz: 0,
    radius: seed.r,
    baseRadius: seed.r,
    phase: seed.phase,
  }));
}

export function resetBlobs(blobs: BlobBody[], seeds: BlobSeed[]) {
  seeds.forEach((seed, index) => {
    const blob = blobs[index];
    blob.baseX = seed.x;
    blob.baseY = seed.y;
    blob.baseZ = seed.z;
    blob.x = seed.x;
    blob.y = seed.y;
    blob.z = seed.z;
    blob.vx = 0;
    blob.vy = 0;
    blob.vz = 0;
    blob.radius = seed.r;
    blob.baseRadius = seed.r;
    blob.phase = seed.phase;
  });
}

export function impulseBlobs(
  blobs: BlobBody[],
  x: number,
  y: number,
  reduced: boolean,
) {
  const gain = reduced ? 0.12 : 0.38;
  for (const blob of blobs) {
    const dx = blob.x - x;
    const dy = blob.y - y;
    const dist = Math.hypot(dx, dy);
    const kick = Math.exp(-dist * 1.15) * gain;
    const inv = 1 / (dist + 0.08);
    blob.vx += dx * inv * kick;
    blob.vy += dy * inv * kick;
    blob.vz += kick * 0.1;
  }
}

type SimInput = {
  blobs: BlobBody[];
  dt: number;
  time: number;
  mouseX: number;
  mouseY: number;
  pointerActive: number;
  reduced: boolean;
  viewHalfX: number;
  viewHalfY: number;
};

export function simulateBlobs({
  blobs,
  dt,
  time,
  mouseX,
  mouseY,
  pointerActive,
  reduced,
  viewHalfX,
  viewHalfY,
}: SimInput) {
  const flow = reduced ? 0.15 : 1;
  const attract = reduced ? 0.2 : ATTRACT;

  for (const blob of blobs) {
    const pace = 0.15 + (blob.phase % 1.4) * 0.035;
    const rise = Math.sin(time * pace + blob.phase);
    const sway = Math.cos(time * pace * 0.72 + blob.phase * 1.37);
    const travelY = (blob.baseRadius > 0.4 ? 0.92 : 0.68) * flow;
    const travelX = (blob.baseRadius > 0.4 ? 0.28 : 0.42) * flow;

    const restX = blob.baseX + sway * travelX;
    const restY = blob.baseY + rise * travelY;
    const restZ = blob.baseZ + Math.sin(time * pace * 0.84 + blob.phase * 0.6) * 0.2 * flow;
    blob.radius = blob.baseRadius * (1 + Math.sin(time * 0.21 + blob.phase) * 0.06 * flow);

    const dx = mouseX - blob.x;
    const dy = mouseY - blob.y;
    const dist = Math.hypot(dx, dy);
    const influence = pointerActive * Math.exp(-(dist * dist) / (RANGE * RANGE));

    let ax = (restX - blob.x) * STIFFNESS + dx * attract * influence;
    let ay = (restY - blob.y) * STIFFNESS + dy * attract * influence;
    let az = (restZ - blob.z) * STIFFNESS + influence * 0.08;

    for (const other of blobs) {
      if (other === blob) continue;
      const ox = blob.x - other.x;
      const oy = blob.y - other.y;
      const oz = blob.z - other.z;
      const gap = Math.hypot(ox, oy, oz);
      const minDist = (blob.baseRadius + other.baseRadius) * 0.42;
      if (gap < minDist && gap > 0.0001) {
        const push = (minDist - gap) / minDist;
        ax += (ox / gap) * push * 1.4;
        ay += (oy / gap) * push * 1.4;
        az += (oz / gap) * push * 0.6;
      }
    }

    const limitX = Math.max(viewHalfX - blob.radius * 0.15, blob.radius);
    const limitY = Math.max(viewHalfY - blob.radius * 0.15, blob.radius);
    if (blob.x > limitX) ax += (limitX - blob.x) * 5;
    if (blob.x < -limitX) ax += (-limitX - blob.x) * 5;
    if (blob.y > limitY) ay += (limitY - blob.y) * 5;
    if (blob.y < -limitY) ay += (-limitY - blob.y) * 5;
    if (blob.z > 1.35) az += (1.35 - blob.z) * 6;
    if (blob.z < -1.15) az += (-1.15 - blob.z) * 6;

    blob.vx += ax * dt;
    blob.vy += ay * dt;
    blob.vz += az * dt;

    const damp = Math.exp(-DAMPING * dt);
    blob.vx *= damp;
    blob.vy *= damp;
    blob.vz *= damp;

    const speed = Math.hypot(blob.vx, blob.vy, blob.vz);
    if (speed > MAX_SPEED) {
      const scale = MAX_SPEED / speed;
      blob.vx *= scale;
      blob.vy *= scale;
      blob.vz *= scale;
    }

    blob.x += blob.vx * dt;
    blob.y += blob.vy * dt;
    blob.z += blob.vz * dt;
  }
}

export function blobBounds(blobs: BlobBody[]) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const blob of blobs) {
    minX = Math.min(minX, blob.x - blob.radius);
    minY = Math.min(minY, blob.y - blob.radius);
    minZ = Math.min(minZ, blob.z - blob.radius);
    maxX = Math.max(maxX, blob.x + blob.radius);
    maxY = Math.max(maxY, blob.y + blob.radius);
    maxZ = Math.max(maxZ, blob.z + blob.radius);
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const radius = Math.hypot(maxX - cx, maxY - cy, maxZ - cz) + 1.15;
  return { cx, cy, cz, radius };
}
