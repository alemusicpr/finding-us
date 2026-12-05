import type { Mode } from "./game";

export const PLAYER_STORAGE_KEY = "finding-us.player";
export const BESTS_STORAGE_KEY = "finding-us.bests";

export type SavedPlayer = {
  id: string;
  mode: Mode;
};

export type Best = {
  moves: number;
  ms: number;
};

export type Bests = Record<string, Partial<Record<Mode, Best>>>;

export function parseSavedPlayer(raw: string | null, ids: readonly string[]): SavedPlayer | null {
  if (!raw) return null;
  let data: Partial<SavedPlayer>;
  try {
    data = JSON.parse(raw) as Partial<SavedPlayer>;
  } catch {
    return null;
  }
  if (typeof data.id !== "string" || !ids.includes(data.id)) return null;
  if (data.mode !== "rapido" && data.mode !== "todos") return null;
  return { id: data.id, mode: data.mode };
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
    if (!value || typeof value !== "object") continue;
    const entry: Partial<Record<Mode, Best>> = {};
    for (const mode of ["rapido", "todos"] as const) {
      const record = (value as Record<string, unknown>)[mode];
      if (isBest(record)) entry[mode] = { moves: record.moves, ms: record.ms };
    }
    if (entry.rapido || entry.todos) bests[id] = entry;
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

export function loadPlayer(ids: readonly string[]): SavedPlayer | null {
  try {
    return parseSavedPlayer(localStorage.getItem(PLAYER_STORAGE_KEY), ids);
  } catch {
    return null;
  }
}

export function savePlayer(player: SavedPlayer): void {
  try {
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
  } catch {
    /* Private mode should not block the game. */
  }
}

export function loadBests(): Bests {
  try {
    return parseBests(localStorage.getItem(BESTS_STORAGE_KEY));
  } catch {
    return {};
  }
}

export function saveBest(playerId: string, mode: Mode, best: Best): void {
  const all = loadBests();
  all[playerId] = { ...all[playerId], [mode]: best };
  try {
    localStorage.setItem(BESTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* Ignore storage failures. */
  }
}
