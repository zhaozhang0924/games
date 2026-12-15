import * as THREE from 'three';

const badgeCache = new Map<string, THREE.Texture>();
let fallbackTexture: THREE.DataTexture | null = null;

export function getFallbackBadgeTexture(): THREE.Texture {
  if (!fallbackTexture) {
    fallbackTexture = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
    fallbackTexture.needsUpdate = true;
  }
  return fallbackTexture;
}

export function createCityBadgeTexture(
  cityName: string,
  shirtColor: string,
  textColor: string,
): THREE.Texture {
  const key = `${cityName}|${shirtColor}|${textColor}`;
  const cached = badgeCache.get(key);
  if (cached) return cached;

  if (typeof document === 'undefined') {
    return getFallbackBadgeTexture();
  }

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (!ctx) return getFallbackBadgeTexture();

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Cute stitched rounded cream label patch on chest of shirt
  const padX = 56;
  const padY = 64;
  const w = canvas.width - padX * 2;
  const h = canvas.height - padY * 2;
  const r = 56;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(padX, padY, w, h, r);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = textColor;
  ctx.globalAlpha = 0.32;
  ctx.stroke();
  ctx.restore();

  // Inner dashed stitch line
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(padX + 14, padY + 14, w - 28, h - 28, r - 12);
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 4;
  ctx.strokeStyle = textColor;
  ctx.globalAlpha = 0.25;
  ctx.stroke();
  ctx.restore();

  // Auto-fit bold rounded English city label inside the stitched chest patch
  const label = cityName.toUpperCase();
  const maxTextW = w - 64;
  let fontSize = label.length <= 5 ? 92 : label.length <= 8 ? 72 : 56;
  const setFont = (sz: number) => {
    ctx.font = `900 ${sz}px ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", system-ui, sans-serif`;
  };
  setFont(fontSize);
  while (fontSize > 34 && ctx.measureText(label).width > maxTextW) {
    fontSize -= 4;
    setFont(fontSize);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Soft white outline for high legibility
  ctx.lineWidth = Math.max(8, Math.round(fontSize * 0.14));
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.strokeText(label, canvas.width / 2, canvas.height / 2 + 3);

  ctx.fillStyle = textColor;
  ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 3);

  // Tiny decorative dots flanking short city labels
  if (ctx.measureText(label).width < maxTextW - 44) {
    ctx.fillStyle = textColor;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.arc(padX + 34, canvas.height / 2, 5, 0, Math.PI * 2);
    ctx.arc(canvas.width - padX - 34, canvas.height / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace; // Shader operates directly in sRGB!
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  badgeCache.set(key, texture);
  return texture;
}
