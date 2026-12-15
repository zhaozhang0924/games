import { createCurvedTube } from '../primitives';
import type { PartBuilderContext } from './helpers';

export function buildMascotCharacter(modelId: number, ctx: PartBuilderContext): boolean {
  const { body, accent, pushPart, addEllipsoid, addBody, mirror } = ctx;

  if (modelId === 18) {
    // 史努比 (Snoopy)
    // Seated chubby white beagle torso (paint = 19 adds iconic black back spot)
    addEllipsoid([0, 0.72, -0.06], [0.78, 0.74, 0.74], body, 19, {
      power: 0.91,
      taper: 0.14,
      segments: 112,
      bands: 68,
      ao: 0.24,
    });
    // Signature bright red dog collar
    addEllipsoid([0, 1.38, 0.02], [0.43, 0.12, 0.41], accent, 0, {
      power: 0.9,
      segments: 52,
      bands: 22,
      ao: 0.14,
    });
    mirror((side) => {
      // Cute resting arms
      addEllipsoid([side * 0.72, 0.86, 0.36], [0.24, 0.4, 0.26], body, 0, {
        rot: [-0.42, side * 0.18, side * 0.38],
        power: 0.93,
        segments: 38,
        bands: 26,
        ao: 0.14,
      });
      // Big signature rounded Snoopy feet with paw lines (paint = 3)
      addEllipsoid([side * 0.56, 0.24, 0.78], [0.34, 0.24, 0.48], body, 3, {
        rot: [0.06, side * 0.18, 0],
        power: 0.91,
        segments: 44,
        bands: 28,
        ao: 0.18,
      });
    });
    // Cute upturned white beagle tail
    addEllipsoid([0, 0.46, -0.84], [0.16, 0.36, 0.18], body, 0, {
      rot: [-0.62, 0, 0],
      taper: 0.32,
      power: 0.92,
      segments: 32,
      bands: 22,
      ao: 0.12,
    });
    // Rounded white beagle cranium (paint = 1 renders classic Peanuts oval eyes & brows)
    addEllipsoid([0, 2.18, -0.02], [0.84, 0.74, 0.84], body, 1, {
      power: 0.92,
      top: 0.96,
      segments: 148,
      bands: 88,
      ao: 0.22,
    });
    // Prominent rounded forward beagle muzzle (paint = 18 renders wide Peanuts smile)
    addEllipsoid([0, 1.8, 0.62], [0.62, 0.4, 0.6], body, 18, {
      power: 0.91,
      rot: [0.06, 0, 0],
      segments: 108,
      bands: 64,
      ao: 0.18,
    });
    // Big glossy jet-black button nose on tip of muzzle
    addEllipsoid([0, 1.94, 1.2], [0.22, 0.17, 0.17], '#1b1b20', 0, {
      power: 0.9,
      segments: 40,
      bands: 28,
      ao: 0.1,
    });
    // Signature long floppy jet-black teardrop ears
    mirror((side) => {
      addEllipsoid([side * 0.88, 1.76, -0.06], [0.24, 0.68, 0.36], '#1b1b20', 0, {
        taper: -0.24,
        rot: [0.06, side * 0.12, side * 0.22],
        power: 0.91,
        segments: 52,
        bands: 38,
        ao: 0.16,
      });
    });
    return true;
  }

  if (modelId === 17) {
    // 爆笑虫子 LARVA (Red & Yellow iconic duo!)
    // --- Red (小红, left) ---
    addEllipsoid([-0.68, 0.9, 0.0], [0.65, 0.9, 0.68], body, 1, {
      rot: [0.05, 0.14, -0.07],
      power: 0.92,
      taper: 0.12,
      segments: 136,
      bands: 84,
      ao: 0.24,
    });
    // Red curled lower tail end
    addEllipsoid([-1.12, 0.34, -0.26], [0.42, 0.34, 0.44], '#df2621', 0, {
      power: 0.92,
      segments: 44,
      bands: 28,
      ao: 0.18,
    });
    // Red cute rounded nose bump
    addEllipsoid([-0.68, 1.18, 0.67], [0.11, 0.08, 0.09], '#f23c34', 0, {
      segments: 24,
      bands: 16,
      ao: 0.08,
    });

    // --- Yellow (小黄, right, taller with iconic twin antennae) ---
    addEllipsoid([0.58, 1.14, 0.02], [0.72, 1.14, 0.72], accent, 17, {
      rot: [0.04, -0.1, 0.06],
      power: 0.92,
      taper: 0.12,
      segments: 144,
      bands: 88,
      ao: 0.24,
    });
    // Yellow curled lower tail end
    addEllipsoid([1.06, 0.38, -0.28], [0.46, 0.36, 0.46], '#f5c822', 0, {
      power: 0.92,
      segments: 44,
      bands: 28,
      ao: 0.18,
    });
    // Yellow iconic twin wobbly antennae + tip bulbs
    pushPart(
      createCurvedTube(
        [
          [0.36, 2.22, 0.1],
          [0.24, 2.54, 0.18],
          [0.14, 2.78, 0.24],
        ],
        0.065,
      ),
      accent,
      0,
    );
    addEllipsoid([0.13, 2.82, 0.25], [0.095, 0.095, 0.095], '#ffe147', 0, {
      segments: 22,
      bands: 16,
      ao: 0.06,
    });
    pushPart(
      createCurvedTube(
        [
          [0.76, 2.22, 0.08],
          [0.9, 2.54, 0.16],
          [1.02, 2.76, 0.22],
        ],
        0.065,
      ),
      accent,
      0,
    );
    addEllipsoid([1.03, 2.8, 0.23], [0.095, 0.095, 0.095], '#ffe147', 0, {
      segments: 22,
      bands: 16,
      ao: 0.06,
    });
    // Yellow rounded nose bump
    addEllipsoid([0.58, 1.5, 0.73], [0.13, 0.095, 0.1], '#ffe34d', 0, {
      segments: 24,
      bands: 16,
      ao: 0.08,
    });
    return true;
  }

  if (modelId === 6) {
    // 吉伊卡哇 (Chiikawa)
    addEllipsoid([0, 1.04, 0], [1.28, 1.04, 1.18], body, 1, {
      power: 0.9,
      top: 1.12,
      taper: 0.1,
      segments: 152,
      bands: 92,
      ao: 0.24,
    });
    mirror((side) => {
      // Small round ears
      addEllipsoid([side * 0.82, 2.04, 0.04], [0.29, 0.29, 0.25], body, 0, {
        power: 0.92,
        segments: 44,
        bands: 30,
        ao: 0.12,
      });
      // Tiny stubby arms
      addEllipsoid([side * 1.16, 0.86, 0.32], [0.24, 0.26, 0.24], body, 0, {
        rot: [-0.24, 0, side * 0.45],
        power: 0.94,
        segments: 34,
        bands: 24,
        ao: 0.14,
      });
      // Chubby stubby feet
      addEllipsoid([side * 0.54, 0.22, 0.74], [0.28, 0.22, 0.34], body, 0, {
        rot: [0.06, side * 0.15, 0],
        power: 0.93,
        segments: 34,
        bands: 24,
        ao: 0.16,
      });
    });
    // Tiny round pom tail
    addEllipsoid([0, 0.42, -1.16], [0.26, 0.26, 0.26], body, 0, {
      segments: 30,
      bands: 22,
      ao: 0.14,
    });
    return true;
  }

  if (modelId === 7) {
    // 拉布布 (Labubu)
    // Fluffy brown monster onesie body
    addEllipsoid([0, 0.74, -0.04], [0.92, 0.74, 0.8], accent, 0, {
      power: 0.9,
      top: 1.04,
      taper: 0.16,
      segments: 96,
      bands: 56,
      ao: 0.22,
    });
    mirror((side) => {
      // Fuzzy arms + peach monster paws
      addEllipsoid([side * 0.94, 0.92, 0.2], [0.26, 0.38, 0.26], accent, 0, {
        rot: [-0.28, 0, side * 0.44],
        power: 0.92,
        segments: 38,
        bands: 26,
        ao: 0.14,
      });
      addEllipsoid([side * 1.0, 0.68, 0.48], [0.19, 0.16, 0.2], body, 0, {
        power: 0.93,
        segments: 28,
        bands: 20,
        ao: 0.1,
      });
      // Cute peach monster feet
      addEllipsoid([side * 0.5, 0.22, 0.68], [0.27, 0.22, 0.36], body, 3, {
        rot: [0.08, side * 0.18, 0],
        power: 0.93,
        segments: 34,
        bands: 24,
        ao: 0.16,
      });
    });
    // Fuzzy plush hood around head
    addEllipsoid([0, 1.72, -0.08], [1.06, 0.92, 0.92], accent, 0, {
      power: 0.92,
      taper: 0.05,
      segments: 108,
      bands: 64,
      ao: 0.2,
    });
    // Vinyl peach-cream face inset (paint = 1 renders mischievous 9-tooth grin)
    addEllipsoid([0, 1.66, 0.2], [0.88, 0.74, 0.74], body, 1, {
      power: 0.93,
      segments: 140,
      bands: 84,
      ao: 0.2,
    });
    // Iconic tall pointed bunny-monster ears with inner peach lining
    mirror((side) => {
      addEllipsoid([side * 0.5, 2.58, -0.06], [0.31, 0.72, 0.23], accent, 5, {
        taper: 0.5,
        lean: side * 0.1,
        power: 0.93,
        rot: [0, 0, -side * 0.08],
        segments: 52,
        bands: 40,
        ao: 0.14,
      });
    });
    // Small fluffy tail
    addEllipsoid([0, 0.44, -0.84], [0.28, 0.26, 0.28], accent, 0, {
      segments: 28,
      bands: 20,
    });
    return true;
  }

  if (modelId === 8) {
    // 皮卡丘 (Pikachu)
    addBody(1.36, 2.22, 1.2);
    // Long pointed ears with black tips (paint = 11)
    addEllipsoid([-0.82, 2.38, 0.02], [0.28, 0.78, 0.23], body, 11, {
      taper: 0.55,
      power: 0.94,
      rot: [0.05, 0, 0.34],
      segments: 52,
      bands: 42,
      ao: 0.12,
    });
    addEllipsoid([0.92, 2.26, 0.02], [0.28, 0.78, 0.23], body, 11, {
      taper: 0.55,
      power: 0.94,
      rot: [0.05, 0, -0.58],
      segments: 52,
      bands: 42,
      ao: 0.12,
    });
    mirror((side) => {
      // Cute front arms
      addEllipsoid([side * 0.88, 0.82, 0.86], [0.26, 0.32, 0.3], body, 0, {
        rot: [-0.45, side * 0.25, side * 0.48],
        power: 0.94,
        segments: 36,
        bands: 26,
        ao: 0.15,
      });
      // Feet
      addEllipsoid([side * 0.62, 0.19, 0.9], [0.27, 0.18, 0.4], body, 0, {
        rot: [0.05, side * 0.16, 0],
        power: 0.92,
        segments: 36,
        bands: 24,
        ao: 0.16,
      });
    });
    // Iconic zigzag lightning-bolt tail (brown base + 2 yellow bolt segments)
    addEllipsoid([0.78, 0.42, -0.96], [0.16, 0.32, 0.1], '#8d5324', 0, {
      rot: [0.12, -0.35, -0.55],
      power: 0.82,
      segments: 28,
      bands: 18,
      ao: 0.1,
    });
    addEllipsoid([1.1, 0.82, -1.04], [0.22, 0.38, 0.11], body, 0, {
      rot: [0.08, -0.35, 0.42],
      power: 0.82,
      segments: 30,
      bands: 20,
      ao: 0.1,
    });
    addEllipsoid([1.34, 1.38, -1.06], [0.34, 0.48, 0.12], body, 0, {
      rot: [0.05, -0.35, -0.45],
      power: 0.8,
      taper: -0.18,
      segments: 36,
      bands: 24,
      ao: 0.1,
    });
    return true;
  }

  if (modelId === 11) {
    // 龙猫 (Totoro)
    addBody(1.52, 2.52, 1.3);
    mirror((side) => {
      // Tall pointed grey ears
      addEllipsoid([side * 0.64, 2.66, -0.02], [0.25, 0.56, 0.23], body, 0, {
        taper: 0.56,
        lean: side * 0.08,
        power: 0.93,
        segments: 46,
        bands: 34,
        ao: 0.12,
      });
      // Plump side arms
      addEllipsoid([side * 1.38, 1.04, 0.24], [0.3, 0.54, 0.36], body, 0, {
        rot: [-0.26, -side * 0.15, side * 0.38],
        power: 0.93,
        segments: 40,
        bands: 28,
        ao: 0.18,
      });
      // Stubby grey feet
      addEllipsoid([side * 0.68, 0.2, 0.9], [0.32, 0.2, 0.38], body, 3, {
        rot: [0.06, side * 0.15, 0],
        power: 0.92,
        segments: 34,
        bands: 24,
        ao: 0.18,
      });
    });
    // Iconic green leaf hat on top of head
    addEllipsoid([0.04, 2.58, 0.1], [0.54, 0.1, 0.44], '#5eb95e', 0, {
      rot: [0.08, 0.2, -0.12],
      power: 0.88,
      segments: 42,
      bands: 20,
      ao: 0.12,
    });
    addEllipsoid([0.02, 2.74, 0.08], [0.045, 0.14, 0.045], '#4b9e4b', 0, {
      lean: 0.06,
      segments: 18,
      bands: 12,
      ao: 0.06,
    });
    // Big plump grey tail
    addEllipsoid([0, 0.48, -1.24], [0.52, 0.44, 0.58], body, 0, {
      taper: 0.16,
      power: 0.92,
      segments: 40,
      bands: 28,
      ao: 0.18,
    });
    return true;
  }

  if (modelId === 16) {
    // Hello Kitty
    // Iconic wide-oval pure white head (paint = 1: oval eyes, yellow nose, 3 whiskers, NO mouth)
    addEllipsoid([0, 1.72, 0.04], [1.26, 0.92, 0.94], body, 1, {
      power: 0.92,
      segments: 156,
      bands: 92,
      ao: 0.24,
    });
    mirror((side) => {
      // Pointed white cat ears
      addEllipsoid([side * 0.84, 2.38, 0.02], [0.34, 0.38, 0.27], body, 0, {
        taper: 0.5,
        lean: side * 0.12,
        power: 0.93,
        segments: 44,
        bands: 32,
        ao: 0.12,
      });
    });
    // Iconic red bow on left ear (viewer's right)
    mirror((side) => {
      addEllipsoid([0.66 + side * 0.23, 2.32 + side * 0.06, 0.46], [0.25, 0.19, 0.14], accent, 0, {
        rot: [0.16, 0.36, -0.26 + side * 0.24],
        power: 0.9,
        segments: 34,
        bands: 24,
        ao: 0.12,
      });
    });
    addEllipsoid([0.66, 2.32, 0.52], [0.12, 0.12, 0.11], accent, 0, {
      segments: 24,
      bands: 18,
      ao: 0.08,
    });
    // Blue overalls body + red shirt shoulders
    addEllipsoid([0, 0.52, 0.0], [0.76, 0.52, 0.64], '#3d7ee8', 12, {
      power: 0.9,
      taper: 0.12,
      segments: 88,
      bands: 52,
      ao: 0.22,
    });
    // Two yellow overall buttons
    mirror((side) => {
      addEllipsoid([side * 0.3, 0.72, 0.6], [0.085, 0.085, 0.06], '#ffd73b', 0, {
        segments: 20,
        bands: 14,
        ao: 0.06,
      });
      // Red sleeves + cute white paws
      addEllipsoid([side * 0.78, 0.74, 0.16], [0.24, 0.28, 0.24], accent, 0, {
        rot: [-0.2, 0, side * 0.45],
        power: 0.93,
        segments: 32,
        bands: 22,
        ao: 0.14,
      });
      addEllipsoid([side * 0.9, 0.56, 0.36], [0.18, 0.17, 0.19], body, 0, {
        segments: 28,
        bands: 20,
        ao: 0.1,
      });
      // Stubby white seated feet
      addEllipsoid([side * 0.46, 0.22, 0.6], [0.26, 0.22, 0.34], body, 0, {
        rot: [0.08, side * 0.18, 0],
        power: 0.92,
        segments: 32,
        bands: 22,
        ao: 0.16,
      });
    });
    return true;
  }

  return false;
}
