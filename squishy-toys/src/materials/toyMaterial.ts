import * as THREE from 'three';
import { getToySpecByModelId } from '../config/toys';
import furShellFragmentShader from '../shaders/furShell.frag.glsl?raw';
import furShellVertexShader from '../shaders/furShell.vert.glsl?raw';
import toyFragmentShader from '../shaders/toy.frag.glsl?raw';
import toyVertexShader from '../shaders/toy.vert.glsl?raw';
import { createCityBadgeTexture, getFallbackBadgeTexture } from './cityBadge';

export interface ToyUniformParams {
  modelId: { value: number };
  accent: { value: THREE.Color };
  eye: { value: THREE.Vector3 };
  smile: { value: number };
  joy: { value: number };
  stretch: { value: number };
  blink: { value: number };
  look: { value: THREE.Vector2 };
  cityBadge: { value: THREE.Texture };
  hasCityBadge: { value: number };
  plush: { value: number };
}

export interface ToyMaterialFactory {
  params: ToyUniformParams;
  make(colorHex: string, paint?: number): THREE.ShaderMaterial;
  makeFurShell(
    colorHex: string,
    paint: number,
    shellFrac: number,
    furLength: number,
  ): THREE.ShaderMaterial;
}

const EXTRA_FLUFFY_IDS = new Set([1, 7, 11, 18, 100, 101, 109, 132, 134, 135]);

export function getToyFurLength(modelId: number, paint: number): number {
  if (modelId === 100) return 0.168;
  if (paint === 20) return 0.044;
  return EXTRA_FLUFFY_IDS.has(modelId) ? 0.116 : 0.094;
}

function toSrgbColor(hex: string): THREE.Color {
  return new THREE.Color(hex).convertLinearToSRGB();
}

export function createToyMaterialFactory(modelId: number, initialPlush = 1): ToyMaterialFactory {
  const spec = getToySpecByModelId(modelId);
  const badgeTex = spec.city
    ? createCityBadgeTexture(
        spec.city,
        spec.shirtColor ?? '#fff7f2',
        spec.shirtTextColor ?? '#5464d6',
      )
    : getFallbackBadgeTexture();

  const params: ToyUniformParams = {
    modelId: { value: modelId },
    accent: { value: toSrgbColor(spec.accent) },
    eye: { value: new THREE.Vector3(spec.eye[0], spec.eye[1], spec.eye[2]) },
    smile: { value: 0 },
    joy: { value: 0 },
    stretch: { value: 0 },
    blink: { value: 0 },
    look: { value: new THREE.Vector2() },
    cityBadge: { value: badgeTex },
    hasCityBadge: { value: spec.city ? 1 : 0 },
    plush: { value: initialPlush },
  };

  return {
    params,
    make(colorHex: string, paint = 0): THREE.ShaderMaterial {
      return new THREE.ShaderMaterial({
        vertexShader: toyVertexShader,
        fragmentShader: toyFragmentShader,
        side: THREE.DoubleSide,
        uniforms: {
          ...params,
          baseColor: { value: toSrgbColor(colorHex) },
          paint: { value: paint },
        },
      });
    },
    makeFurShell(
      colorHex: string,
      paint: number,
      shellFrac: number,
      furLength: number,
    ): THREE.ShaderMaterial {
      return new THREE.ShaderMaterial({
        vertexShader: furShellVertexShader,
        fragmentShader: furShellFragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.FrontSide,
        uniforms: {
          ...params,
          baseColor: { value: toSrgbColor(colorHex) },
          paint: { value: paint },
          shellFrac: { value: shellFrac },
          furLength: { value: furLength },
        },
      });
    },
  };
}
