import * as THREE from 'three';
import {
  FEEL_MODES,
  LATTICE_COUNT,
  LATTICE_ORIGIN_X,
  LATTICE_ORIGIN_Y,
  LATTICE_ORIGIN_Z,
  LATTICE_SLICE,
  LATTICE_STEP,
  LATTICE_X,
  LATTICE_Y,
  LATTICE_Z,
  type FeelMode,
} from '../config/physics';
import type { ToyPart } from '../geometry/primitives';

export type ContactId = number | string;

interface ContactPoint {
  id: ContactId;
  point: THREE.Vector3;
  dir: THREE.Vector3;
  start: number;
  drag: THREE.Vector3;
  released: boolean;
  depth: number;
  falloff: Float32Array;
}

interface SkinnedPart {
  geometry: THREE.BufferGeometry;
  nodes: Uint16Array;
  weights: Float32Array;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

const CORNER_OFFSETS = [
  0,
  1,
  LATTICE_X,
  LATTICE_X + 1,
  LATTICE_SLICE,
  LATTICE_SLICE + 1,
  LATTICE_SLICE + LATTICE_X,
  LATTICE_SLICE + LATTICE_X + 1,
];

const LATTICE_REST = new Float32Array(LATTICE_COUNT * 3);
const LATTICE_INTERIOR = new Uint8Array(LATTICE_COUNT);

for (let z = 0; z < LATTICE_Z; z++) {
  for (let y = 0; y < LATTICE_Y; y++) {
    for (let x = 0; x < LATTICE_X; x++) {
      const idx = z * LATTICE_SLICE + y * LATTICE_X + x;
      LATTICE_REST[3 * idx] = LATTICE_ORIGIN_X + x * LATTICE_STEP;
      LATTICE_REST[3 * idx + 1] = LATTICE_ORIGIN_Y + y * LATTICE_STEP;
      LATTICE_REST[3 * idx + 2] = LATTICE_ORIGIN_Z + z * LATTICE_STEP;
      LATTICE_INTERIOR[idx] =
        x > 0 && y > 0 && z > 0 && x < LATTICE_X - 1 && y < LATTICE_Y - 1 && z < LATTICE_Z - 1
          ? 1
          : 0;
    }
  }
}

function skinPartGeometry(geometry: THREE.BufferGeometry): SkinnedPart {
  const rest = geometry.attributes.rest.array as Float32Array;
  const vertexCount = rest.length / 3;
  const nodes = new Uint16Array(vertexCount * 8);
  const weights = new Float32Array(vertexCount * 8);

  for (let v = 0; v < vertexCount; v++) {
    const i = v * 3;
    const gx = clamp((rest[i] - LATTICE_ORIGIN_X) / LATTICE_STEP, 0, LATTICE_X - 1.001);
    const gy = clamp((rest[i + 1] - LATTICE_ORIGIN_Y) / LATTICE_STEP, 0, LATTICE_Y - 1.001);
    const gz = clamp((rest[i + 2] - LATTICE_ORIGIN_Z) / LATTICE_STEP, 0, LATTICE_Z - 1.001);

    const ix = gx | 0;
    const iy = gy | 0;
    const iz = gz | 0;
    const baseNode = ix + iy * LATTICE_X + iz * LATTICE_SLICE;

    const fx = gx - ix;
    const fy = gy - iy;
    const fz = gz - iz;

    for (let c = 0; c < 8; c++) {
      nodes[v * 8 + c] = (baseNode + CORNER_OFFSETS[c]) * 3;
      weights[v * 8 + c] =
        (c & 1 ? fx : 1 - fx) * (c & 2 ? fy : 1 - fy) * (c & 4 ? fz : 1 - fz);
    }
  }

  (geometry.attributes.position as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
  (geometry.attributes.normal as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.2, 0), 5);

  return { geometry, nodes, weights };
}

export class SquishyRig {
  private readonly skinned: SkinnedPart[];
  private readonly pos = new Float32Array(LATTICE_COUNT * 3);
  private readonly velocity = new Float32Array(LATTICE_COUNT * 3);
  private readonly aim = new Float32Array(LATTICE_COUNT * 3);
  private readonly load = new Float32Array(LATTICE_COUNT);

  readonly contacts = new Map<ContactId, ContactPoint>();
  active = false;
  mood = 0;
  tension = 0;
  mode = 1;

  constructor(parts: readonly ToyPart[]) {
    this.skinned = parts.map((p) => skinPartGeometry(p.geometry));
  }

  clear(): void {
    this.contacts.clear();
    this.pos.fill(0);
    this.velocity.fill(0);
    this.active = false;
    this.mood = 0;
    this.tension = 0;
    this.apply();
  }

