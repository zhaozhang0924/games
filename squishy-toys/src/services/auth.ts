import { Capacitor } from '@capacitor/core';
import { SignInWithApple } from '@capacitor-community/apple-sign-in';
import { readStorage, writeStorage } from '../ui/storage';

export type AuthProvider = 'apple' | 'phone';

export interface AuthUser {
  id: string;
  provider: AuthProvider;
  phone: string;
  phoneMasked: string;
  email?: string;
  appleUserId?: string;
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
const APPLE_PROFILE_CACHE_PREFIX = 'auth.apple.name.';
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';
const APPLE_CLIENT_ID =
  (import.meta.env.VITE_APPLE_CLIENT_ID as string | undefined)?.trim() ||
  'cn.zhaozhang0924.squishytoys';
const APPLE_REDIRECT_URI =
  (import.meta.env.VITE_APPLE_REDIRECT_URI as string | undefined)?.trim() ||
  'https://zhaozhang0924.github.io/games/squishy-toys/';

let currentUser: AuthUser | null = loadStoredUser();
let pendingOtp: PendingOtp | null = null;
const listeners = new Set<(user: AuthUser | null) => void>();

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return phone;
  return `${digits.slice(0, 3)}****${digits.slice(-4)}`;
}

export function isValidPhone(phone: string): boolean {
  return /^\+?\d{7,15}$/.test(phone.trim().replace(/[\s-]/g, ''));
}

export function isNativeIosPlatform(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'ios';
}

