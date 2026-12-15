import { CITY_TOY_SPECS, TOY_SPECS, type ToySpec } from '../config/toys';
import { readStorage, writeStorage } from '../ui/storage';
import { getCurrentUser, type AuthUser } from './auth';

export interface UserLedgerEntry {
  id: string;
  nickname: string;
  phoneMasked: string;
  counts: Record<number, number>;
}

export interface CityLeaderboardRow {
  rank: number;
  city: string;
  modelId: number;
  mascotName: string;
  bodyColor: string;
  accentColor: string;
  shirtColor: string;
  shirtTextColor: string;
  totalSqueezes: number;
  userSqueezes: number;
  gapToAbove: number;
}

export interface ToyLeaderboardRow {
  rank: number;
  modelId: number;
  name: string;
  bodyColor: string;
  accentColor: string;
  totalSqueezes: number;
  userSqueezes: number;
}

export interface UserToyRankRow {
  rank: number;
  userId: string;
  nickname: string;
  phoneMasked: string;
  squeezes: number;
  isCurrentUser: boolean;
}

export interface MyToyStatRow {
  modelId: number;
  name: string;
  bodyColor: string;
  accentColor: string;
  squeezes: number;
  rankInToy: number;
  totalPlayersInToy: number;
}

const LEDGER_KEY = 'leaderboard.ledger.v1';
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';

const SEED_PLAYERS: readonly { id: string; nickname: string; phoneMasked: string; seed: number }[] =
  [
    { id: 'bot_1', nickname: 'MochiCat', phoneMasked: 'Apple ID', seed: 101 },
    { id: 'bot_2', nickname: 'SnoopyFan', phoneMasked: 'Apple ID', seed: 207 },
    { id: 'bot_3', nickname: 'BobaLover', phoneMasked: 'Apple ID', seed: 313 },
    { id: 'bot_4', nickname: 'SquishKing', phoneMasked: 'Apple ID', seed: 419 },
    { id: 'bot_5', nickname: 'LabubuClub', phoneMasked: 'Apple ID', seed: 523 },
    { id: 'bot_6', nickname: 'LarvaBuddy', phoneMasked: 'Apple ID', seed: 631 },
    { id: 'bot_7', nickname: 'LuffyCrew', phoneMasked: 'Apple ID', seed: 739 },
    { id: 'bot_8', nickname: 'ChiikawaJoy', phoneMasked: 'Apple ID', seed: 853 },
    { id: 'bot_9', nickname: 'BerryMochi', phoneMasked: 'Apple ID', seed: 967 },
    { id: 'bot_10', nickname: 'PlushChamp', phoneMasked: 'Apple ID', seed: 1087 },
  ];

function deterministicScore(seed: number, modelId: number): number {
  const hash = Math.abs(Math.sin(seed * 12.9898 + (modelId + 1) * 78.233) * 43758.5453);
  const frac = hash - Math.floor(hash);
  // Popularity boost for top viral city & universal mascots
  const popularity =
    modelId === 100 || modelId === 101 || modelId === 102 || modelId === 18 || modelId === 17
      ? 1.42
      : 1;
  return Math.round((32 + frac * 360) * popularity);
}

function buildSeededLedger(): Record<string, UserLedgerEntry> {
  const ledger: Record<string, UserLedgerEntry> = {};
  for (const bot of SEED_PLAYERS) {
    const counts: Record<number, number> = {};
    for (const spec of TOY_SPECS) {
      counts[spec.modelId] = deterministicScore(bot.seed, spec.modelId);
    }
    ledger[bot.id] = {
      id: bot.id,
      nickname: bot.nickname,
      phoneMasked: bot.phoneMasked,
      counts,
    };
  }
  return ledger;
}

