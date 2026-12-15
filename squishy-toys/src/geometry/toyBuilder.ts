import * as THREE from 'three';
import { TOY_SPECS } from '../config/toys';
import {
  TAU,
  bakeAnalyticalAO,
  createCharmShape,
  createCurvedTube,
  createSuperellipsoid,
  type SuperellipsoidOptions,
  type ToyPart,
  type Vec3Tuple,
} from './primitives';

export function buildToyParts(modelId: number): ToyPart[] {
  const { body, accent } = TOY_SPECS[modelId];
  const parts: ToyPart[] = [];

  const pushPart = (
    geometry: THREE.BufferGeometry,
    color: string,
    paint = 0,
    shadow: ToyPart['shadow'] = null,
  ): void => {
    parts.push({ geometry, color, paint, shadow });
  };

  const addEllipsoid = (
    center: Vec3Tuple,
    radii: Vec3Tuple,
    color: string,
    paint = 0,
    options: SuperellipsoidOptions = {},
  ): void => {
    const ao = options.ao ?? 0.17;
    pushPart(
      createSuperellipsoid(center, radii, options),
      color,
      paint,
      ao ? [center[0], center[1], center[2], radii[0], radii[1], radii[2], ao] : null,
    );
  };

  const addBody = (rx: number, height: number, rz: number, yOffset = 0): void => {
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

  const mirror = (fn: (side: -1 | 1) => void): void => {
    fn(-1);
    fn(1);
  };

  if (modelId === 0) {
    // 奶油橘猫 (Cream Orange Cat)
    addBody(1.637, 2.25, 1.335);
    mirror((side) => {
      // Cat ears
      addEllipsoid([side * 0.981, 1.962, 0.075], [0.474, 0.628, 0.39], accent, 2, {
        taper: 0.475,
        power: 0.945,
        lean: side * 0.167,
        rot: [-0.096, 0, 0],
        segments: 64,
        bands: 44,
        ao: 0.11,
      });
      // Front paws
      addEllipsoid([side * 0.807, 0.301, 1.068], [0.363, 0.302, 0.435], '#fff9ed', 3, {
        rot: [0.095, 0.16 * side, -0.12 * side],
        power: 0.94,
        ao: 0.23,
      });
    });
    // Curled tail
    pushPart(
      createCurvedTube(
        [
          [1.04, 0.4, -0.42],
          [1.5, 0.265, -0.4],
          [1.85, 0.39, -0.47],
          [2.005, 0.726, -0.61],
          [1.918, 1.029, -0.625],
          [1.761, 1.115, -0.573],
        ],
        0.23,
      ),
      accent,
      4,
    );
  } else if (modelId === 1) {
    // 草莓兔 (Strawberry Bunny)
    addBody(1.418, 2.145, 1.23);
    mirror((side) => {
      // Long bunny ears
      addEllipsoid([side * 0.564, 2.356, -0.055], [0.353, 0.82, 0.298], body, 5, {
        lean: 0.156 * side,
        power: 0.94,
        rot: [0, 0, -side * 0.075],
        segments: 56,
        bands: 48,
      });
      // Paws
      addEllipsoid([side * 0.8, 0.318, 0.937], [0.302, 0.322, 0.375], '#fff3ed', 3, {
        rot: [0.16, 0.24 * side, -0.12 * side],
      });
    });
    // Strawberry hat on head
    addEllipsoid([0, 2.124, 0.42], [0.344, 0.365, 0.303], '#ff465c', 6, {
      taper: -0.21,
      rot: [-0.11, 0.04, -0.18],
      segments: 54,
      bands: 42,
    });
    // 5 calyx leaves
    for (let i = 0; i < 5; i++) {
      const angle = (TAU * i) / 5;
      addEllipsoid(
        [0.05 + Math.sin(angle) * 0.148, 2.46, 0.408 + Math.cos(angle) * 0.142],
        [0.098, 0.052, 0.192],
        '#94d85e',
        0,
        {
          rot: [0.35 * Math.cos(angle), angle, 0.15 * Math.sin(angle)],
          segments: 20,
          bands: 11,
          ao: 0.09,
        },
      );
    }
    // Strawberry stem
    addEllipsoid([0.065, 2.518, 0.38], [0.044, 0.101, 0.055], '#75bf56', 0, {
      lean: 0.03,
      segments: 20,
      bands: 12,
    });
    // Fluffy round tail
    addEllipsoid([0, 0.532, -1.112], [0.414, 0.393, 0.4], '#fffcf4');
  } else if (modelId === 2) {
    // 蛋黄鸭 (Egg Yolk Duck)
    addBody(1.514, 2.265, 1.27);
    mirror((side) => {
      // Wings
      addEllipsoid([side * 1.409, 0.758, 0.238], [0.312, 0.466, 0.479], '#ffd254', 0, {
        rot: [-0.37, -0.18 * side, side * 0.41],
      });
      // Webbed feet
      addEllipsoid([side * 0.647, 0.144, 1.014], [0.315, 0.146, 0.357], accent, 0, {
        rot: [0.07, 0.12 * side, 0],
      });
    });
    // Lower and upper beak
    addEllipsoid([0, 0.931, 1.318], [0.29, 0.124, 0.14], '#fc802a', 0, { ao: 0.13 });
    addEllipsoid([0, 1.045, 1.31], [0.364, 0.144, 0.233], '#ff9b35', 7, { power: 0.91, ao: 0.1 });
    // Head feather tufts
    addEllipsoid([-0.084, 2.267, -0.08], [0.166, 0.304, 0.169], '#ffcd34', 0, { lean: -0.162 });
    addEllipsoid([0.128, 2.232, -0.053], [0.121, 0.241, 0.132], '#ffcf40', 0, { lean: 0.119 });
  } else if (modelId === 3) {
    // 薄荷龙 (Mint Dino)
    addBody(1.539, 2.3, 1.266);
    // 6 back spikes
    for (let i = 0; i < 6; i++) {
      const angle = 0.075 + i * 0.435;
      addEllipsoid(
        [0, 1.017 + Math.cos(angle) * 1.251, -Math.sin(angle) * 1.33],
        [0.185, 0.388 - i * 0.021, 0.294],
        '#ffdb60',
        0,
        {
          power: 0.96,
          taper: 0.34,
          rot: [-angle, 0, 0.12],
          segments: 30,
          bands: 24,
        },
      );
    }
    mirror((side) => {
      // Little arms
      addEllipsoid([side * 1.081, 0.407, 0.889], [0.28, 0.405, 0.333], body, 0, {
        rot: [-0.32, -0.21 * side, side * 0.52],
      });
      // Feet
      addEllipsoid([side * 0.628, 0.224, 1.088], [0.288, 0.22, 0.302], '#a4edca', 3);
    });
    // Stubby dino tail
    addEllipsoid([1.44, 0.289, -0.55], [0.587, 0.28, 0.418], body, 0, {
      taper: 0.21,
      lean: 0.116,
      rot: [0, -0.34, 0],
    });
  } else if (modelId === 4) {
    // 芋泥章鱼 (Taro Octopus)
    addEllipsoid([0, 1.343, 0], [1.399, 1.118, 1.215], body, 1, {
      top: 1.03,
      power: 0.962,
      taper: 0.048,
      segments: 168,
      bands: 96,
      ao: 0.22,
    });
    // 8 tentacles
    for (let i = 0; i < 8; i++) {
      const angle = (TAU * (i + 0.5)) / 8;
      addEllipsoid(
        [Math.sin(angle) * 1.139, 0.362, Math.cos(angle) * 1.008],
        [0.456, 0.363, 0.61],
        body,
        0,
        {
          rot: [-0.024, angle, 0],
          segments: 44,
          bands: 25,
        },
      );
    }
    // Star hairpin
    pushPart(
      createCharmShape('star', [0.869, 2.164, 0.505], 0.367, [0.01, 0.448, -0.242]),
      '#ffda54',
      8,
      [0.86, 2.15, 0.5, 0.302, 0.278, 0.154, 0.21],
    );
  } else if (modelId === 5) {
    // 甜心少女 (Sweetheart Anime Figurine - stylized clothed curvy silhouette)
    // Soft flared pastel skirt base resting flat on the stage
    addEllipsoid([0, 0.34, 0.0], [1.02, 0.35, 0.88], '#ff9bb5', 0, {
      power: 0.88,
      top: 1.05,
      taper: 0.28,
      segments: 96,
      bands: 44,
      ao: 0.22,
    });
    // Waist ribbon belt
    addEllipsoid([0, 0.65, 0.02], [0.68, 0.14, 0.56], accent, 0, {
      power: 0.9,
      segments: 56,
      bands: 24,
      ao: 0.14,
    });
    // Fitted cream knit upper torso with subtle V-neck skin transition
    addEllipsoid([0, 1.06, -0.02], [0.68, 0.52, 0.54], '#fff8f2', 9, {
      power: 0.94,
      taper: -0.14,
      segments: 96,
      bands: 56,
      ao: 0.2,
    });
    // Prominent curvy bust in matching soft knit top
    mirror((side) => {
      addEllipsoid([side * 0.35, 1.15, 0.44], [0.42, 0.39, 0.43], '#fff8f2', 10, {
        power: 0.94,
        top: 0.92,
        rot: [0.18, side * 0.22, -side * 0.08],
        segments: 72,
        bands: 48,
        ao: 0.16,
      });
    });
    // Knit sleeves & cute rounded hands
    mirror((side) => {
      addEllipsoid([side * 0.84, 1.18, 0.02], [0.24, 0.44, 0.24], '#fff8f2', 10, {
        rot: [0.16, 0, side * 0.26],
        power: 0.94,
        segments: 44,
        bands: 30,
        ao: 0.14,
      });
      addEllipsoid([side * 0.86, 0.72, 0.34], [0.2, 0.36, 0.21], '#fff8f2', 10, {
        rot: [-0.62, side * 0.25, -side * 0.38],
        power: 0.95,
        segments: 40,
        bands: 26,
        ao: 0.12,
      });
      addEllipsoid([side * 0.64, 0.56, 0.64], [0.16, 0.14, 0.18], body, 0, {
        power: 0.92,
        segments: 32,
        bands: 22,
        ao: 0.1,
      });
    });
    // Delicate pearl necklace pendant
    addEllipsoid([0, 1.44, 0.54], [0.065, 0.065, 0.05], '#ffdf77', 0, {
      segments: 20,
      bands: 14,
      ao: 0.05,
    });
    // Neck
    addEllipsoid([0, 1.6, 0.0], [0.24, 0.22, 0.23], body, 0, {
      power: 0.95,
      segments: 36,
      bands: 20,
      ao: 0.18,
    });
    // Expressive anime head (paint = 1 renders dynamic face, eyes, blink & blush)
    addEllipsoid([0, 2.2, 0.06], [0.84, 0.72, 0.78], body, 1, {
      power: 0.93,
      top: 0.96,
      taper: 0.06,
      segments: 144,
      bands: 88,
      ao: 0.22,
    });
    // Ears & pearl drop earrings
    mirror((side) => {
      addEllipsoid([side * 0.8, 2.12, 0.02], [0.14, 0.19, 0.12], '#ffe0ce', 0, {
        rot: [0, 0, -side * 0.14],
        segments: 24,
        bands: 18,
        ao: 0.1,
      });
      addEllipsoid([side * 0.83, 1.91, 0.05], [0.06, 0.085, 0.06], '#fffdf7', 0, {
        segments: 20,
        bands: 14,
        ao: 0.06,
      });
    });
    // Hair dome & back volume
    addEllipsoid([0, 2.34, -0.08], [0.93, 0.78, 0.86], '#5b342e', 0, {
      power: 0.93,
      top: 0.94,
      taper: 0.06,
      segments: 96,
      bands: 56,
      ao: 0.18,
    });
    addEllipsoid([0, 1.72, -0.52], [0.76, 0.62, 0.42], '#522d28', 0, {
      taper: -0.15,
      power: 0.92,
      segments: 56,
      bands: 36,
      ao: 0.14,
    });
    // Flowing low side ponytail
    pushPart(
      createCurvedTube(
        [
          [0.36, 2.1, -0.68],
          [0.76, 1.88, -0.74],
          [1.06, 1.5, -0.64],
          [1.18, 1.02, -0.46],
          [1.08, 0.62, -0.32],
        ],
        0.29,
      ),
      '#5b342e',
      0,
    );
    // Airy front bangs & face-framing side locks
    addEllipsoid([0, 2.68, 0.62], [0.38, 0.25, 0.28], '#5b342e', 0, {
      rot: [0.32, 0, 0],
      power: 0.92,
      segments: 44,
      bands: 28,
      ao: 0.12,
    });
    mirror((side) => {
      addEllipsoid([side * 0.44, 2.61, 0.56], [0.36, 0.26, 0.3], '#5b342e', 0, {
        rot: [0.24, side * 0.32, -side * 0.36],
        power: 0.92,
        segments: 44,
        bands: 28,
        ao: 0.12,
      });
      addEllipsoid([side * 0.74, 2.04, 0.44], [0.19, 0.52, 0.22], '#5b342e', 0, {
        lean: -side * 0.1,
        taper: 0.28,
        rot: [0.08, side * 0.25, side * 0.12],
        power: 0.92,
        segments: 36,
        bands: 28,
        ao: 0.11,
      });
    });
    // Pastel pink ribbon hair bow
    mirror((side) => {
      addEllipsoid([0.58 + side * 0.17, 2.88 + side * 0.04, 0.22], [0.19, 0.13, 0.11], accent, 0, {
        rot: [0.1, 0.35, -0.25 + side * 0.3],
        segments: 28,
        bands: 20,
        ao: 0.08,
      });
    });
    addEllipsoid([0.58, 2.88, 0.25], [0.085, 0.085, 0.085], '#ff5e82', 0, {
      segments: 20,
      bands: 14,
      ao: 0.05,
    });
  }

  bakeAnalyticalAO(parts);
  return parts;
}
