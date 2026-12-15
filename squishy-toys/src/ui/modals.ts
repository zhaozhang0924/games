import { CITY_SCENIC_MAP, getCityScenicInfo } from '../config/cityLandmarks';
import { CITY_TOY_SPECS, TOY_SPECS, getToySpecByModelId } from '../config/toys';
import { isNativeAdMobAvailable, showNativeRewardedAd } from '../services/ads';
import {
  deleteCurrentAccount,
  getCurrentUser,
  isValidPhone,
  loginWithApple,
  logoutUser,
  sendPhoneOtp,
  updateProfile,
  verifyPhoneLogin,
} from '../services/auth';
import {
  getCityLeaderboard,
  getMyToyBreakdown,
  getToyLeaderboard,
  getUserLeaderboardForToy,
  syncUserProfileToLedger,
} from '../services/leaderboard';
import {
  AD_UNLOCK_BONUS,
  DAILY_FREE_LIMIT,
  getQuotaSnapshot,
  grantAdRewardQuota,
} from '../services/quota';

export interface ModalCallbacks {
  onSelectModelId(modelId: number, spotIndex?: number): void;
  onSelectScenicSpot(modelId: number, spotIndex: number): void;
  onQuotaChanged(): void;
  onAuthChanged(): void;
  onNotice(msg: string): void;
  onTapSound(): void;
}

const AD_SPONSORS = [
  {
    brand: 'SquishMe · City Boost',
    title: 'Unlock +50 Squishes for Your City!',
    desc: 'Finish watching this rewarded video to instantly unlock +50 squishes and push your favorite city mascot to #1!',
    cta: 'Rewarded Video Ad · Auto-credits on completion',
    bg: 'linear-gradient(135deg, #6c7bff 0%, #9b8cff 52%, #ff8fb8 100%)',
  },
  {
    brand: 'SquishMe · Plush World',
    title: '37 City Mascots + 19 Classic Squishies',
    desc: 'Wuhan Garlic Bird, Chengdu Huahua Panda, Xi’an Plush Bun & more—unlock extra squishes anytime!',
    cta: 'Bonus +50 squishes granted when timer finishes',
    bg: 'linear-gradient(135deg, #54b4ff 0%, #7f8cff 52%, #7ee6c8 100%)',
  },
];

export class ModalController {
  private readonly root: HTMLElement;
  private readonly cb: ModalCallbacks;
  private otpCooldownTimer: ReturnType<typeof setInterval> | null = null;
  private adCountdownTimer: ReturnType<typeof setInterval> | null = null;
  private adLocked = false;

  constructor(root: HTMLElement, callbacks: ModalCallbacks) {
    this.root = root;
    this.cb = callbacks;

    this.root.addEventListener('click', (e) => {
      if (e.target === this.root && !this.adLocked) {
        this.close();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && !this.root.hidden && !this.adLocked) {
        this.close();
      }
    });
  }

  isOpen(): boolean {
    return !this.root.hidden;
  }

  close(): void {
    this.clearTimers();
    this.adLocked = false;
    this.root.hidden = true;
    this.root.innerHTML = '';
  }

  private clearTimers(): void {
    if (this.otpCooldownTimer) {
      clearInterval(this.otpCooldownTimer);
      this.otpCooldownTimer = null;
    }
    if (this.adCountdownTimer) {
      clearInterval(this.adCountdownTimer);
      this.adCountdownTimer = null;
    }
  }

  private renderShell(title: string, bodyHtml: string, closable = true): HTMLElement {
    this.clearTimers();
    this.adLocked = !closable;
    this.root.hidden = false;
    this.root.innerHTML = `
      <div class="modal-card ceramic" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="modal-head">
          <h2>${title}</h2>
          ${
            closable
              ? '<button type="button" class="modal-close" aria-label="Close"><svg class="icon"><use href="#close-icon"/></svg></button>'
              : ''
          }
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    `;
    const closeBtn = this.root.querySelector<HTMLButtonElement>('.modal-close');
    closeBtn?.addEventListener('click', () => {
      this.cb.onTapSound();
      this.close();
    });
    return this.root.querySelector<HTMLElement>('.modal-body')!;
  }

