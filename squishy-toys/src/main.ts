import './styles/main.css';
import * as THREE from 'three';
import { SoundEngine } from './audio/soundEngine';
import { getCityScenicInfo } from './config/cityLandmarks';
import { CAMERA_ELEVATION, FEEL_MODES } from './config/physics';
import {
  CITY_TOY_SPECS,
  TOY_SPECS,
  UNIVERSAL_TOY_SPECS,
  type ToyCategory,
  type ToySpec,
} from './config/toys';
import { ParticleCanvas } from './fx/particleCanvas';
import { ScenicBackdrop } from './fx/scenicBackdrop';
import { buildToyParts } from './geometry/toyBuilder';
import { createToyMaterialFactory, getToyFurLength } from './materials/toyMaterial';
import { SquishyRig, type ContactId } from './physics/squishyRig';
import { StageRenderer, type ToyInstance } from './renderer/stageRenderer';
import { initAdService } from './services/ads';
import { getCurrentUser } from './services/auth';
import { recordToySqueeze } from './services/leaderboard';
import { canSqueezeToday, consumeOneSqueeze, getQuotaSnapshot } from './services/quota';
import { ModalController } from './ui/modals';
import { readIntStorage, readStorage, writeStorage } from './ui/storage';

interface ActivePointer {
  x: number;
  y: number;
  px: number;
  py: number;
  time: number;
  point?: THREE.Vector3;
  inverse?: THREE.Quaternion;
  tension: number;
  angle?: number;
}

const byId = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const nowSec = (): number => performance.now() / 1000;

const mainEl = document.querySelector('main') as HTMLElement;
const backdropCanvas = byId<HTMLCanvasElement>('backdrop');
const gameCanvas = byId<HTMLCanvasElement>('game');
const fxCanvas = byId<HTMLCanvasElement>('fx');
const stageEl = byId<HTMLDivElement>('stage');
const noticeEl = byId<HTMLDivElement>('notice');
const scenicCardEl = byId<HTMLElement>('scenicCard');
const scenicTitleEl = byId<HTMLElement>('scenicTitle');
const scenicHotTagEl = byId<HTMLSpanElement>('scenicHotTag');
const spotPrevBtn = byId<HTMLButtonElement>('spotPrevBtn');
const spotNextBtn = byId<HTMLButtonElement>('spotNextBtn');
const spotCounterEl = byId<HTMLSpanElement>('spotCounter');
const scenicMapOpenBtn = byId<HTMLButtonElement>('scenicMapOpenBtn');
const scenicToggleBtn = byId<HTMLButtonElement>('scenicToggleBtn');
const scenicDescEl = byId<HTMLParagraphElement>('scenicDesc');
const scenicCameraEl = byId<HTMLElement>('scenicCamera');
const scenicTimeEl = byId<HTMLElement>('scenicTime');
const bubbleEl = byId<HTMLDivElement>('bubble');
const tallyEl = byId<HTMLDivElement>('tally');
const countEl = byId<HTMLElement>('count');
const trayEl = byId<HTMLDivElement>('tray');
const trayPrevBtn = byId<HTMLButtonElement>('trayPrev');
const trayNextBtn = byId<HTMLButtonElement>('trayNext');
const plazaSwitchEl = byId<HTMLElement>('plazaSwitch');
const modeBtn = byId<HTMLButtonElement>('mode');
let plushBtn: HTMLButtonElement | null = null;
const modesEl = byId<HTMLDivElement>('modes');
const feelingEl = byId<HTMLSpanElement>('feeling');
const soundBtn = byId<HTMLButtonElement>('sound');
const soundMark = document.getElementById('soundmark') as unknown as SVGUseElement;
const fullBtn = byId<HTMLButtonElement>('full');
const fullMark = document.getElementById('fullmark') as unknown as SVGUseElement;
const resetBtn = byId<HTMLButtonElement>('reset');
const moveHintEl = byId<HTMLElement>('moveHint');
const quotaBtn = byId<HTMLButtonElement>('quotaBtn');
const quotaTextEl = byId<HTMLSpanElement>('quotaText');
const mapBtn = byId<HTMLButtonElement>('mapBtn');
const rankBtn = byId<HTMLButtonElement>('rankBtn');
const authBtn = byId<HTMLButtonElement>('authBtn');
const authLabelEl = byId<HTMLSpanElement>('authLabel');
const modalRoot = byId<HTMLDivElement>('modalRoot');

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let modeIndex = readIntStorage('mode', 1, 2);
let plushEnabled = readStorage('plush', 'on') !== 'off';
let squeezeCount = readIntStorage('count', 0, 1e9);
const sound = new SoundEngine(readStorage('sound', 'on') === 'on');
const fx = new ParticleCanvas(fxCanvas, reducedMotion);
const backdrop = new ScenicBackdrop(backdropCanvas, reducedMotion);
let currentSpotIndex = 0;
let scenicCollapsed = innerHeight < 560;

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const pointers = new Map<ContactId, ActivePointer>();
const targetLook = new THREE.Vector2();

