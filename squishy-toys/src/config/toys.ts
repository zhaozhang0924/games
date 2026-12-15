export interface ToySpec {
  readonly modelId: number;
  readonly name: string;
  readonly body: string;
  readonly accent: string;
  readonly eye: readonly [number, number, number];
  readonly size: readonly [number, number];
  readonly pitch: number;
}

export const TOY_SPECS: readonly ToySpec[] = [
  {
    modelId: 18,
    name: '史努比',
    body: '#ffffff',
    accent: '#e63238',
    eye: [0.27, 2.34, 0.088],
    size: [3.35, 3.15],
    pitch: 392,
  },
  {
    modelId: 17,
    name: '爆笑虫子',
    body: '#eb2e28',
    accent: '#ffda2e',
    eye: [0.22, 1.56, 0.115],
    size: [3.55, 3.18],
    pitch: 435,
  },
  {
    modelId: 0,
    name: '奶油橘猫',
    body: '#fffaed',
    accent: '#ffae53',
    eye: [0.545, 1.19, 0.115],
    size: [3.98, 2.73],
    pitch: 340,
  },
  {
    modelId: 1,
    name: '草莓兔',
    body: '#ffd4dd',
    accent: '#f985a1',
    eye: [0.467, 1.17, 0.107],
    size: [3.15, 3.35],
    pitch: 495,
  },
  {
    modelId: 2,
    name: '蛋黄鸭',
    body: '#ffdf67',
    accent: '#ff9141',
    eye: [0.5, 1.24, 0.113],
    size: [3.6, 2.76],
    pitch: 428,
  },
  {
    modelId: 3,
    name: '薄荷龙',
    body: '#87e0be',
    accent: '#29bb9d',
    eye: [0.511, 1.23, 0.113],
    size: [3.88, 2.78],
    pitch: 269,
  },
  {
    modelId: 4,
    name: '芋泥章鱼',
    body: '#c5b3ff',
    accent: '#9170dc',
    eye: [0.51, 1.31, 0.119],
    size: [3.73, 2.85],
    pitch: 383,
  },
  {
    modelId: 5,
    name: '甜心少女',
    body: '#ffe4d4',
    accent: '#ff7599',
    eye: [0.31, 2.15, 0.102],
    size: [3.15, 3.32],
    pitch: 462,
  },
  {
    modelId: 6,
    name: '吉伊卡哇',
    body: '#fffdf9',
    accent: '#ffb0c4',
    eye: [0.46, 1.38, 0.115],
    size: [3.35, 2.68],
    pitch: 520,
  },
  {
    modelId: 7,
    name: '拉布布',
    body: '#fce4cf',
    accent: '#b98966',
    eye: [0.34, 1.66, 0.118],
    size: [3.2, 3.45],
    pitch: 398,
  },
  {
    modelId: 8,
    name: '皮卡丘',
    body: '#ffda3e',
    accent: '#ff4b4b',
    eye: [0.46, 1.34, 0.112],
    size: [3.75, 3.25],
    pitch: 510,
  },
  {
    modelId: 9,
    name: '月野兔',
    body: '#ffe6d8',
    accent: '#ffe052',
    eye: [0.31, 2.14, 0.102],
    size: [3.35, 3.45],
    pitch: 478,
  },
  {
    modelId: 10,
    name: '路飞',
    body: '#ffe2c8',
    accent: '#e53935',
    eye: [0.31, 2.08, 0.1],
    size: [3.35, 3.38],
    pitch: 318,
  },
  {
    modelId: 11,
    name: '龙猫',
    body: '#9398a0',
    accent: '#f5edd6',
    eye: [0.46, 1.82, 0.125],
    size: [3.65, 3.38],
    pitch: 245,
  },
  {
    modelId: 12,
    name: '樱桃小丸子',
    body: '#ffe3d2',
    accent: '#e64253',
    eye: [0.31, 2.06, 0.098],
    size: [3.1, 3.25],
    pitch: 490,
  },
  {
    modelId: 13,
    name: '贝蒂娃娃',
    body: '#ffe3d6',
    accent: '#e52b44',
    eye: [0.32, 2.16, 0.108],
    size: [3.15, 3.32],
    pitch: 468,
  },
  {
    modelId: 14,
    name: '井上织姬',
    body: '#ffe5d5',
    accent: '#f28238',
    eye: [0.31, 2.15, 0.102],
    size: [3.25, 3.32],
    pitch: 455,
  },
  {
    modelId: 15,
    name: '蛇姬汉库克',
    body: '#ffe6da',
    accent: '#c8203c',
    eye: [0.31, 2.16, 0.1],
    size: [3.2, 3.35],
    pitch: 365,
  },
  {
    modelId: 16,
    name: 'Hello Kitty',
    body: '#ffffff',
    accent: '#ef3248',
    eye: [0.47, 1.62, 0.092],
    size: [3.4, 2.95],
    pitch: 505,
  },
];

export function getToySpecByModelId(modelId: number): ToySpec {
  const found = TOY_SPECS.find((s) => s.modelId === modelId);
  if (!found) {
    throw new Error(`Unknown toy modelId: ${modelId}`);
  }
  return found;
}
