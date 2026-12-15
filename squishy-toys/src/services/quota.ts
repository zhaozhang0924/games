import { readStorage, writeStorage } from '../ui/storage';
import { getActiveUserId } from './auth';

export const DAILY_FREE_LIMIT = 100;
export const AD_UNLOCK_BONUS = 50;

interface DailyQuotaRecord {
  date: string;
  used: number;
  bonus: number;
  adsWatched: number;
}

interface QuotaStore {
  byUser: Record<string, DailyQuotaRecord>;
  totalAdsWatched: number;
}

export interface QuotaSnapshot {
  date: string;
  used: number;
  limit: number;
  remaining: number;
  bonus: number;
  adsWatchedToday: number;
  totalAdsWatched: number;
}

const QUOTA_KEY = 'quota.v1';

function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadStore(): QuotaStore {
  try {
    const raw = readStorage(QUOTA_KEY, '');
    if (!raw) return { byUser: {}, totalAdsWatched: 0 };
    const parsed = JSON.parse(raw) as QuotaStore;
    return {
      byUser: parsed.byUser ?? {},
      totalAdsWatched: Number(parsed.totalAdsWatched) || 0,
    };
  } catch {
    return { byUser: {}, totalAdsWatched: 0 };
  }
}

function saveStore(store: QuotaStore): void {
  writeStorage(QUOTA_KEY, JSON.stringify(store));
}

function ensureUserRecord(store: QuotaStore, userId: string): DailyQuotaRecord {
  const today = getTodayKey();
  const existing = store.byUser[userId];
  if (!existing || existing.date !== today) {
    const fresh: DailyQuotaRecord = { date: today, used: 0, bonus: 0, adsWatched: 0 };
    store.byUser[userId] = fresh;
    return fresh;
  }
  return existing;
}

export function getQuotaSnapshot(userId = getActiveUserId()): QuotaSnapshot {
  const store = loadStore();
  const rec = ensureUserRecord(store, userId);
  const limit = DAILY_FREE_LIMIT + rec.bonus;
  return {
    date: rec.date,
    used: rec.used,
    limit,
    remaining: Math.max(0, limit - rec.used),
    bonus: rec.bonus,
    adsWatchedToday: rec.adsWatched,
    totalAdsWatched: store.totalAdsWatched,
  };
}

export function canSqueezeToday(userId = getActiveUserId()): boolean {
  return getQuotaSnapshot(userId).remaining > 0;
}

export function consumeOneSqueeze(userId = getActiveUserId()): QuotaSnapshot {
  const store = loadStore();
  const rec = ensureUserRecord(store, userId);
  rec.used += 1;
  saveStore(store);
  const limit = DAILY_FREE_LIMIT + rec.bonus;
  return {
    date: rec.date,
    used: rec.used,
    limit,
    remaining: Math.max(0, limit - rec.used),
    bonus: rec.bonus,
    adsWatchedToday: rec.adsWatched,
    totalAdsWatched: store.totalAdsWatched,
  };
}

export function grantAdRewardQuota(
  amount = AD_UNLOCK_BONUS,
  userId = getActiveUserId(),
): QuotaSnapshot {
  const store = loadStore();
  const rec = ensureUserRecord(store, userId);
  rec.bonus += amount;
  rec.adsWatched += 1;
  store.totalAdsWatched += 1;
  saveStore(store);
  const limit = DAILY_FREE_LIMIT + rec.bonus;
  return {
    date: rec.date,
    used: rec.used,
    limit,
    remaining: Math.max(0, limit - rec.used),
    bonus: rec.bonus,
    adsWatchedToday: rec.adsWatched,
    totalAdsWatched: store.totalAdsWatched,
  };
}