  begin(id: ContactId, point: THREE.Vector3, viewDir: THREE.Vector3, startTime: number): void {
    const dir = point
      .clone()
      .sub(new THREE.Vector3(0, 1.15, 0))
      .normalize()
      .multiplyScalar(0.59)
      .addScaledVector(viewDir, 0.55)
      .normalize();

    const falloff = new Float32Array(LATTICE_COUNT * 2);
    for (let i = 0; i < LATTICE_COUNT; i++) {
      const dx = LATTICE_REST[3 * i] - point.x;
      const dy = LATTICE_REST[3 * i + 1] - point.y;
      const dz = LATTICE_REST[3 * i + 2] - point.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      falloff[i * 2] = Math.exp(-distSq * 2.57);
      falloff[i * 2 + 1] = Math.exp(-distSq * 0.692);
    }

    this.contacts.set(id, {
      id,
      point,
      dir,
      start: startTime,
      drag: new THREE.Vector3(),
      released: false,
      depth: 0,
      falloff,
    });
    this.active = true;
  }

  move(id: ContactId, delta: THREE.Vector3): void {
    const contact = this.contacts.get(id);
    if (!contact) return;
    const len = delta.length();
    contact.drag
      .copy(delta)
      .multiplyScalar((1.59 * Math.tanh(len / 1.52)) / Math.max(1e-6, len));
  }

  end(id: ContactId): void {
    const contact = this.contacts.get(id);
    if (contact) contact.released = true;
  }

  private computeTargets(now: number, modeSpec: FeelMode): { mood: number; tension: number } {
    this.aim.fill(0);
    this.load.fill(0);
    let mood = 0;
    let tension = 0;

    for (const [id, contact] of this.contacts) {
      if (contact.released && now - contact.start > 0.112) {
        this.contacts.delete(id);
      }
    }

    let pinchStrain = 0;
    let axisX = 0;
    let axisY = 0;
    let axisZ = 0;
    const pinchOffsets = new Map<ContactPoint, number>();

    if (this.contacts.size === 2) {
      const [first, second] = this.contacts.values();
      const span = first.point.clone().sub(second.point);
      const dist = Math.max(1.25, span.length());
      span.normalize();
      axisX = span.x;
      axisY = span.y;
      axisZ = span.z;

      const relativeDrag = first.drag.clone().sub(second.drag).dot(span);
      pinchStrain = clamp(relativeDrag / dist, -0.48, 0.48);
      pinchOffsets.set(first, relativeDrag * 0.38);
      pinchOffsets.set(second, -0.38 * relativeDrag);
    }

    const pinchBlend = Math.min(1, Math.abs(pinchStrain) * 3.7);

    for (const [, contact] of this.contacts) {
      const elapsed = Math.max(0, now - contact.start);
      const dragMag = contact.drag.length();
      const ramp = Math.min(1, elapsed * 30 + 0.27);
      const pressDepth =
        modeSpec.press *
        ramp *
        (1 - 0.48 * pinchBlend) *
        (1 - 0.67 * Math.min(1, dragMag * 1.35)) *
        (0.93 + 0.15 * Math.min(1, elapsed * 2));
      const squashFactor =
        ramp * (0.114 - 0.059 * Math.min(dragMag, 1)) * (1 - 0.79 * pinchBlend);

      const { x: px, y: py, z: pz } = contact.point;
      const { x: dx, y: dy, z: dz } = contact.dir;
      const axialOffset = pinchOffsets.get(contact) || 0;
      const moveX = contact.drag.x - axialOffset * axisX;
      const moveY = contact.drag.y - axialOffset * axisY;
      const moveZ = contact.drag.z - axialOffset * axisZ;

      mood = Math.max(mood, ramp);
      tension = Math.max(tension, dragMag * 0.71);

      for (let i = 0; i < LATTICE_COUNT; i++) {
        const idx = i * 3;
        const rx = LATTICE_REST[idx];
        const ry = LATTICE_REST[idx + 1];
        const rz = LATTICE_REST[idx + 2];

        const fNear = contact.falloff[i * 2];
        const fWide = contact.falloff[i * 2 + 1];
        const dent = pressDepth * fNear;
        const rim = (fWide - fNear) * pressDepth * 0.335;
        const proj = (rx - px) * dx + (ry - py) * dy + (rz - pz) * dz;
        const normalPush = dent + rim * proj;
        const dragWeight = fWide * 0.811 + fNear * 0.151 + 0.038;
        const bulge = (1 + fWide) * squashFactor;

        this.aim[idx] += moveX * dragWeight - normalPush * dx + (rx - px) * rim + rx * bulge * 0.54;
        this.aim[idx + 1] +=
          moveY * dragWeight - normalPush * dy + (ry - py) * rim - ry * bulge * 0.86 - 0.066 * fWide;
        this.aim[idx + 2] +=
          moveZ * dragWeight - normalPush * dz + (rz - pz) * rim + rz * bulge * 0.54;
        this.load[i] += fWide;
      }
    }

    for (let i = 0; i < LATTICE_COUNT; i++) {
      const idx = i * 3;
      if (pinchStrain !== 0) {
        const lateral = -0.265 * pinchStrain;
        const axial =
          (LATTICE_REST[idx] * axisX +
            (LATTICE_REST[idx + 1] - 1.04) * axisY +
            LATTICE_REST[idx + 2] * axisZ) *
          (0.803 * pinchStrain - lateral);
        this.aim[idx] += axial * axisX + lateral * LATTICE_REST[idx];
        this.aim[idx + 1] += axial * axisY + lateral * LATTICE_REST[idx + 1];
        this.aim[idx + 2] += axial * axisZ + lateral * LATTICE_REST[idx + 2];
      }

      const norm =
        1 /
        (1 +
          0.67 * Math.max(0, this.load[i] - 0.92) +
          0.165 * Math.max(0, this.contacts.size - 1));
      this.aim[idx] *= norm;
      this.aim[idx + 1] = Math.max(
        this.aim[idx + 1] * norm,
        -Math.max(0, LATTICE_REST[idx + 1]) * 0.88,
      );
      this.aim[idx + 2] *= norm;
    }

    return { mood, tension };
  }