function loadLedger(): Record<string, UserLedgerEntry> {
  try {
    const raw = readStorage(LEDGER_KEY, '');
    if (!raw) {
      const seeded = buildSeededLedger();
      saveLedger(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Record<string, UserLedgerEntry>;
    // Ensure all bots have entries for newly added toys too
    for (const bot of SEED_PLAYERS) {
      if (!parsed[bot.id]) {
        parsed[bot.id] = {
          id: bot.id,
          nickname: bot.nickname,
          phoneMasked: bot.phoneMasked,
          counts: {},
        };
      }
      for (const spec of TOY_SPECS) {
        if (parsed[bot.id].counts[spec.modelId] === undefined) {
          parsed[bot.id].counts[spec.modelId] = deterministicScore(bot.seed, spec.modelId);
        }
      }
    }
    return parsed;
  } catch {
    return buildSeededLedger();
  }
}

function saveLedger(ledger: Record<string, UserLedgerEntry>): void {
  writeStorage(LEDGER_KEY, JSON.stringify(ledger));
}

export function syncUserProfileToLedger(user: AuthUser): void {
  const ledger = loadLedger();
  const existing = ledger[user.id];
  if (existing) {
    existing.nickname = user.nickname;
    existing.phoneMasked = user.phoneMasked;
  } else {
    ledger[user.id] = {
      id: user.id,
      nickname: user.nickname,
      phoneMasked: user.phoneMasked,
      counts: {},
    };
  }
  saveLedger(ledger);
}

export function recordToySqueeze(modelId: number): void {
  const user = getCurrentUser();
  const userId = user ? user.id : 'guest';
  const ledger = loadLedger();

  if (!ledger[userId]) {
    ledger[userId] = {
      id: userId,
      nickname: user ? user.nickname : 'Guest',
      phoneMasked: user ? user.phoneMasked : 'Guest Account',
      counts: {},
    };
  } else if (user) {
    ledger[userId].nickname = user.nickname;
    ledger[userId].phoneMasked = user.phoneMasked;
  }

  ledger[userId].counts[modelId] = (ledger[userId].counts[modelId] || 0) + 1;
  saveLedger(ledger);

  if (API_BASE && user) {
    void fetch(`${API_BASE}/leaderboard/squeeze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, modelId, delta: 1 }),
    }).catch(() => {});
  }
}

export function getCityLeaderboard(): CityLeaderboardRow[] {
  const ledger = loadLedger();
  const activeId = getCurrentUser()?.id ?? 'guest';

  const rows: CityLeaderboardRow[] = CITY_TOY_SPECS.map((spec) => {
    let total = 0;
    for (const entry of Object.values(ledger)) {
      total += entry.counts[spec.modelId] || 0;
    }
    return {
      rank: 0,
      city: spec.city!,
      modelId: spec.modelId,
      mascotName: spec.name,
      bodyColor: spec.body,
      accentColor: spec.accent,
      shirtColor: spec.shirtColor ?? '#fff7f2',
      shirtTextColor: spec.shirtTextColor ?? '#5464d6',
      totalSqueezes: total,
      userSqueezes: ledger[activeId]?.counts[spec.modelId] || 0,
      gapToAbove: 0,
    };
  });

  rows.sort((a, b) => b.totalSqueezes - a.totalSqueezes);
  rows.forEach((row, idx) => {
    row.rank = idx + 1;
    row.gapToAbove = idx === 0 ? 0 : Math.max(1, rows[idx - 1].totalSqueezes - row.totalSqueezes);
  });
  return rows;
}

export function getToyLeaderboard(): ToyLeaderboardRow[] {
  const ledger = loadLedger();
  const activeId = getCurrentUser()?.id ?? 'guest';

  const rows = TOY_SPECS.map((spec: ToySpec) => {
    let total = 0;
    for (const entry of Object.values(ledger)) {
      total += entry.counts[spec.modelId] || 0;
    }
    const userSqueezes = ledger[activeId]?.counts[spec.modelId] || 0;
    return {
      rank: 0,
      modelId: spec.modelId,
      name: spec.name,
      bodyColor: spec.body,
      accentColor: spec.accent,
      totalSqueezes: total,
      userSqueezes,
    };
  });

  rows.sort((a, b) => b.totalSqueezes - a.totalSqueezes);
  rows.forEach((row, idx) => {
    row.rank = idx + 1;
  });
  return rows;
}

export function getUserLeaderboardForToy(modelId: number): UserToyRankRow[] {
  const ledger = loadLedger();
  const activeId = getCurrentUser()?.id ?? 'guest';

  const rows: UserToyRankRow[] = Object.values(ledger)
    .map((entry) => ({
      rank: 0,
      userId: entry.id,
      nickname: entry.nickname,
      phoneMasked: entry.phoneMasked,
      squeezes: entry.counts[modelId] || 0,
      isCurrentUser: entry.id === activeId,
    }))
    .filter((row) => row.squeezes > 0 || row.isCurrentUser);

  rows.sort((a, b) => b.squeezes - a.squeezes || (a.isCurrentUser ? -1 : 1));
  rows.forEach((row, idx) => {
    row.rank = idx + 1;
  });
  return rows;
}

export function getMyToyBreakdown(): MyToyStatRow[] {
  const ledger = loadLedger();
  const activeId = getCurrentUser()?.id ?? 'guest';

  const rows: MyToyStatRow[] = TOY_SPECS.map((spec) => {
    const toyRanking = getUserLeaderboardForToy(spec.modelId);
    const myRow = toyRanking.find((r) => r.userId === activeId);
    return {
      modelId: spec.modelId,
      name: spec.name,
      bodyColor: spec.body,
      accentColor: spec.accent,
      squeezes: ledger[activeId]?.counts[spec.modelId] || 0,
      rankInToy: myRow ? myRow.rank : toyRanking.length + 1,
      totalPlayersInToy: toyRanking.length,
    };
  });

  rows.sort((a, b) => b.squeezes - a.squeezes || a.rankInToy - b.rankInToy);
  return rows;
}
