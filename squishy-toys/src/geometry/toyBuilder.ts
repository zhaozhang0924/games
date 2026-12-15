import { getToySpecByModelId } from '../config/toys';
import {
  TAU,
  bakeAnalyticalAO,
  createCharmShape,
  createCurvedTube,
  type ToyPart,
} from './primitives';
import { buildAnimeCharacter } from './characters/anime';
import { buildCityCharacter } from './characters/cities';
import { createPartBuilderContext } from './characters/helpers';
import { buildMascotCharacter } from './characters/mascots';

export function buildToyParts(modelId: number): ToyPart[] {
  const { body, accent } = getToySpecByModelId(modelId);
  const parts: ToyPart[] = [];
  const ctx = createPartBuilderContext(body, accent, parts);
  const { pushPart, addEllipsoid, addBody, mirror } = ctx;

  if (modelId === 0) {
    // 奶油橘猫 (Cream Orange Cat)
    addBody(1.637, 2.25, 1.335);
    mirror((side) => {
      addEllipsoid([side * 0.981, 1.962, 0.075], [0.474, 0.628, 0.39], accent, 2, {
        taper: 0.475,
        power: 0.945,
        lean: side * 0.167,
        rot: [-0.096, 0, 0],
        segments: 64,
        bands: 44,
        ao: 0.11,
      });
      addEllipsoid([side * 0.807, 0.301, 1.068], [0.363, 0.302, 0.435], '#fff9ed', 3, {
        rot: [0.095, 0.16 * side, -0.12 * side],
        power: 0.94,
        ao: 0.23,
      });
    });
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
      addEllipsoid([side * 0.564, 2.356, -0.055], [0.353, 0.82, 0.298], body, 5, {
        lean: 0.156 * side,
        power: 0.94,
        rot: [0, 0, -side * 0.075],
        segments: 56,
        bands: 48,
      });
      addEllipsoid([side * 0.8, 0.318, 0.937], [0.302, 0.322, 0.375], '#fff3ed', 3, {
        rot: [0.16, 0.24 * side, -0.12 * side],
      });
    });
    addEllipsoid([0, 2.124, 0.42], [0.344, 0.365, 0.303], '#ff465c', 6, {
      taper: -0.21,
      rot: [-0.11, 0.04, -0.18],
      segments: 54,
      bands: 42,
    });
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
    addEllipsoid([0.065, 2.518, 0.38], [0.044, 0.101, 0.055], '#75bf56', 0, {
      lean: 0.03,
      segments: 20,
      bands: 12,
    });
    addEllipsoid([0, 0.532, -1.112], [0.414, 0.393, 0.4], '#fffcf4');
  } else if (modelId === 2) {
    // 蛋黄鸭 (Egg Yolk Duck)
    addBody(1.514, 2.265, 1.27);
    mirror((side) => {
      addEllipsoid([side * 1.409, 0.758, 0.238], [0.312, 0.466, 0.479], '#ffd254', 0, {
        rot: [-0.37, -0.18 * side, side * 0.41],
      });
      addEllipsoid([side * 0.647, 0.144, 1.014], [0.315, 0.146, 0.357], accent, 0, {
        rot: [0.07, 0.12 * side, 0],
      });
    });
    addEllipsoid([0, 0.931, 1.318], [0.29, 0.124, 0.14], '#fc802a', 0, { ao: 0.13 });
    addEllipsoid([0, 1.045, 1.31], [0.364, 0.144, 0.233], '#ff9b35', 7, { power: 0.91, ao: 0.1 });
    addEllipsoid([-0.084, 2.267, -0.08], [0.166, 0.304, 0.169], '#ffcd34', 0, { lean: -0.162 });
    addEllipsoid([0.128, 2.232, -0.053], [0.121, 0.241, 0.132], '#ffcf40', 0, { lean: 0.119 });
  } else if (modelId === 3) {
    // 薄荷龙 (Mint Dino)
    addBody(1.539, 2.3, 1.266);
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
      addEllipsoid([side * 1.081, 0.407, 0.889], [0.28, 0.405, 0.333], body, 0, {
        rot: [-0.32, -0.21 * side, side * 0.52],
      });
      addEllipsoid([side * 0.628, 0.224, 1.088], [0.288, 0.22, 0.302], '#a4edca', 3);
    });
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
    pushPart(
      createCharmShape('star', [0.869, 2.164, 0.505], 0.367, [0.01, 0.448, -0.242]),
      '#ffda54',
      8,
      [0.86, 2.15, 0.5, 0.302, 0.278, 0.154, 0.21],
    );
  } else if (!buildCityCharacter(modelId, ctx) && !buildMascotCharacter(modelId, ctx)) {
    buildAnimeCharacter(modelId, ctx);
  }

  bakeAnalyticalAO(parts);
  return parts;
}
