import { createCurvedTube, TAU } from '../primitives';
import type { PartBuilderContext } from './helpers';

export function buildAnimeCharacter(modelId: number, ctx: PartBuilderContext): boolean {
  const { body, accent, pushPart, addEllipsoid, mirror } = ctx;

  if (modelId === 5) {
    // 甜心少女 (Sweetheart Anime Figurine)
    addEllipsoid([0, 0.34, 0.0], [1.02, 0.35, 0.88], '#ff9bb5', 0, {
      power: 0.88,
      top: 1.05,
      taper: 0.28,
      segments: 96,
      bands: 44,
      ao: 0.22,
    });
    addEllipsoid([0, 0.65, 0.02], [0.68, 0.14, 0.56], accent, 0, {
      power: 0.9,
      segments: 56,
      bands: 24,
      ao: 0.14,
    });
    addEllipsoid([0, 1.06, -0.02], [0.68, 0.52, 0.54], '#fff8f2', 9, {
      power: 0.94,
      taper: -0.14,
      segments: 96,
      bands: 56,
      ao: 0.2,
    });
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
    addEllipsoid([0, 1.44, 0.54], [0.065, 0.065, 0.05], '#ffdf77', 0, {
      segments: 20,
      bands: 14,
      ao: 0.05,
    });
    addEllipsoid([0, 1.6, 0.0], [0.24, 0.22, 0.23], body, 0, {
      power: 0.95,
      segments: 36,
      bands: 20,
      ao: 0.18,
    });
    addEllipsoid([0, 2.2, 0.06], [0.84, 0.72, 0.78], body, 1, {
      power: 0.93,
      top: 0.96,
      taper: 0.06,
      segments: 144,
      bands: 88,
      ao: 0.22,
    });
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
    return true;
  }

  if (modelId === 9) {
    // 美少女战士月野兔 (Sailor Moon / Usagi Tsukino)
    const hair = '#ffe052';
    const sailorBlue = '#2c6be0';
    const ribbonRed = '#e82c4f';

    // Blue sailor pleated skirt
    addEllipsoid([0, 0.34, 0.0], [1.02, 0.35, 0.88], sailorBlue, 0, {
      power: 0.88,
      top: 1.05,
      taper: 0.28,
      segments: 92,
      bands: 42,
      ao: 0.22,
    });
    // White sailor blouse torso (paint = 13 draws blue sailor collar with white trim)
    addEllipsoid([0, 1.06, -0.02], [0.7, 0.54, 0.58], '#ffffff', 13, {
      power: 0.93,
      taper: -0.1,
      segments: 96,
      bands: 56,
      ao: 0.2,
    });
    // Big iconic red sailor chest bow + golden brooch
    mirror((side) => {
      addEllipsoid([side * 0.25, 1.18, 0.56], [0.24, 0.16, 0.12], ribbonRed, 0, {
        rot: [0.15, side * 0.25, -side * 0.2],
        segments: 28,
        bands: 20,
        ao: 0.1,
      });
    });
    addEllipsoid([0, 1.18, 0.62], [0.12, 0.12, 0.09], '#ffd644', 0, {
      segments: 22,
      bands: 16,
      ao: 0.06,
    });
    // White puff sleeves + white gloved arms
    mirror((side) => {
      addEllipsoid([side * 0.84, 1.32, 0.04], [0.26, 0.26, 0.26], '#ffffff', 0, {
        segments: 34,
        bands: 24,
        ao: 0.14,
      });
      addEllipsoid([side * 0.86, 0.84, 0.28], [0.18, 0.42, 0.19], '#ffffff', 0, {
        rot: [-0.45, side * 0.2, -side * 0.22],
        segments: 34,
        bands: 24,
        ao: 0.12,
      });
      addEllipsoid([side * 0.68, 0.56, 0.58], [0.16, 0.14, 0.17], '#ffffff', 0, {
        segments: 26,
        bands: 18,
        ao: 0.1,
      });
    });
    // Red choker + neck
    addEllipsoid([0, 1.54, 0.02], [0.25, 0.09, 0.24], ribbonRed, 0, {
      segments: 28,
      bands: 14,
      ao: 0.1,
    });
    addEllipsoid([0, 1.62, 0.0], [0.23, 0.2, 0.22], body, 0, {
      segments: 30,
      bands: 18,
      ao: 0.16,
    });
    // Anime head (paint = 1)
    addEllipsoid([0, 2.2, 0.06], [0.84, 0.72, 0.78], body, 1, {
      power: 0.93,
      top: 0.96,
      taper: 0.06,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Golden tiara + red forehead gem
    addEllipsoid([0, 2.52, 0.76], [0.34, 0.06, 0.08], '#ffd440', 0, {
      segments: 28,
      bands: 14,
      ao: 0.06,
    });
    addEllipsoid([0, 2.52, 0.82], [0.07, 0.085, 0.05], ribbonRed, 0, {
      segments: 18,
      bands: 12,
      ao: 0.04,
    });
    // Blonde hair crown + center-parted bangs + twin odango meatball buns + long twin tails
    addEllipsoid([0, 2.34, -0.06], [0.92, 0.76, 0.85], hair, 0, {
      power: 0.93,
      segments: 88,
      bands: 52,
      ao: 0.18,
    });
    mirror((side) => {
      // Swept heart bangs
      addEllipsoid([side * 0.4, 2.66, 0.56], [0.38, 0.25, 0.28], hair, 0, {
        rot: [0.24, side * 0.3, -side * 0.38],
        segments: 38,
        bands: 24,
        ao: 0.1,
      });
      // Face-framing strands
      addEllipsoid([side * 0.75, 2.02, 0.42], [0.17, 0.48, 0.2], hair, 0, {
        taper: 0.26,
        rot: [0.06, side * 0.24, side * 0.1],
        segments: 32,
        bands: 24,
        ao: 0.1,
      });
      // Iconic odango buns
      addEllipsoid([side * 0.76, 2.86, 0.0], [0.33, 0.32, 0.31], hair, 0, {
        segments: 40,
        bands: 28,
        ao: 0.12,
      });
      // Red odango hairpins
      addEllipsoid([side * 0.78, 2.86, 0.26], [0.12, 0.12, 0.08], ribbonRed, 0, {
        segments: 20,
        bands: 14,
        ao: 0.06,
      });
      // Long flowing blonde twin tails
      pushPart(
        createCurvedTube(
          [
            [side * 0.86, 2.74, -0.14],
            [side * 1.18, 2.24, -0.32],
            [side * 1.32, 1.56, -0.34],
            [side * 1.24, 0.84, -0.22],
            [side * 1.12, 0.36, -0.1],
          ],
          0.22,
        ),
        hair,
        0,
      );
    });
    return true;
  }

  if (modelId === 10) {
    // 蒙奇·D·路飞 (Monkey D. Luffy)
    // Blue shorts base
    addEllipsoid([0, 0.32, 0.0], [0.92, 0.34, 0.8], '#2d68b8', 0, {
      power: 0.88,
      taper: 0.16,
      segments: 84,
      bands: 40,
      ao: 0.22,
    });
    // Yellow waist sash
    addEllipsoid([0, 0.66, 0.02], [0.76, 0.16, 0.64], '#ffd43b', 0, {
      power: 0.9,
      segments: 56,
      bands: 24,
      ao: 0.14,
    });
    // Iconic open red vest showing chest + X-scar (paint = 14)
    addEllipsoid([0, 1.1, -0.02], [0.76, 0.54, 0.6], '#e53935', 14, {
      power: 0.92,
      taper: -0.06,
      segments: 96,
      bands: 56,
      ao: 0.2,
    });
    // Gold vest buttons
    for (let i = 0; i < 3; i++) {
      addEllipsoid([0.24, 0.88 + i * 0.22, 0.56], [0.055, 0.055, 0.045], '#ffd744', 0, {
        segments: 16,
        bands: 12,
        ao: 0.05,
      });
    }
    // Red vest sleeves + arms + fists
    mirror((side) => {
      addEllipsoid([side * 0.88, 1.22, 0.06], [0.24, 0.34, 0.24], '#e53935', 0, {
        rot: [0.15, 0, side * 0.36],
        segments: 34,
        bands: 24,
        ao: 0.14,
      });
      addEllipsoid([side * 0.94, 0.82, 0.32], [0.19, 0.34, 0.19], body, 0, {
        rot: [-0.5, side * 0.2, -side * 0.22],
        segments: 32,
        bands: 22,
        ao: 0.12,
      });
      addEllipsoid([side * 0.74, 0.58, 0.62], [0.18, 0.17, 0.19], body, 0, {
        segments: 28,
        bands: 20,
        ao: 0.1,
      });
    });
    // Neck + head (paint = 1 renders under-eye scar + big D-grin)
    addEllipsoid([0, 1.6, 0.0], [0.25, 0.2, 0.24], body, 0, {
      segments: 30,
      bands: 18,
      ao: 0.16,
    });
    addEllipsoid([0, 2.14, 0.06], [0.85, 0.72, 0.78], body, 1, {
      power: 0.93,
      top: 0.95,
      taper: 0.05,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    mirror((side) => {
      addEllipsoid([side * 0.82, 2.08, 0.02], [0.14, 0.19, 0.12], body, 0, {
        segments: 22,
        bands: 16,
        ao: 0.1,
      });
    });
    // Messy black hair tufts under straw hat
    addEllipsoid([0, 2.24, -0.14], [0.92, 0.68, 0.8], '#202226', 0, {
      power: 0.92,
      segments: 76,
      bands: 44,
      ao: 0.16,
    });
    for (const [bx, by, bz, rz] of [
      [-0.58, 2.46, 0.58, 0.55],
      [-0.22, 2.52, 0.7, 0.2],
      [0.16, 2.52, 0.7, -0.15],
      [0.54, 2.46, 0.58, -0.5],
    ] as const) {
      addEllipsoid([bx, by, bz], [0.2, 0.24, 0.18], '#202226', 0, {
        taper: 0.45,
        rot: [0.35, 0, rz],
        segments: 26,
        bands: 18,
        ao: 0.08,
      });
    }
    // Iconic yellow straw hat: wide brim + red ribbon band + rounded dome
    addEllipsoid([0, 2.66, -0.04], [1.46, 0.12, 1.38], '#f6cb52', 0, {
      rot: [-0.14, 0, 0],
      power: 0.88,
      segments: 84,
      bands: 28,
      ao: 0.18,
    });
    addEllipsoid([0, 2.8, -0.06], [0.94, 0.18, 0.9], '#e53935', 0, {
      rot: [-0.14, 0, 0],
      power: 0.9,
      segments: 68,
      bands: 22,
      ao: 0.12,
    });
    addEllipsoid([0, 2.94, -0.08], [0.9, 0.42, 0.86], '#f6cb52', 0, {
      rot: [-0.14, 0, 0],
      power: 0.9,
      taper: 0.14,
      segments: 76,
      bands: 36,
      ao: 0.14,
    });
    return true;
  }

  if (modelId === 12) {
    // 樱桃小丸子 (Chibi Maruko-chan)
    // Iconic red pleated skirt
    addEllipsoid([0, 0.36, 0.0], [1.0, 0.37, 0.86], accent, 0, {
      power: 0.88,
      top: 1.04,
      taper: 0.26,
      segments: 92,
      bands: 42,
      ao: 0.22,
    });
    // White collared shirt with red suspender straps (paint = 15)
    addEllipsoid([0, 1.04, -0.02], [0.72, 0.52, 0.58], '#ffffff', 15, {
      power: 0.93,
      taper: -0.08,
      segments: 92,
      bands: 52,
      ao: 0.2,
    });
    mirror((side) => {
      // White shirt sleeves + cute hands
      addEllipsoid([side * 0.86, 1.06, 0.14], [0.24, 0.36, 0.24], '#ffffff', 0, {
        rot: [-0.24, 0, side * 0.36],
        segments: 34,
        bands: 24,
        ao: 0.14,
      });
      addEllipsoid([side * 0.78, 0.66, 0.46], [0.16, 0.16, 0.18], body, 0, {
        segments: 26,
        bands: 18,
        ao: 0.1,
      });
    });
    // Neck + round cute head (paint = 1)
    addEllipsoid([0, 1.54, 0.0], [0.24, 0.18, 0.23], body, 0, {
      segments: 28,
      bands: 16,
      ao: 0.16,
    });
    addEllipsoid([0, 2.12, 0.06], [0.88, 0.74, 0.8], body, 1, {
      power: 0.92,
      segments: 144,
      bands: 86,
      ao: 0.22,
    });
    // Iconic black bob haircut (dome + rounded bob cheeks + 5 jagged zigzag bangs!)
    addEllipsoid([0, 2.26, -0.08], [0.98, 0.82, 0.88], '#222228', 0, {
      power: 0.91,
      segments: 92,
      bands: 56,
      ao: 0.18,
    });
    mirror((side) => {
      addEllipsoid([side * 0.82, 1.94, 0.16], [0.28, 0.56, 0.44], '#222228', 0, {
        taper: -0.14,
        power: 0.9,
        rot: [0.05, side * 0.15, -side * 0.08],
        segments: 42,
        bands: 30,
        ao: 0.14,
      });
    });
    // 5 iconic zigzag triangular bangs across forehead
    for (let i = -2; i <= 2; i++) {
      addEllipsoid([i * 0.26, 2.6, 0.68 - Math.abs(i) * 0.06], [0.17, 0.24, 0.18], '#222228', 0, {
        taper: -0.55,
        rot: [0.24, i * 0.14, -i * 0.06],
        segments: 24,
        bands: 18,
        ao: 0.08,
      });
    }
    return true;
  }

  if (modelId === 13) {
    // 贝蒂娃娃 (Betty Boop)
    // Classic red retro sweetheart dress
    addEllipsoid([0, 0.34, 0.0], [0.96, 0.36, 0.84], accent, 0, {
      power: 0.88,
      top: 1.04,
      taper: 0.26,
      segments: 88,
      bands: 42,
      ao: 0.22,
    });
    addEllipsoid([0, 1.04, -0.02], [0.66, 0.52, 0.54], accent, 9, {
      power: 0.94,
      taper: -0.12,
      segments: 92,
      bands: 52,
      ao: 0.2,
    });
    // Curvy sweetheart red bodice
    mirror((side) => {
      addEllipsoid([side * 0.32, 1.14, 0.42], [0.38, 0.36, 0.39], accent, 0, {
        power: 0.94,
        top: 0.92,
        rot: [0.16, side * 0.2, -side * 0.08],
        segments: 60,
        bands: 40,
        ao: 0.15,
      });
    });
    // Bare retro arms + cute hands
    mirror((side) => {
      addEllipsoid([side * 0.82, 1.14, 0.04], [0.21, 0.42, 0.21], body, 0, {
        rot: [0.16, 0, side * 0.28],
        segments: 34,
        bands: 24,
        ao: 0.12,
      });
      addEllipsoid([side * 0.82, 0.7, 0.36], [0.18, 0.32, 0.18], body, 0, {
        rot: [-0.6, side * 0.24, -side * 0.36],
        segments: 32,
        bands: 22,
        ao: 0.1,
      });
      addEllipsoid([side * 0.62, 0.56, 0.64], [0.15, 0.13, 0.17], body, 0, {
        segments: 24,
        bands: 18,
        ao: 0.08,
      });
    });
    // Neck + expressive round head (paint = 1 renders big lashes + red heart lips)
    addEllipsoid([0, 1.6, 0.0], [0.22, 0.22, 0.21], body, 0, {
      segments: 30,
      bands: 18,
      ao: 0.16,
    });
    addEllipsoid([0, 2.22, 0.06], [0.86, 0.74, 0.8], body, 1, {
      power: 0.92,
      segments: 144,
      bands: 86,
      ao: 0.22,
    });
    // Gold hoop earrings
    mirror((side) => {
      addEllipsoid([side * 0.86, 1.98, 0.12], [0.11, 0.15, 0.06], '#ffd447', 0, {
        segments: 22,
        bands: 16,
        ao: 0.06,
      });
    });
    // Glossy jet-black curly retro bob + signature kiss-curls
    addEllipsoid([0, 2.38, -0.08], [0.94, 0.76, 0.86], '#1c1b20', 0, {
      power: 0.92,
      segments: 88,
      bands: 52,
      ao: 0.18,
    });
    // Ring of glossy curls framing her bob
    for (let i = 0; i < 6; i++) {
      const ang = -1.45 + (i / 5) * 2.9;
      addEllipsoid(
        [Math.sin(ang) * 0.92, 2.02 + Math.cos(ang) * 0.08, Math.cos(ang) * 0.15 - 0.05],
        [0.24, 0.28, 0.24],
        '#1c1b20',
        0,
        { segments: 28, bands: 20, ao: 0.1 },
      );
    }
    // 3 cute forehead kiss-curls
    for (const [cx, cy, cz, rz] of [
      [-0.44, 2.66, 0.62, 0.45],
      [0.0, 2.7, 0.68, 0.12],
      [0.44, 2.66, 0.62, -0.45],
    ] as const) {
      addEllipsoid([cx, cy, cz], [0.22, 0.19, 0.2], '#1c1b20', 0, {
        rot: [0.22, 0, rz],
        segments: 26,
        bands: 18,
        ao: 0.08,
      });
    }
    return true;
  }

  if (modelId === 14) {
    // 井上织姬 (Orihime Inoue)
    const hair = '#f28238';
    const skirtBlue = '#5c7296';
    const pinBlue = '#6ec8ff';

    // Pleated school skirt base
    addEllipsoid([0, 0.34, 0.0], [1.02, 0.35, 0.88], skirtBlue, 0, {
      power: 0.88,
      top: 1.05,
      taper: 0.28,
      segments: 92,
      bands: 42,
      ao: 0.22,
    });
    // Crisp white shirt + curvy bust
    addEllipsoid([0, 1.06, -0.02], [0.68, 0.52, 0.54], '#fffaf5', 9, {
      power: 0.94,
      taper: -0.14,
      segments: 92,
      bands: 52,
      ao: 0.2,
    });
    mirror((side) => {
      addEllipsoid([side * 0.35, 1.15, 0.44], [0.43, 0.4, 0.44], '#fffaf5', 10, {
        power: 0.94,
        top: 0.92,
        rot: [0.18, side * 0.22, -side * 0.08],
        segments: 68,
        bands: 44,
        ao: 0.16,
      });
    });
    // Blue school collar ribbon bow
    mirror((side) => {
      addEllipsoid([side * 0.17, 1.46, 0.52], [0.17, 0.1, 0.09], '#4a8fe8', 0, {
        rot: [0.16, side * 0.22, -side * 0.2],
        segments: 22,
        bands: 16,
        ao: 0.08,
      });
    });
    // Sleeves & hands
    mirror((side) => {
      addEllipsoid([side * 0.84, 1.18, 0.02], [0.24, 0.44, 0.24], '#fffaf5', 0, {
        rot: [0.16, 0, side * 0.26],
        segments: 38,
        bands: 26,
        ao: 0.14,
      });
      addEllipsoid([side * 0.86, 0.72, 0.34], [0.2, 0.36, 0.21], '#fffaf5', 0, {
        rot: [-0.62, side * 0.25, -side * 0.38],
        segments: 34,
        bands: 24,
        ao: 0.12,
      });
      addEllipsoid([side * 0.64, 0.56, 0.64], [0.16, 0.14, 0.18], body, 0, {
        segments: 26,
        bands: 18,
        ao: 0.1,
      });
    });
    // Neck + gentle anime head (paint = 1)
    addEllipsoid([0, 1.6, 0.0], [0.24, 0.22, 0.23], body, 0, {
      segments: 30,
      bands: 18,
      ao: 0.16,
    });
    addEllipsoid([0, 2.2, 0.06], [0.84, 0.72, 0.78], body, 1, {
      power: 0.93,
      top: 0.96,
      taper: 0.06,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Long lush ginger-orange hair (crown + flowing back hair + bangs + side locks)
    addEllipsoid([0, 2.34, -0.08], [0.94, 0.78, 0.88], hair, 0, {
      power: 0.93,
      segments: 88,
      bands: 52,
      ao: 0.18,
    });
    addEllipsoid([0, 1.38, -0.58], [0.96, 1.06, 0.44], '#e5722c', 0, {
      taper: -0.18,
      power: 0.9,
      segments: 64,
      bands: 40,
      ao: 0.16,
    });
    addEllipsoid([0, 2.68, 0.62], [0.4, 0.24, 0.28], hair, 0, {
      rot: [0.3, 0, 0],
      segments: 38,
      bands: 24,
      ao: 0.1,
    });
    mirror((side) => {
      addEllipsoid([side * 0.44, 2.6, 0.56], [0.36, 0.26, 0.28], hair, 0, {
        rot: [0.22, side * 0.3, -side * 0.34],
        segments: 36,
        bands: 24,
        ao: 0.1,
      });
      addEllipsoid([side * 0.76, 1.98, 0.4], [0.2, 0.58, 0.24], hair, 0, {
        taper: 0.22,
        rot: [0.06, side * 0.24, side * 0.08],
        segments: 34,
        bands: 24,
        ao: 0.1,
      });
      // Iconic Shun Shun Rikka 6-petal light-blue floral hairpins on both sides!
      const px = side * 0.68;
      const py = 2.48;
      const pz = 0.56;
      for (let k = 0; k < 6; k++) {
        const ang = (TAU * k) / 6;
        addEllipsoid(
          [px + Math.cos(ang) * 0.075, py + Math.sin(ang) * 0.075, pz + 0.02],
          [0.055, 0.055, 0.04],
          pinBlue,
          0,
          { segments: 14, bands: 10, ao: 0.04 },
        );
      }
      addEllipsoid([px, py, pz + 0.04], [0.045, 0.045, 0.04], '#e8f7ff', 0, {
        segments: 14,
        bands: 10,
        ao: 0.03,
      });
    });
    return true;
  }

  if (modelId === 15) {
    // 七武海蛇姬 (Boa Hancock)
    const hair = '#1b1d24';
    const cheongsam = '#c8203c';
    const gold = '#f5c84c';

    // Crimson qipao lower skirt with gold waist sash
    addEllipsoid([0, 0.34, 0.0], [1.0, 0.35, 0.86], cheongsam, 16, {
      power: 0.88,
      top: 1.05,
      taper: 0.26,
      segments: 92,
      bands: 42,
      ao: 0.22,
    });
    addEllipsoid([0, 0.66, 0.02], [0.68, 0.13, 0.56], gold, 0, {
      power: 0.9,
      segments: 52,
      bands: 22,
      ao: 0.12,
    });
    // Fitted crimson qipao torso + glamorous curvy bust
    addEllipsoid([0, 1.08, -0.02], [0.68, 0.52, 0.54], cheongsam, 16, {
      power: 0.94,
      taper: -0.14,
      segments: 96,
      bands: 56,
      ao: 0.2,
    });
    mirror((side) => {
      addEllipsoid([side * 0.36, 1.16, 0.45], [0.44, 0.41, 0.45], cheongsam, 16, {
        power: 0.94,
        top: 0.92,
        rot: [0.18, side * 0.22, -side * 0.08],
        segments: 70,
        bands: 46,
        ao: 0.16,
      });
    });
    // High crimson mandarin collar with gold trim
    addEllipsoid([0, 1.54, 0.02], [0.29, 0.13, 0.27], cheongsam, 0, {
      segments: 34,
      bands: 16,
      ao: 0.12,
    });
    // Sleeves & slender arms
    mirror((side) => {
      addEllipsoid([side * 0.84, 1.24, 0.02], [0.24, 0.32, 0.24], cheongsam, 0, {
        rot: [0.14, 0, side * 0.28],
        segments: 34,
        bands: 24,
        ao: 0.12,
      });
      addEllipsoid([side * 0.86, 0.76, 0.3], [0.18, 0.38, 0.19], body, 0, {
        rot: [-0.56, side * 0.22, -side * 0.32],
        segments: 32,
        bands: 22,
        ao: 0.1,
      });
      addEllipsoid([side * 0.64, 0.56, 0.62], [0.15, 0.13, 0.17], body, 0, {
        segments: 24,
        bands: 18,
        ao: 0.08,
      });
    });
    // Neck + regal anime head (paint = 1 renders confident eyes + ruby lips)
    addEllipsoid([0, 1.62, 0.0], [0.23, 0.22, 0.22], body, 0, {
      segments: 30,
      bands: 18,
      ao: 0.16,
    });
    addEllipsoid([0, 2.22, 0.06], [0.84, 0.72, 0.78], body, 1, {
      power: 0.93,
      top: 0.96,
      taper: 0.06,
      segments: 140,
      bands: 84,
      ao: 0.22,
    });
    // Golden snake hoop earrings
    mirror((side) => {
      addEllipsoid([side * 0.84, 1.94, 0.1], [0.1, 0.18, 0.06], gold, 0, {
        segments: 22,
        bands: 16,
        ao: 0.06,
      });
    });
    // Iconic jet-black hime-cut hair (crown + long straight back curtain + straight bangs + long hime cheek locks)
    addEllipsoid([0, 2.36, -0.08], [0.94, 0.78, 0.88], hair, 0, {
      power: 0.93,
      segments: 88,
      bands: 52,
      ao: 0.18,
    });
    addEllipsoid([0, 1.32, -0.6], [1.0, 1.14, 0.44], hair, 0, {
      taper: -0.16,
      power: 0.9,
      segments: 68,
      bands: 42,
      ao: 0.16,
    });
    // Straight center-parted hime bangs
    mirror((side) => {
      addEllipsoid([side * 0.34, 2.66, 0.62], [0.36, 0.22, 0.26], hair, 0, {
        rot: [0.24, side * 0.22, -side * 0.16],
        segments: 34,
        bands: 22,
        ao: 0.1,
      });
      // Iconic straight hime-cut cheek locks
      addEllipsoid([side * 0.76, 1.9, 0.42], [0.18, 0.62, 0.22], hair, 0, {
        taper: 0.12,
        rot: [0.05, side * 0.2, side * 0.04],
        segments: 34,
        bands: 24,
        ao: 0.1,
      });
    });
    return true;
  }

  return false;
}
