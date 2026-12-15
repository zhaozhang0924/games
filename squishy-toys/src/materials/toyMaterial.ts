import * as THREE from 'three';
import { getToySpecByModelId } from '../config/toys';
import toyVertexShader from '../shaders/toy.vert.glsl?raw';
import toyFragmentShader from '../shaders/toy.frag.glsl?raw';

export interface ToyUniformParams {
  modelId: { value: number };
  accent: { value: THREE.Color };
  eye: { value: THREE.Vector3 };
  smile: { value: number };
  joy: { value: number };
  stretch: { value: number };
  blink: { value: number };
  look: { value: THREE.Vector2 };
}

export interface ToyMaterialFactory {
  params: ToyUniformParams;
  make(colorHex: string, paint?: number): THREE.ShaderMaterial;
}

function toSrgbColor(hex: string): THREE.Color {
  return new THREE.Color(hex).convertLinearToSRGB();
}

export function createToyMaterialFactory(modelId: number): ToyMaterialFactory {
  const spec = getToySpecByModelId(modelId);
  const params: ToyUniformParams = {
    modelId: { value: modelId },
    accent: { value: toSrgbColor(spec.accent) },
    eye: { value: new THREE.Vector3(spec.eye[0], spec.eye[1], spec.eye[2]) },
    smile: { value: 0 },
    joy: { value: 0 },
    stretch: { value: 0 },
    blink: { value: 0 },
    look: { value: new THREE.Vector2() },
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
  };
}
