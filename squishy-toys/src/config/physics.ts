export interface FeelMode {
  readonly label: string;
  readonly k: number;
  readonly damping: number;
  readonly press: number;
}

export const FEEL_MODES: readonly FeelMode[] = [
  { label: 'Slow Rise', k: 3.14, damping: 1, press: 0.78 },
  { label: 'Soft', k: 8.1, damping: 0.58, press: 0.718 },
  { label: 'Bouncy', k: 15.4, damping: 0.26, press: 0.641 },
];

export const LATTICE_X = 31;
export const LATTICE_Y = 23;
export const LATTICE_Z = 23;
export const LATTICE_SLICE = LATTICE_X * LATTICE_Y;
export const LATTICE_COUNT = LATTICE_SLICE * LATTICE_Z;
export const LATTICE_STEP = 0.169;
export const LATTICE_ORIGIN_X = -2.535;
export const LATTICE_ORIGIN_Y = -0.338;
export const LATTICE_ORIGIN_Z = -1.859;

export const CAMERA_ELEVATION = 0.265;