let stage: StageRenderer;
let currentToy: ToyInstance;
let modals: ModalController;

const instanceCache = new Map<number, ToyInstance>();
const buttonCache = new Map<number, HTMLButtonElement>();
let activePlaza: ToyCategory = readStorage('plaza', 'city') === 'universal' ? 'universal' : 'city';
let plazaSpecs: readonly ToySpec[] = [];
let thumbQueue: ToySpec[] = [];
let thumbRafId = 0;

let yaw = 0;
let targetYaw = 0;
let popStart = -8;
let frameTime = nowSec();
let lastFrameTime = frameTime;
let rafId = 0;
let pressTipCount = 0;
let nextBlinkTime = frameTime + 3.47;
let blinkTimer: ReturnType<typeof setTimeout> | undefined;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;
let bubbleTimer: ReturnType<typeof setTimeout> | undefined;
let dialectCursor = 0;

function showNotice(message: string): void {
  noticeEl.textContent = message;
  noticeEl.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    noticeEl.hidden = true;
  }, 1250);
}

function showDialectBubble(spec: ToySpec): void {
  if (!spec.dialect || !spec.dialect.length) return;
  const line = spec.dialect[dialectCursor++ % spec.dialect.length];
  bubbleEl.textContent = line;
  bubbleEl.hidden = false;
  bubbleEl.style.animation = 'none';
  void bubbleEl.offsetWidth;
  bubbleEl.style.animation = '';
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => {
    bubbleEl.hidden = true;
  }, 1900);
}

function updateCounter(increment: boolean): void {
  if (increment) {
    squeezeCount++;
    writeStorage('count', squeezeCount);
    tallyEl.classList.remove('pulse');
    void tallyEl.offsetWidth;
    tallyEl.classList.add('pulse');
  }
  countEl.textContent =
    squeezeCount < 10000 ? String(squeezeCount) : `${(squeezeCount / 10000).toFixed(1)}万`;
  const label = `累计揉捏 ${squeezeCount} 次`;
  tallyEl.setAttribute('aria-label', label);
  tallyEl.title = label;
}

function syncQuotaUi(): void {
  const quota = getQuotaSnapshot();
  quotaTextEl.textContent = `${quota.remaining}/${quota.limit}`;
  quotaBtn.classList.toggle('low', quota.remaining <= 10);
  quotaBtn.title = `今日剩余 ${quota.remaining}/${quota.limit} 次（点击看广告解锁 +50 次）`;
}

function syncAuthUi(): void {
  const user = getCurrentUser();
  if (user) {
    authLabelEl.textContent = user.nickname;
    authBtn.title = `${user.nickname}（${user.homeCity} · ${user.phoneMasked}）`;
  } else {
    authLabelEl.textContent = '登录';
    authBtn.title = '手机号授权登录';
  }
}

function getOrCreateToyButton(spec: ToySpec): HTMLButtonElement {
  const cached = buttonCache.get(spec.modelId);
  if (cached) return cached;

  const button = document.createElement('button');
  button.className = 'toy';
  button.title = spec.province ? `${spec.name}（${spec.province}）` : spec.name;
  button.setAttribute('aria-label', spec.name);
  button.innerHTML = `${spec.city ? `<span class="city-pill">${spec.city}</span>` : ''}<canvas aria-hidden="true"></canvas><span class="toy-check"><svg class="icon"><use href="#check"/></svg></span>`;
  button.addEventListener('click', () => {
    const idx = plazaSpecs.findIndex((s) => s.modelId === spec.modelId);
    if (idx >= 0) selectToy(idx);
  });

  // Draw a lightweight pastel preview dot until the 3D WebGL thumbnail is rendered
  const canvas = button.querySelector('canvas')!;
  canvas.width = canvas.height = 168;
  const ctx2d = canvas.getContext('2d');
  if (ctx2d) {
    ctx2d.fillStyle = spec.body;
    ctx2d.beginPath();
    ctx2d.arc(84, 88, 52, 0, Math.PI * 2);
    ctx2d.fill();
    ctx2d.lineWidth = 8;
    ctx2d.strokeStyle = spec.accent;
    ctx2d.stroke();
  }

  buttonCache.set(spec.modelId, button);
  return button;
}

