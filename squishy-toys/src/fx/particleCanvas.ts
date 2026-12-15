const HEART_PATH = new Path2D(
  'M0 .93 C-1.86-.16 -.62-1.66 0-.68 C.62-1.66 1.86-.16 0 .93',
);
const SPARKLE_PATH = new Path2D(
  'M0 -1 Q.12 -.16 .86 0 Q.13 .14 0 1 Q-.13 .14 -.86 0 Q-.12 -.16 0 -1',
);

const AMBIENT_SPARKLES: readonly (readonly [number, number, number])[] = [
  [0.115, 0.23, 11],
  [0.201, 0.354, 6],
  [0.208, 0.618, 12],
  [0.844, 0.372, 12],
  [0.907, 0.639, 7],
  [0.284, 0.151, 9],
  [0.769, 0.815, 9],
];

const PARTICLE_COLORS = ['#ff628e', '#fffaf1', '#ffd245', '#ff98ae', '#ffd864'] as const;

interface BurstPiece {
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
  start: number;
  len: number;
  spin: number;
  shape: Path2D;
  color: string;
}

export class ParticleCanvas {
  private readonly canvas: HTMLCanvasElement;
  private readonly reducedMotion: MediaQueryList;
  private readonly ctx: CanvasRenderingContext2D;
  pieces: BurstPiece[] = [];
  private width = 0;
  private height = 0;

  constructor(canvas: HTMLCanvasElement, reducedMotion: MediaQueryList) {
    this.canvas = canvas;
    this.reducedMotion = reducedMotion;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to acquire 2D context for FX canvas');
    }
    this.ctx = ctx;
  }

  resize(): void {
    const dpr = Math.min(2, devicePixelRatio);
    this.width = innerWidth;
    this.height = innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.pieces.length = 0;
    this.draw(0);
  }

  burst(x: number, y: number, now: number, big = false): void {
    if (this.reducedMotion.matches) return;

    const count = big ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.53 + (i % 2 ? 1 : -1) * (0.16 + Math.random() * 1.24);
      const scale = Math.min(1, this.width / 740 + 0.34);
      const speed = (big ? 190 : 139) * (1 + Math.random() * 0.77) * scale;
      this.pieces.push({
        x,
        y,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed - 62,
        size: (i < 1 ? 17 : 5 + 8 * Math.random()) * scale,
        start: now,
        len: 0.55 + 0.36 * Math.random(),
        spin: Math.random() * 2 - 1,
        shape: i % 3 === 0 ? HEART_PATH : SPARKLE_PATH,
        color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
      });
    }

    if (this.pieces.length > 68) {
      this.pieces.splice(0, this.pieces.length - 68);
    }
  }

  draw(now: number): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = '#fffff3';

    for (const [nx, ny, radius] of AMBIENT_SPARKLES) {
      ctx.save();
      const portrait = this.width < this.height;
      const scale = portrait ? 0.72 : 1;
      const x = this.width * (portrait ? (nx < 0.5 ? nx * 0.53 : 1 - (1 - nx) * 0.53) : nx);
      ctx.translate(x, ny * this.height);
      ctx.scale(radius * scale, radius * scale);
      ctx.globalAlpha = 0.93;
      ctx.fill(SPARKLE_PATH);
      ctx.restore();
    }

    this.pieces = this.pieces.filter((p) => now - p.start < p.len);

    for (const piece of this.pieces) {
      const age = now - piece.start;
      const progress = age / piece.len;
      const size = piece.size * Math.min(1, 0.17 + progress * 6) * Math.pow(1 - progress, 0.62);

      ctx.save();
      ctx.translate(
        piece.x + piece.dx * age * (1 - 0.47 * progress),
        piece.y + piece.dy * age + 88 * age * age,
      );
      ctx.scale(size, size);
      ctx.rotate(piece.spin * (0.48 + progress * 0.8));
      ctx.globalAlpha = Math.min(1, 3 - 3 * progress);
      ctx.fillStyle = piece.color;
      ctx.lineWidth = 0.23;
      ctx.strokeStyle = '#fffdf6';
      ctx.lineJoin = 'round';
      ctx.stroke(piece.shape);
      ctx.fill(piece.shape);
      ctx.restore();
    }
  }
}
