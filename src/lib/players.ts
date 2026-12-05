import type { Mode } from "./game";

export const PLAYERS_STORAGE_KEY = "finding-us.players";

export type SavedPlayers = {
  bottomId: string;
  topId: string;
  mode: Mode;
};

/** Accept a stored pair only when both ids are still in the roster and differ. */
export function parseSavedPlayers(raw: string | null, ids: readonly string[]): SavedPlayers | null {
  if (!raw) return null;
  let data: Partial<SavedPlayers>;
  try {
    data = JSON.parse(raw) as Partial<SavedPlayers>;
  } catch {
    return null;
  }
  if (typeof data.bottomId !== "string" || typeof data.topId !== "string") return null;
  if (data.bottomId === data.topId) return null;
  if (!ids.includes(data.bottomId) || !ids.includes(data.topId)) return null;
  if (data.mode !== "rapido" && data.mode !== "todos") return null;
  return { bottomId: data.bottomId, topId: data.topId, mode: data.mode };
}

export function loadPlayers(ids: readonly string[]): SavedPlayers | null {
  try {
    return parseSavedPlayers(localStorage.getItem(PLAYERS_STORAGE_KEY), ids);
  } catch {
    return null;
  }
}

export function savePlayers(players: SavedPlayers): void {
  try {
    localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));
  } catch {
    /* Private mode or a full disk should not block the game. */
  }
}
