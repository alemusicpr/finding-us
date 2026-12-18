import type { Character } from "../data/characters";

export type Tile = {
  key: string;
  characterId: string;
};

export type GameState = {
  tiles: Tile[];
  /** One card of each pair starts face up and stays up until the pair is matched. */
  revealed: boolean[];
  /** Card the player is holding. It can be one that started face up, or a gift they opened. */
  selected: number | null;
  /** Extra face-down card shown during a mismatch. It closes when the pause ends. */
  peek: number | null;
  matched: boolean[];
  /** Pair attempts. Guessing a face-down card counts as one move. */
  moves: number;
  /** Character id of the latest match, so the celebration knows who was found. */
  lastMatchId: string | null;
  locked: boolean;
  over: boolean;
  /** Bumps every time a mismatch starts, so the flip-back timer can key off it. */
  mismatchId: number;
  /** Kept so older saved games still load. New games leave it at 0. */
  promptId: number;
};

/** Rows of at most 4. A short final row is balanced with the one above it. */
export function rowPattern(cardCount: number): number[] {
  if (cardCount <= 0) return [];
  const rows: number[] = [];
  let left = cardCount;
  while (left > 0) {
    const n = Math.min(4, left);
    rows.push(n);
    left -= n;
  }
  if (rows.length >= 2) {
    const last = rows[rows.length - 1]!;
    if (last < 3) {
      const prev = rows[rows.length - 2]!;
      const sum = prev + last;
      rows[rows.length - 2] = Math.ceil(sum / 2);
      rows[rows.length - 1] = Math.floor(sum / 2);
    }
  }
  return rows;
}

export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

/** Deterministic RNG so a rematch with the same seed deals the same board. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed(): number {
  if (typeof crypto !== "undefined" && "getRandomValues" in crypto) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] ?? 1;
  }
  return Math.floor(Math.random() * 0xffffffff);
}

/**
 * Columns for a single small board. Two columns while the cards stay large
 * on a phone; more columns only when two would make them too small.
 */
export function fittingBoardLayout(cardCount: number): { columns: number; rows: number[] } {
  const width = 366;
  const height = 620;
  const gap = 8;
  const size = (columns: number) => {
    const rowCount = Math.ceil(cardCount / columns);
    const byWidth = (width - (columns - 1) * gap) / columns;
    const byHeight = (height - Math.max(0, rowCount - 1) * gap) / rowCount;
    return Math.min(byWidth, byHeight);
  };
  let columns = 2;
  while (columns < 6 && size(columns) < 100 && size(columns + 1) > size(columns)) columns += 1;
  const rows: number[] = [];
  let left = cardCount;
  while (left > 0) {
    rows.push(Math.min(columns, left));
    left -= columns;
  }
  return { columns, rows };
}

/** Four columns for a part board. The full 60-card board is 6 by 10. */
export function boardLayout(cardCount: number): { columns: number; rows: number[] } {
  if (cardCount <= 20) return { columns: 4, rows: rowPattern(cardCount) };
  if (cardCount >= 60) {
    const columns = 6;
    const rows: number[] = [];
    let left = cardCount;
    while (left > 0) {
      const n = Math.min(columns, left);
      rows.push(n);
      left -= n;
    }
    return { columns, rows };
  }
  const columns = 7;
  const rows: number[] = [];
  let left = cardCount;
  while (left > 0) {
    const n = Math.min(columns, left);
    rows.push(n);
    left -= n;
  }
  return { columns, rows };
}

export function createGame(roster: readonly Character[], rng: () => number = Math.random, openOne = true): GameState {
  const tiles = shuffle(
    roster.flatMap((character) => [
      { key: `${character.id}-a`, characterId: character.id },
      { key: `${character.id}-b`, characterId: character.id },
    ]),
    rng,
  );
  const n = tiles.length;
  const copies = new Map<string, number[]>();
  tiles.forEach((tile, index) => {
    const list = copies.get(tile.characterId) ?? [];
    list.push(index);
    copies.set(tile.characterId, list);
  });
  const revealed = Array.from({ length: n }, () => false);
  if (openOne) {
    for (const indexes of copies.values()) {
      const choice = indexes[Math.floor(rng() * indexes.length)] ?? indexes[0]!;
      revealed[choice] = true;
    }
  }
  return {
    tiles,
    revealed,
    selected: null,
    peek: null,
    matched: Array.from({ length: n }, () => false),
    moves: 0,
    lastMatchId: null,
    locked: false,
    over: false,
    mismatchId: 0,
    promptId: 0,
  };
}

/**
 * Any card can be the first pick.
 * A face-down card stays open as the selection. The next card checks the pair:
 * the face-up twin, or a second gift. Two cards that both started face up just
 * switch the selection. A miss shows the opened gift briefly, then flips it shut.
 */
export function tapCard(state: GameState, index: number): GameState {
  if (state.locked || state.over) return state;
  if (index < 0 || index >= state.tiles.length) return state;
  if (state.matched[index] || state.selected === index) return state;

  if (state.selected == null) return { ...state, selected: index };

  const chosen = state.selected;
  if (state.revealed[chosen] && state.revealed[index]) return { ...state, selected: index };

  const moves = state.moves + 1;
  const same = state.tiles[chosen]!.characterId === state.tiles[index]!.characterId;
  if (same) {
    const matched = state.matched.slice();
    matched[chosen] = true;
    matched[index] = true;
    return {
      ...state,
      matched,
      selected: null,
      peek: null,
      moves,
      over: matched.every(Boolean),
      locked: false,
      lastMatchId: state.tiles[chosen]!.characterId,
    };
  }

  return {
    ...state,
    peek: state.revealed[index] ? null : index,
    moves,
    locked: true,
    mismatchId: state.mismatchId + 1,
  };
}

export function resolveMismatch(state: GameState): GameState {
  if (!state.locked) return state;
  const selected = state.selected != null && state.revealed[state.selected] ? state.selected : null;
  return { ...state, peek: null, selected, locked: false };
}

/** Stable, slight rotations so the board feels hand-laid without shifting on re-render. */
export const TILTS = [
  -7, 5, -4, 8, 3, -6, 6, -3, 4, -8, 2, -5, 7, -2, 5, -6, 3, -7, 6, -4, 8, -3, 4, -5, 7, -6,
];
