import * as THREE from 'three';

export const TAU = Math.PI * 2;

export type Vec3Tuple = readonly [number, number, number];

export interface SuperellipsoidOptions {
  power?: number;
  top?: number;
  lean?: number;
  taper?: number;
  rot?: Vec3Tuple;
  segments?: number;
  bands?: number;
  ao?: number;
}

export interface ToyPart {
  geometry: THREE.BufferGeometry;
  color: string;
  paint: number;
  shadow: readonly [number, number, number, number, number, number, number] | null;
}

const signedPow = (value: number, power: number): number =>
  Math.sign(value) * Math.pow(Math.abs(value), power);

export function createParametricSphere(
  segments: number,
  bands: number,
  sample: (ux: number, uy: number, uz: number, phi: number, cosLat: number) => [number, number, number],
): THREE.BufferGeometry {
  const positions: number[] = [];
  const units: number[] = [];
  const indices: number[] = [];

  for (let band = 0; band <= bands; band++) {
    const uy = Math.sin((band / bands - 0.5) * Math.PI);
    const cosLat = Math.cos((band / bands - 0.5) * Math.PI);
    for (let seg = 0; seg < segments; seg++) {
      const phi = (TAU * seg) / segments;
      const ux = cosLat * Math.sin(phi);
      const uz = cosLat * Math.cos(phi);
      const point = sample(ux, uy, uz, phi, cosLat);
      positions.push(point[0], point[1], point[2]);
      units.push(ux, uy, uz);

      const cur = band * segments + seg;
      const next = band * segments + ((seg + 1) % segments);
      if (band < bands) {
        if (band > 0) indices.push(cur, next, next + segments);
        if (band < bands - 1) indices.push(cur, next + segments, cur + segments);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('rest', geometry.attributes.position.clone());
  geometry.setAttribute('unit', new THREE.Float32BufferAttribute(units, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createSuperellipsoid(
  center: Vec3Tuple,
  radii: Vec3Tuple,
  options: SuperellipsoidOptions = {},
): THREE.BufferGeometry {
  const {
    power = 1,
    top = 1,
    lean = 0,
    taper = 0,
    rot = [0, 0, 0],
    segments = 40,
    bands = 25,
  } = options;

  const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  const tmp = new THREE.Vector3();

  return createParametricSphere(segments, bands, (ux, uy, uz) => {
    const radialScale = 1 - uy * taper;
    tmp.set(
      signedPow(ux, power) * radii[0] * radialScale + lean * uy,
      signedPow(uy, power) * radii[1] * (uy > 0 ? top : 1),
      signedPow(uz, power) * radii[2] * radialScale,
    );
    tmp.applyQuaternion(quat);
    return [center[0] + tmp.x, center[1] + tmp.y, center[2] + tmp.z];
  });
}

export function createCharmShape(
  kind: 'star' | 'heart',
  center: Vec3Tuple,
  scale: number,
  rot: Vec3Tuple,
): THREE.BufferGeometry {
  const quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  const tmp = new THREE.Vector3();

  return createParametricSphere(76, 28, (_ux, uy, _uz, phi, cosLat) => {
    const radial = Math.pow(cosLat, 0.62);
    const wave = kind === 'star' ? 0.846 + 0.164 * Math.cos(5 * phi) : 1;
    let px = radial * Math.sin(phi) * wave;
    let py = radial * Math.cos(phi) * wave;

    if (kind === 'heart') {
      px = radial * Math.sin(phi) * (0.94 + 0.26 * Math.cos(phi));
      py = radial * (0.94 * Math.cos(phi) - 0.38 * Math.pow(Math.max(0, Math.cos(phi)), 14) + 0.1);
    }

    tmp.set(px * scale, py * scale, -signedPow(uy, 0.83) * scale * 0.397);
    tmp.applyQuaternion(quat);
    return [center[0] + tmp.x, center[1] + tmp.y, center[2] + tmp.z];
  });
}

export function createCurvedTube(points: readonly Vec3Tuple[], radius: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  const bands = 56;
  const segments = 28;
  const frames = curve.computeFrenetFrames(bands, false);

  return createParametricSphere(segments, bands, (_ux, uy, _uz, phi, cosLat) => {
    const t = Math.acos(-uy) / Math.PI;
    const frameIdx = Math.round(t * bands);
    const r = radius * (1 - 0.24 * t) * Math.pow(cosLat, 0.31);
    const pt = curve.getPointAt(t);
    pt.addScaledVector(frames.normals[frameIdx], Math.cos(phi) * r);
    pt.addScaledVector(frames.binormals[frameIdx], Math.sin(phi) * r);
    return [pt.x, pt.y, pt.z];
  });
}

export function bakeAnalyticalAO(parts: readonly ToyPart[]): void {
  for (const part of parts) {
    const rest = part.geometry.attributes.rest.array as Float32Array;
    const ao = new Float32Array(rest.length / 3).fill(1);

    for (const occluder of parts) {
      if (occluder === part || !occluder.shadow) continue;
      const [cx, cy, cz, rx, ry, rz, strength] = occluder.shadow;
      for (let i = 0; i < ao.length; i++) {
        const idx = i * 3;
        const distSq =
          ((rest[idx] - cx) / rx) ** 2 +
          ((rest[idx + 1] - cy) / ry) ** 2 +
          ((rest[idx + 2] - cz) / rz) ** 2;
        if (distSq <= 3.6) {
          ao[i] *= 1 - strength * Math.exp(-Math.max(0, distSq - 0.89) * 2.2);
        }
      }
    }

    part.geometry.setAttribute('ao', new THREE.BufferAttribute(ao, 1));
  }
}
