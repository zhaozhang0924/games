import { getToySpecByModelId } from '../../config/toys';
import { TAU } from '../primitives';
import type { PartBuilderContext } from './helpers';

export function buildExtraCityCharacter(modelId: number, ctx: PartBuilderContext): boolean {
  if (modelId < 116 || modelId > 136) return false;

  const spec = getToySpecByModelId(modelId);
  const { body, accent, addEllipsoid, mirror } = ctx;
  const shirt = spec.shirtColor ?? '#fff7f2';

  const addCityShirtBase = (rx = 1.08, ry = 0.62, rz = 0.98, yCenter = 0.58): void => {
    addEllipsoid([0, yCenter, 0.02], [rx, ry, rz], shirt, 20, {
      power: 0.9,
      top: 1.04,
      taper: 0.14,
      segments: 108,
      bands: 60,
      ao: 0.24,
    });
  };

  const addMascotFeet = (color: string, xSpan = 0.54, yPos = 0.18, zPos = 0.78): void => {
    mirror((side) => {
      addEllipsoid([side * xSpan, yPos, zPos], [0.28, 0.18, 0.34], color, 0, {
        rot: [0.06, side * 0.16, 0],
        power: 0.92,
        segments: 28,
        bands: 20,
        ao: 0.16,
      });
    });
  };

  const addMascotArms = (color: string, xSpan = 1.12, yPos = 0.88, zPos = 0.26): void => {
    mirror((side) => {
      addEllipsoid([side * xSpan, yPos, zPos], [0.24, 0.32, 0.26], color, 0, {
        rot: [-0.26, 0, side * 0.42],
        power: 0.93,
        segments: 30,
        bands: 20,
        ao: 0.14,
      });
    });
  };

  if (modelId === 116) {
    // 香港 · 菠萝包 (Hong Kong Pineapple Bun with melting butter pat!)
    addCityShirtBase();
    addEllipsoid([0, 1.56, 0.02], [1.18, 0.84, 1.06], body, 1, {
      power: 0.9,
      taper: 0.06,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Crispy golden pineapple-bun crust dome + melting pat of butter on top!
    addEllipsoid([0, 2.18, 0.02], [1.08, 0.32, 0.96], '#e69838', 0, {
      power: 0.86,
      segments: 54,
      bands: 24,
      ao: 0.1,
    });
    addEllipsoid([0.16, 2.48, 0.16], [0.32, 0.11, 0.26], accent, 0, {
      power: 0.58,
      rot: [0.1, 0.28, -0.14],
      segments: 26,
      bands: 16,
      ao: 0.07,
    });
    addMascotArms('#f4c474', 1.14, 0.88, 0.26);
    addMascotFeet('#d98c36', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 117) {
    // 澳门 · 葡挞仔 (Macau Portuguese Egg Tart — golden caramelized custard face cradled in flaky pastry cup!)
    addCityShirtBase(1.06, 0.56, 0.96, 0.54);
    // Flaky layered golden pastry cup cradling the lower rim (y <= 1.44, never blocking the face!)
    addEllipsoid([0, 1.12, 0.02], [1.24, 0.32, 1.1], accent, 0, {
      power: 0.84,
      taper: -0.18,
      segments: 68,
      bands: 30,
      ao: 0.18,
    });
    // Silky yellow custard face (paint = 1, eyes & smile 100% unobstructed)
    addEllipsoid([0, 1.72, 0.04], [1.16, 0.76, 1.06], body, 1, {
      power: 0.9,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Caramelized blistered spots on top dome of egg tart
    for (const [cx, cy, cz, rx, rz] of [
      [-0.28, 2.44, 0.14, 0.24, 0.18],
      [0.24, 2.42, 0.06, 0.28, 0.2],
      [0.0, 2.44, -0.22, 0.22, 0.18],
    ] as const) {
      addEllipsoid([cx, cy, cz], [rx, 0.07, rz], '#8a4319', 0, {
        segments: 20,
        bands: 12,
        ao: 0.05,
      });
    }
    addMascotArms('#f2bc66', 1.14, 0.86, 0.26);
    addMascotFeet(accent, 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 118) {
    // 台湾 · 珍奶宝 (Taiwan Bubble Milk Tea — creamy cup buddy with jumbo straw & glossy tapioca pearls!)
    addCityShirtBase();
    addEllipsoid([0, 1.56, 0.02], [1.12, 0.84, 1.02], body, 1, {
      power: 0.84,
      taper: -0.06,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Cream milk foam lid + giant pastel-pink boba straw!
    addEllipsoid([0, 2.32, 0.02], [1.12, 0.18, 1.02], '#fffaf2', 0, {
      power: 0.86,
      segments: 52,
      bands: 20,
      ao: 0.1,
    });
    addEllipsoid([0.22, 2.66, 0.08], [0.14, 0.42, 0.14], '#ff82a9', 0, {
      rot: [0.06, 0, -0.22],
      power: 0.82,
      segments: 24,
      bands: 18,
      ao: 0.08,
    });
    // Glossy dark tapioca pearls peeking around top/sides
    for (const [bx, by, bz] of [
      [-0.5, 2.34, 0.44],
      [-0.22, 2.38, 0.54],
      [0.52, 2.34, 0.4],
    ] as const) {
      addEllipsoid([bx, by, bz], [0.13, 0.12, 0.13], accent, 0, {
        segments: 18,
        bands: 12,
        ao: 0.05,
      });
    }
    addMascotArms('#f5ddc2', 1.12, 0.88, 0.26);
    addMascotFeet(accent, 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 119) {
    // 石家庄 · 火烧宝 (Shijiazhuang Crispy Huoshao — golden rounded-rectangle bun + tiny rock star!)
    addCityShirtBase();
    addEllipsoid([0, 1.58, 0.02], [1.18, 0.82, 1.0], body, 1, {
      power: 0.68,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Crispy sesame crust cap + golden rock-n-roll star charm!
    addEllipsoid([0, 2.38, 0.02], [0.88, 0.12, 0.72], accent, 0, {
      power: 0.72,
      segments: 40,
      bands: 18,
      ao: 0.08,
    });
    addEllipsoid([0.46, 2.48, 0.34], [0.18, 0.18, 0.1], '#ffdf4d', 0, {
      rot: [0.1, 0.3, -0.2],
      segments: 22,
      bands: 14,
      ao: 0.06,
    });
    addMascotArms('#f0be70', 1.14, 0.88, 0.26);
    addMascotFeet(accent, 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 120) {
    // 太原 · 老陈醋 (Taiyuan Aged Vinegar Jar — cute ceramic jar with red cloth cap & knot!)
    addCityShirtBase();
    addEllipsoid([0, 1.54, 0.02], [1.14, 0.84, 1.04], body, 1, {
      power: 0.9,
      taper: 0.1,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Traditional red fabric seal cap + golden tie ribbon around jar neck!
    addEllipsoid([0, 2.32, 0.02], [0.68, 0.16, 0.64], '#ffd44d', 0, {
      segments: 38,
      bands: 16,
      ao: 0.08,
    });
    addEllipsoid([0, 2.54, 0.02], [0.62, 0.28, 0.58], accent, 0, {
      power: 0.86,
      taper: -0.14,
      segments: 44,
      bands: 22,
      ao: 0.1,
    });
    addMascotArms('#8c6152', 1.12, 0.88, 0.26);
    addMascotFeet('#5e3d32', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 121) {
    // 沈阳 · 小东北虎 (Shenyang Northeast Tiger Cub — chubby orange tiger with round ears!)
    addCityShirtBase();
    addEllipsoid([0, 1.58, 0.02], [1.16, 0.88, 1.04], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    mirror((side) => {
      addEllipsoid([side * 0.86, 2.3, 0.02], [0.3, 0.3, 0.24], body, 2, {
        segments: 34,
        bands: 24,
        ao: 0.1,
      });
    });
    addMascotArms('#ffba5c', 1.12, 0.9, 0.26);
    addMascotFeet('#fff4e2', 0.54, 0.18, 0.8);
    return true;
  }

  if (modelId === 122) {
    // 长春 · 梅花鹿 (Changchun Spotted Sika Fawn — cute antlers & white spots!)
    addCityShirtBase();
    addEllipsoid([0, 1.58, 0.02], [1.12, 0.86, 1.02], body, 1, {
      power: 0.91,
      taper: 0.1,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    mirror((side) => {
      // Cute fawn ears + branching antlers!
      addEllipsoid([side * 0.94, 2.12, 0.0], [0.32, 0.18, 0.2], body, 2, {
        rot: [0, 0, side * 0.34],
        segments: 28,
        bands: 20,
        ao: 0.1,
      });
      addEllipsoid([side * 0.44, 2.58, 0.04], [0.1, 0.38, 0.1], '#8c5a38', 0, {
        rot: [0.06, 0, -side * 0.22],
        taper: 0.35,
        segments: 22,
        bands: 16,
        ao: 0.07,
      });
      addEllipsoid([side * 0.62, 2.66, 0.08], [0.08, 0.22, 0.08], '#8c5a38', 0, {
        rot: [0.06, 0, -side * 0.72],
        taper: 0.4,
        segments: 18,
        bands: 14,
        ao: 0.05,
      });
    });
    addMascotArms(body, 1.12, 0.88, 0.26);
    addMascotFeet('#7d5034', 0.54, 0.18, 0.8);
    return true;
  }

  if (modelId === 123) {
    // 合肥 · 小龙虾 (Hefei Crayfish — bright red cute crayfish with raised claws & antennae!)
    addCityShirtBase();
    addEllipsoid([0, 1.58, 0.02], [1.18, 0.82, 1.04], body, 1, {
      power: 0.9,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    mirror((side) => {
      // Big red crayfish claws + playful antennae
      addEllipsoid([side * 1.38, 1.24, 0.34], [0.34, 0.42, 0.3], '#db3228', 0, {
        rot: [-0.22, side * 0.22, side * 0.35],
        power: 0.9,
        segments: 34,
        bands: 24,
        ao: 0.14,
      });
      addEllipsoid([side * 0.48, 2.48, 0.18], [0.07, 0.34, 0.07], accent, 0, {
        rot: [0.22, 0, -side * 0.42],
        taper: 0.45,
        segments: 18,
        bands: 14,
        ao: 0.06,
      });
    });
    addMascotFeet('#cc2e26', 0.56, 0.18, 0.78);
    return true;
  }

  if (modelId === 124) {
    // 福州 · 鱼丸宝 (Fuzhou Bouncy Fishball — silky snow-white sphere with festive red lucky bow!)
    addCityShirtBase();
    addEllipsoid([0, 1.58, 0.02], [1.18, 0.92, 1.08], body, 1, {
      power: 0.96,
      segments: 140,
      bands: 82,
      ao: 0.22,
    });
    // Festive red Fujian ribbon bow on top!
    mirror((side) => {
      addEllipsoid([side * 0.22, 2.52, 0.12], [0.24, 0.15, 0.12], accent, 0, {
        rot: [0.12, side * 0.22, -side * 0.22],
        segments: 26,
        bands: 18,
        ao: 0.08,
      });
    });
    addEllipsoid([0, 2.52, 0.16], [0.11, 0.11, 0.1], '#ffd447', 0, {
      segments: 18,
      bands: 14,
      ao: 0.05,
    });
    addMascotArms('#fff6ee', 1.14, 0.88, 0.26);
    addMascotFeet(accent, 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 125) {
    // 南昌 · 瓦罐宝 (Nanchang Clay Soup Pot — warm terracotta pot with lid & fluffy steam cloud!)
    addCityShirtBase();
    addEllipsoid([0, 1.54, 0.02], [1.14, 0.84, 1.04], body, 1, {
      power: 0.9,
      taper: 0.08,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Clay pot lid + knob + cute white steam puffs!
    addEllipsoid([0, 2.34, 0.02], [0.84, 0.16, 0.78], '#a6683c', 0, {
      segments: 42,
      bands: 18,
      ao: 0.1,
    });
    addEllipsoid([0, 2.54, 0.02], [0.18, 0.14, 0.18], '#8c532d', 0, {
      segments: 22,
      bands: 14,
      ao: 0.06,
    });
    addEllipsoid([0.36, 2.66, 0.08], [0.2, 0.18, 0.2], accent, 0, {
      segments: 22,
      bands: 14,
      ao: 0.05,
    });
    addMascotArms('#d69667', 1.12, 0.88, 0.26);
    addMascotFeet('#9e6238', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 126) {
    // 济南 · 泉水锦鲤 (Jinan Baotu Spring Koi — lucky orange-white koi with dorsal fin & water droplet!)
    addCityShirtBase();
    addEllipsoid([0, 1.56, 0.02], [1.16, 0.86, 1.04], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Cute koi dorsal crest + side fins + spring water droplet on top!
    addEllipsoid([0, 2.48, -0.06], [0.16, 0.34, 0.42], accent, 0, {
      taper: 0.4,
      segments: 28,
      bands: 20,
      ao: 0.08,
    });
    addEllipsoid([0.34, 2.46, 0.26], [0.14, 0.2, 0.14], '#63c5ff', 0, {
      taper: 0.52,
      segments: 22,
      bands: 16,
      ao: 0.05,
    });
    addMascotArms(accent, 1.18, 0.9, 0.24);
    addMascotFeet('#ff9c5c', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 127) {
    // 郑州 · 豫小象 (Zhengzhou Henan Baby Elephant — big floppy ears & cute upturned trunk!)
    addCityShirtBase();
    addEllipsoid([0, 1.62, 0.02], [1.12, 0.86, 1.02], body, 1, {
      power: 0.91,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Cute upturned baby elephant trunk
    addEllipsoid([0, 1.42, 1.04], [0.22, 0.28, 0.3], '#87b6eb', 0, {
      rot: [-0.45, 0, 0],
      taper: 0.3,
      segments: 30,
      bands: 20,
      ao: 0.1,
    });
    // Big adorable floppy pastel-blue elephant ears!
    mirror((side) => {
      addEllipsoid([side * 1.24, 1.68, -0.06], [0.46, 0.56, 0.18], body, 2, {
        rot: [0, -side * 0.26, -side * 0.12],
        power: 0.9,
        segments: 38,
        bands: 26,
        ao: 0.14,
      });
    });
    // Tiny golden crown on top of head
    addEllipsoid([0, 2.5, 0.06], [0.3, 0.16, 0.26], accent, 0, {
      taper: -0.2,
      segments: 26,
      bands: 16,
      ao: 0.07,
    });
    addMascotArms(body, 1.12, 0.88, 0.26);
    addMascotFeet('#7ca9de', 0.56, 0.18, 0.8);
    return true;
  }

  if (modelId === 128) {
    // 海口 · 椰青宝 (Haikou Green Coconut — tropical fresh coconut with striped straw & pink hibiscus!)
    addCityShirtBase();
    addEllipsoid([0, 1.56, 0.02], [1.14, 0.88, 1.04], body, 1, {
      power: 0.92,
      taper: 0.12,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // White coconut husk crown + sunny straw + tropical pink hibiscus flower!
    addEllipsoid([0, 2.38, 0.02], [0.62, 0.16, 0.58], '#fffaf0', 0, {
      segments: 34,
      bands: 16,
      ao: 0.08,
    });
    addEllipsoid([-0.16, 2.66, 0.04], [0.09, 0.36, 0.09], '#ffd64d', 0, {
      rot: [0.06, 0, 0.24],
      segments: 20,
      bands: 14,
      ao: 0.06,
    });
    for (let i = 0; i < 5; i++) {
      const ang = (TAU * i) / 5;
      addEllipsoid(
        [0.42 + Math.cos(ang) * 0.14, 2.4, 0.34 + Math.sin(ang) * 0.12],
        [0.11, 0.07, 0.11],
        accent,
        0,
        { segments: 16, bands: 10, ao: 0.04 },
      );
    }
    addMascotArms('#85de92', 1.12, 0.88, 0.26);
    addMascotFeet('#48a656', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 129) {
    // 贵阳 · 苗银猫 (Guiyang Miao Silver Cat — cute kitten wearing iconic Miao silver ox-horn headdress!)
    addCityShirtBase();
    addEllipsoid([0, 1.56, 0.02], [1.14, 0.86, 1.02], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Iconic Miao silver crown + wide sweeping silver ox horns!
    addEllipsoid([0, 2.36, 0.12], [0.68, 0.22, 0.42], accent, 0, {
      power: 0.88,
      segments: 38,
      bands: 18,
      ao: 0.1,
    });
    mirror((side) => {
      addEllipsoid([side * 0.78, 2.62, 0.08], [0.16, 0.44, 0.14], '#dce5f5', 0, {
        taper: 0.52,
        rot: [0.08, 0, -side * 0.62],
        segments: 28,
        bands: 20,
        ao: 0.08,
      });
    });
    addMascotArms('#fff0e6', 1.12, 0.88, 0.26);
    addMascotFeet('#8a98c4', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 130) {
    // 昆明 · 彩云菌 (Kunming Yunnan Mushroom — plump cream mushroom stem + giant red polka-dot cap!)
    addCityShirtBase(1.04, 0.58, 0.94, 0.56);
    addEllipsoid([0, 1.48, 0.02], [1.02, 0.8, 0.96], body, 1, {
      power: 0.92,
      taper: 0.1,
      segments: 132,
      bands: 78,
      ao: 0.22,
    });
    // Iconic big red Yunnan mushroom umbrella cap (paint = 21 adds white polka dots!)
    addEllipsoid([0, 2.22, 0.0], [1.46, 0.56, 1.32], accent, 21, {
      power: 0.86,
      taper: 0.22,
      segments: 84,
      bands: 44,
      ao: 0.18,
    });
    addMascotArms('#fff4de', 1.08, 0.88, 0.26);
    addMascotFeet('#e8c796', 0.52, 0.18, 0.78);
    return true;
  }

  if (modelId === 131) {
    // 西宁 · 呆萌藏狐 (Xining Deadpan Tibetan Fox — iconic square-cheeked fox!)
    addCityShirtBase();
    // Signature wide square-cheeked Tibetan fox head (power = 0.66!)
    addEllipsoid([0, 1.6, 0.02], [1.22, 0.82, 1.0], body, 1, {
      power: 0.66,
      taper: 0.04,
      segments: 140,
      bands: 82,
      ao: 0.22,
    });
    // Small triangular fox ears + pale muzzle
    mirror((side) => {
      addEllipsoid([side * 0.82, 2.42, 0.0], [0.24, 0.34, 0.2], accent, 2, {
        taper: 0.58,
        lean: side * 0.06,
        segments: 30,
        bands: 22,
        ao: 0.1,
      });
    });
    addEllipsoid([0, 1.44, 0.98], [0.36, 0.2, 0.22], '#fff7ea', 0, {
      segments: 28,
      bands: 18,
      ao: 0.08,
    });
    addMascotArms(body, 1.14, 0.88, 0.26);
    addMascotFeet(accent, 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 132) {
    // 呼和浩特 · 草原羊 (Hohhot Mongolian Sheep — fluffy cloud-wool head + curved golden ram horns!)
    addCityShirtBase();
    addEllipsoid([0, 1.58, 0.02], [1.14, 0.86, 1.02], '#ffe9d6', 1, {
      power: 0.91,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Fluffy wool cloud crown puffs
    for (const [wx, wy, wz, wr] of [
      [-0.46, 2.34, 0.16, 0.3],
      [0.0, 2.44, 0.18, 0.34],
      [0.46, 2.34, 0.16, 0.3],
      [-0.74, 2.1, -0.06, 0.28],
      [0.74, 2.1, -0.06, 0.28],
    ] as const) {
      addEllipsoid([wx, wy, wz], [wr, wr * 0.86, wr], body, 0, {
        segments: 26,
        bands: 18,
        ao: 0.08,
      });
    }
    // Curved golden ram horns
    mirror((side) => {
      addEllipsoid([side * 0.94, 2.32, 0.12], [0.24, 0.3, 0.22], accent, 0, {
        rot: [0.1, 0, -side * 0.55],
        taper: 0.35,
        segments: 26,
        bands: 18,
        ao: 0.08,
      });
    });
    addMascotArms(body, 1.14, 0.88, 0.26);
    addMascotFeet('#7d5e4a', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 133) {
    // 南宁 · 小砂糖橘 (Nanning Guangxi Little Sugar Tangerine — bright plump orange + fresh green leaf!)
    addCityShirtBase();
    addEllipsoid([0, 1.54, 0.02], [1.22, 0.84, 1.08], body, 1, {
      power: 0.92,
      segments: 140,
      bands: 82,
      ao: 0.22,
    });
    // Cute green stem + twin fresh tangerine leaves on top!
    addEllipsoid([0, 2.44, 0.02], [0.06, 0.16, 0.06], '#5d9e48', 0, {
      segments: 16,
      bands: 12,
      ao: 0.05,
    });
    addEllipsoid([0.28, 2.48, 0.08], [0.3, 0.09, 0.18], accent, 0, {
      rot: [0.1, 0.2, -0.28],
      segments: 24,
      bands: 14,
      ao: 0.06,
    });
    addEllipsoid([-0.22, 2.46, 0.04], [0.22, 0.08, 0.14], '#72d46e', 0, {
      rot: [0.1, -0.2, 0.32],
      segments: 22,
      bands: 14,
      ao: 0.05,
    });
    addMascotArms('#ffa947', 1.14, 0.88, 0.26);
    addMascotFeet('#e06e14', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 134) {
    // 拉萨 · 雪域牦牛 (Lhasa Highland Yak — fluffy dark-chocolate yak with golden horns & festive Tibetan ribbon!)
    addCityShirtBase();
    addEllipsoid([0, 1.58, 0.02], [1.18, 0.88, 1.04], body, 1, {
      power: 0.9,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Soft warm muzzle positioned cleanly below the eyes
    addEllipsoid([0, 1.3, 0.96], [0.42, 0.2, 0.22], '#85706c', 0, {
      segments: 34,
      bands: 20,
      ao: 0.1,
    });
    mirror((side) => {
      addEllipsoid([side * 0.84, 2.42, 0.08], [0.18, 0.42, 0.16], '#fff3d6', 0, {
        taper: 0.54,
        rot: [0.08, 0, -side * 0.55],
        segments: 28,
        bands: 20,
        ao: 0.08,
      });
      addEllipsoid([side * 0.98, 2.1, 0.14], [0.14, 0.14, 0.14], '#e83d45', 0, {
        segments: 20,
        bands: 14,
        ao: 0.06,
      });
    });
    addEllipsoid([0, 2.44, 0.1], [0.22, 0.14, 0.2], accent, 0, {
      segments: 22,
      bands: 14,
      ao: 0.06,
    });
    addMascotArms('#594c4c', 1.14, 0.88, 0.26);
    addMascotFeet('#332b2b', 0.54, 0.18, 0.8);
    return true;
  }

  if (modelId === 135) {
    // 银川 · 枸杞羊 (Yinchuan Ningxia Goji Sheep — creamy wool sheep crowned with glossy red goji berries!)
    addCityShirtBase();
    addEllipsoid([0, 1.58, 0.02], [1.14, 0.86, 1.02], '#ffebd8', 1, {
      power: 0.91,
      segments: 136,
      bands: 80,
      ao: 0.22,
    });
    // Fluffy wool crown + 3 glossy red Ningxia goji berries + green leaf!
    for (const [wx, wy, wz] of [
      [-0.4, 2.34, 0.12],
      [0.0, 2.42, 0.14],
      [0.4, 2.34, 0.12],
    ] as const) {
      addEllipsoid([wx, wy, wz], [0.3, 0.26, 0.3], body, 0, {
        segments: 24,
        bands: 16,
        ao: 0.08,
      });
    }
    for (const [gx, gy, gz] of [
      [-0.18, 2.6, 0.24],
      [0.06, 2.66, 0.26],
      [0.24, 2.58, 0.22],
    ] as const) {
      addEllipsoid([gx, gy, gz], [0.1, 0.15, 0.1], accent, 0, {
        rot: [0.12, 0, gx * 0.8],
        segments: 18,
        bands: 12,
        ao: 0.05,
      });
    }
    addMascotArms(body, 1.14, 0.88, 0.26);
    addMascotFeet('#8a6850', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 136) {
    // 乌鲁木齐 · 烤馕宝 (Urumqi Xinjiang Naan Buddy — golden round Naan bread + embroidered doppa hat!)
    addCityShirtBase();
    addEllipsoid([0, 1.54, 0.02], [1.22, 0.86, 0.94], body, 1, {
      power: 0.9,
      segments: 140,
      bands: 82,
      ao: 0.22,
    });
    // Traditional embroidered Xinjiang square Doppa cap perched on top!
    addEllipsoid([0, 2.42, 0.04], [0.54, 0.26, 0.5], accent, 0, {
      power: 0.58,
      rot: [0.06, 0.25, -0.08],
      segments: 34,
      bands: 18,
      ao: 0.1,
    });
    addEllipsoid([0, 2.54, 0.04], [0.46, 0.09, 0.42], '#2b8a57', 0, {
      power: 0.62,
      rot: [0.06, 0.25, -0.08],
      segments: 28,
      bands: 14,
      ao: 0.06,
    });
    addMascotArms('#f5cb7d', 1.14, 0.88, 0.26);
    addMascotFeet('#c48835', 0.54, 0.18, 0.78);
    return true;
  }

  return false;
}