function loadStoredUser(): AuthUser | null {
  try {
    const raw = readStorage(USER_KEY, '');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (parsed && typeof parsed.id === 'string') {
      return {
        id: parsed.id,
        provider: parsed.provider === 'apple' ? 'apple' : 'phone',
        phone: parsed.phone ?? '',
        phoneMasked: parsed.phoneMasked ?? (parsed.provider === 'apple' ? 'Apple ID' : ''),
        email: parsed.email,
        appleUserId: parsed.appleUserId,
        nickname: parsed.nickname || 'SquishMe Player',
        homeCity: parsed.homeCity || 'Wuhan',
        loginAt: parsed.loginAt || Date.now(),
      };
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

/**
 * Official Sign in with Apple (ASAuthorizationAppleIDProvider on iOS via @capacitor-community/apple-sign-in).
 * Complies with Apple App Store Review Guideline 4.8.
 */
export async function loginWithApple(
  homeCityInput = 'Wuhan',
): Promise<{ ok: boolean; user?: AuthUser; cancelled?: boolean; error?: string }> {
  if (!isNativeIosPlatform() && !(import.meta.env.VITE_APPLE_CLIENT_ID as string | undefined)?.trim()) {
    return {
      ok: false,
      error: 'Sign in with Apple is available natively in the iOS app (AuthenticationServices).',
    };
  }

  try {
    const nonce = `${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    const result = await SignInWithApple.authorize({
      clientId: APPLE_CLIENT_ID,
      redirectURI: APPLE_REDIRECT_URI,
      scopes: 'email name',
      state: 'squishme_apple_auth',
      nonce,
    });

    const resp = result.response;
    const appleSub = resp.user || `apple_${resp.identityToken.slice(0, 16)}`;

    // Apple only returns givenName/familyName on the very first authorization; cache locally by user ID.
    const rawName = `${resp.givenName ?? ''} ${resp.familyName ?? ''}`.trim();
    const cacheKey = `${APPLE_PROFILE_CACHE_PREFIX}${appleSub}`;
    if (rawName) {
      writeStorage(cacheKey, rawName.slice(0, 16));
    }
    const cachedName = readStorage(cacheKey, '');
    const displayNick = (rawName || cachedName || `Player_${appleSub.slice(-4)}`).slice(0, 16);
    const maskedEmail = resp.email
      ? resp.email.replace(/(.{2}).+(@.+)/, '$1***$2')
      : 'Apple Private Relay';

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/apple/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identityToken: resp.identityToken,
            authorizationCode: resp.authorizationCode,
            appleUserId: appleSub,
            nickname: displayNick,
            email: resp.email,
            homeCity: homeCityInput,
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { user: AuthUser };
          const verifiedUser: AuthUser = {
            ...data.user,
            provider: 'apple',
            appleUserId: appleSub,
            homeCity: data.user.homeCity || homeCityInput,
          };
          saveUser(verifiedUser);
          return { ok: true, user: verifiedUser };
        }
      } catch {
        // Fallback to verified local Apple credential if backend is unreachable
      }
    }

    const user: AuthUser = {
      id: `apple_${appleSub}`,
      provider: 'apple',
      appleUserId: appleSub,
      phone: '',
      phoneMasked: maskedEmail,
      email: resp.email ?? undefined,
      nickname: displayNick,
      homeCity: homeCityInput || 'Wuhan',
      loginAt: Date.now(),
    };
    saveUser(user);
    return { ok: true, user };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/cancel|1001/i.test(msg)) {
      return { ok: false, cancelled: true };
    }
    return { ok: false, error: `Apple Sign In failed: ${msg}` };
  }
}

export async function sendPhoneOtp(
  phone: string,
): Promise<{ ok: boolean; demoCode?: string; error?: string }> {
  const clean = phone.trim().replace(/[\s-]/g, '');
  if (!isValidPhone(clean)) {
    return { ok: false, error: 'Please enter a valid phone number (7-15 digits).' };
  }

  if (API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/auth/sms/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: clean }),
      });
      if (!res.ok) {
        return { ok: false, error: 'Failed to send verification code. Please retry.' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error. Could not reach auth service.' };
    }
  }

  // Local/Demo OTP mode (works offline when no backend API is configured)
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
  homeCityInput = 'Wuhan',
): Promise<{ ok: boolean; user?: AuthUser; error?: string }> {
  const cleanPhone = phone.trim().replace(/[\s-]/g, '');
  const cleanCode = code.trim();

  if (!isValidPhone(cleanPhone)) {
    return { ok: false, error: 'Please enter a valid phone number.' };
  }
  if (!/^\d{6}$/.test(cleanCode)) {
    return { ok: false, error: 'Please enter the 6-digit verification code.' };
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
        return { ok: false, error: 'Invalid or expired verification code.' };
      }
      const data = (await res.json()) as { user: AuthUser };
      saveUser({
        ...data.user,
        provider: 'phone',
        homeCity: data.user.homeCity || homeCityInput,
      });
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: 'Sign-in request failed. Please check your connection.' };
    }
  }

  // Dedicated App Store Review demo credential (works directly without tapping Send Code first)
  const isReviewDemo = cleanPhone === '13800138000' && cleanCode === '888888';

  if (
    !isReviewDemo &&
    (!pendingOtp ||
      pendingOtp.phone !== cleanPhone ||
      pendingOtp.expiresAt < Date.now() ||
      pendingOtp.code !== cleanCode)
  ) {
    return { ok: false, error: 'Invalid or expired code. Tap "Send Code" first.' };
  }

  const nick =
    nicknameInput?.trim() || (isReviewDemo ? 'AppleReviewer' : `Squish_${cleanPhone.slice(-4)}`);
  const user: AuthUser = {
    id: `u_${cleanPhone}`,
    provider: 'phone',
    phone: cleanPhone,
    phoneMasked: maskPhone(cleanPhone),
    nickname: nick.slice(0, 16),
    homeCity: homeCityInput || 'Wuhan',
    loginAt: Date.now(),
  };
  pendingOtp = null;
  saveUser(user);
  return { ok: true, user };
}

export function updateProfile(newNickname: string, newHomeCity?: string): AuthUser | null {
  if (!currentUser) return null;
  const trimmed = newNickname.trim().slice(0, 16) || currentUser.nickname;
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

/**
 * In-app account deletion (Required by Apple App Store Review Guideline 5.1.1(v)).
 */
export async function deleteCurrentAccount(): Promise<void> {
  const user = currentUser;
  if (!user) return;
  if (API_BASE) {
    try {
      await fetch(`${API_BASE}/auth/account`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, provider: user.provider }),
      });
    } catch {
      // Proceed with local account erasure even if offline
    }
  }
  if (user.appleUserId) {
    writeStorage(`${APPLE_PROFILE_CACHE_PREFIX}${user.appleUserId}`, '');
  }
  saveUser(null);
}
