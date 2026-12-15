import * as THREE from 'three';
import {
  createSuperellipsoid,
  type SuperellipsoidOptions,
  type ToyPart,
  type Vec3Tuple,
} from '../primitives';

export interface PartBuilderContext {
  body: string;
  accent: string;
  pushPart(
    geometry: THREE.BufferGeometry,
    color: string,
    paint?: number,
    shadow?: ToyPart['shadow'],
  ): void;
  addEllipsoid(
    center: Vec3Tuple,
    radii: Vec3Tuple,
    color: string,
    paint?: number,
    options?: SuperellipsoidOptions,
  ): void;
  addBody(rx: number, height: number, rz: number, yOffset?: number): void;
  mirror(fn: (side: -1 | 1) => void): void;
}

export function createPartBuilderContext(
  body: string,
  accent: string,
  parts: ToyPart[],
): PartBuilderContext {
  const pushPart: PartBuilderContext['pushPart'] = (
    geometry,
    color,
    paint = 0,
    shadow = null,
  ) => {
    parts.push({ geometry, color, paint, shadow });
  };

  const addEllipsoid: PartBuilderContext['addEllipsoid'] = (
    center,
    radii,
    color,
    paint = 0,
    options = {},
  ) => {
    const ao = options.ao ?? 0.17;
    pushPart(
      createSuperellipsoid(center, radii, options),
      color,
      paint,
      ao ? [center[0], center[1], center[2], radii[0], radii[1], radii[2], ao] : null,
    );
  };

  const addBody: PartBuilderContext['addBody'] = (rx, height, rz, yOffset = 0) => {
    const bottomHeight = height * 0.418;
    addEllipsoid([0, bottomHeight + yOffset, 0], [rx, bottomHeight, rz], body, 1, {
      power: 0.91,
      top: (height - bottomHeight) / bottomHeight,
      taper: 0.144,
      segments: 168,
      bands: 100,
      ao: 0.24,
    });
  };

  const mirror: PartBuilderContext['mirror'] = (fn) => {
    fn(-1);
    fn(1);
  };

  return { body, accent, pushPart, addEllipsoid, addBody, mirror };
}