function syncPlushUi(): void {
  if (plushBtn) {
    plushBtn.setAttribute('aria-pressed', String(plushEnabled));
  }
  writeStorage('plush', plushEnabled ? 'on' : 'off');
}

function applyPlushToInstance(inst: ToyInstance): void {
  inst.params.plush.value = plushEnabled ? 1 : 0;
  for (const child of inst.scene.children) {
    if (child.userData.isFurShell) {
      child.visible = plushEnabled;
    }
  }
}

function togglePlushMode(): void {
  plushEnabled = !plushEnabled;
  syncPlushUi();
  for (const inst of instanceCache.values()) {
    applyPlushToInstance(inst);
    stage.renderThumbnail(inst.button.querySelector('canvas')!, inst);
  }
  stage.resize(currentToy, stageEl.getBoundingClientRect());
  sound.tap();
  showNotice(plushEnabled ? '已切换：毛绒绒玩偶质感 🧶' : '已切换：软胶 Q 弹质感 🍮');
  requestRender();
}

const FUR_SHELL_FRACS = Array.from({ length: 24 }, (_, idx) =>
  Number(Math.pow((idx + 1) / 24, 1.08).toFixed(4)),
);

function getOrCreateToyInstance(spec: ToySpec): ToyInstance {
  const cached = instanceCache.get(spec.modelId);
  if (cached) return cached;

  const parts = buildToyParts(spec.modelId);
  const scene = new THREE.Scene();
  const { params, make, makeFurShell } = createToyMaterialFactory(
    spec.modelId,
    plushEnabled ? 1 : 0,
  );

  for (const part of parts) {
    scene.add(new THREE.Mesh(part.geometry, make(part.color, part.paint)));
  }

  // Add 5 shared-geometry concentric 3D fur shells onto main plush body/head/ear/limb parts
  for (const part of parts) {
    if (part.geometry.attributes.position.count < 600) continue;
    const furLen = getToyFurLength(spec.modelId, part.paint);
    for (let s = 0; s < FUR_SHELL_FRACS.length; s++) {
      const shell = new THREE.Mesh(
        part.geometry,
        makeFurShell(part.color, part.paint, FUR_SHELL_FRACS[s], furLen),
      );
      shell.userData.isFurShell = true;
      shell.userData.shellIdx = s;
      shell.renderOrder = s + 1;
      shell.visible = plushEnabled;
      scene.add(shell);
    }
  }

  const button = getOrCreateToyButton(spec);
  const instance: ToyInstance = { spec, id: spec.modelId, parts, params, scene, button };
  stage.renderThumbnail(button.querySelector('canvas')!, instance);
  // Restore main stage camera & viewport immediately after offscreen thumbnail render
  if (currentToy) {
    stage.resize(currentToy, stageEl.getBoundingClientRect());
  }
  instanceCache.set(spec.modelId, instance);
  return instance;
}

function pumpThumbQueue(): void {
  thumbRafId = 0;
  let rendered = 0;
  while (thumbQueue.length > 0 && rendered < 2) {
    const spec = thumbQueue.shift()!;
    if (!instanceCache.has(spec.modelId)) {
      getOrCreateToyInstance(spec);
      rendered++;
    }
  }
  if (rendered > 0 && currentToy) {
    stage.resize(currentToy, stageEl.getBoundingClientRect());
    requestRender();
  }
  if (thumbQueue.length > 0) {
    thumbRafId = requestAnimationFrame(pumpThumbQueue);
  }
}

