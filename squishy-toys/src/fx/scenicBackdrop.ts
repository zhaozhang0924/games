import type { AmbientTheme, CityScenicInfo, LandmarkArt } from '../config/cityLandmarks';

interface AmbientParticle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  phase: number;
  alpha: number;
}

const UNIVERSAL_THEME: {
  sky: readonly [string, string, string];
  terrace: readonly [string, string];
  accent: string;
  ambient: AmbientTheme;
} = {
  sky: ['#9fc8ff', '#dfd4ff', '#ffe8df'],
  terrace: ['#fff6f0', '#eaefff'],
  accent: '#7c8aff',
  ambient: 'sparkles',
};

export class ScenicBackdrop {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly reducedMotion: MediaQueryList;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private scenic: CityScenicInfo | null = null;
  private activeSpotIndex = 0;
  private vistaHorizonY = 0;
  private toyBaselineY = 0;
  private particles: AmbientParticle[] = [];

  constructor(canvas: HTMLCanvasElement, reducedMotion: MediaQueryList) {
    this.canvas = canvas;
    this.reducedMotion = reducedMotion;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create 2D context for scenic backdrop');
    this.ctx = ctx;
    this.seedParticles();
  }

  private seedParticles(): void {
    this.particles = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 37.3) % 100) / 100,
      y: ((i * 61.7) % 100) / 100,
      size: 3.5 + ((i * 19) % 7),
      speedX: 0.008 + ((i * 7) % 10) * 0.0014,
      speedY: 0.012 + ((i * 11) % 9) * 0.0022,
      phase: i * 0.95,
      alpha: 0.35 + ((i * 13) % 5) * 0.1,
    }));
  }

  setScene(scenic: CityScenicInfo | null, spotIndex = 0): void {
    this.scenic = scenic;
    this.activeSpotIndex = spotIndex;
    this.draw(performance.now() / 1000);
  }

  setLayoutMetrics(vistaHorizonY: number, toyBaselineY: number): void {
    this.vistaHorizonY = vistaHorizonY;
    this.toyBaselineY = toyBaselineY;
    this.draw(performance.now() / 1000);
  }

  resize(): void {
    this.dpr = Math.min(2, devicePixelRatio);
    this.width = innerWidth;
    this.height = innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.draw(performance.now() / 1000);
  }

  draw(nowSec: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (w <= 1 || h <= 1) return;

    const theme = this.scenic ?? UNIVERSAL_THEME;
    const isCity = Boolean(this.scenic);
    const horizonY = isCity
      ? this.vistaHorizonY > 80
        ? Math.max(h * 0.28, Math.min(h * 0.44, this.vistaHorizonY))
        : h * 0.34
      : h * 0.65;
    const standY =
      this.toyBaselineY > horizonY + 30
        ? Math.min(h * 0.88, this.toyBaselineY)
        : isCity
          ? h * 0.75
          : h * 0.72;

    // 1. Atmospheric multi-stop sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + h * 0.1);
    skyGrad.addColorStop(0, theme.sky[0]);
    skyGrad.addColorStop(0.56, theme.sky[1]);
    skyGrad.addColorStop(1, theme.sky[2]);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Soft luminous sun / moon halo behind upper landmarks
    const sunX = w * (0.28 + (this.activeSpotIndex % 3) * 0.22);
    const sunY = isCity ? Math.max(66, horizonY * 0.46) : h * 0.24;
    const sunR = Math.min(w, h) * (isCity ? 0.26 : 0.3);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.06, sunX, sunY, sunR);
    sunGlow.addColorStop(0, 'rgba(255, 253, 244, 0.94)');
    sunGlow.addColorStop(0.3, 'rgba(255, 246, 224, 0.5)');
    sunGlow.addColorStop(1, 'rgba(255, 246, 224, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, w, horizonY + 80);

    // 3. Soft illustrated drifting clouds in upper scenic sky
    const drift = this.reducedMotion.matches ? 0 : Math.sin(nowSec * 0.16) * 16;
    const cloudY1 = isCity ? Math.max(62, horizonY * 0.42) : h * 0.19;
    const cloudY2 = isCity ? Math.max(76, horizonY * 0.56) : h * 0.23;
    const cloudY3 = isCity ? Math.max(48, horizonY * 0.3) : h * 0.14;
    this.drawCloud(w * 0.14 + drift, cloudY1, Math.min(w, h) * 0.12, 0.66);
    this.drawCloud(w * 0.85 - drift * 0.8, cloudY2, Math.min(w, h) * 0.135, 0.6);
    this.drawCloud(w * 0.5 + drift * 0.5, cloudY3, Math.min(w, h) * 0.095, 0.46);

    // 4. Layered distant misty hills behind the landmark skyline
    this.drawRollingHills(horizonY, theme.accent, isCity ? 0.16 : 0.13, isCity ? 0.055 : 0.08, 0);
    this.drawRollingHills(horizonY + 8, theme.accent, isCity ? 0.24 : 0.2, isCity ? 0.038 : 0.055, 1.8);

    // 5. City-specific illustrated iconic landmarks prominently in the upper vista!
    if (this.scenic) {
      this.drawCityLandmark(this.scenic.art, horizonY, this.scenic.accent);
    } else {
      this.drawUniversalMeadow(horizonY);
    }

    // 6. Scenic foreground viewing terrace / plaza where the 3D toy stands!
    const floorGrad = ctx.createLinearGradient(0, horizonY - 8, 0, h);
    floorGrad.addColorStop(0, theme.terrace[0]);
    floorGrad.addColorStop(0.58, theme.terrace[1]);
    floorGrad.addColorStop(1, theme.terrace[0]);
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    ctx.quadraticCurveTo(w * 0.5, horizonY - 18, w, horizonY + 8);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Scenic viewing-plaza stone paving perspective lines & lush side embankments (City mode)
    if (isCity) {
      ctx.save();
      // Subtle scenic promenade perspective fan leading from horizon toward the standing toy
      ctx.strokeStyle = hexToRgba(theme.accent, 0.11);
      ctx.lineWidth = 1.4;
      for (let i = -3; i <= 3; i++) {
        const topX = w * 0.5 + i * (w * 0.085);
        const botX = w * 0.5 + i * (w * 0.24);
        ctx.beginPath();
        ctx.moveTo(topX, horizonY + 6);
        ctx.lineTo(botX, h);
        ctx.stroke();
      }
      // Subtle horizontal terrace depth arcs
      for (const frac of [0.22, 0.46, 0.72]) {
        const arcY = horizonY + (h - horizonY) * frac;
        ctx.beginPath();
        ctx.moveTo(0, arcY + 6);
        ctx.quadraticCurveTo(w * 0.5, arcY - 12, w, arcY + 6);
        ctx.stroke();
      }
      // Scenic oval viewing plinth / sunlit stone pad right underneath the standing toy!
      const padRx = Math.min(w * 0.36, 210);
      const padRy = Math.max(24, Math.min(h * 0.052, 46));
      const padGrad = ctx.createRadialGradient(w * 0.5, standY + 2, padRx * 0.08, w * 0.5, standY + 2, padRx);
      padGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      padGrad.addColorStop(0.68, hexToRgba(theme.accent, 0.13));
      padGrad.addColorStop(1, hexToRgba(theme.accent, 0));
      ctx.fillStyle = padGrad;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, standY + 4, padRx, padRy, 0, 0, Math.PI * 2);
      ctx.fill();

      // Delicate white ring accent around the scenic standing plinth
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, standY + 4, padRx * 0.76, padRy * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      // Subtle soft elliptical spotlight glow right under universal toy
      const spotR = Math.min(w, h) * 0.42;
      const spot = ctx.createRadialGradient(w * 0.5, standY, 10, w * 0.5, standY, spotR);
      spot.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      spot.addColorStop(0.65, 'rgba(255, 255, 255, 0.18)');
      spot.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, horizonY - 30, w, h - horizonY + 30);
    }

    // Subtle glossy horizon promenade railing ribbon
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 8);
    ctx.quadraticCurveTo(w * 0.5, horizonY - 18, w, horizonY + 8);
    ctx.stroke();

    // 7. Ambient city weather / festive particles (petals, snow, lanterns, waves, bamboo, sparkles)
    this.drawAmbientParticles(theme.ambient, theme.accent, nowSec, horizonY);
  }

  private drawCloud(cx: number, cy: number, size: number, alpha: number): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.36, 0, Math.PI * 2);
    ctx.arc(cx - size * 0.34, cy + size * 0.08, size * 0.26, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.35, cy + size * 0.09, size * 0.28, 0, Math.PI * 2);
    ctx.arc(cx + size * 0.12, cy - size * 0.1, size * 0.27, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawRollingHills(
    baseY: number,
    tintHex: string,
    alpha: number,
    ampRatio: number,
    phase: number,
  ): void {
    const ctx = this.ctx;
    const w = this.width;
    const amp = this.height * ampRatio;
    ctx.save();
    ctx.fillStyle = hexToRgba(tintHex, alpha);
    ctx.beginPath();
    ctx.moveTo(0, baseY + 40);
    for (let x = 0; x <= w; x += Math.max(18, w / 40)) {
      const t = (x / w) * Math.PI * 2.2 + phase;
      const y = baseY - amp * (0.45 + 0.32 * Math.sin(t) + 0.22 * Math.cos(t * 1.9));
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, baseY + 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawUniversalMeadow(horizonY: number): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const u = Math.min(w, h);

    // Dreamy pastel rainbow arc in the sky
    ctx.save();
    const arcR = u * 0.46;
    const colors = [
      'rgba(255, 166, 200, 0.24)',
      'rgba(255, 218, 138, 0.24)',
      'rgba(156, 232, 204, 0.24)',
      'rgba(154, 184, 255, 0.24)',
    ];
    colors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = u * 0.022;
      ctx.beginPath();
      ctx.arc(w * 0.5, horizonY + u * 0.08, arcR - i * u * 0.022, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    });

    // Cute fairytale pastel turret silhouettes on left & right horizons
    this.drawMiniTurret(w * 0.16, horizonY + 4, u * 0.09, 'rgba(138, 152, 235, 0.26)');
    this.drawMiniTurret(w * 0.84, horizonY + 4, u * 0.085, 'rgba(225, 146, 188, 0.26)');
    ctx.restore();
  }

  private drawMiniTurret(x: number, y: number, s: number, color: string): void {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.fillRect(x - s * 0.28, y - s * 1.0, s * 0.56, s * 1.0);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.4, y - s * 0.98);
    ctx.lineTo(x, y - s * 1.65);
    ctx.lineTo(x + s * 0.4, y - s * 0.98);
    ctx.closePath();
    ctx.fill();
  }

  private drawCityLandmark(art: LandmarkArt, horizonY: number, accent: string): void {
    const ctx = this.ctx;
    const w = this.width;
    const u = Math.min(w, this.height * 0.84);
    const leftX = w * 0.24;
    const rightX = w * 0.76;

    ctx.save();
    const primary = hexToRgba(accent, 0.56);
    const secondary = hexToRgba(accent, 0.36);
    const warmGold = 'rgba(255, 220, 118, 0.84)';

    // Subtle river / lake reflection shimmer band above horizon
    const waterGrad = ctx.createLinearGradient(0, horizonY - u * 0.06, 0, horizonY + 14);
    waterGrad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
    waterGrad.addColorStop(1, 'rgba(255, 255, 255, 0.42)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY - u * 0.06, w, u * 0.08);

    switch (art) {
      case 'huanghelou':
        // Yellow Crane Tower / Tengwang Pavilion (multi-tiered upturned Chinese eaves!)
        this.drawChineseTower(leftX, horizonY + 4, u * 0.23, 4, primary, warmGold);
        this.drawSuspensionBridge(w * 0.45, w * 0.96, horizonY + 4, u * 0.12, secondary);
        break;

      case 'forbidcity':
        // Temple of Heaven circular triple-eave hall + Palace Gate
        this.drawTempleOfHeaven(leftX, horizonY + 4, u * 0.21, primary, warmGold);
        this.drawPalaceHall(rightX, horizonY + 4, u * 0.22, secondary, warmGold);
        break;

      case 'orientalpearl':
        // Oriental Pearl TV Tower + Lujiazui skyline
        this.drawOrientalPearl(rightX, horizonY + 4, u * 0.32, primary, warmGold);
        this.drawSkylineCluster(leftX, horizonY + 4, u * 0.22, secondary);
        break;

      case 'cantontower':
        // Canton Tower (hyperboloid slim waist!) + Pearl River skyline
        this.drawCantonTower(rightX, horizonY + 4, u * 0.34, primary, warmGold);
        this.drawSkylineCluster(leftX, horizonY + 4, u * 0.19, secondary);
        break;

      case 'tianjineye':
        // Giant Ferris Wheel over Haihe Bridge
        this.drawFerrisWheel(leftX + u * 0.02, horizonY - u * 0.09, u * 0.145, primary);
        this.drawSkylineCluster(rightX, horizonY + 4, u * 0.18, secondary);
        break;

      case 'hongyadong':
        // Stacked glowing stilted pavilions (Hongyadong!) + mountain bridge
        this.drawHongyadong(leftX, horizonY + 4, u * 0.24, primary, warmGold);
        this.drawSuspensionBridge(w * 0.56, w * 0.98, horizonY + 4, u * 0.13, secondary);
        break;

      case 'victoria':
      case 'shenzhenbay':
        this.drawSkylineCluster(leftX, horizonY + 4, u * 0.25, primary);
        this.drawSkylineCluster(rightX, horizonY + 4, u * 0.27, primary);
        if (art === 'shenzhenbay') {
          this.drawSuspensionBridge(w * 0.3, w * 0.72, horizonY + 6, u * 0.09, secondary);
        }
        break;

      case 'stpaul':
        // Ruins of St. Paul baroque stepped facade!
        this.drawStPaulFacade(leftX, horizonY + 4, u * 0.23, primary, warmGold);
        this.drawPalaceHall(rightX, horizonY + 4, u * 0.15, secondary, warmGold);
        break;

      case 'taipei101':
        // Iconic bamboo-segmented Taipei 101 skyscraper!
        this.drawTaipei101(rightX, horizonY + 4, u * 0.34, primary, warmGold);
        this.drawSnowPeaks(leftX, horizonY + 4, u * 0.22, secondary);
        break;

      case 'dayanta':
      case 'pagoda':
        // 7-tier square brick pagoda (Giant Wild Goose Pagoda / Erqi / Twin Pagodas)
        this.drawPagoda(leftX, horizonY + 4, u * 0.27, 6, primary, warmGold);
        this.drawPalaceHall(rightX, horizonY + 4, u * 0.18, secondary, warmGold);
        break;

      case 'sophia':
        // St. Sophia Cathedral Russian onion domes!
        this.drawOnionDomeCathedral(leftX, horizonY + 4, u * 0.24, primary, warmGold);
        this.drawSnowPeaks(rightX, horizonY + 4, u * 0.19, secondary);
        break;

      case 'westlake':
      case 'qinhuai':
      case 'suzhougarden':
      case 'zhanqiao':
        // West Lake Leifeng Pagoda + Arched Moon Bridge + Three Pools lanterns!
        this.drawChineseTower(rightX, horizonY + 4, u * 0.22, 4, primary, warmGold);
        this.drawArchBridge(leftX, horizonY + 6, u * 0.24, primary);
        break;

      case 'pandabamboo':
        // Swaying tall bamboo grove + traditional Sichuan gate
        this.drawBambooForest(leftX - u * 0.06, horizonY + 8, u * 0.34, primary);
        this.drawBambooForest(rightX + u * 0.05, horizonY + 8, u * 0.32, secondary);
        this.drawPalaceHall(rightX - u * 0.05, horizonY + 4, u * 0.16, primary, warmGold);
        break;

      case 'potala':
        // Iconic stepped Potala Palace + Himalayan snow peaks!
        this.drawSnowPeaks(leftX, horizonY + 4, u * 0.28, secondary);
        this.drawSnowPeaks(rightX, horizonY + 4, u * 0.26, secondary);
        this.drawPotalaPalace(leftX + u * 0.03, horizonY + 4, u * 0.25, primary);
        break;

      case 'bazaar':
        // Tianshan snow peaks + Grand Bazaar golden minaret & dome!
        this.drawSnowPeaks(rightX, horizonY + 4, u * 0.27, secondary);
        this.drawOnionDomeCathedral(leftX, horizonY + 4, u * 0.24, primary, warmGold);
        break;

      case 'grassland':
        // Mongolian Yurts on rolling steppe
        this.drawYurt(leftX - u * 0.04, horizonY + 4, u * 0.13, primary);
        this.drawYurt(leftX + u * 0.1, horizonY + 6, u * 0.095, secondary);
        this.drawYurt(rightX, horizonY + 5, u * 0.12, primary);
        break;

      case 'beach':
        // Tropical swaying palm trees + seaside arch
        this.drawPalmTree(leftX - u * 0.04, horizonY + 8, u * 0.27, 1, primary);
        this.drawPalmTree(rightX + u * 0.02, horizonY + 8, u * 0.25, -1, primary);
        break;

      case 'yellowriver':
        this.drawSuspensionBridge(w * 0.05, w * 0.48, horizonY + 6, u * 0.13, primary);
        this.drawPagoda(rightX, horizonY + 4, u * 0.21, 5, secondary, warmGold);
        break;

      case 'mountain':
        this.drawSnowPeaks(leftX, horizonY + 4, u * 0.28, primary);
        this.drawSnowPeaks(rightX, horizonY + 4, u * 0.25, secondary);
        break;

      case 'yuelu':
      case 'pavilion':
      default:
        this.drawChineseTower(leftX, horizonY + 4, u * 0.21, 3, primary, warmGold);
        this.drawArchBridge(rightX, horizonY + 6, u * 0.2, secondary);
        break;
    }

    ctx.restore();
  }

  private drawChineseTower(
    cx: number,
    baseY: number,
    size: number,
    tiers: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    let y = baseY;
    for (let i = 0; i < tiers; i++) {
      const frac = 1 - i * 0.17;
      const bw = size * 0.56 * frac;
      const bh = size * 0.22;
      ctx.fillRect(cx - bw * 0.5, y - bh, bw, bh);
      // Warm lit window dot
      ctx.fillStyle = glow;
      ctx.fillRect(cx - bw * 0.12, y - bh * 0.65, bw * 0.24, bh * 0.36);
      ctx.fillStyle = fill;
      // Upturned flying eaves roof
      const rw = bw * 1.44;
      const rh = bh * 0.68;
      ctx.beginPath();
      ctx.moveTo(cx - rw * 0.56, y - bh - rh * 0.15);
      ctx.quadraticCurveTo(cx - bw * 0.35, y - bh - rh * 0.4, cx, y - bh - rh);
      ctx.quadraticCurveTo(cx + bw * 0.35, y - bh - rh * 0.4, cx + rw * 0.56, y - bh - rh * 0.15);
      ctx.lineTo(cx + bw * 0.52, y - bh + 2);
      ctx.lineTo(cx - bw * 0.52, y - bh + 2);
      ctx.closePath();
      ctx.fill();
      y -= bh + rh * 0.58;
    }
    // Spire finial
    ctx.fillRect(cx - 2, y - size * 0.14, 4, size * 0.14);
  }

  private drawTempleOfHeaven(
    cx: number,
    baseY: number,
    size: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    // Marble terrace base
    ctx.fillRect(cx - size * 0.62, baseY - size * 0.14, size * 1.24, size * 0.14);
    this.drawChineseTower(cx, baseY - size * 0.14, size * 0.92, 3, fill, glow);
  }

  private drawPalaceHall(
    cx: number,
    baseY: number,
    size: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.fillRect(cx - size * 0.55, baseY - size * 0.36, size * 1.1, size * 0.36);
    ctx.fillStyle = glow;
    for (let i = -1; i <= 1; i++) {
      ctx.fillRect(cx + i * size * 0.28 - size * 0.07, baseY - size * 0.24, size * 0.14, size * 0.14);
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.72, baseY - size * 0.36);
    ctx.lineTo(cx - size * 0.4, baseY - size * 0.64);
    ctx.lineTo(cx + size * 0.4, baseY - size * 0.64);
    ctx.lineTo(cx + size * 0.72, baseY - size * 0.36);
    ctx.closePath();
    ctx.fill();
  }

  private drawOrientalPearl(
    cx: number,
    baseY: number,
    size: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    ctx.strokeStyle = fill;
    ctx.fillStyle = fill;
    ctx.lineWidth = Math.max(3, size * 0.025);
    // Tripod legs
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.22, baseY);
    ctx.lineTo(cx, baseY - size * 0.42);
    ctx.lineTo(cx + size * 0.22, baseY);
    ctx.stroke();
    // Main shaft + antenna
    ctx.fillRect(cx - size * 0.03, baseY - size * 0.85, size * 0.06, size * 0.85);
    ctx.fillRect(cx - 2, baseY - size * 1.12, 4, size * 0.32);
    // Lower big sphere, upper sphere, top space capsule
    for (const [sy, sr] of [
      [0.34, 0.12],
      [0.68, 0.092],
      [0.88, 0.045],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx, baseY - size * sy, size * sr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx - size * sr * 0.25, baseY - size * sy - size * sr * 0.2, size * sr * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fill;
    }
  }

  private drawCantonTower(
    cx: number,
    baseY: number,
    size: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.16, baseY);
    ctx.quadraticCurveTo(cx - size * 0.04, baseY - size * 0.56, cx - size * 0.1, baseY - size * 0.88);
    ctx.lineTo(cx + size * 0.1, baseY - size * 0.88);
    ctx.quadraticCurveTo(cx + size * 0.04, baseY - size * 0.56, cx + size * 0.16, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - 2.5, baseY - size * 1.15, 5, size * 0.3);
    ctx.fillStyle = glow;
    ctx.fillRect(cx - size * 0.09, baseY - size * 0.86, size * 0.18, size * 0.04);
  }

  private drawFerrisWheel(cx: number, cy: number, r: number, color: string): void {
    const ctx = this.ctx;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, r * 0.065);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.5, r * 0.025);
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }
    // Bridge support legs
    ctx.lineWidth = Math.max(3.5, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.65, cy + r * 1.25);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + r * 0.65, cy + r * 1.25);
    ctx.stroke();
  }

  private drawHongyadong(
    cx: number,
    baseY: number,
    size: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    for (let i = 0; i < 4; i++) {
      const w = size * (1.05 - i * 0.14);
      const y = baseY - i * size * 0.24;
      ctx.fillStyle = fill;
      ctx.fillRect(cx - w * 0.5, y - size * 0.22, w, size * 0.22);
      ctx.fillStyle = glow;
      for (let k = -2; k <= 2; k++) {
        ctx.fillRect(cx + k * w * 0.18 - 4, y - size * 0.15, 8, 9);
      }
      ctx.fillStyle = fill;
      ctx.fillRect(cx - w * 0.58, y - size * 0.25, w * 1.16, size * 0.05);
    }
  }

  private drawSkylineCluster(cx: number, baseY: number, size: number, fill: string): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    const bars = [
      [-0.52, 0.22, 0.58],
      [-0.26, 0.24, 0.96],
      [0.02, 0.22, 0.78],
      [0.28, 0.25, 1.12],
      [0.54, 0.2, 0.64],
    ];
    for (const [ox, bw, bh] of bars) {
      ctx.fillRect(cx + ox * size - (bw * size) / 2, baseY - bh * size, bw * size, bh * size);
    }
  }

  private drawStPaulFacade(
    cx: number,
    baseY: number,
    size: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.fillRect(cx - size * 0.45, baseY - size * 0.58, size * 0.9, size * 0.58);
    ctx.fillRect(cx - size * 0.34, baseY - size * 0.86, size * 0.68, size * 0.28);
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.36, baseY - size * 0.86);
    ctx.lineTo(cx, baseY - size * 1.14);
    ctx.lineTo(cx + size * 0.36, baseY - size * 0.86);
    ctx.closePath();
    ctx.fill();
    // Arched windows
    ctx.fillStyle = glow;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(cx + i * size * 0.24, baseY - size * 0.28, size * 0.07, Math.PI, 0);
      ctx.lineTo(cx + i * size * 0.24 + size * 0.07, baseY - size * 0.14);
      ctx.lineTo(cx + i * size * 0.24 - size * 0.07, baseY - size * 0.14);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawTaipei101(
    cx: number,
    baseY: number,
    size: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    for (let i = 0; i < 6; i++) {
      const y = baseY - i * size * 0.145;
      const bw = size * (0.24 - i * 0.012);
      const tw = bw * 1.24;
      ctx.beginPath();
      ctx.moveTo(cx - bw * 0.5, y);
      ctx.lineTo(cx - tw * 0.5, y - size * 0.135);
      ctx.lineTo(cx + tw * 0.5, y - size * 0.135);
      ctx.lineTo(cx + bw * 0.5, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillRect(cx - 2.5, baseY - size * 1.12, 5, size * 0.28);
    ctx.fillStyle = glow;
    ctx.fillRect(cx - size * 0.08, baseY - size * 0.86, size * 0.16, size * 0.04);
  }

  private drawPagoda(
    cx: number,
    baseY: number,
    size: number,
    levels: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    let y = baseY;
    for (let i = 0; i < levels; i++) {
      const w = size * (0.48 - i * 0.055);
      const h = size * 0.145;
      ctx.fillStyle = fill;
      ctx.fillRect(cx - w * 0.5, y - h, w, h);
      ctx.fillRect(cx - w * 0.62, y - h - 3, w * 1.24, 5);
      if (i % 2 === 0) {
        ctx.fillStyle = glow;
        ctx.fillRect(cx - 3, y - h * 0.65, 6, h * 0.4);
      }
      y -= h + 3;
    }
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.12, y);
    ctx.lineTo(cx, y - size * 0.14);
    ctx.lineTo(cx + size * 0.12, y);
    ctx.closePath();
    ctx.fill();
  }

  private drawOnionDomeCathedral(
    cx: number,
    baseY: number,
    size: number,
    fill: string,
    glow: string,
  ): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.fillRect(cx - size * 0.42, baseY - size * 0.56, size * 0.84, size * 0.56);
    // Main center onion dome + 2 flanking domes
    for (const [ox, dy, dr] of [
      [0, 0.72, 0.24],
      [-0.34, 0.58, 0.14],
      [0.34, 0.58, 0.14],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx + ox * size, baseY - dy * size, dr * size, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + ox * size - dr * size * 0.55, baseY - (dy + dr * 0.5) * size);
      ctx.lineTo(cx + ox * size, baseY - (dy + dr * 1.65) * size);
      ctx.lineTo(cx + ox * size + dr * size * 0.55, baseY - (dy + dr * 0.5) * size);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, baseY - size * 0.26, size * 0.1, Math.PI, 0);
    ctx.lineTo(cx + size * 0.1, baseY - size * 0.1);
    ctx.lineTo(cx - size * 0.1, baseY - size * 0.1);
    ctx.closePath();
    ctx.fill();
  }

  private drawPotalaPalace(cx: number, baseY: number, size: number, fill: string): void {
    const ctx = this.ctx;
    // White lower terrace + iconic red upper sanctuary
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.72, baseY);
    ctx.lineTo(cx - size * 0.56, baseY - size * 0.46);
    ctx.lineTo(cx + size * 0.56, baseY - size * 0.46);
    ctx.lineTo(cx + size * 0.72, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.36, baseY - size * 0.46);
    ctx.lineTo(cx - size * 0.3, baseY - size * 0.86);
    ctx.lineTo(cx + size * 0.3, baseY - size * 0.86);
    ctx.lineTo(cx + size * 0.36, baseY - size * 0.46);
    ctx.closePath();
    ctx.fill();
  }

  private drawSnowPeaks(cx: number, baseY: number, size: number, fill: string): void {
    const ctx = this.ctx;
    for (const [ox, pw, ph] of [
      [-0.36, 0.8, 0.72],
      [0.2, 0.96, 1.0],
    ] as const) {
      const px = cx + ox * size;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(px - pw * size * 0.55, baseY);
      ctx.lineTo(px, baseY - ph * size);
      ctx.lineTo(px + pw * size * 0.55, baseY);
      ctx.closePath();
      ctx.fill();
      // Crisp snow cap
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.moveTo(px - pw * size * 0.18, baseY - ph * size * 0.67);
      ctx.lineTo(px, baseY - ph * size);
      ctx.lineTo(px + pw * size * 0.18, baseY - ph * size * 0.67);
      ctx.lineTo(px, baseY - ph * size * 0.74);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawSuspensionBridge(
    x1: number,
    x2: number,
    baseY: number,
    size: number,
    color: string,
  ): void {
    const ctx = this.ctx;
    const span = x2 - x1;
    const p1 = x1 + span * 0.28;
    const p2 = x1 + span * 0.72;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.fillRect(p1 - 4, baseY - size * 1.15, 8, size * 1.15);
    ctx.fillRect(p2 - 4, baseY - size * 1.15, 8, size * 1.15);
    ctx.beginPath();
    ctx.moveTo(x1, baseY - size * 0.35);
    ctx.lineTo(x2, baseY - size * 0.35);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, baseY - size * 0.38);
    ctx.quadraticCurveTo(p1 - span * 0.1, baseY - size * 0.55, p1, baseY - size * 1.08);
    ctx.quadraticCurveTo((p1 + p2) * 0.5, baseY - size * 0.34, p2, baseY - size * 1.08);
    ctx.quadraticCurveTo(p2 + span * 0.1, baseY - size * 0.55, x2, baseY - size * 0.38);
    ctx.stroke();
  }

  private drawArchBridge(cx: number, baseY: number, size: number, color: string): void {
    const ctx = this.ctx;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(5, size * 0.055);
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.75, baseY);
    ctx.quadraticCurveTo(cx, baseY - size * 0.52, cx + size * 0.75, baseY);
    ctx.stroke();
  }

  private drawBambooForest(cx: number, baseY: number, size: number, color: string): void {
    const ctx = this.ctx;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    for (let i = -1; i <= 1; i++) {
      const bx = cx + i * size * 0.14;
      ctx.lineWidth = Math.max(4, size * 0.025);
      ctx.beginPath();
      ctx.moveTo(bx, baseY);
      ctx.quadraticCurveTo(bx + i * 8, baseY - size * 0.55, bx + i * 16, baseY - size * (0.95 - Math.abs(i) * 0.14));
      ctx.stroke();
      for (let k = 1; k <= 3; k++) {
        const ly = baseY - size * (0.28 * k);
        ctx.beginPath();
        ctx.ellipse(bx + 14, ly, 14, 4, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawYurt(cx: number, baseY: number, size: number, fill: string): void {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillRect(cx - size * 0.6, baseY - size * 0.42, size * 1.2, size * 0.42);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.66, baseY - size * 0.42);
    ctx.quadraticCurveTo(cx, baseY - size * 0.92, cx + size * 0.66, baseY - size * 0.42);
    ctx.closePath();
    ctx.fill();
  }

  private drawPalmTree(cx: number, baseY: number, size: number, dir: 1 | -1, color: string): void {
    const ctx = this.ctx;
    const topX = cx + dir * size * 0.24;
    const topY = baseY - size * 0.92;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(5, size * 0.038);
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + dir * size * 0.04, baseY - size * 0.52, topX, topY);
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const ang = -Math.PI * 0.95 + (i / 4) * Math.PI * 1.2;
      ctx.beginPath();
      ctx.ellipse(topX + Math.cos(ang) * size * 0.18, topY + Math.sin(ang) * size * 0.12, size * 0.2, size * 0.045, ang, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawAmbientParticles(
    theme: AmbientTheme,
    accent: string,
    nowSec: number,
    horizonY: number,
  ): void {
    const ctx = this.ctx;
    const w = this.width;
    const t = this.reducedMotion.matches ? 0 : nowSec;

    for (const p of this.particles) {
      let px = ((p.x + t * p.speedX) % 1.08) * w - w * 0.04;
      let py = ((p.y + t * p.speedY) % 1.06) * (horizonY + 40) - 20;

      if (theme === 'lanterns') {
        // Warm lanterns drift gently upward!
        py = ((1 - ((p.y + t * p.speedY * 0.6) % 1)) * (horizonY - 20));
        px += Math.sin(t * 0.9 + p.phase) * 10;
      } else if (theme === 'petals' || theme === 'bamboo') {
        px += Math.sin(t * 1.3 + p.phase) * 18;
      }

      ctx.save();
      ctx.translate(px, py);
      ctx.globalAlpha = p.alpha;

      if (theme === 'petals') {
        ctx.rotate(t * 0.8 + p.phase);
        ctx.fillStyle = '#ff9ec0';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.52, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (theme === 'snow') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.52, 0, Math.PI * 2);
        ctx.fill();
      } else if (theme === 'lanterns') {
        ctx.fillStyle = '#ffcf5c';
        ctx.beginPath();
        ctx.roundRect(-p.size * 0.55, -p.size * 0.7, p.size * 1.1, p.size * 1.4, 4);
        ctx.fill();
      } else if (theme === 'bamboo') {
        ctx.rotate(t * 0.5 + p.phase);
        ctx.fillStyle = '#5fc474';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.2, p.size * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (theme === 'waves') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = hexToRgba(accent, 0.55);
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
