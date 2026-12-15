import { getToySpecByModelId } from '../../config/toys';
import { createCurvedTube, TAU } from '../primitives';
import { buildExtraCityCharacter } from './citiesExtra';
import type { PartBuilderContext } from './helpers';

export function buildCityCharacter(modelId: number, ctx: PartBuilderContext): boolean {
  if (modelId >= 116 && modelId <= 136) {
    return buildExtraCityCharacter(modelId, ctx);
  }
  if (modelId < 100 || modelId > 115) return false;

  const spec = getToySpecByModelId(modelId);
  const { body, accent, pushPart, addEllipsoid, mirror } = ctx;
  const shirt = spec.shirtColor ?? '#fff7f2';

  // Helper: cute plump mascot lower torso wearing the city-printed shirt (paint = 20)!
  const addCityShirtBase = (
    rx = 1.06,
    ry = 0.62,
    rz = 0.96,
    yCenter = 0.6,
    shirtCol = shirt,
  ): void => {
    addEllipsoid([0, yCenter, 0.02], [rx, ry, rz], shirtCol, 20, {
      power: 0.9,
      top: 1.04,
      taper: 0.14,
      segments: 112,
      bands: 64,
      ao: 0.24,
    });
  };

  // Helper: cute little stubby mascot feet
  const addMascotFeet = (color: string, xSpan = 0.56, yPos = 0.18, zPos = 0.78): void => {
    mirror((side) => {
      addEllipsoid([side * xSpan, yPos, zPos], [0.28, 0.18, 0.34], color, 0, {
        rot: [0.06, side * 0.16, 0],
        power: 0.92,
        segments: 30,
        bands: 20,
        ao: 0.16,
      });
    });
  };

  // Helper: cute rounded little arms/wings on the sides of the shirt
  const addMascotArms = (color: string, xSpan = 1.08, yPos = 0.86, zPos = 0.26): void => {
    mirror((side) => {
      addEllipsoid([side * xSpan, yPos, zPos], [0.24, 0.32, 0.26], color, 0, {
        rot: [-0.26, 0, side * 0.42],
        power: 0.93,
        segments: 32,
        bands: 22,
        ao: 0.14,
      });
    });
  };

  if (modelId === 100) {
    // 武汉 · 蒜鸟 (1:1 accurate to the viral ultra-fluffy plush: seamless butter-cream puffball + big flared green garlic-floret crown + close-set bead eyes + tiny yellow beak + stubby side wings + flat yellow feet!)
    // Seamless round butter-cream yellow plush puffball body (paint = 1: close-set bead eyes + stitched 「武汉」 chest patch on lower belly)
    addEllipsoid([0, 1.02, 0.0], [1.28, 0.98, 1.16], body, 1, {
      power: 0.94,
      top: 0.96,
      taper: 0.04,
      segments: 156,
      bands: 92,
      ao: 0.24,
    });

    // Big chunky fluffy green garlic-crown base hugging the upper head seamlessly
    addEllipsoid([0, 1.88, -0.02], [1.06, 0.36, 0.98], '#6eb230', 0, {
      taper: -0.08,
      power: 0.92,
      segments: 96,
      bands: 44,
      ao: 0.16,
    });
    // Flared puffy green garlic-floret lobes (broccoli/garlic-crown silhouette!)
    addEllipsoid([0.0, 2.26, 0.56], [0.56, 0.5, 0.52], '#79be38', 0, {
      power: 0.92,
      segments: 56,
      bands: 36,
      ao: 0.14,
    });
    mirror((side) => {
      addEllipsoid([side * 0.86, 2.34, 0.12], [0.58, 0.48, 0.54], '#7fc73d', 0, {
        rot: [0.06, 0, -side * 0.36],
        power: 0.92,
        segments: 56,
        bands: 36,
        ao: 0.14,
      });
      addEllipsoid([side * 0.56, 2.38, -0.52], [0.54, 0.46, 0.52], '#6fb532', 0, {
        rot: [-0.14, 0, -side * 0.22],
        power: 0.92,
        segments: 52,
        bands: 34,
        ao: 0.14,
      });
    });
    addEllipsoid([0.0, 2.5, -0.06], [0.72, 0.38, 0.66], '#84cc42', 0, {
      power: 0.92,
      segments: 64,
      bands: 38,
      ao: 0.12,
    });

    // Tiny bright lemon-yellow triangular beak right between the close-set black bead eyes
    addEllipsoid([0, 1.18, 1.16], [0.135, 0.085, 0.14], '#ffe026', 0, {
      rot: [0.16, 0, 0],
      power: 0.88,
      segments: 28,
      bands: 18,
      ao: 0.08,
    });

    // Two super-fluffy stubby pale-yellow round wings sticking out to the sides
    mirror((side) => {
      addEllipsoid([side * 1.34, 0.88, 0.14], [0.32, 0.25, 0.26], body, 0, {
        rot: [0, -side * 0.14, -side * 0.22],
        power: 0.93,
        segments: 40,
        bands: 28,
        ao: 0.14,
      });
    });

    // Two tiny flat bright-yellow 3-toed felt feet peeking out from the bottom
    mirror((side) => {
      addEllipsoid([side * 0.46, 0.07, 0.68], [0.22, 0.06, 0.3], '#ffde1f', 0, {
        rot: [0, side * 0.2, 0],
        power: 0.84,
        segments: 28,
        bands: 14,
        ao: 0.12,
      });
      addEllipsoid([side * 0.62, 0.065, 0.74], [0.11, 0.055, 0.16], '#ffde1f', 0, {
        rot: [0, side * 0.45, 0],
        segments: 18,
        bands: 10,
        ao: 0.06,
      });
      addEllipsoid([side * 0.32, 0.065, 0.76], [0.1, 0.055, 0.15], '#ffde1f', 0, {
        rot: [0, -side * 0.1, 0],
        segments: 18,
        bands: 10,
        ao: 0.06,
      });
    });
    return true;
  }

  if (modelId === 101) {
    // 成都 · 花花熊猫 (Chengdu Huahua Panda — triangular rice-ball panda + bamboo leaf!)
    addCityShirtBase(1.12, 0.64, 1.02, 0.6);
    addEllipsoid([0, 1.58, 0.02], [1.14, 0.88, 1.04], body, 1, {
      power: 0.91,
      taper: 0.12,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    mirror((side) => {
      // Round black panda ears
      addEllipsoid([side * 0.86, 2.3, 0.0], [0.32, 0.3, 0.24], accent, 0, {
        segments: 36,
        bands: 24,
        ao: 0.12,
      });
    });
    // Cute green bamboo leaf on head
    addEllipsoid([0.38, 2.46, 0.22], [0.28, 0.08, 0.14], '#5bc96e', 0, {
      rot: [0.2, 0.25, -0.32],
      segments: 24,
      bands: 14,
      ao: 0.06,
    });
    addMascotArms(accent, 1.12, 0.9, 0.28);
    addMascotFeet(accent, 0.58, 0.19, 0.82);
    return true;
  }

  if (modelId === 102) {
    // 西安 · 绒馍馍 (Xi'an Plush Roujiamo — plump toasted bun sandwich with braised meat clearly beneath the face!)
    addCityShirtBase(1.06, 0.54, 0.96, 0.52);
    // Crisp lower bun rim peeking under the braised meat
    addEllipsoid([0, 0.98, 0.02], [1.14, 0.14, 1.02], body, 0, {
      power: 0.88,
      segments: 64,
      bands: 22,
      ao: 0.12,
    });
    // Braised meat filling layer peeking cleanly below the face (y <= 1.36)
    addEllipsoid([0, 1.14, 0.04], [1.22, 0.22, 1.08], accent, 0, {
      power: 0.86,
      segments: 72,
      bands: 28,
      ao: 0.16,
    });
    // Cute toasted golden-white round upper bun head (paint = 1, eyes & smile 100% unobstructed)
    addEllipsoid([0, 1.78, 0.02], [1.18, 0.72, 1.06], body, 1, {
      power: 0.88,
      taper: 0.06,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Subtle crispy toasted swirl cap on top of bun
    addEllipsoid([0, 2.47, 0.02], [0.66, 0.1, 0.6], '#e5a85c', 0, {
      segments: 40,
      bands: 18,
      ao: 0.08,
    });
    addMascotArms('#f4cf8d', 1.12, 0.86, 0.26);
    addMascotFeet('#e5b46e', 0.56, 0.18, 0.78);
    return true;
  }

  if (modelId === 103) {
    // 兰州 · 绿马 (Lanzhou/Gansu Flying Green Horse — goofy emerald bronze-horse plush!)
    addCityShirtBase(1.06, 0.62, 0.96, 0.58);
    addEllipsoid([0, 1.62, 0.04], [1.08, 0.88, 1.02], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Goofy horse snout positioned cleanly below the eyes
    addEllipsoid([0, 1.32, 0.96], [0.38, 0.2, 0.3], '#70d4b0', 0, {
      power: 0.9,
      segments: 42,
      bands: 26,
      ao: 0.12,
    });
    // Pointed green horse ears + emerald mane crest
    mirror((side) => {
      addEllipsoid([side * 0.66, 2.44, -0.02], [0.22, 0.44, 0.2], body, 0, {
        taper: 0.52,
        lean: side * 0.1,
        segments: 34,
        bands: 26,
        ao: 0.1,
      });
    });
    for (let i = 0; i < 4; i++) {
      addEllipsoid([0, 2.46 - i * 0.14, -0.18 - i * 0.26], [0.18, 0.24, 0.22], accent, 0, {
        taper: 0.35,
        segments: 24,
        bands: 16,
        ao: 0.08,
      });
    }
    addMascotArms(body, 1.1, 0.88, 0.28);
    addMascotFeet(accent, 0.56, 0.18, 0.8);
    return true;
  }

  if (modelId === 104) {
    // 哈尔滨 · 淘学企鹅 (Harbin Taoxue Penguin — plump snow penguin with fluffy winter hat & tiny backpack!)
    addCityShirtBase(1.08, 0.62, 0.98, 0.58);
    addEllipsoid([0, 1.62, 0.02], [1.08, 0.88, 1.0], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Cute orange penguin beak
    addEllipsoid([0, 1.46, 1.0], [0.24, 0.13, 0.22], accent, 0, {
      power: 0.9,
      segments: 28,
      bands: 18,
      ao: 0.1,
    });
    // Fluffy red winter earflap hat + white pom-pom on top
    addEllipsoid([0, 2.34, -0.02], [0.96, 0.36, 0.88], '#e8485a', 0, {
      power: 0.9,
      segments: 56,
      bands: 28,
      ao: 0.14,
    });
    addEllipsoid([0, 2.74, 0.0], [0.24, 0.24, 0.24], '#ffffff', 0, {
      segments: 28,
      bands: 20,
      ao: 0.08,
    });
    // Tiny cute yellow backpack on back
    addEllipsoid([0, 0.82, -0.96], [0.54, 0.52, 0.3], '#ffda54', 0, {
      power: 0.82,
      segments: 36,
      bands: 24,
      ao: 0.14,
    });
    addMascotArms(body, 1.12, 0.9, 0.24);
    addMascotFeet(accent, 0.54, 0.18, 0.8);
    return true;
  }

  if (modelId === 105) {
    // 南京 · 盐水鸭 (Nanjing Salted Duck — plump cream-white duck with cute osmanthus blossom!)
    addCityShirtBase(1.08, 0.62, 0.98, 0.58);
    addEllipsoid([0, 1.58, 0.02], [1.14, 0.86, 1.04], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Plump orange duck bill
    addEllipsoid([0, 1.42, 1.04], [0.34, 0.14, 0.24], accent, 0, {
      power: 0.9,
      segments: 34,
      bands: 20,
      ao: 0.1,
    });
    // Cute golden Nanjing osmanthus flower on top of head
    for (let i = 0; i < 4; i++) {
      const ang = (TAU * i) / 4;
      addEllipsoid(
        [0.14 + Math.cos(ang) * 0.12, 2.44, 0.14 + Math.sin(ang) * 0.12],
        [0.095, 0.06, 0.095],
        '#ffd648',
        0,
        { segments: 18, bands: 12, ao: 0.05 },
      );
    }
    addMascotArms('#fff4de', 1.14, 0.9, 0.24);
    addMascotFeet(accent, 0.54, 0.17, 0.8);
    return true;
  }

  if (modelId === 106) {
    // 苏州 · 蟹黄黄 (Suzhou Hairy Crab — plump orange crab with big cute claws!)
    addCityShirtBase(1.08, 0.6, 0.96, 0.56);
    addEllipsoid([0, 1.54, 0.02], [1.24, 0.8, 1.02], body, 1, {
      power: 0.9,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Iconic big cute round crab pincers on both sides!
    mirror((side) => {
      addEllipsoid([side * 1.38, 1.18, 0.34], [0.38, 0.36, 0.34], accent, 0, {
        rot: [-0.2, side * 0.25, side * 0.3],
        power: 0.9,
        segments: 36,
        bands: 24,
        ao: 0.14,
      });
      // Cute raised eye-stalk nubs on top
      addEllipsoid([side * 0.44, 2.34, 0.18], [0.16, 0.2, 0.16], body, 0, {
        segments: 24,
        bands: 16,
        ao: 0.08,
      });
    });
    addMascotFeet(accent, 0.6, 0.18, 0.78);
    return true;
  }

  if (modelId === 107) {
    // 重庆 · 火锅椒宝 (Chongqing Hotpot Chili — spicy crimson chubby buddy with chili pepper crown!)
    addCityShirtBase(1.08, 0.62, 0.98, 0.58);
    addEllipsoid([0, 1.56, 0.02], [1.14, 0.86, 1.04], body, 1, {
      power: 0.9,
      taper: 0.08,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Curved spicy red chili pepper on top of head + bright green stem!
    pushPart(
      createCurvedTube(
        [
          [-0.2, 2.4, 0.06],
          [0.08, 2.58, 0.12],
          [0.42, 2.66, 0.14],
          [0.64, 2.54, 0.1],
        ],
        0.18,
      ),
      '#e52222',
      0,
    );
    addEllipsoid([-0.26, 2.42, 0.06], [0.12, 0.14, 0.12], '#4cb952', 0, {
      segments: 20,
      bands: 14,
      ao: 0.06,
    });
    addMascotArms('#ff725e', 1.12, 0.9, 0.26);
    addMascotFeet('#d9382c', 0.54, 0.18, 0.8);
    return true;
  }

  if (modelId === 108) {
    // 长沙 · 臭豆腐崽 (Changsha Stinky Tofu — soft rounded charcoal-black cube with red chili garnish!)
    addCityShirtBase(1.06, 0.58, 0.96, 0.56);
    // Rounded-cube squishy stinky tofu head (power = 0.62!)
    addEllipsoid([0, 1.56, 0.02], [1.12, 0.82, 1.02], body, 1, {
      power: 0.62,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Spicy red chili bits + green coriander leaf on top!
    addEllipsoid([-0.24, 2.38, 0.14], [0.22, 0.12, 0.14], accent, 0, {
      rot: [0.1, 0.3, 0.22],
      segments: 24,
      bands: 16,
      ao: 0.06,
    });
    addEllipsoid([0.22, 2.4, 0.1], [0.24, 0.1, 0.16], '#52c462', 0, {
      rot: [0.1, -0.3, -0.2],
      segments: 24,
      bands: 16,
      ao: 0.06,
    });
    addMascotArms('#504c56', 1.12, 0.88, 0.26);
    addMascotFeet('#343138', 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 109) {
    // 广州 · 小醒狮 (Guangzhou Cute Lion Dance — festive crimson lion with golden horn & fluffy pom-poms!)
    addCityShirtBase(1.08, 0.62, 0.98, 0.58);
    addEllipsoid([0, 1.62, 0.02], [1.16, 0.88, 1.04], body, 1, {
      power: 0.9,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Golden forehead horn + white fluffy lion mane puffs!
    addEllipsoid([0, 2.52, 0.16], [0.18, 0.3, 0.18], accent, 0, {
      taper: 0.55,
      segments: 26,
      bands: 18,
      ao: 0.08,
    });
    mirror((side) => {
      // Big festive ears + fluffy white mane balls
      addEllipsoid([side * 0.92, 2.28, 0.0], [0.3, 0.28, 0.22], accent, 0, {
        segments: 30,
        bands: 22,
        ao: 0.1,
      });
      addEllipsoid([side * 1.12, 1.72, 0.14], [0.26, 0.26, 0.26], '#fffcf4', 0, {
        segments: 26,
        bands: 18,
        ao: 0.1,
      });
    });
    addMascotArms('#ff555c', 1.12, 0.9, 0.26);
    addMascotFeet(accent, 0.54, 0.18, 0.8);
    return true;
  }

  if (modelId === 110) {
    // 杭州 · 西湖荷花鸟 (Hangzhou West Lake Lotus Bird — pastel pink bird with blooming lotus petal crown!)
    addCityShirtBase(1.06, 0.62, 0.96, 0.58);
    addEllipsoid([0, 1.56, 0.02], [1.14, 0.86, 1.04], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Cute tiny yellow beak
    addEllipsoid([0, 1.4, 1.04], [0.2, 0.11, 0.17], '#ffbe4f', 0, {
      segments: 26,
      bands: 16,
      ao: 0.08,
    });
    // Blooming 5-petal pink lotus crown on top of head + golden lotus pod center
    for (let i = 0; i < 5; i++) {
      const ang = (TAU * i) / 5;
      addEllipsoid(
        [Math.sin(ang) * 0.28, 2.46, Math.cos(ang) * 0.26],
        [0.16, 0.26, 0.12],
        accent,
        0,
        {
          taper: 0.4,
          rot: [0.45 * Math.cos(ang), ang, -0.45 * Math.sin(ang)],
          segments: 22,
          bands: 16,
          ao: 0.07,
        },
      );
    }
    addEllipsoid([0, 2.48, 0], [0.16, 0.14, 0.16], '#ffe066', 0, {
      segments: 20,
      bands: 14,
      ao: 0.05,
    });
    addMascotArms('#ffc2d6', 1.14, 0.9, 0.24);
    addMascotFeet('#ffad5c', 0.52, 0.17, 0.78);
    return true;
  }

  if (modelId === 111) {
    // 北京 · 御猫糖葫芦 (Beijing Palace Cat — chubby ginger cat with imperial hat & tanghulu skewer!)
    addCityShirtBase(1.08, 0.62, 0.98, 0.58);
    addEllipsoid([0, 1.58, 0.02], [1.16, 0.88, 1.04], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    mirror((side) => {
      addEllipsoid([side * 0.84, 2.26, 0.02], [0.3, 0.36, 0.24], body, 2, {
        taper: 0.48,
        lean: side * 0.12,
        segments: 36,
        bands: 26,
        ao: 0.1,
      });
    });
    // Cute red imperial melon cap + gold finial bead
    addEllipsoid([0, 2.42, 0.02], [0.54, 0.24, 0.5], accent, 0, {
      power: 0.88,
      segments: 40,
      bands: 20,
      ao: 0.1,
    });
    addEllipsoid([0, 2.68, 0.02], [0.11, 0.11, 0.11], '#ffd440', 0, {
      segments: 20,
      bands: 14,
      ao: 0.05,
    });
    // Tanghulu (3 glossy red hawthorn berries on right side!)
    for (let i = 0; i < 3; i++) {
      addEllipsoid([1.26, 1.18 + i * 0.28, 0.38], [0.16, 0.15, 0.16], '#e82936', 0, {
        segments: 22,
        bands: 16,
        ao: 0.06,
      });
    }
    addMascotArms('#ffd08a', 1.12, 0.9, 0.26);
    addMascotFeet('#fff4e0', 0.54, 0.18, 0.8);
    return true;
  }

  if (modelId === 112) {
    // 上海 · 生煎包猫 (Shanghai Shengjian Bao — crispy golden-bottom plump pan-fried bun + scallions!)
    addCityShirtBase(1.08, 0.6, 0.98, 0.58);
    // Crispy golden fried rim under the white bun
    addEllipsoid([0, 1.18, 0.02], [1.14, 0.26, 1.04], accent, 0, {
      power: 0.88,
      segments: 60,
      bands: 24,
      ao: 0.14,
    });
    // Plump white steamed bun head (paint = 1)
    addEllipsoid([0, 1.56, 0.02], [1.16, 0.84, 1.04], body, 1, {
      power: 0.9,
      taper: 0.14,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Cute pinched bun top knot + green scallion & black sesame dots!
    addEllipsoid([0, 2.38, 0.02], [0.24, 0.14, 0.24], '#fff6e8', 0, {
      segments: 26,
      bands: 16,
      ao: 0.08,
    });
    for (const [sx, sy, sz, col] of [
      [-0.22, 2.34, 0.24, '#47b856'],
      [0.24, 2.32, 0.22, '#47b856'],
      [0.04, 2.38, 0.26, '#262426'],
      [-0.14, 2.26, 0.42, '#262426'],
      [0.18, 2.26, 0.42, '#262426'],
    ] as const) {
      addEllipsoid([sx, sy, sz], [0.07, 0.04, 0.07], col, 0, {
        segments: 14,
        bands: 10,
        ao: 0.04,
      });
    }
    addMascotArms('#fff5e6', 1.12, 0.88, 0.26);
    addMascotFeet(accent, 0.54, 0.18, 0.78);
    return true;
  }

  if (modelId === 113) {
    // 青岛 · 蛤蜊哥 (Qingdao Beer & Clam — cute shell buddy crowned with frothy white beer foam!)
    addCityShirtBase(1.08, 0.62, 0.98, 0.58);
    addEllipsoid([0, 1.54, 0.02], [1.18, 0.82, 1.02], body, 1, {
      power: 0.9,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Frothy white beer foam crown bubbles on top of head!
    for (const [fx, fy, fz, fr] of [
      [-0.44, 2.28, 0.08, 0.26],
      [-0.14, 2.38, 0.12, 0.3],
      [0.2, 2.36, 0.1, 0.29],
      [0.48, 2.26, 0.06, 0.24],
    ] as const) {
      addEllipsoid([fx, fy, fz], [fr, fr * 0.85, fr], '#ffffff', 0, {
        segments: 26,
        bands: 18,
        ao: 0.08,
      });
    }
    addMascotArms('#f0cfa3', 1.14, 0.88, 0.26);
    addMascotFeet(accent, 0.54, 0.18, 0.8);
    return true;
  }

  if (modelId === 114) {
    // 天津 · 煎饼大鹅 (Tianjin Jianbing Goose — cool snow-white goose wearing cool sunglasses!)
    addCityShirtBase(1.08, 0.62, 0.98, 0.58);
    addEllipsoid([0, 1.62, 0.02], [1.12, 0.88, 1.02], body, 1, {
      power: 0.91,
      taper: 0.1,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Orange goose beak + forehead knob
    addEllipsoid([0, 1.44, 1.02], [0.3, 0.14, 0.24], accent, 0, {
      power: 0.9,
      segments: 32,
      bands: 20,
      ao: 0.1,
    });
    addEllipsoid([0, 1.66, 0.96], [0.16, 0.12, 0.12], '#ff8e30', 0, {
      segments: 20,
      bands: 14,
      ao: 0.06,
    });
    // Cool dark retro sunglasses perched on forehead!
    mirror((side) => {
      addEllipsoid([side * 0.34, 2.22, 0.72], [0.26, 0.17, 0.08], '#23262e', 0, {
        rot: [-0.25, side * 0.2, 0],
        segments: 24,
        bands: 16,
        ao: 0.06,
      });
    });
    addMascotArms('#fff7ec', 1.14, 0.9, 0.24);
    addMascotFeet(accent, 0.54, 0.17, 0.8);
    return true;
  }

  if (modelId === 115) {
    // 深圳 · 搞钱牛牛 (Shenzhen Hustle Bull — cute cream calf with horns & golden yuanbao ingot on head!)
    addCityShirtBase(1.08, 0.62, 0.98, 0.58);
    addEllipsoid([0, 1.58, 0.02], [1.16, 0.88, 1.04], body, 1, {
      power: 0.91,
      taper: 0.08,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Plump soft peach muzzle positioned cleanly below the eyes
    addEllipsoid([0, 1.3, 0.96], [0.44, 0.21, 0.24], '#ffe4cf', 0, {
      power: 0.9,
      segments: 38,
      bands: 22,
      ao: 0.1,
    });
    mirror((side) => {
      // Cute curved cream horns & floppy calf ears
      addEllipsoid([side * 0.72, 2.36, 0.06], [0.18, 0.34, 0.18], '#fff3d6', 0, {
        taper: 0.5,
        rot: [0.1, 0, -side * 0.35],
        segments: 28,
        bands: 20,
        ao: 0.08,
      });
      addEllipsoid([side * 1.1, 1.98, 0.0], [0.28, 0.18, 0.2], '#ebb582', 0, {
        rot: [0, 0, side * 0.32],
        segments: 24,
        bands: 16,
        ao: 0.08,
      });
    });
    // Shining golden Yuanbao ingot on top of head!
    addEllipsoid([0, 2.48, 0.06], [0.46, 0.18, 0.26], accent, 0, {
      power: 0.86,
      segments: 34,
      bands: 20,
      ao: 0.08,
    });
    addEllipsoid([0, 2.64, 0.06], [0.22, 0.16, 0.18], '#ffe366', 0, {
      segments: 26,
      bands: 16,
      ao: 0.06,
    });
    addMascotArms(body, 1.12, 0.9, 0.26);
    addMascotFeet('#96633c', 0.56, 0.18, 0.8);
    return true;
  }

  return false;
}
