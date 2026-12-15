import * as THREE from 'three';
import { DECOR_SPECS } from '../config/decor';
import { CAMERA_ELEVATION } from '../config/physics';
import type { ToySpec } from '../config/toys';
import { createCharmShape, createSuperellipsoid, type ToyPart } from '../geometry/primitives';
import { createToyMaterialFactory, type ToyUniformParams } from '../materials/toyMaterial';
import type { SquishyRig } from '../physics/squishyRig';
import floorFrag from '../shaders/floor.frag.glsl?raw';
import shadowBlurFrag from '../shaders/shadowBlur.frag.glsl?raw';
import shadowBlurVert from '../shaders/shadowBlur.vert.glsl?raw';
import shadowCaptureFrag from '../shaders/shadowCapture.frag.glsl?raw';
import shadowCaptureVert from '../shaders/shadowCapture.vert.glsl?raw';

export interface ToyInstance {
  spec: ToySpec;
  id: number;
  parts: ToyPart[];
  params: ToyUniformParams;
  scene: THREE.Scene;
  button: HTMLButtonElement;
  rig?: SquishyRig;
}

export class StageRenderer {
  readonly canvas: HTMLCanvasElement;
  readonly renderer: THREE.WebGLRenderer;
  readonly camera: THREE.OrthographicCamera;
  private readonly decor = new THREE.Scene();
  private readonly downCamera: THREE.OrthographicCamera;
  private readonly shadowCaptureMaterial: THREE.ShaderMaterial;
  private readonly rtA: THREE.WebGLRenderTarget;
  private readonly rtB: THREE.WebGLRenderTarget;
  private readonly blurQuad: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly floorUniforms: {
    res: { value: THREE.Vector2 };
    contact: { value: THREE.Texture };
    marks: { value: THREE.Vector4[] };
  };
  private readonly props: THREE.Mesh[];

  width = 1;
  height = 1;
  scale = 1;
  baseline = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    this.renderer.autoClear = false;