function switchPlaza(category: ToyCategory, targetModelId?: number, animate = true): void {
  activePlaza = category;
  writeStorage('plaza', category);

  plazaSwitchEl.querySelectorAll<HTMLButtonElement>('.plaza-tab').forEach((btn) => {
    const isActive = btn.dataset.plaza === category;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  plazaSpecs = category === 'city' ? CITY_TOY_SPECS : UNIVERSAL_TOY_SPECS;

  trayEl.innerHTML = '';
  for (const spec of plazaSpecs) {
    trayEl.append(getOrCreateToyButton(spec));
  }

  let pickIdx = 0;
  if (targetModelId !== undefined) {
    const found = plazaSpecs.findIndex((s) => s.modelId === targetModelId);
    if (found >= 0) pickIdx = found;
  } else {
    pickIdx = readIntStorage(`toy.${category}`, 0, plazaSpecs.length - 1);
  }

  selectToy(pickIdx, animate);

  // Incrementally render remaining thumbnails in background frames (0ms startup freeze!)
  if (thumbRafId) cancelAnimationFrame(thumbRafId);
  thumbQueue = plazaSpecs.filter((s) => !instanceCache.has(s.modelId));
  if (thumbQueue.length > 0) {
    thumbRafId = requestAnimationFrame(pumpThumbQueue);
  }
  requestAnimationFrame(syncTrayArrows);
}

function syncStageLayout(): void {
  if (!currentToy) return;
  const scenic = getCityScenicInfo(currentToy.spec.modelId);
  if (scenic && !scenicCardEl.hidden) {
    mainEl.classList.add('has-scenic');
    const cardRect = scenicCardEl.getBoundingClientRect();
    const minStageH = innerHeight < 640 ? 150 : 210;
    const footerEl = document.querySelector('footer');
    const footTop = footerEl ? footerEl.getBoundingClientRect().top : innerHeight - 140;
    const stageTop = Math.min(Math.ceil(cardRect.bottom + 8), Math.max(120, Math.floor(footTop - minStageH)));
    mainEl.style.setProperty('--stage-top', `${stageTop}px`);
    mainEl.style.setProperty('--bubble-top', `${Math.max(stageTop - 4, 80)}px`);
    stage.resize(currentToy, stageEl.getBoundingClientRect());
    backdrop.setLayoutMetrics(cardRect.top + 16, stage.baseline);
  } else {
    mainEl.classList.remove('has-scenic');
    mainEl.style.removeProperty('--stage-top');
    mainEl.style.removeProperty('--bubble-top');
    stage.resize(currentToy, stageEl.getBoundingClientRect());
    backdrop.setLayoutMetrics(0, stage.baseline);
  }
}

function syncScenicBackdrop(spotIndex = 0): void {
  const scenic = getCityScenicInfo(currentToy.spec.modelId);
  currentSpotIndex = spotIndex;
  backdrop.setScene(scenic, spotIndex);
  if (scenic) {
    const safeIdx = ((spotIndex % scenic.spots.length) + scenic.spots.length) % scenic.spots.length;
    currentSpotIndex = safeIdx;
    const spot = scenic.spots[safeIdx] ?? scenic.spots[0];
    scenicTitleEl.textContent = `${scenic.city} · ${spot.name}`;
    scenicHotTagEl.textContent = `📕 ${spot.hotTag}`;
    spotCounterEl.textContent = `${safeIdx + 1}/${scenic.spots.length}`;
    scenicDescEl.textContent = spot.desc;
    scenicCameraEl.textContent = spot.cameraSpot;
    scenicCameraEl.title = spot.cameraSpot;
    scenicTimeEl.textContent = spot.bestTime;
    scenicTimeEl.title = spot.bestTime;
    scenicCardEl.classList.toggle('collapsed', scenicCollapsed);
    scenicToggleBtn.textContent = scenicCollapsed ? '▾' : '▴';
    scenicCardEl.hidden = false;
  } else {
    scenicCardEl.hidden = true;
  }
  syncStageLayout();
}

function selectToyByModelId(modelId: number, spotIndex = 0): void {
  const spec = TOY_SPECS.find((s) => s.modelId === modelId);
  if (!spec) return;
  if (spec.category !== activePlaza) {
    switchPlaza(spec.category, modelId, true);
  } else {
    const idx = plazaSpecs.findIndex((s) => s.modelId === modelId);
    if (idx >= 0) selectToy(idx, true);
  }
  syncScenicBackdrop(spotIndex);
}

function selectToy(index: number, animate = true): void {
  if (currentToy) {
    releaseAllPointers();
    currentToy.rig?.clear();
    if (animate) sound.tap();
  }

  currentToy = getOrCreateToyInstance(plazaSpecs[index]);
  if (!currentToy.rig) {
    currentToy.rig = new SquishyRig(currentToy.parts);
  }
  currentToy.rig.mode = modeIndex;

  plazaSpecs.forEach((spec) => {
    getOrCreateToyButton(spec).setAttribute(
      'aria-pressed',
      String(spec.modelId === currentToy.spec.modelId),
    );
  });
  currentToy.button.scrollIntoView({
    behavior: animate && !reducedMotion.matches ? 'smooth' : 'auto',
    inline: 'center',
    block: 'nearest',
  });

  popStart = animate && !reducedMotion.matches ? nowSec() : -8;
  yaw = targetYaw = 0;
  currentToy.scene.rotation.set(0, 0, 0);
  currentToy.scene.scale.setScalar(1);
  currentToy.scene.position.set(0, 0, 0);
  currentToy.scene.updateMatrixWorld(true);
  targetLook.set(0, 0);
  currentToy.params.look.value.set(0, 0);
  bubbleEl.hidden = true;

  if (animate) showNotice(currentToy.spec.name);
  writeStorage(`toy.${activePlaza}`, index);
  syncScenicBackdrop(0);
  requestRender();
}

function handleResize(): void {
  releaseAllPointers();
  backdrop.resize();
  syncStageLayout();
  fx.resize();
  syncTrayArrows();
  requestRender();
}

function syncTrayArrows(): void {
  const maxScroll = trayEl.scrollWidth - trayEl.clientWidth;
  trayPrevBtn.disabled = trayEl.scrollLeft <= 2;
  trayNextBtn.disabled = trayEl.scrollLeft >= maxScroll - 2;
}

function requestRender(): void {
  if (!rafId) {
    rafId = requestAnimationFrame(renderFrame);
  }
}

function renderFrame(): void {
  rafId = 0;
  frameTime = nowSec();
  const dt = Math.min(0.048, Math.max(0.001, frameTime - lastFrameTime));
  lastFrameTime = frameTime;

  const rig = currentToy.rig!;
  const { params, scene } = currentToy;

  rig.step(dt, frameTime);
  params.smile.value = rig.mood;
  params.stretch.value = rig.tension;
  params.joy.value = Math.min(1, rig.mood * 0.98 + rig.tension * 0.26);

  const look = params.look.value;
  look.lerp(targetLook, 1 - Math.exp(-dt * 9.8));

  const blinkElapsed = frameTime - nextBlinkTime;
  params.blink.value =
    blinkElapsed < 0 || blinkElapsed > 0.191 || reducedMotion.matches
      ? 0
      : Math.sin((Math.PI * blinkElapsed) / 0.191) ** 2;

  if (blinkElapsed > 0.191) {
    nextBlinkTime = frameTime + 2.9 + Math.random() * 3.5;
    clearTimeout(blinkTimer);
    blinkTimer = setTimeout(requestRender, Math.ceil((nextBlinkTime - frameTime) * 1000) + 1);
  }

  yaw += (targetYaw - yaw) * (1 - Math.exp(-dt * 21));
  if (Math.abs(targetYaw - yaw) < 7e-4) {
    yaw = targetYaw;
  }
  scene.rotation.y = yaw;

  const popProgress = Math.min(1, (frameTime - popStart) / 0.51);
  const bounce = (1 - popProgress) ** 2 * Math.sin(popProgress * 9.425);
  scene.scale.set(1 - 0.09 * bounce, 1 + 0.16 * bounce, 1 - 0.03 * bounce);
  scene.position.y = 0.19 * (1 - popProgress) ** 3;

  stage.contain(currentToy);
  stage.draw(currentToy);
  fx.draw(frameTime);

  if (
    rig.active ||
    fx.pieces.length > 0 ||
    popProgress < 1 ||
    targetYaw !== yaw ||
    look.distanceToSquared(targetLook) > 1e-5 ||
    (blinkElapsed >= 0 && blinkElapsed <= 0.191)
  ) {
    requestRender();
  }
}

function pickToySurface(clientX: number, clientY: number): THREE.Vector3 | undefined {
  ndc.set((2 * clientX) / stage.width - 1, 1 - (2 * clientY) / stage.height);
  raycaster.setFromCamera(ndc, stage.camera);
  const baseMeshes = currentToy.scene.children.filter((c) => !c.userData.isFurShell);
  const hit = raycaster.intersectObjects(baseMeshes, false)[0];
  if (hit) {
    return currentToy.scene.worldToLocal(hit.point);
  }
  return undefined;
}

function beginInteraction(
  id: ContactId,
  clientX: number,
  clientY: number,
  fromKeyboard = false,
  silent = false,
): void {
  const hitPoint = pickToySurface(clientX, clientY);
  const t = nowSec();
  const rig = currentToy.rig!;

  if (hitPoint) {
    if (!silent && !canSqueezeToday()) {
      modals.openRewardAdModal(true, currentToy.spec.modelId);
      return;
    }

    noticeEl.hidden = true;
    const inverse = currentToy.scene.quaternion.clone().invert();
    const viewDir = new THREE.Vector3(
      0,
      Math.sin(CAMERA_ELEVATION),
      Math.cos(CAMERA_ELEVATION),
    ).applyQuaternion(inverse);

    rig.begin(id, hitPoint, viewDir, t);
    pointers.set(id, {
      x: clientX,
      y: clientY,
      px: clientX,
      py: clientY,
      point: hitPoint,
      inverse,
      time: t,
      tension: 0,
    });

    if (!silent) {
      const snap = consumeOneSqueeze();
      recordToySqueeze(currentToy.spec.modelId);
      syncQuotaUi();
      updateCounter(true);
      sound.press(currentToy.spec.pitch);
      showDialectBubble(currentToy.spec);
      if (++pressTipCount === 2) {
        moveHintEl.textContent = matchMedia('(pointer:coarse)').matches
          ? '双指捏合'
          : '空格双手捏';
      }
      if (snap.remaining === 0) {
        showNotice('今日额度已用完，下次揉捏可看广告解锁 +50 次');
      }
    }
    requestRender();
  } else if (!fromKeyboard && !rig.contacts.size && !pointers.size) {
    pointers.set(id, {
      x: clientX,
      y: clientY,
      px: clientX,
      py: clientY,
      angle: targetYaw,
      time: t,
      tension: 0,
    });
  }
}

function moveInteraction(id: ContactId, clientX: number, clientY: number): void {
  const ptr = pointers.get(id);
  if (!ptr) return;

  const dx = (clientX - ptr.x) / stage.scale;
  const dy = (ptr.y - clientY) / stage.scale;

  if (ptr.point && ptr.inverse) {
    const delta = new THREE.Vector3(
      dx,
      dy * Math.cos(CAMERA_ELEVATION),
      -dy * Math.sin(CAMERA_ELEVATION),
    ).applyQuaternion(ptr.inverse);

    currentToy.rig!.move(id, delta);
    ptr.tension = Math.min(1, Math.hypot(dx, dy) * 0.67);
    if (Math.hypot(clientX - ptr.px, clientY - ptr.py) > stage.scale * 0.014) {
      sound.rub(ptr.tension);
    }
  } else if (!currentToy.rig!.contacts.size && ptr.angle !== undefined) {
    targetYaw = ptr.angle + dx * 1.44;
  }

  ptr.px = clientX;
  ptr.py = clientY;
  requestRender();
}

function endInteraction(id: ContactId, silent = false): void {
  const ptr = pointers.get(id);
  if (!ptr) return;

  if (ptr.point) {
    currentToy.rig!.end(id);
    if (!silent) {
      sound.release(currentToy.spec.pitch, ptr.tension, modeIndex);
      fx.burst(ptr.px, ptr.py, nowSec(), ptr.tension > 0.46 || squeezeCount % 10 === 0);
    }
  }
  pointers.delete(id);
  requestRender();
}

function triggerSpaceSqueeze(): void {
  if (pointers.size) return;
  if (!canSqueezeToday()) {
    modals.openRewardAdModal(true, currentToy.spec.modelId);
    return;
  }
  const cx = stage.width / 2;
  const cy = stage.baseline - stage.scale * 0.842;
  for (const side of [-1, 1] as const) {
    const key = side < 0 ? 'keyLeft' : 'keyRight';
    beginInteraction(key, cx + side * 0.937 * stage.scale, cy, true, side > 0);
    moveInteraction(key, cx + side * 0.327 * stage.scale, cy);
  }
}

function releaseAllPointers(): void {
  for (const id of pointers.keys()) {
    endInteraction(id, true);
  }
}

function resetToy(): void {
  releaseAllPointers();
  currentToy.rig!.clear();
  yaw -= Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
  targetYaw = 0;
  targetLook.set(0, 0);
  popStart = reducedMotion.matches ? -1 : nowSec();
  sound.tap();
  requestRender();
}

function syncSoundUi(): void {
  soundBtn.setAttribute('aria-pressed', String(sound.enabled));
  soundMark.setAttribute('href', sound.enabled ? '#waves' : '#mute');
  soundBtn.title = `${sound.enabled ? '关闭' : '开启'}音效 (M)`;
  writeStorage('sound', sound.enabled ? 'on' : 'off');
}

function setModeMenuOpen(open: boolean): void {
  modeBtn.setAttribute('aria-expanded', String(open));
  modesEl.hidden = !open;
}

function selectMode(index: number): void {
  modeIndex = index;
  feelingEl.textContent = FEEL_MODES[index].label;
  modesEl.querySelectorAll<HTMLButtonElement>('button[data-mode]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.mode) === index));
  });
  if (currentToy?.rig) {
    currentToy.rig.mode = index;
  }
  writeStorage('mode', index);
  setModeMenuOpen(false);
}

function bindEvents(): void {
  document.addEventListener('click', (e) => {
    if (modals.isOpen()) return;
    const target = e.target as Element | null;
    if (e.detail > 0 && target?.closest('button') && target.closest('button') !== modeBtn) {
      gameCanvas.focus({ preventScroll: true });
    }
  });

  plazaSwitchEl.querySelectorAll<HTMLButtonElement>('.plaza-tab[data-plaza]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPlaza = btn.dataset.plaza as ToyCategory;
      if (targetPlaza !== activePlaza) {
        sound.tap();
        switchPlaza(targetPlaza, undefined, true);
      }
    });
  });

  gameCanvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    gameCanvas.focus({ preventScroll: true });
    gameCanvas.setPointerCapture(e.pointerId);
    beginInteraction(e.pointerId, e.clientX, e.clientY);
  });

  gameCanvas.addEventListener('pointermove', (e) => {
    if (pointers.has(e.pointerId)) {
      moveInteraction(e.pointerId, e.clientX, e.clientY);
    }
    if (e.pointerType === 'mouse') {
      targetLook.set(
        THREE.MathUtils.clamp((e.clientX - stage.width / 2) / stage.scale, -1, 1),
        THREE.MathUtils.clamp((stage.height * 0.46 - e.clientY) / stage.scale, -1, 1),
      );
      requestRender();
    }
  });

  gameCanvas.addEventListener('pointerup', (e) => {
    moveInteraction(e.pointerId, e.clientX, e.clientY);
    endInteraction(e.pointerId);
  });

  for (const eventName of ['pointercancel', 'lostpointercapture'] as const) {
    gameCanvas.addEventListener(eventName, (e) => endInteraction(e.pointerId, true));
  }

  gameCanvas.addEventListener('pointerleave', () => {
    targetLook.set(0, 0);
    requestRender();
  });

  gameCanvas.addEventListener('touchend', () => sound.unlock(), { passive: true });
  gameCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

  window.addEventListener('blur', releaseAllPointers);
  window.addEventListener('resize', handleResize);
  new ResizeObserver(handleResize).observe(stageEl);
  gameCanvas.addEventListener('webglcontextrestored', () => handleResize());

  for (const [idx, mode] of FEEL_MODES.entries()) {
    const btn = document.createElement('button');
    btn.dataset.mode = String(idx);
    btn.innerHTML = `${mode.label}<svg class="icon"><use href="#check"/></svg>`;
    btn.addEventListener('click', () => {
      selectMode(idx);
      sound.tap();
      modeBtn.focus();
    });
    modesEl.append(btn);
  }

  // Place 毛绒绒 toggle cleanly right below 超Q弹 in the feel/material menu
  const sep = document.createElement('div');
  sep.className = 'modes-sep';
  modesEl.append(sep);

  plushBtn = document.createElement('button');
  plushBtn.id = 'plushBtn';
  plushBtn.innerHTML = '毛绒绒<svg class="icon"><use href="#check"/></svg>';
  plushBtn.addEventListener('click', () => {
    togglePlushMode();
    setModeMenuOpen(false);
    modeBtn.focus();
  });
  modesEl.append(plushBtn);

  modeBtn.addEventListener('click', () => setModeMenuOpen(modesEl.hidden));
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!(e.target as Element | null)?.closest('.material')) {
        setModeMenuOpen(false);
      }
    },
    true,
  );

  trayEl.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        trayEl.scrollLeft += e.deltaY;
      }
    },
    { passive: false },
  );

  // Smooth mouse/pen drag-to-scroll on the tray (touch uses native inertial pan-x)
  let trayDragId: number | null = null;
  let trayStartX = 0;
  let trayStartScroll = 0;
  let trayDragged = false;

  trayEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    trayDragId = e.pointerId;
    trayStartX = e.clientX;
    trayStartScroll = trayEl.scrollLeft;
    trayDragged = false;
  });

  window.addEventListener('pointermove', (e) => {
    if (trayDragId !== e.pointerId) return;
    const dx = e.clientX - trayStartX;
    if (!trayDragged && Math.abs(dx) > 6) {
      trayDragged = true;
      trayEl.classList.add('dragging');
    }
    if (trayDragged) {
      trayEl.scrollLeft = trayStartScroll - dx;
    }
  });

  const endTrayDrag = (e: PointerEvent): void => {
    if (trayDragId !== e.pointerId) return;
    trayDragId = null;
    trayEl.classList.remove('dragging');
    if (trayDragged) {
      setTimeout(() => {
        trayDragged = false;
      }, 0);
    }
  };
  window.addEventListener('pointerup', endTrayDrag);
  window.addEventListener('pointercancel', endTrayDrag);

  trayEl.addEventListener(
    'click',
    (e) => {
      if (trayDragged) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true,
  );

  trayEl.addEventListener('scroll', syncTrayArrows, { passive: true });
  trayPrevBtn.addEventListener('click', () => {
    trayEl.scrollBy({
      left: -Math.max(160, trayEl.clientWidth * 0.72),
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  });
  trayNextBtn.addEventListener('click', () => {
    trayEl.scrollBy({
      left: Math.max(160, trayEl.clientWidth * 0.72),
      behavior: reducedMotion.matches ? 'auto' : 'smooth',
    });
  });

  quotaBtn.addEventListener('click', () => {
    sound.tap();
    modals.openRewardAdModal(getQuotaSnapshot().remaining === 0, currentToy.spec.modelId);
  });
  mapBtn.addEventListener('click', () => {
    modals.openCityMapModal(currentToy.spec.modelId, currentSpotIndex);
  });
  scenicMapOpenBtn.addEventListener('click', () => {
    modals.openCityMapModal(currentToy.spec.modelId, currentSpotIndex);
  });
  spotPrevBtn.addEventListener('click', () => {
    sound.tap();
    syncScenicBackdrop(currentSpotIndex - 1);
    requestRender();
  });
  spotNextBtn.addEventListener('click', () => {
    sound.tap();
    syncScenicBackdrop(currentSpotIndex + 1);
    requestRender();
  });
  scenicToggleBtn.addEventListener('click', () => {
    sound.tap();
    scenicCollapsed = !scenicCollapsed;
    syncScenicBackdrop(currentSpotIndex);
    requestRender();
  });
  rankBtn.addEventListener('click', () => {
    modals.openLeaderboardModal(currentToy.spec.modelId);
  });
  authBtn.addEventListener('click', () => {
    modals.openAuthModal();
  });

  resetBtn.addEventListener('click', resetToy);
  soundBtn.addEventListener('click', () => {
    sound.toggle();
    syncSoundUi();
  });

  fullBtn.hidden = !document.fullscreenEnabled;
  fullBtn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      showNotice('当前浏览器无法切换全屏');
    }
  });

  document.addEventListener('fullscreenchange', () => {
    const isFull = Boolean(document.fullscreenElement);
    fullMark.setAttribute('href', isFull ? '#shrink' : '#expand');
    fullBtn.title = isFull ? '退出全屏' : '全屏';
    fullBtn.setAttribute('aria-label', fullBtn.title);
  });

  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || modals.isOpen()) return;
    if (e.code === 'Escape') setModeMenuOpen(false);
    if (e.code === 'KeyR' && !e.repeat) resetToy();
    if (e.code === 'KeyM' && !e.repeat) soundBtn.click();
    if (e.key >= '1' && e.key <= '9' && e.key.length === 1 && !e.repeat) {
      const idx = Number(e.key) - 1;
      if (idx < plazaSpecs.length) selectToy(idx);
    }
    if ((e.code === 'BracketLeft' || e.code === 'BracketRight') && !e.repeat) {
      const curIdx = plazaSpecs.findIndex((s) => s.modelId === currentToy.spec.modelId);
      const delta = e.code === 'BracketRight' ? 1 : -1;
      selectToy((curIdx + delta + plazaSpecs.length) % plazaSpecs.length);
    }
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      e.preventDefault();
      targetYaw += e.code === 'ArrowRight' ? 0.28 : -0.28;
      requestRender();
    }
    if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      if (!e.repeat) triggerSpaceSqueeze();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      endInteraction('keyLeft');
      endInteraction('keyRight', true);
    }
  });
}