  step(dt: number, now: number): void {
    if (!this.active) return;

    const modeSpec = FEEL_MODES[this.mode];
    const { mood: targetMood, tension: targetTension } = this.computeTargets(now, modeSpec);
    const substeps = Math.max(1, Math.ceil(dt * 120));
    const h = dt / substeps;

    const pos = this.pos;
    const vel = this.velocity;
    const aim = this.aim;
    const hasContacts = this.contacts.size > 0;
    let maxEnergy = 0;

    for (let s = 0; s < substeps; s++) {
      for (let i = 0; i < LATTICE_COUNT; i++) {
        const contactWeight = hasContacts ? Math.min(1, this.load[i] * 2.8 + 0.42) : 0;
        const baseK = modeSpec.k * (1.08 - 0.068 * LATTICE_REST[3 * i + 1]);
        const omega = baseK + (41 - baseK) * contactWeight;
        const omegaSq = omega * omega;
        const damp = 2 * omega * (modeSpec.damping + (0.773 - modeSpec.damping) * contactWeight);
        const coupling = (this.mode === 0 ? 13 : 44) + 73 * contactWeight;

        for (let a = i * 3; a < i * 3 + 3; a++) {
          const cur = pos[a];
          const laplacian = LATTICE_INTERIOR[i]
            ? pos[a - 3] +
              pos[a + 3] +
              pos[a - 3 * LATTICE_X] +
              pos[a + 3 * LATTICE_X] +
              pos[a - LATTICE_SLICE * 3] +
              pos[a + LATTICE_SLICE * 3] -
              6 * cur
            : 0;
          vel[a] += ((aim[a] - cur) * omegaSq + laplacian * coupling - damp * vel[a]) * h;
        }
      }

      for (let j = 0; j < pos.length; j++) {
        pos[j] += vel[j] * h;
        if (s === substeps - 1) {
          maxEnergy = Math.max(maxEnergy, Math.abs(pos[j]), Math.abs(vel[j]) * 0.16);
        }
      }
    }

    const alpha = 1 - Math.exp(-dt * (hasContacts ? 30 : Math.max(4, modeSpec.k * 1.26)));
    this.mood += (targetMood - this.mood) * alpha;
    this.tension += (targetTension - this.tension) * alpha;

    if (!hasContacts && maxEnergy < 0.0015 && this.mood < 0.008) {
      this.clear();
      return;
    }

    this.apply();
  }

  apply(): void {
    const pos = this.pos;
    for (const { geometry, weights, nodes } of this.skinned) {
      const rest = geometry.attributes.rest.array as Float32Array;
      const out = geometry.attributes.position.array as Float32Array;

      for (let i = 0, wIdx = 0; i < rest.length; i += 3) {
        let x = rest[i];
        let y = rest[i + 1];
        let z = rest[i + 2];
        for (let c = 0; c < 8; c++, wIdx++) {
          const nodeOffset = nodes[wIdx];
          const weight = weights[wIdx];
          x += weight * pos[nodeOffset];
          y += weight * pos[nodeOffset + 1];
          z += weight * pos[nodeOffset + 2];
        }
        out[i] = x;
        out[i + 1] = Math.max(0.003, y);
        out[i + 2] = z;
      }

      geometry.attributes.position.needsUpdate = true;
      geometry.computeVertexNormals();
    }
  }
}
