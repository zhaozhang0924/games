import { TOY_SPECS } from '../config/toys';
import { isNativeAdMobAvailable, showNativeRewardedAd } from '../services/ads';
import {
  getCurrentUser,
  isValidCnPhone,
  logoutUser,
  sendPhoneOtp,
  updateNickname,
  verifyPhoneLogin,
} from '../services/auth';
import {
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
  onSelectModelId(modelId: number): void;
  onQuotaChanged(): void;
  onAuthChanged(): void;
  onNotice(msg: string): void;
  onTapSound(): void;
}

const AD_SPONSORS = [
  {
    brand: '软萌星球 · 品牌赞助',
    title: '每天揉一揉，压力全飞走',
    desc: '观看完整激励广告即可立即获得 +50 次揉捏次数，同时支持独立小游戏持续免费更新！',
    cta: '激励视频广告 · 收益分成中',
    bg: 'linear-gradient(135deg, #ff9ab2 0%, #ffd09a 55%, #ffe998 100%)',
  },
  {
    brand: '潮玩实验室 · 激励广告',
    title: '19 款 3D 软胶公仔等你霸榜',
    desc: '史努比、爆笑虫子、拉布布、吉伊卡哇全员集结，解锁额度冲击单品排行榜第 1 名！',
    cta: '广告播放完自动发放 +50 次',
    bg: 'linear-gradient(135deg, #98c7ff 0%, #c6b2ff 55%, #ffacc8 100%)',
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
              ? '<button type="button" class="modal-close" aria-label="关闭"><svg class="icon"><use href="#close-icon"/></svg></button>'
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

  openAuthModal(): void {
    this.cb.onTapSound();
    const user = getCurrentUser();
    if (user) {
      this.renderProfileModal();
      return;
    }

    const body = this.renderShell(
      '手机号授权登录',
      `
        <p class="modal-sub">登录后自动同步你的公仔排行榜战绩与每日 ${DAILY_FREE_LIMIT} 次免费额度。</p>
        <form class="auth-form" id="authForm" novalidate>
          <label class="field">
            <span>手机号 (+86)</span>
            <input id="authPhone" type="tel" inputmode="numeric" maxlength="11" placeholder="请输入 11 位手机号" autocomplete="tel" required />
          </label>
          <div class="field">
            <span>短信验证码</span>
            <div class="otp-row">
              <input id="authCode" type="text" inputmode="numeric" maxlength="6" placeholder="6 位验证码" autocomplete="one-time-code" required />
              <button type="button" id="sendOtpBtn" class="btn-soft">获取验证码</button>
            </div>
          </div>
          <div id="demoOtpHint" class="demo-otp" hidden></div>
          <label class="field">
            <span>昵称（选填）</span>
            <input id="authNick" type="text" maxlength="14" placeholder="例如：史努比狂粉" />
          </label>
          <label class="agree-row">
            <input id="authAgree" type="checkbox" checked />
            <span>我已阅读并同意《用户协议》与《隐私政策》，授权绑定手机号</span>
          </label>
          <div id="authError" class="form-error" hidden></div>
          <button type="submit" class="btn-primary">立即授权登录</button>
        </form>
      `,
    );

    const form = body.querySelector<HTMLFormElement>('#authForm')!;
    const phoneInput = body.querySelector<HTMLInputElement>('#authPhone')!;
    const codeInput = body.querySelector<HTMLInputElement>('#authCode')!;
    const nickInput = body.querySelector<HTMLInputElement>('#authNick')!;
    const agreeInput = body.querySelector<HTMLInputElement>('#authAgree')!;
    const sendOtpBtn = body.querySelector<HTMLButtonElement>('#sendOtpBtn')!;
    const demoHint = body.querySelector<HTMLDivElement>('#demoOtpHint')!;
    const errBox = body.querySelector<HTMLDivElement>('#authError')!;

    const showErr = (msg: string): void => {
      errBox.textContent = msg;
      errBox.hidden = false;
    };

    sendOtpBtn.addEventListener('click', async () => {
      errBox.hidden = true;
      const phone = phoneInput.value.trim();
      if (!isValidCnPhone(phone)) {
        showErr('请输入正确的 11 位中国大陆手机号');
        phoneInput.focus();
        return;
      }

      sendOtpBtn.disabled = true;
      const res = await sendPhoneOtp(phone);
      if (!res.ok) {
        sendOtpBtn.disabled = false;
        showErr(res.error || '发送失败');
        return;
      }

      this.cb.onTapSound();
      if (res.demoCode) {
        demoHint.hidden = false;
        demoHint.innerHTML = `演示模式验证码：<strong>${res.demoCode}</strong> <button type="button" id="fillDemoOtp" class="link-btn">一键填入</button>`;
        demoHint.querySelector('#fillDemoOtp')?.addEventListener('click', () => {
          codeInput.value = res.demoCode!;
          codeInput.focus();
        });
      }

      let left = 60;
      sendOtpBtn.textContent = `${left}s 后重发`;
      this.otpCooldownTimer = setInterval(() => {
        left -= 1;
        if (left <= 0) {
          this.clearTimers();
          sendOtpBtn.disabled = false;
          sendOtpBtn.textContent = '获取验证码';
        } else {
          sendOtpBtn.textContent = `${left}s 后重发`;
        }
      }, 1000);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.hidden = true;
      if (!agreeInput.checked) {
        showErr('请先勾选同意用户协议与隐私政策');
        return;
      }
      const res = await verifyPhoneLogin(phoneInput.value, codeInput.value, nickInput.value);
      if (!res.ok || !res.user) {
        showErr(res.error || '登录失败');
        return;
      }
      syncUserProfileToLedger(res.user);
      this.cb.onTapSound();
      this.cb.onAuthChanged();
      this.cb.onQuotaChanged();
      this.cb.onNotice(`欢迎回来，${res.user.nickname}`);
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

    const body = this.renderShell(
      '个人中心',
      `
        <div class="profile-card">
          <div class="profile-avatar">${user.nickname.slice(0, 1)}</div>
          <div class="profile-info">
            <strong>${escapeHtml(user.nickname)}</strong>
            <span>已授权手机号：${escapeHtml(user.phoneMasked)}</span>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat-box">
            <b>${quota.remaining} / ${quota.limit}</b>
            <span>今日剩余次数</span>
          </div>
          <div class="stat-box">
            <b>${myTotal}</b>
            <span>累计上榜揉捏</span>
          </div>
          <div class="stat-box">
            <b>${quota.adsWatchedToday}</b>
            <span>今日看广告次数</span>
          </div>
        </div>
        <div class="field" style="margin-top: 12px">
          <span>修改排行榜昵称</span>
          <div class="otp-row">
            <input id="editNick" type="text" maxlength="14" value="${escapeHtml(user.nickname)}" />
            <button type="button" id="saveNickBtn" class="btn-soft">保存</button>
          </div>
        </div>
        <div class="profile-actions">
          <button type="button" id="openAdFromProfile" class="btn-primary">看广告领 +${AD_UNLOCK_BONUS} 次</button>
          <button type="button" id="logoutBtn" class="btn-ghost">退出登录</button>
        </div>
      `,
    );

    const nickInput = body.querySelector<HTMLInputElement>('#editNick')!;
    body.querySelector('#saveNickBtn')?.addEventListener('click', () => {
      const updated = updateNickname(nickInput.value);
      if (updated) {
        syncUserProfileToLedger(updated);
        this.cb.onAuthChanged();
        this.cb.onNotice('昵称已更新');
        this.renderProfileModal();
      }
    });

    body.querySelector('#openAdFromProfile')?.addEventListener('click', () => {
      this.openRewardAdModal(false);
    });

    body.querySelector('#logoutBtn')?.addEventListener('click', () => {
      logoutUser();
      this.cb.onTapSound();
      this.cb.onAuthChanged();
      this.cb.onQuotaChanged();
      this.cb.onNotice('已退出登录');
      this.close();
    });
  }

  openLeaderboardModal(initialModelId: number): void {
    this.cb.onTapSound();
    let activeTab: 'toys' | 'users' | 'mine' = 'toys';
    let selectedModelId = initialModelId;

    const render = (): void => {
      const user = getCurrentUser();
      const body = this.renderShell(
        '揉捏排行榜',
        `
          <div class="rank-tabs" role="tablist">
            <button type="button" class="tab-btn ${activeTab === 'toys' ? 'active' : ''}" data-tab="toys">公仔总榜</button>
            <button type="button" class="tab-btn ${activeTab === 'users' ? 'active' : ''}" data-tab="users">用户单品榜</button>
            <button type="button" class="tab-btn ${activeTab === 'mine' ? 'active' : ''}" data-tab="mine">我的公仔</button>
          </div>
          ${
            !user
              ? `<div class="guest-banner">
                  <span>当前为游客身份，绑定手机号即可同步个人排行榜</span>
                  <button type="button" id="rankLoginBtn" class="link-btn">去授权登录</button>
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

      if (activeTab === 'toys') {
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
                  <small>我揉了 ${r.userSqueezes} 次 · 点击切换</small>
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
            const mId = Number(row.dataset.modelId);
            this.cb.onSelectModelId(mId);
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
                  <strong>${escapeHtml(r.nickname)}${r.isCurrentUser ? ' <em>(我)</em>' : ''}</strong>
                  <small>${escapeHtml(r.phoneMasked)}</small>
                </div>
                <span class="rank-score">${r.squeezes.toLocaleString()} 次</span>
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
                  <small>该公仔榜第 ${r.rankInToy} 名 / 共 ${r.totalPlayersInToy} 人</small>
                </div>
                <span class="rank-score">${r.squeezes.toLocaleString()} 次</span>
              </button>
            `,
              )
              .join('')}
          </div>
        `;
        content.querySelectorAll<HTMLButtonElement>('.rank-row').forEach((row) => {
          row.addEventListener('click', () => {
            const mId = Number(row.dataset.modelId);
            this.cb.onSelectModelId(mId);
            this.close();
          });
        });
      }
    };

    render();
  }

  openRewardAdModal(limitReached = true): void {
    const quota = getQuotaSnapshot();
    const isNative = isNativeAdMobAvailable();
    const title = limitReached ? '今日免费次数已用完' : '获取更多揉捏次数';

    const body = this.renderShell(
      title,
      `
        <div class="ad-intro">
          <div class="ad-quota-badge">
            <span>今日已揉捏 <b>${quota.used}</b> / ${quota.limit} 次</span>
          </div>
          <p class="modal-sub">
            每人每天免费畅玩 <strong>${DAILY_FREE_LIMIT} 次</strong>，超过后观看一次激励视频广告即可立即解锁 <strong>+${AD_UNLOCK_BONUS} 次</strong> 揉捏次数！
          </p>
          <div class="ad-meta">
            <span>广告渠道：${isNative ? 'Google AdMob 激励视频' : '激励视频广告（网页端）'}</span>
            <span>今日已解锁：+${quota.bonus} 次（${quota.adsWatchedToday} 次广告）</span>
          </div>
          <button type="button" id="watchAdBtn" class="btn-primary">
            观看广告，立即解锁 +${AD_UNLOCK_BONUS} 次
          </button>
          <button type="button" id="cancelAdBtn" class="btn-ghost">稍后再说</button>
        </div>
      `,
    );

    body.querySelector('#cancelAdBtn')?.addEventListener('click', () => this.close());
    body.querySelector('#watchAdBtn')?.addEventListener('click', async () => {
      this.cb.onTapSound();
      const watchBtn = body.querySelector<HTMLButtonElement>('#watchAdBtn')!;
      watchBtn.disabled = true;
      watchBtn.textContent = '正在加载激励广告...';

      if (isNative) {
        const res = await showNativeRewardedAd();
        if (res.rewarded) {
          this.completeAdReward();
          return;
        }
        if (!res.fallbackToSimulated) {
          watchBtn.disabled = false;
          watchBtn.textContent = `观看广告，立即解锁 +${AD_UNLOCK_BONUS} 次`;
          this.cb.onNotice('未完整观看广告，未能领取次数');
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
      '激励视频广告',
      `
        <div class="ad-player" style="background:${sponsor.bg}">
          <div class="ad-top-bar">
            <span class="ad-tag">AD · 激励视频</span>
            <span id="adTimer" class="ad-timer">${remainingSec}s 后可领奖励</span>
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
            还需观看 ${remainingSec} 秒...
          </button>
          <button type="button" id="abortAdBtn" class="btn-ghost">放弃奖励并关闭</button>
        </div>
      `,
      false,
    );

    const timerEl = body.querySelector<HTMLSpanElement>('#adTimer')!;
    const barEl = body.querySelector<HTMLDivElement>('#adProgressBar')!;
    const claimBtn = body.querySelector<HTMLButtonElement>('#claimAdRewardBtn')!;
    const abortBtn = body.querySelector<HTMLButtonElement>('#abortAdBtn')!;

    abortBtn.addEventListener('click', () => {
      this.cb.onNotice('未看完广告，未获得奖励');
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
        timerEl.textContent = '已满足奖励条件 ✓';
        claimBtn.disabled = false;
        claimBtn.textContent = `领取 +${AD_UNLOCK_BONUS} 次揉捏额度`;
        abortBtn.hidden = true;
      } else {
        timerEl.textContent = `${remainingSec}s 后可领奖励`;
        claimBtn.textContent = `还需观看 ${remainingSec} 秒...`;
      }
    }, 1000);
  }

  private completeAdReward(): void {
    grantAdRewardQuota(AD_UNLOCK_BONUS);
    this.cb.onTapSound();
    this.cb.onQuotaChanged();
    this.cb.onNotice(`已解锁 +${AD_UNLOCK_BONUS} 次揉捏额度！`);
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