try {
  stage = new StageRenderer(gameCanvas);
  modals = new ModalController(modalRoot, {
    onSelectModelId: selectToyByModelId,
    onSelectScenicSpot: (modelId, spotIndex) => {
      if (currentToy.spec.modelId === modelId) {
        syncScenicBackdrop(spotIndex);
      } else {
        selectToyByModelId(modelId, spotIndex);
      }
    },
    onQuotaChanged: syncQuotaUi,
    onAuthChanged: syncAuthUi,
    onNotice: showNotice,
    onTapSound: () => sound.tap(),
  });
  void initAdService();
  bindEvents();
  updateCounter(false);
  syncAuthUi();
  syncQuotaUi();
  syncPlushUi();
  syncSoundUi();
  selectMode(modeIndex);
  backdrop.resize();
  fx.resize();
  switchPlaza(activePlaza, undefined, false);
  requestAnimationFrame(() => {
    syncStageLayout();
    requestRender();
  });
  blinkTimer = setTimeout(requestRender, 3500);
  // Gentle low-power ambient animation for drifting petals, snow, lanterns & clouds
  if (!reducedMotion.matches) {
    setInterval(() => {
      if (!document.hidden) {
        backdrop.draw(nowSec());
      }
    }, 40);
  }
} catch (err) {
  console.error(err);
  noticeEl.textContent = '请用开启了硬件加速、支持 WebGL 2 的浏览器打开';
  noticeEl.hidden = false;
}