    this.camera = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.01, 180);

    this.downCamera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.01, 20);
    this.downCamera.up.set(0, 0, 1);
    this.downCamera.position.set(0, -5, 0);
    this.downCamera.lookAt(0, 0, 0);

    this.shadowCaptureMaterial = new THREE.ShaderMaterial({
      vertexShader: shadowCaptureVert,
      fragmentShader: shadowCaptureFrag,
      side: THREE.DoubleSide,
    });

    this.rtA = new THREE.WebGLRenderTarget(256, 256);
    this.rtB = new THREE.WebGLRenderTarget(256, 256, { depthBuffer: false });

    this.blurQuad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        vertexShader: shadowBlurVert,
        fragmentShader: shadowBlurFrag,
        uniforms: {
          src: { value: null },
          axis: { value: new THREE.Vector2() },
        },
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.blurQuad.frustumCulled = false;

    this.floorUniforms = {
      res: { value: new THREE.Vector2() },
      contact: { value: this.rtA.texture },
      marks: { value: DECOR_SPECS.map(() => new THREE.Vector4(0, 0, 0, 0)) },
    };

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.ShaderMaterial({
        vertexShader: shadowCaptureVert,
        fragmentShader: floorFrag,
        uniforms: this.floorUniforms,
        transparent: true,
        depthWrite: false,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    this.decor.add(floor);

    const decorMaterialFactory = createToyMaterialFactory(0, 0);
    this.props = DECOR_SPECS.map((spec) => {
      const geometry =
        spec.kind === 'dot'
          ? createSuperellipsoid([0, 0, 0], [1, 1, 1], { segments: 26, bands: 19 })
          : createCharmShape(spec.kind, [0, 0, 0], 1, [-0.87, 0.06, spec.roll]);
      geometry.setAttribute(
        'ao',
        new THREE.BufferAttribute(new Float32Array(geometry.attributes.unit.count).fill(1), 1),
      );
      const mesh = new THREE.Mesh(geometry, decorMaterialFactory.make(spec.color));
      this.decor.add(mesh);
      return mesh;
    });
  }

  renderThumbnail(targetCanvas: HTMLCanvasElement, toy: ToyInstance): void {
    const renderer = this.renderer;
    const size = 168;
    targetCanvas.width = targetCanvas.height = size;
    renderer.setPixelRatio(1);
    renderer.setSize(size, size, false);
    renderer.setClearColor(0, 0);
    renderer.clear();

    const [toyW, toyH] = toy.spec.size;
    const unitScale = size / Math.max(toyW, toyH + 0.59);
    this.setCamera(size, size, unitScale, size * 0.51 + toyH * unitScale * 0.404);
    if (toy.spec.modelId === 0) {
      this.camera.position.x = 0.182;
    }

    // Fast LOD for 168x168 thumbnails: render 1/3 of fur shells for crisp speed
    const hiddenForThumb: THREE.Object3D[] = [];
    for (const child of toy.scene.children) {
      if (child.userData.isFurShell && child.visible && (child.userData.shellIdx as number) % 3 !== 0) {
        child.visible = false;
        hiddenForThumb.push(child);
      }
    }

    renderer.render(toy.scene, this.camera);
    targetCanvas.getContext('2d')?.drawImage(this.canvas, 0, 0);

    for (const shell of hiddenForThumb) {
      shell.visible = true;
    }
  }

  private setCamera(width: number, height: number, scale: number, baseline: number): void {
    const cam = this.camera;
    const targetY = (baseline - height / 2) / scale / Math.cos(CAMERA_ELEVATION);
    cam.position.set(
      0,
      targetY + 70 * Math.sin(CAMERA_ELEVATION),
      70 * Math.cos(CAMERA_ELEVATION),
    );
    cam.lookAt(0, targetY, 0);
    cam.left = -width / (2 * scale);
    cam.right = -cam.left;
    cam.top = height / (2 * scale);
    cam.bottom = -cam.top;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }

  resize(toy: ToyInstance, stageRect: DOMRect): void {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const [toyW, toyH] = toy.spec.size;

    this.width = width;
    this.height = height;
    this.scale = Math.min(stageRect.width / toyW, stageRect.height / toyH) * 0.89;

    const midY = stageRect.top + stageRect.height * 0.5;
    this.baseline = midY + (toyH / 2 - 0.35) * this.scale;

    const dpr = Math.min(2, devicePixelRatio, Math.sqrt(339e4 / (width * height)));
    if (
      this.renderer.getPixelRatio() !== dpr ||
      this.canvas.width !== Math.floor(width * dpr) ||
      this.canvas.height !== Math.floor(height * dpr)
    ) {
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(width, height, false);
      this.renderer.getDrawingBufferSize(this.floorUniforms.res.value);
    }

    this.setCamera(width, height, this.scale, this.baseline);

    this.props.forEach((mesh, idx) => {
      const spec = DECOR_SPECS[idx];
      let u = spec.u;
      let v = spec.v;
      const isNarrow = width / height < 1.16;

      if (isNarrow) {
        u = u < 0.5 ? u * 0.64 : 1 - (1 - u) * 0.64;
        v = v < 0.5 ? v * 0.69 + 0.02 : v * 0.49 + 0.382;
        if (height < 716 && width < 750) {
          v = v > 0.5 ? 0.56 : v * 0.94;
        }
      }

      const pixelSize = Math.min(height, width * 0.99) * spec.size;
      const worldSize = pixelSize / this.scale;
      const mark = this.floorUniforms.marks.value[idx];

      mesh.visible =
        (width > height * 1.2 || idx < 4 || idx === 5) &&
        !(height < 716 && width < 750 && isNarrow && idx >= 2);

      if (!mesh.visible) {
        mark.w = 0;
        return;
      }

      mesh.scale.setScalar(worldSize);
      const propY = spec.kind === 'dot' ? worldSize : worldSize * 0.67;
      const propZ =
        ((v * height - this.baseline) / this.scale + propY * Math.cos(CAMERA_ELEVATION)) /
        Math.sin(CAMERA_ELEVATION);

      mesh.position.set(((u - 0.5) * width) / this.scale, propY, propZ);
      mark.set(
        (width * u + pixelSize * 0.147) * dpr,
        (height - height * v - pixelSize * 0.314) * dpr,
        1.37 * pixelSize * dpr,
        0.89,
      );
    });
  }

  contain(toy: ToyInstance): void {
    const { scene, parts } = toy;
    const sinY = Math.sin(scene.rotation.y);
    const cosY = Math.cos(scene.rotation.y);
    const cosEl = Math.cos(CAMERA_ELEVATION);
    const sinEl = Math.sin(CAMERA_ELEVATION);

    let minX = 0;
    let maxX = 0;
    let maxTop = 0;

    for (const { geometry } of parts) {
      const pos = geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < pos.length; i += 3) {
        const px = pos[i] * scene.scale.x;
        const pz = pos[i + 2] * scene.scale.z;
        const rx = cosY * px + sinY * pz;
        minX = Math.min(rx, minX);
        maxX = Math.max(rx, maxX);
        maxTop = Math.max(maxTop, pos[i + 1] * scene.scale.y * cosEl - (cosY * pz - sinY * px) * sinEl);
      }
    }

    const halfWidth = (0.479 * this.width) / this.scale;
    const fitScale = Math.min(
      1,
      (2 * halfWidth) / (maxX - minX),
      ((this.baseline - 10) / this.scale - scene.position.y) / maxTop,
    );

    scene.scale.multiplyScalar(fitScale);
    scene.position.x = Math.min(halfWidth - maxX * fitScale, Math.max(0, -halfWidth - minX * fitScale));
  }

  private renderShadow(scene: THREE.Scene): void {
    const renderer = this.renderer;
    const hiddenShells: THREE.Object3D[] = [];
    for (const child of scene.children) {
      if (child.userData.isFurShell && child.visible) {
        child.visible = false;
        hiddenShells.push(child);
      }
    }

    renderer.setRenderTarget(this.rtA);
    renderer.setClearColor(0, 0);
    renderer.clear();
    scene.overrideMaterial = this.shadowCaptureMaterial;
    renderer.render(scene, this.downCamera);
    scene.overrideMaterial = null;

    for (const shell of hiddenShells) {
      shell.visible = true;
    }

    const uniforms = this.blurQuad.material.uniforms;
    renderer.setRenderTarget(this.rtB);
    uniforms.src.value = this.rtA.texture;
    uniforms.axis.value.set(1 / 256, 0);
    renderer.render(this.blurQuad, this.downCamera);

    renderer.setRenderTarget(this.rtA);
    uniforms.src.value = this.rtB.texture;
    uniforms.axis.value.set(0, 1 / 256);
    renderer.render(this.blurQuad, this.downCamera);

    renderer.setRenderTarget(null);
  }

  draw(toy: ToyInstance, updateShadow = true): void {
    if (updateShadow) {
      this.renderShadow(toy.scene);
    }
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear();
    this.renderer.render(this.decor, this.camera);
    this.renderer.render(toy.scene, this.camera);
  }
}
