export const PLAYER_STORAGE_KEY = "finding-us.player";
export const BESTS_STORAGE_KEY = "finding-us.bests";

export type SavedPlayer = {
  id: string;
};

export type Best = {
  moves: number;
  ms: number;
};

export type Bests = Record<string, Best>;

export function parseSavedPlayer(raw: string | null, ids: readonly string[]): SavedPlayer | null {
  if (!raw) return null;
  let data: Partial<SavedPlayer>;
  try {
    data = JSON.parse(raw) as Partial<SavedPlayer>;
  } catch {
    return null;
  }
  if (typeof data.id !== "string" || !ids.includes(data.id)) return null;
  return { id: data.id };
}

function isBest(value: unknown): value is Best {
  if (!value || typeof value !== "object") return false;
  const record = value as { moves?: unknown; ms?: unknown };
  return typeof record.moves === "number" && record.moves >= 0 && typeof record.ms === "number" && record.ms >= 0;
}

export function parseBests(raw: string | null): Bests {
  if (!raw) return {};
  let data: unknown;
  try {
    data = JSON.parse(raw) as unknown;
  } catch {
    return {};
  }
  if (!data || typeof data !== "object") return {};
  const bests: Bests = {};
  for (const [id, value] of Object.entries(data as Record<string, unknown>)) {
    if (isBest(value)) bests[id] = { moves: value.moves, ms: value.ms };
  }
  return bests;
}

/** Fewer moves win. The same number of moves goes to the shorter time. */
export function isBetter(next: Best, previous: Best | null): boolean {
  if (!previous) return true;
  if (next.moves !== previous.moves) return next.moves < previous.moves;
  return next.ms < previous.ms;
}

export function formatTime(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function loadPlayer(ids: readonly string[], key = PLAYER_STORAGE_KEY): SavedPlayer | null {
  try {
    return parseSavedPlayer(localStorage.getItem(key), ids);
  } catch {
    return null;
  }
}

export function savePlayer(player: SavedPlayer, key = PLAYER_STORAGE_KEY): void {
  try {
    localStorage.setItem(key, JSON.stringify(player));
  } catch {
    /* Private mode should not block the game. */
  }
}

export function loadBests(key = BESTS_STORAGE_KEY): Bests {
  try {
    return parseBests(localStorage.getItem(key));
  } catch {
    return {};
  }
}

export function saveBest(playerId: string, best: Best, key = BESTS_STORAGE_KEY): void {
  const all = loadBests(key);
  all[playerId] = best;
  try {
    localStorage.setItem(key, JSON.stringify(all));
  } catch {
    /* Ignore storage failures. */
  }
}
