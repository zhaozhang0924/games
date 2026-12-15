import { readStorage, writeStorage } from '../ui/storage';

export interface AuthUser {
  id: string;
  phone: string;
  phoneMasked: string;
  nickname: string;
  homeCity: string;
  loginAt: number;
}

interface PendingOtp {
  phone: string;
  code: string;
  expiresAt: number;
}

const USER_KEY = 'auth.user.v1';
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';

let currentUser: AuthUser | null = loadStoredUser();
let pendingOtp: PendingOtp | null = null;
const listeners = new Set<(user: AuthUser | null) => void>();

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 11) return phone;
  return `${digits.slice(0, 3)}****${digits.slice(7)}`;
}

export function isValidCnPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone.trim());
}

function loadStoredUser(): AuthUser | null {
  try {
    const raw = readStorage(USER_KEY, '');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (parsed && typeof parsed.id === 'string' && typeof parsed.phone === 'string') {
      return { ...parsed, homeCity: parsed.homeCity || '武汉' };
    }
    return null;
  } catch {
    return null;
  }
}

function saveUser(user: AuthUser | null): void {
  currentUser = user;
  writeStorage(USER_KEY, user ? JSON.stringify(user) : '');
  for (const listener of listeners) {
    listener(user);
  }
}

export function getCurrentUser(): AuthUser | null {
  return currentUser;
}

export function getActiveUserId(): string {
  return currentUser ? currentUser.id : 'guest';
}

export function subscribeAuth(listener: (user: AuthUser | null) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function sendPhoneOtp(
  phone: string,
): Promise<{ ok: boolean; demoCode?: string; error?: string }> {
  const clean = phone.trim();
  if (!isValidCnPhone(clean)) {
    return { ok: false, error: '请输入正确的 11 位中国大陆手机号' };
  }

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/auth/sms/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: clean }),
      });
      if (!res.ok) {
        return { ok: false, error: '验证码发送失败，请稍后重试' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: '网络异常，无法连接认证服务' };
    }
  }

  // Local/Demo OTP mode (works offline in Web & APK when no backend API is configured)
  const code = String(Math.floor(100000 + Math.random() * 900000));
  pendingOtp = {
    phone: clean,
    code,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };
  return { ok: true, demoCode: code };
}

export async function verifyPhoneLogin(
  phone: string,
  code: string,
  nicknameInput?: string,
  homeCityInput = '武汉',
): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  const cleanPhone = phone.trim();
  const cleanCode = code.trim();

  if (!isValidCnPhone(cleanPhone)) {
    return { ok: false, error: '请输入正确的 11 位手机号' };
  }
  if (!/^\d{6}$/.test(cleanCode)) {
    return { ok: false, error: '请输入 6 位数字验证码' };
  }

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/auth/sms/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          code: cleanCode,
          nickname: nicknameInput?.trim(),
          homeCity: homeCityInput,
        }),
      });
      if (!res.ok) {
        return { ok: false, error: '验证码错误或已过期' };
      }
      const data = (await res.json()) as { user: AuthUser };
      saveUser({ ...data.user, homeCity: data.user.homeCity || homeCityInput });
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: '登录请求失败，请检查网络' };
    }
  }

  if (
    !pendingOtp ||
    pendingOtp.phone !== cleanPhone ||
    pendingOtp.expiresAt < Date.now() ||
    pendingOtp.code !== cleanCode
  ) {
    return { ok: false, error: '验证码错误或已过期，请先点击获取验证码' };
  }

  const nick = nicknameInput?.trim() || `想你捏_${cleanPhone.slice(-4)}`;
  const user: AuthUser = {
    id: `u_${cleanPhone}`,
    phone: cleanPhone,
    phoneMasked: maskPhone(cleanPhone),
    nickname: nick.slice(0, 14),
    homeCity: homeCityInput || '武汉',
    loginAt: Date.now(),
  };
  pendingOtp = null;
  saveUser(user);
  return { ok: true, user };
}

export function quickOneTapAuthorize(
  phone: string,
  nicknameInput?: string,
  homeCityInput = '武汉',
): AuthUser | null {
  const clean = phone.trim();
  if (!isValidCnPhone(clean)) return null;
  const user: AuthUser = {
    id: `u_${clean}`,
    phone: clean,
    phoneMasked: maskPhone(clean),
    nickname: (nicknameInput?.trim() || `想你捏_${clean.slice(-4)}`).slice(0, 14),
    homeCity: homeCityInput || '武汉',
    loginAt: Date.now(),
  };
  saveUser(user);
  return user;
}

export function updateProfile(newNickname: string, newHomeCity?: string): AuthUser | null {
  if (!currentUser) return null;
  const trimmed = newNickname.trim().slice(0, 14) || currentUser.nickname;
  const updated: AuthUser = {
    ...currentUser,
    nickname: trimmed,
    homeCity: newHomeCity || currentUser.homeCity,
  };
  saveUser(updated);
  return updated;
}

export function logoutUser(): void {
  saveUser(null);
}
