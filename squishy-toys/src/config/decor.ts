export type DecorKind = 'star' | 'heart' | 'dot';

export interface DecorSpec {
  readonly kind: DecorKind;
  readonly u: number;
  readonly v: number;
  readonly size: number;
  readonly color: string;
  readonly roll: number;
}

export const DECOR_SPECS: readonly DecorSpec[] = [
  { kind: 'star', u: 0.158, v: 0.294, size: 0.061, color: '#ffdb62', roll: 0.3 },
  { kind: 'heart', u: 0.824, v: 0.218, size: 0.042, color: '#ff89ae', roll: -0.34 },
  { kind: 'star', u: 0.873, v: 0.605, size: 0.054, color: '#b9aaff', roll: -0.26 },
  { kind: 'heart', u: 0.104, v: 0.693, size: 0.041, color: '#ff97ae', roll: 0.39 },
  { kind: 'star', u: 0.247, v: 0.777, size: 0.032, color: '#ffe077', roll: -0.23 },
  { kind: 'dot', u: 0.224, v: 0.216, size: 0.014, color: '#ff9fb0', roll: 0 },
  { kind: 'dot', u: 0.103, v: 0.437, size: 0.019, color: '#fff6ec', roll: 0 },
  { kind: 'dot', u: 0.913, v: 0.407, size: 0.017, color: '#ffdf77', roll: 0 },
  { kind: 'dot', u: 0.745, v: 0.74, size: 0.014, color: '#fff4e9', roll: 0 },
  { kind: 'dot', u: 0.799, v: 0.656, size: 0.011, color: '#f892a5', roll: 0 },
  { kind: 'dot', u: 0.163, v: 0.758, size: 0.012, color: '#b8a5f6', roll: 0 },
  { kind: 'dot', u: 0.772, v: 0.176, size: 0.01, color: '#fff9e9', roll: 0 },
];
