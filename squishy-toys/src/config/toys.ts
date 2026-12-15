export interface ToySpec {
  readonly name: string;
  readonly body: string;
  readonly accent: string;
  readonly eye: readonly [number, number, number];
  readonly size: readonly [number, number];
  readonly pitch: number;
}

export const TOY_SPECS: readonly ToySpec[] = [
  {
    name: '奶油橘猫',
    body: '#fffaed',
    accent: '#ffae53',
    eye: [0.545, 1.19, 0.115],
    size: [3.98, 2.73],
    pitch: 340,
  },
  {
    name: '草莓兔',
    body: '#ffd4dd',
    accent: '#f985a1',
    eye: [0.467, 1.17, 0.107],
    size: [3.15, 3.35],
    pitch: 495,
  },
  {
    name: '蛋黄鸭',
    body: '#ffdf67',
    accent: '#ff9141',
    eye: [0.5, 1.24, 0.113],
    size: [3.6, 2.76],
    pitch: 428,
  },
  {
    name: '薄荷龙',
    body: '#87e0be',
    accent: '#29bb9d',
    eye: [0.511, 1.23, 0.113],
    size: [3.88, 2.78],
    pitch: 269,
  },
  {
    name: '芋泥章鱼',
    body: '#c5b3ff',
    accent: '#9170dc',
    eye: [0.51, 1.31, 0.119],
    size: [3.73, 2.85],
    pitch: 383,
  },
  {
    name: '甜心少女',
    body: '#ffe4d4',
    accent: '#ff7599',
    eye: [0.31, 2.15, 0.102],
    size: [3.15, 3.32],
    pitch: 462,
  },
];