  openCityMapModal(initialModelId: number, initialSpotIndex = 0): void {
    this.cb.onTapSound();
    let activeView: 'city' | 'china' = getCityScenicInfo(initialModelId) ? 'city' : 'china';
    let focusModelId = getCityScenicInfo(initialModelId) ? initialModelId : 100;
    let activeSpot = initialSpotIndex;
    let activeRegion = 'All';

    const regions = [
      'All',
      'Municipalities',
      'HK/MO/TW',
      'Central',
      'East',
      'South',
      'Southwest',
      'Northwest',
      'North',
      'Northeast',
    ];

    const render = (): void => {
      const info = getCityScenicInfo(focusModelId) ?? CITY_SCENIC_MAP[100];
      const spot = info.spots[activeSpot] ?? info.spots[0];

      const body = this.renderShell(
        activeView === 'city' ? `${info.city} · Scenic Guide` : '37-City Travel Map',
        `
          <div class="rank-tabs" style="grid-template-columns:1fr 1fr" role="tablist">
            <button type="button" class="tab-btn ${activeView === 'city' ? 'active' : ''}" data-view="city">📍 ${escapeHtml(info.city)} Spots</button>
            <button type="button" class="tab-btn ${activeView === 'china' ? 'active' : ''}" data-view="china">🗺️ All 37 Cities</button>
          </div>
          <div id="mapBody"></div>
        `,
      );

      body.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.cb.onTapSound();
          activeView = btn.dataset.view as 'city' | 'china';
          render();
        });
      });

      const container = body.querySelector<HTMLDivElement>('#mapBody')!;

      if (activeView === 'city') {
        const routePoints = info.spots.map((s) => `${s.x},${s.y}`).join(' ');
        container.innerHTML = `
          <div class="city-map-stage" style="background:linear-gradient(160deg,${info.sky[0]} 0%,${info.sky[1]} 52%,${info.terrace[0]} 100%)">
            <svg class="city-map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M-4,76 Q28,58 55,68 T104,54" fill="none" stroke="rgba(255,255,255,0.68)" stroke-width="5.5" stroke-linecap="round"/>
              <path d="M-4,76 Q28,58 55,68 T104,54" fill="none" stroke="${info.accent}33" stroke-width="3" stroke-linecap="round"/>
              <polyline points="${routePoints}" fill="none" stroke="${info.accent}" stroke-width="1.3" stroke-dasharray="2.4 2" opacity="0.8"/>
            </svg>
            <div class="map-subtitle-pill">${escapeHtml(info.subtitle)}</div>
            ${info.spots
              .map(
                (s, idx) => `
              <button
                type="button"
                class="spot-pin ${idx === activeSpot ? 'active' : ''}"
                style="left:${s.x}%;top:${s.y}%;--pin-col:${info.accent}"
                data-spot-idx="${idx}"
              >
                <span class="pin-dot">${idx + 1}</span>
                <span class="pin-label">${escapeHtml(s.name)}</span>
              </button>
            `,
              )
              .join('')}
          </div>
          <div class="spot-detail-card">
            <div class="spot-detail-head">
              <strong>${escapeHtml(spot.name)}</strong>
              <span class="spot-tag" style="background:${info.accent}1f;color:${info.accent}">${escapeHtml(spot.tag)}</span>
            </div>
            <p>${escapeHtml(spot.desc)}</p>
            <div class="spot-guide-box">
              <div class="spot-guide-row">
                <span class="guide-label">📷 Photo Spot</span>
                <span class="guide-val">${escapeHtml(spot.cameraSpot)}</span>
              </div>
              <div class="spot-guide-row">
                <span class="guide-label">⏰ Best Time</span>
                <span class="guide-val">${escapeHtml(spot.bestTime)}</span>
              </div>
            </div>
          </div>
          <div class="spot-chips">
            ${info.spots
              .map(
                (s, idx) => `
              <button type="button" class="filter-chip ${idx === activeSpot ? 'active' : ''}" data-spot-idx="${idx}">
                ${idx + 1}. ${escapeHtml(s.name)}
              </button>
            `,
              )
              .join('')}
          </div>
          <button type="button" id="enterCityPlayBtn" class="btn-primary" style="margin-top:10px">
            Squish ${escapeHtml(getToySpecByModelId(info.modelId).name)} Here
          </button>
        `;

        container.querySelectorAll<HTMLButtonElement>('[data-spot-idx]').forEach((el) => {
          el.addEventListener('click', () => {
            this.cb.onTapSound();
            activeSpot = Number(el.dataset.spotIdx);
            this.cb.onSelectScenicSpot(info.modelId, activeSpot);
            render();
          });
        });

        container.querySelector('#enterCityPlayBtn')?.addEventListener('click', () => {
          this.cb.onSelectModelId(info.modelId, activeSpot);
          this.close();
        });
      } else {
        const allCities = CITY_TOY_SPECS.map((spec) => ({
          spec,
          scenic: CITY_SCENIC_MAP[spec.modelId],
        })).filter((item) => item.scenic);

        const filtered =
          activeRegion === 'All'
            ? allCities
            : allCities.filter((item) => item.scenic.region === activeRegion);

        container.innerHTML = `
          <div class="china-map-board">
            <svg class="china-silhouette" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M14,22 L28,16 L45,22 L62,18 L78,10 L92,16 L88,30 L80,38 L85,48 L88,62 L84,74 L74,84 L62,88 L50,82 L38,76 L22,68 L12,52 L10,34 Z"
                fill="rgba(108, 123, 255, 0.10)"
                stroke="rgba(108, 123, 255, 0.28)"
                stroke-width="0.9"
                stroke-linejoin="round"
              />
              <ellipse cx="83" cy="77" rx="2.6" ry="4.8" fill="rgba(108, 123, 255, 0.14)" stroke="rgba(108, 123, 255, 0.3)" stroke-width="0.6" />
              <ellipse cx="64" cy="88" rx="3.2" ry="2.2" fill="rgba(108, 123, 255, 0.14)" stroke="rgba(108, 123, 255, 0.3)" stroke-width="0.6" />
            </svg>
            ${filtered
              .map(({ spec, scenic }) => {
                const isCur = spec.modelId === focusModelId;
                return `
                  <button
                    type="button"
                    class="china-pin ${isCur ? 'active' : ''}"
                    style="left:${scenic.mapX}%;top:${scenic.mapY}%;--pin-col:${scenic.accent}"
                    data-city-mid="${spec.modelId}"
                    title="${escapeHtml(spec.name)} · ${escapeHtml(scenic.spots[0].name)}"
                  >
                    <span class="china-dot"></span>
                    <span class="china-name">${escapeHtml(scenic.city)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
          <div class="toy-filter" id="regionFilter">
            ${regions
              .map(
                (reg) => `
              <button type="button" class="filter-chip ${reg === activeRegion ? 'active' : ''}" data-reg="${reg}">${reg}</button>
            `,
              )
              .join('')}
          </div>
          <div class="city-quick-grid">
            ${filtered
              .map(
                ({ spec, scenic }) => `
              <button type="button" class="city-quick-card ${spec.modelId === focusModelId ? 'active' : ''}" data-city-mid="${spec.modelId}">
                <strong>${escapeHtml(scenic.city)}</strong>
                <small>${escapeHtml(scenic.spots[0].name)}</small>
              </button>
            `,
              )
              .join('')}
          </div>
        `;

        container.querySelectorAll<HTMLButtonElement>('[data-reg]').forEach((btn) => {
          btn.addEventListener('click', () => {
            this.cb.onTapSound();
            activeRegion = btn.dataset.reg!;
            render();
          });
        });

        container.querySelectorAll<HTMLButtonElement>('[data-city-mid]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const mId = Number(btn.dataset.cityMid);
            focusModelId = mId;
            activeSpot = 0;
            activeView = 'city';
            this.cb.onSelectModelId(mId, 0);
            render();
          });
        });
      }
    };

    render();
  }

  openAuthModal(): void {
    this.cb.onTapSound();
    const user = getCurrentUser();
    if (user) {
      this.renderProfileModal();
      return;
    }

    const cityOptions = CITY_TOY_SPECS.map((s) => {
      const mascot = s.name.split('·')[1]?.trim() || s.name;
      return `<option value="${s.city}">${s.city} (${mascot})</option>`;
    }).join('');

    const body = this.renderShell(
      'Sign In · SquishMe',
      `
        <p class="modal-sub">Sign in to sync your city rank, toy stats, and daily ${DAILY_FREE_LIMIT} free squishes.</p>
        <button type="button" id="appleLoginBtn" class="btn-apple">
          <svg class="apple-logo" viewBox="0 0 18 22" fill="currentColor" aria-hidden="true">
            <path d="M14.7 11.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.8-3.5.8-.7 0-1.9-.8-3.1-.8-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.1 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.3-.9-2.3-3.6zM12.3 4.8c.6-.8 1.1-1.8 1-2.9-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-.9 2.8 1 .1 2-.5 2.6-1.3z"/>
          </svg>
          <span>Sign in with Apple</span>
        </button>
        <div class="auth-divider"><span>or sign in with phone</span></div>
        <form class="auth-form" id="authForm" novalidate>
          <label class="field">
            <span>Phone Number</span>
            <input id="authPhone" type="tel" inputmode="numeric" maxlength="15" placeholder="Enter phone number" autocomplete="tel" required />
          </label>
          <div class="field">
            <span>Verification Code</span>
            <div class="otp-row">
              <input id="authCode" type="text" inputmode="numeric" maxlength="6" placeholder="6-digit code" autocomplete="one-time-code" required />
              <button type="button" id="sendOtpBtn" class="btn-soft">Send Code</button>
            </div>
          </div>
          <div id="demoOtpHint" class="demo-otp" hidden></div>
          <div class="two-col">
            <label class="field">
              <span>Nickname (optional)</span>
              <input id="authNick" type="text" maxlength="16" placeholder="PlushLover" />
            </label>
            <label class="field">
              <span>Home City</span>
              <select id="authCity">${cityOptions}</select>
            </label>
          </div>
          <label class="agree-row">
            <input id="authAgree" type="checkbox" checked />
            <span>I agree to the Terms of Service and Privacy Policy</span>
          </label>
          <div id="authError" class="form-error" hidden></div>
          <button type="submit" class="btn-primary">Sign In with Phone</button>
        </form>
      `,
    );

    const appleLoginBtn = body.querySelector<HTMLButtonElement>('#appleLoginBtn')!;
    const form = body.querySelector<HTMLFormElement>('#authForm')!;
    const phoneInput = body.querySelector<HTMLInputElement>('#authPhone')!;
    const codeInput = body.querySelector<HTMLInputElement>('#authCode')!;
    const nickInput = body.querySelector<HTMLInputElement>('#authNick')!;
    const citySelect = body.querySelector<HTMLSelectElement>('#authCity')!;
    const agreeInput = body.querySelector<HTMLInputElement>('#authAgree')!;
    const sendOtpBtn = body.querySelector<HTMLButtonElement>('#sendOtpBtn')!;
    const demoHint = body.querySelector<HTMLDivElement>('#demoOtpHint')!;
    const errBox = body.querySelector<HTMLDivElement>('#authError')!;

    const showErr = (msg: string): void => {
      errBox.textContent = msg;
      errBox.hidden = false;
    };

    appleLoginBtn.addEventListener('click', async () => {
      errBox.hidden = true;
      if (!agreeInput.checked) {
        showErr('Please agree to the Terms of Service and Privacy Policy first.');
        return;
      }
      appleLoginBtn.disabled = true;
      const res = await loginWithApple(citySelect.value);
      appleLoginBtn.disabled = false;
      if (res.cancelled) return;
      if (!res.ok || !res.user) {
        showErr(res.error || 'Apple Sign In failed.');
        return;
      }
      syncUserProfileToLedger(res.user);
      this.cb.onTapSound();
      this.cb.onAuthChanged();
      this.cb.onQuotaChanged();
      this.cb.onNotice(`Welcome ${res.user.nickname}!`);
      this.close();
    });

    sendOtpBtn.addEventListener('click', async () => {
      errBox.hidden = true;
      const phone = phoneInput.value.trim();
      if (!isValidPhone(phone)) {
        showErr('Please enter a valid phone number (7-15 digits).');
        phoneInput.focus();
        return;
      }

      sendOtpBtn.disabled = true;
      const res = await sendPhoneOtp(phone);
      if (!res.ok) {
        sendOtpBtn.disabled = false;
        showErr(res.error || 'Failed to send code.');
        return;
      }

      this.cb.onTapSound();
      if (res.demoCode) {
        demoHint.hidden = false;
        demoHint.innerHTML = `Demo Code: <strong>${res.demoCode}</strong> <button type="button" id="fillDemoOtp" class="link-btn">Auto-fill</button>`;
        demoHint.querySelector('#fillDemoOtp')?.addEventListener('click', () => {
          codeInput.value = res.demoCode!;
          codeInput.focus();
        });
      }

      let left = 60;
      sendOtpBtn.textContent = `Resend (${left}s)`;
      this.otpCooldownTimer = setInterval(() => {
        left -= 1;
        if (left <= 0) {
          this.clearTimers();
          sendOtpBtn.disabled = false;
          sendOtpBtn.textContent = 'Send Code';
        } else {
          sendOtpBtn.textContent = `Resend (${left}s)`;
        }
      }, 1000);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.hidden = true;
      if (!agreeInput.checked) {
        showErr('Please agree to the Terms of Service and Privacy Policy first.');
        return;
      }
      const res = await verifyPhoneLogin(
        phoneInput.value,
        codeInput.value,
        nickInput.value,
        citySelect.value,
      );
      if (!res.ok || !res.user) {
        showErr(res.error || 'Sign-in failed.');
        return;
      }
      syncUserProfileToLedger(res.user);
      this.cb.onTapSound();
      this.cb.onAuthChanged();
      this.cb.onQuotaChanged();
      this.cb.onNotice(`Welcome ${res.user.nickname} (Team ${res.user.homeCity})`);
      this.close();
    });

    phoneInput.focus();
  }

  private renderProfileModal(): void {
    const user = getCurrentUser();
    if (!user) return;
    const quota = getQuotaSnapshot(user.id);
    const myToys = getMyToyBreakdown();
    const myTotal = myToys.reduce((acc, r) => acc + r.squeezes, 0);
    const cityBoard = getCityLeaderboard();
    const myCityRow = cityBoard.find((c) => c.city === user.homeCity);

    const cityOptions = CITY_TOY_SPECS.map(
      (s) =>
        `<option value="${s.city}" ${s.city === user.homeCity ? 'selected' : ''}>${s.city}</option>`,
    ).join('');

    const body = this.renderShell(
      'My Profile',
      `
        <div class="profile-card">
          <div class="profile-avatar">${escapeHtml(user.nickname.slice(0, 1).toUpperCase())}</div>
          <div class="profile-info">
            <strong>${escapeHtml(user.nickname)} <span class="city-tag">${escapeHtml(user.homeCity)}</span></strong>
            <span>${user.provider === 'apple' ? 'Apple ID: ' : 'Phone: '}${escapeHtml(user.phoneMasked)}${myCityRow ? ` · ${user.homeCity} #${myCityRow.rank}` : ''}</span>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat-box">
            <b>${quota.remaining} / ${quota.limit}</b>
            <span>Left Today</span>
          </div>
          <div class="stat-box">
            <b>${myTotal}</b>
            <span>Ranked Squishes</span>
          </div>
          <div class="stat-box">
            <b>${quota.adsWatchedToday}</b>
            <span>Ads Today</span>
          </div>
        </div>
        <div class="two-col" style="margin-top: 12px">
          <label class="field">
            <span>Nickname</span>
            <input id="editNick" type="text" maxlength="16" value="${escapeHtml(user.nickname)}" />
          </label>
          <label class="field">
            <span>Home City</span>
            <select id="editCity">${cityOptions}</select>
          </label>
        </div>
        <div class="profile-actions">
          <button type="button" id="saveProfileBtn" class="btn-soft" style="width:100%">Save Profile</button>
          <button type="button" id="openAdFromProfile" class="btn-primary">Watch Ad for +${AD_UNLOCK_BONUS} Squishes</button>
          <div class="two-col">
            <button type="button" id="logoutBtn" class="btn-ghost">Sign Out</button>
            <button type="button" id="deleteAccountBtn" class="btn-danger-ghost">Delete Account</button>
          </div>
        </div>
      `,
    );

    const nickInput = body.querySelector<HTMLInputElement>('#editNick')!;
    const citySelect = body.querySelector<HTMLSelectElement>('#editCity')!;
    body.querySelector('#saveProfileBtn')?.addEventListener('click', () => {
      const updated = updateProfile(nickInput.value, citySelect.value);
      if (updated) {
        syncUserProfileToLedger(updated);
        this.cb.onAuthChanged();
        this.cb.onNotice('Profile updated');
        this.renderProfileModal();
      }
    });

    body.querySelector('#openAdFromProfile')?.addEventListener('click', () => {
      this.openRewardAdModal(false, myCityRow?.modelId);
    });

    body.querySelector('#logoutBtn')?.addEventListener('click', () => {
      logoutUser();
      this.cb.onTapSound();
      this.cb.onAuthChanged();
      this.cb.onQuotaChanged();
      this.cb.onNotice('Signed out');
      this.close();
    });

    const delBtn = body.querySelector<HTMLButtonElement>('#deleteAccountBtn');
    let confirmDelete = false;
    delBtn?.addEventListener('click', async () => {
      if (!confirmDelete) {
        confirmDelete = true;
        delBtn.textContent = 'Confirm Delete?';
        this.cb.onNotice('Tap again to permanently delete your account');
        return;
      }
      await deleteCurrentAccount();
      this.cb.onTapSound();
      this.cb.onAuthChanged();
      this.cb.onQuotaChanged();
      this.cb.onNotice('Account deleted and local data cleared');
      this.close();
    });
  }

  openLeaderboardModal(initialModelId: number): void {
    this.cb.onTapSound();
    let activeTab: 'cities' | 'toys' | 'users' | 'mine' = 'cities';
    let selectedModelId = initialModelId;

    const render = (): void => {
      const user = getCurrentUser();
      const body = this.renderShell(
        'SquishMe · Leaderboards',
        `
          <div class="rank-tabs four-tabs" role="tablist">
            <button type="button" class="tab-btn ${activeTab === 'cities' ? 'active' : ''}" data-tab="cities">Cities</button>
            <button type="button" class="tab-btn ${activeTab === 'toys' ? 'active' : ''}" data-tab="toys">Toys</button>
            <button type="button" class="tab-btn ${activeTab === 'users' ? 'active' : ''}" data-tab="users">Top Fans</button>
            <button type="button" class="tab-btn ${activeTab === 'mine' ? 'active' : ''}" data-tab="mine">My Stats</button>
          </div>
          ${
            !user
              ? `<div class="guest-banner">
                  <span>Sign in to cheer for your home city on the leaderboard</span>
                  <button type="button" id="rankLoginBtn" class="link-btn">Sign In</button>
                </div>`
              : ''
          }
          <div id="rankContent" class="rank-content"></div>
        `,
      );

      body.querySelectorAll<HTMLButtonElement>('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.cb.onTapSound();
          activeTab = btn.dataset.tab as typeof activeTab;
          render();
        });
      });

      body.querySelector('#rankLoginBtn')?.addEventListener('click', () => {
        this.openAuthModal();
      });

      const content = body.querySelector<HTMLDivElement>('#rankContent')!;

      if (activeTab === 'cities') {
        const rows = getCityLeaderboard();
        const myCity = user?.homeCity;
        content.innerHTML = `
          <div class="rank-list">
            ${rows
              .map(
                (r) => `
              <button type="button" class="rank-row clickable ${myCity === r.city ? 'is-me' : ''}" data-model-id="${r.modelId}">
                <span class="rank-num top-${r.rank <= 3 ? r.rank : 0}">${r.rank}</span>
                <span class="city-badge-chip" style="background:${r.shirtColor};color:${r.shirtTextColor}">${escapeHtml(r.city)}</span>
                <div class="rank-main">
                  <strong>${escapeHtml(r.mascotName)}${myCity === r.city ? ' <em>(Home)</em>' : ''}</strong>
                  <small>You: ${r.userSqueezes}${r.rank > 1 ? ` · ${r.gapToAbove} to next rank` : ' · #1 Champion!'}</small>
                </div>
                <span class="rank-score">${r.totalSqueezes.toLocaleString()}</span>
              </button>
            `,
              )
              .join('')}
          </div>
        `;
        content.querySelectorAll<HTMLButtonElement>('.rank-row').forEach((row) => {
          row.addEventListener('click', () => {
            this.cb.onSelectModelId(Number(row.dataset.modelId));
            this.close();
          });
        });
      } else if (activeTab === 'toys') {
        const rows = getToyLeaderboard();
        content.innerHTML = `
          <div class="rank-list">
            ${rows
              .map(
                (r) => `
              <button type="button" class="rank-row clickable" data-model-id="${r.modelId}">
                <span class="rank-num top-${r.rank <= 3 ? r.rank : 0}">${r.rank}</span>
                <span class="toy-dot" style="background:${r.bodyColor};border-color:${r.accentColor}"></span>
                <div class="rank-main">
                  <strong>${escapeHtml(r.name)}</strong>
                  <small>Your squishes: ${r.userSqueezes} · Tap to play</small>
                </div>
                <span class="rank-score">${r.totalSqueezes.toLocaleString()}</span>
              </button>
            `,
              )
              .join('')}
          </div>
        `;
        content.querySelectorAll<HTMLButtonElement>('.rank-row').forEach((row) => {
          row.addEventListener('click', () => {
            this.cb.onSelectModelId(Number(row.dataset.modelId));
            this.close();
          });
        });
      } else if (activeTab === 'users') {
        const userRows = getUserLeaderboardForToy(selectedModelId);
        content.innerHTML = `
          <div class="toy-filter" id="toyFilter">
            ${TOY_SPECS.map(
              (spec) => `
              <button type="button" class="filter-chip ${spec.modelId === selectedModelId ? 'active' : ''}" data-mid="${spec.modelId}">
                ${escapeHtml(spec.name)}
              </button>
            `,
            ).join('')}
          </div>
          <div class="rank-list">
            ${userRows
              .map(
                (r) => `
              <div class="rank-row ${r.isCurrentUser ? 'is-me' : ''}">
                <span class="rank-num top-${r.rank <= 3 ? r.rank : 0}">${r.rank}</span>
                <div class="rank-main">
                  <strong>${escapeHtml(r.nickname)}${r.isCurrentUser ? ' <em>(You)</em>' : ''}</strong>
                  <small>${escapeHtml(r.phoneMasked)}</small>
                </div>
                <span class="rank-score">${r.squeezes.toLocaleString()}</span>
              </div>
            `,
              )
              .join('')}
          </div>
        `;

        const filterWrap = content.querySelector<HTMLDivElement>('#toyFilter')!;
        filterWrap.querySelector<HTMLButtonElement>('.filter-chip.active')?.scrollIntoView({
          inline: 'center',
          block: 'nearest',
        });
        filterWrap.querySelectorAll<HTMLButtonElement>('.filter-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            this.cb.onTapSound();
            selectedModelId = Number(chip.dataset.mid);
            render();
          });
        });
      } else {
        const myRows = getMyToyBreakdown();
        content.innerHTML = `
          <div class="rank-list">
            ${myRows
              .map(
                (r) => `
              <button type="button" class="rank-row clickable" data-model-id="${r.modelId}">
                <span class="toy-dot" style="background:${r.bodyColor};border-color:${r.accentColor}"></span>
                <div class="rank-main">
                  <strong>${escapeHtml(r.name)}</strong>
                  <small>Rank #${r.rankInToy} of ${r.totalPlayersInToy} players</small>
                </div>
                <span class="rank-score">${r.squeezes.toLocaleString()}</span>
              </button>
            `,
              )
              .join('')}
          </div>
        `;
        content.querySelectorAll<HTMLButtonElement>('.rank-row').forEach((row) => {
          row.addEventListener('click', () => {
            this.cb.onSelectModelId(Number(row.dataset.modelId));
            this.close();
          });
        });
      }
    };

    render();
  }

  openRewardAdModal(limitReached = true, activeModelId?: number): void {
    const quota = getQuotaSnapshot();
    const isNative = isNativeAdMobAvailable();
    const title = limitReached ? 'Daily Free Limit Reached' : 'Unlock More Squishes';

    let cityCheerHtml = '';
    if (activeModelId !== undefined) {
      const spec = getToySpecByModelId(activeModelId);
      if (spec.city) {
        const cityRow = getCityLeaderboard().find((r) => r.modelId === activeModelId);
        if (cityRow) {
          cityCheerHtml =
            cityRow.rank === 1
              ? `<div class="city-cheer">🏆 <b>${cityRow.city}</b> is leading at #1! Watch an ad for +${AD_UNLOCK_BONUS} squishes to hold the crown!</div>`
              : `<div class="city-cheer">🔥 <b>${cityRow.city}</b> is currently #${cityRow.rank} — only <b>${cityRow.gapToAbove}</b> squishes to climb up!</div>`;
        }
      }
    }

    const body = this.renderShell(
      title,
      `
        <div class="ad-intro">
          ${cityCheerHtml}
          <div class="ad-quota-badge">
            <span>Today: <b>${quota.used}</b> / ${quota.limit} squishes</span>
          </div>
          <p class="modal-sub">
            Enjoy <strong>${DAILY_FREE_LIMIT} free squishes</strong> daily. Watch a short rewarded video anytime to unlock <strong>+${AD_UNLOCK_BONUS} squishes</strong>!
          </p>
          <div class="ad-meta">
            <span>Ad Provider: ${isNative ? 'AdMob Rewarded Video' : 'Rewarded Video (Web)'}</span>
            <span>Bonus Today: +${quota.bonus} (${quota.adsWatchedToday} ads)</span>
          </div>
          <button type="button" id="watchAdBtn" class="btn-primary">
            Watch Ad to Unlock +${AD_UNLOCK_BONUS}
          </button>
          <button type="button" id="cancelAdBtn" class="btn-ghost">Maybe Later</button>
        </div>
      `,
    );

    body.querySelector('#cancelAdBtn')?.addEventListener('click', () => this.close());
    body.querySelector('#watchAdBtn')?.addEventListener('click', async () => {
      this.cb.onTapSound();
      const watchBtn = body.querySelector<HTMLButtonElement>('#watchAdBtn')!;
      watchBtn.disabled = true;
      watchBtn.textContent = 'Loading rewarded ad...';

      if (isNative) {
        const res = await showNativeRewardedAd();
        if (res.rewarded) {
          this.completeAdReward();
          return;
        }
        if (!res.fallbackToSimulated) {
          watchBtn.disabled = false;
          watchBtn.textContent = `Watch Ad to Unlock +${AD_UNLOCK_BONUS}`;
          this.cb.onNotice('Ad was closed early — no reward earned');
          return;
        }
      }

      this.playSimulatedRewardedAd();
    });
  }

  private playSimulatedRewardedAd(): void {
    const sponsor = AD_SPONSORS[Math.floor(Math.random() * AD_SPONSORS.length)];
    const totalSec = 15;
    let remainingSec = totalSec;

    const body = this.renderShell(
      'Rewarded Video Ad',
      `
        <div class="ad-player" style="background:${sponsor.bg}">
          <div class="ad-top-bar">
            <span class="ad-tag">AD · Rewarded Video</span>
            <span id="adTimer" class="ad-timer">Reward in ${remainingSec}s</span>
          </div>
          <div class="ad-stage">
            <span class="ad-brand">${sponsor.brand}</span>
            <h3>${sponsor.title}</h3>
            <p>${sponsor.desc}</p>
          </div>
          <div class="ad-progress-track">
            <div id="adProgressBar" class="ad-progress-fill" style="width:0%"></div>
          </div>
          <div class="ad-footer-note">${sponsor.cta}</div>
        </div>
        <div class="ad-player-actions">
          <button type="button" id="claimAdRewardBtn" class="btn-primary" disabled>
            Watch ${remainingSec}s remaining...
          </button>
          <button type="button" id="abortAdBtn" class="btn-ghost">Close without reward</button>
        </div>
      `,
      false,
    );

    const timerEl = body.querySelector<HTMLSpanElement>('#adTimer')!;
    const barEl = body.querySelector<HTMLDivElement>('#adProgressBar')!;
    const claimBtn = body.querySelector<HTMLButtonElement>('#claimAdRewardBtn')!;
    const abortBtn = body.querySelector<HTMLButtonElement>('#abortAdBtn')!;

    abortBtn.addEventListener('click', () => {
      this.cb.onNotice('Ad skipped — no reward earned');
      this.close();
    });

    claimBtn.addEventListener('click', () => {
      if (!claimBtn.disabled) {
        this.completeAdReward();
      }
    });

    this.adCountdownTimer = setInterval(() => {
      remainingSec -= 1;
      const pct = Math.min(100, ((totalSec - remainingSec) / totalSec) * 100);
      barEl.style.width = `${pct}%`;

      if (remainingSec <= 0) {
        this.clearTimers();
        this.adLocked = false;
        timerEl.textContent = 'Reward ready ✓';
        claimBtn.disabled = false;
        claimBtn.textContent = `Claim +${AD_UNLOCK_BONUS} Squishes`;
        abortBtn.hidden = true;
      } else {
        timerEl.textContent = `Reward in ${remainingSec}s`;
        claimBtn.textContent = `Watch ${remainingSec}s remaining...`;
      }
    }, 1000);
  }

  private completeAdReward(): void {
    grantAdRewardQuota(AD_UNLOCK_BONUS);
    this.cb.onTapSound();
    this.cb.onQuotaChanged();
    this.cb.onNotice(`Unlocked +${AD_UNLOCK_BONUS} squishes!`);
    this.close();
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
