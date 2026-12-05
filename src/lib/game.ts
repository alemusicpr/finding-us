import { characters, type Character } from "../data/characters";

export type Mode = "rapido" | "todos";

export type Tile = {
  key: string;
  characterId: string;
};

export type GameState = {
  tiles: Tile[];
  /** Indices face up this turn and not yet matched. Length 0, 1, or 2. */
  open: number[];
  matched: boolean[];
  /** Player who found the pair, or -1. */
  owner: number[];
  scores: [number, number];
  turn: 0 | 1;
  locked: boolean;
  over: boolean;
  /** Bumps every time a mismatch starts, so the flip-back timer can key off it. */
  mismatchId: number;
};

export type Outcome = "play" | "tie" | 0 | 1;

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

/** Todos stays on one phone screen. A bigger family deals a random subset. */
export const TODOS_MAX_PAIRS = 18;

export function pairCount(mode: Mode, rosterLength = characters.length): number {
  if (mode === "rapido") return Math.min(8, rosterLength);
  return Math.min(TODOS_MAX_PAIRS, rosterLength);
}

/**
 * Rápido is any 8 people. Todos prefers real portraits, then fills the rest
 * at random up to TODOS_MAX_PAIRS.
 */
export function pickRoster(mode: Mode, roster: readonly Character[], rng: () => number): Character[] {
  if (mode === "rapido") {
    return shuffle(roster, rng).slice(0, pairCount(mode, roster.length));
  }
  const cap = pairCount(mode, roster.length);
  const portraits = shuffle(
    roster.filter((character) => character.portrait),
    rng,
  );
  const placeholders = shuffle(
    roster.filter((character) => !character.portrait),
    rng,
  );
  const picked =
    portraits.length >= cap
      ? portraits.slice(0, cap)
      : [...portraits, ...placeholders.slice(0, cap - portraits.length)];
  return shuffle(picked, rng);
}

export function createGame(
  mode: Mode,
  rng: () => number = Math.random,
  roster: readonly Character[] = characters,
): GameState {
  const picked = pickRoster(mode, roster, rng);
  const tiles = shuffle(
    picked.flatMap((character) => [
      { key: `${character.id}-a`, characterId: character.id },
      { key: `${character.id}-b`, characterId: character.id },
    ]),
    rng,
  );
  const n = tiles.length;
  return {
    tiles,
    open: [],
    matched: Array.from({ length: n }, () => false),
    owner: Array.from({ length: n }, () => -1),
    scores: [0, 0],
    turn: rng() < 0.5 ? 0 : 1,
    locked: false,
    over: false,
    mismatchId: 0,
  };
}

export function flip(state: GameState, index: number): GameState {
  if (state.locked || state.over) return state;
  if (index < 0 || index >= state.tiles.length) return state;
  if (state.matched[index] || state.open.includes(index)) return state;
  if (state.open.length >= 2) return state;

  const open = [...state.open, index];
  if (open.length < 2) {
    return { ...state, open };
  }

  const [first, second] = open as [number, number];
  const same = state.tiles[first]!.characterId === state.tiles[second]!.characterId;
  if (!same) {
    return { ...state, open, locked: true, mismatchId: state.mismatchId + 1 };
  }

  const matched = state.matched.slice();
  const owner = state.owner.slice();
  matched[first] = true;
  matched[second] = true;
  owner[first] = state.turn;
  owner[second] = state.turn;
  const scores: [number, number] = [state.scores[0], state.scores[1]];
  scores[state.turn] += 1;
  const over = matched.every(Boolean);
  return { ...state, open: [], matched, owner, scores, over, locked: false };
}

export function resolveMismatch(state: GameState): GameState {
  if (!state.locked) return state;
  return {
    ...state,
    open: [],
    locked: false,
    turn: state.turn === 0 ? 1 : 0,
  };
}

export function outcome(state: GameState): Outcome {
  if (!state.over) return "play";
  if (state.scores[0] === state.scores[1]) return "tie";
  return state.scores[0] > state.scores[1] ? 0 : 1;
}

/** Stable, slight rotations so the board feels hand-laid without shifting on re-render. */
export const TILTS = [
  -7, 5, -4, 8, 3, -6, 6, -3, 4, -8, 2, -5, 7, -2, 5, -6, 3, -7, 6, -4, 8, -3, 4, -5, 7, -6,
];
