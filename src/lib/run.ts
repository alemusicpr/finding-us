import { characters, getCharacter, type Character } from "../data/characters";
import { createGame, randomSeed, resolveMismatch, shuffle, tapCard, type GameState, type Tile } from "./game";
import type { PoolKind } from "./messages";

export const PART_SIZES = [10, 10, 10] as const;
export const RUN_VERSION = 4;
export type Difficulty = "easy" | "medium" | "hard" | "single";
export const RUNS_STORAGE_KEY = "finding-us.runs";

const PETS = new Set(["mickey", "coco", "max", "bella", "cookie"]);

export type RunPhase = "play" | "between" | "won";

export type RunState = {
  version: typeof RUN_VERSION;
  id: number;
  playerId: string;
  parts: string[][];
  partIndex: number;
  phase: RunPhase;
  finishedMoves: number;
  finishedMs: number;
  tiles: Tile[];
  revealed: boolean[];
  selected: number | null;
  peek: number | null;
  matched: boolean[];
  moves: number;
  elapsedMs: number;
  lastMatchId: string | null;
  locked: boolean;
  mismatchId: number;
  promptId: number;
  used: Partial<Record<PoolKind, number[]>>;
  difficulty: Difficulty;
};

export function dealParts(roster: readonly Character[], rng: () => number): Character[][] {
  const pets = shuffle(
    roster.filter((character) => PETS.has(character.id)),
    rng,
  );
  const people = shuffle(
    roster.filter((character) => !PETS.has(character.id)),
    rng,
  );
  const groups: Character[][] = PART_SIZES.map(() => []);
  pets.forEach((pet, index) => {
    groups[index % groups.length]!.push(pet);
  });
  let person = 0;
  PART_SIZES.forEach((size, index) => {
    const group = groups[index]!;
    while (group.length < size) {
      const next = people[person];
      if (!next) break;
      group.push(next);
      person += 1;
    }
    groups[index] = shuffle(group, rng);
  });
  return groups;
}

export function createRun(
  playerId: string,
  roster: readonly Character[],
  rng: () => number,
  difficulty: Difficulty = "easy",
): RunState {
  const parts =
    difficulty === "hard"
      ? [shuffle(roster, rng).map((character) => character.id)]
      : dealParts(roster, rng).map((group) => group.map((character) => character.id));
  const game = createGame(
    parts[0]!.map((id) => getCharacter(id)),
    rng,
    difficulty === "easy",
  );
  return {
    version: RUN_VERSION,
    id: randomSeed(),
    playerId,
    difficulty,
    parts,
    partIndex: 0,
    phase: "play",
    finishedMoves: 0,
    finishedMs: 0,
    tiles: game.tiles,
    revealed: game.revealed,
    selected: null,
    peek: null,
    matched: game.matched,
    moves: 0,
    elapsedMs: 0,
    lastMatchId: null,
    locked: false,
    mismatchId: 0,
    promptId: 0,
    used: {},
  };
}

function openOne(run: RunState): boolean {
  return run.difficulty === "easy";
}

/** One board, every card face down. Used when a game has only a few characters. */
export function createSingleRun(playerId: string, roster: readonly Character[], rng: () => number): RunState {
  const parts = [shuffle(roster, rng).map((character) => character.id)];
  const byId = new Map(roster.map((character) => [character.id, character]));
  const game = createGame(
    parts[0]!.map((id) => byId.get(id)!),
    rng,
    false,
  );
  return {
    version: RUN_VERSION,
    id: randomSeed(),
    playerId,
    difficulty: "single",
    parts,
    partIndex: 0,
    phase: "play",
    finishedMoves: 0,
    finishedMs: 0,
    tiles: game.tiles,
    revealed: game.revealed,
    selected: null,
    peek: null,
    matched: game.matched,
    moves: 0,
    elapsedMs: 0,
    lastMatchId: null,
    locked: false,
    mismatchId: 0,
    promptId: 0,
    used: {},
  };
}

function asGame(run: RunState): GameState {
  return {
    tiles: run.tiles,
    revealed: run.revealed,
    selected: run.selected,
    peek: run.peek,
    matched: run.matched,
    moves: run.moves,
    lastMatchId: run.lastMatchId,
    locked: run.locked,
    over: run.phase !== "play",
    mismatchId: run.mismatchId,
    promptId: run.promptId,
  };
}

function fromGame(run: RunState, next: GameState): RunState {
  return {
    ...run,
    revealed: next.revealed,
    selected: next.selected,
    peek: next.peek,
    matched: next.matched,
    moves: next.moves,
    lastMatchId: next.lastMatchId,
    locked: next.locked,
    mismatchId: next.mismatchId,
    promptId: next.promptId,
  };
}

export function tapRun(run: RunState, index: number): RunState {
  const current = asGame(run);
  const next = tapCard(current, index);
  if (next === current) return run;
  return fromGame(run, next);
}

export function resolveRun(run: RunState): RunState {
  const current = asGame(run);
  const next = resolveMismatch(current);
  if (next === current) return run;
  return fromGame(run, next);
}

export function completePart(run: RunState, ms: number): RunState {
  if (run.phase !== "play" || run.matched.length === 0 || !run.matched.every(Boolean)) return run;
  return {
    ...run,
    elapsedMs: ms,
    phase: run.partIndex < run.parts.length - 1 ? "between" : "won",
    selected: null,
    peek: null,
    locked: false,
  };
}

/** Reshuffle the part on screen. Earlier parts' moves and time stay. */
export function restartCurrentPart(run: RunState, rng: () => number): RunState {
  const ids = run.parts[run.partIndex];
  if (!ids) return run;
  const game = createGame(
    ids.map((id) => getCharacter(id)),
    rng,
    openOne(run),
  );
  return {
    ...run,
    phase: "play",
    tiles: game.tiles,
    revealed: game.revealed,
    selected: null,
    peek: null,
    matched: game.matched,
    moves: 0,
    elapsedMs: 0,
    lastMatchId: null,
    locked: false,
    mismatchId: 0,
    promptId: 0,
  };
}

export function startNextPart(run: RunState, rng: () => number): RunState {
  if (run.phase !== "between") return run;
  const nextIndex = run.partIndex + 1;
  const ids = run.parts[nextIndex];
  if (!ids) return run;
  const game = createGame(
    ids.map((id) => getCharacter(id)),
    rng,
    openOne(run),
  );
  return {
    ...run,
    partIndex: nextIndex,
    phase: "play",
    finishedMoves: run.finishedMoves + run.moves,
    finishedMs: run.finishedMs + run.elapsedMs,
    tiles: game.tiles,
    revealed: game.revealed,
    selected: null,
    peek: null,
    matched: game.matched,
    moves: 0,
    elapsedMs: 0,
    lastMatchId: null,
    locked: false,
    mismatchId: 0,
    promptId: 0,
  };
}

function isStringList(value: unknown, ids: ReadonlySet<string>): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string" && ids.has(item));
}

export function parseRun(raw: string | null, ids: readonly string[]): RunState | null {
  if (!raw) return null;
  let data: Partial<RunState>;
  try {
    data = JSON.parse(raw) as Partial<RunState>;
  } catch {
    return null;
  }
  const known = new Set(ids);
  if (data.version !== RUN_VERSION) return null;
  if (typeof data.playerId !== "string" || !known.has(data.playerId)) return null;
  if (data.difficulty !== "easy" && data.difficulty !== "medium" && data.difficulty !== "hard" && data.difficulty !== "single") {
    return null;
  }
  const partSizes = data.difficulty === "hard" || data.difficulty === "single" ? [ids.length] : [...PART_SIZES];
  if (!Array.isArray(data.parts) || data.parts.length !== partSizes.length) return null;
  const seen = new Set<string>();
  for (let index = 0; index < partSizes.length; index += 1) {
    const part = data.parts[index];
    if (!isStringList(part, known) || part.length !== partSizes[index]) return null;
    for (const id of part) {
      if (seen.has(id)) return null;
      seen.add(id);
    }
  }
  if (seen.size !== ids.length) return null;
  if (typeof data.partIndex !== "number" || data.partIndex < 0 || data.partIndex >= partSizes.length) return null;
  if (data.phase === "between" && data.partIndex >= partSizes.length - 1) return null;
  if (data.phase !== "play" && data.phase !== "between" && data.phase !== "won") return null;
  if (!Array.isArray(data.tiles) || data.tiles.length === 0) return null;
  const partIds = new Set(data.parts[data.partIndex]);
  const counts = new Map<string, number>();
  for (const tile of data.tiles) {
    if (!tile || typeof tile.key !== "string" || typeof tile.characterId !== "string" || !partIds.has(tile.characterId)) {
      return null;
    }
    counts.set(tile.characterId, (counts.get(tile.characterId) ?? 0) + 1);
  }
  if (counts.size !== partIds.size) return null;
  for (const count of counts.values()) {
    if (count !== 2) return null;
  }
  if (!Array.isArray(data.matched) || data.matched.length !== data.tiles.length || data.matched.some((item) => typeof item !== "boolean")) {
    return null;
  }
  if (!Array.isArray(data.revealed) || data.revealed.length !== data.tiles.length || data.revealed.some((item) => typeof item !== "boolean")) {
    return null;
  }
  const expectShown = data.difficulty === "easy" ? 1 : 0;
  for (const [id, count] of counts) {
    const shown = data.tiles.filter((tile, index) => tile.characterId === id && data.revealed?.[index]).length;
    if (count === 2 && shown !== expectShown) return null;
  }
  if (typeof data.moves !== "number" || data.moves < 0) return null;
  if (typeof data.elapsedMs !== "number" || data.elapsedMs < 0) return null;
  if (typeof data.finishedMoves !== "number" || data.finishedMoves < 0) return null;
  if (typeof data.finishedMs !== "number" || data.finishedMs < 0) return null;
  return {
    version: RUN_VERSION,
    id: typeof data.id === "number" ? data.id : 1,
    playerId: data.playerId,
    difficulty: data.difficulty,
    parts: data.parts as string[][],
    partIndex: data.partIndex,
    phase: data.phase,
    finishedMoves: data.finishedMoves,
    finishedMs: data.finishedMs,
    tiles: data.tiles as Tile[],
    revealed: data.revealed as boolean[],
    selected:
      typeof data.selected === "number" &&
      data.selected >= 0 &&
      data.selected < data.tiles.length &&
      !data.matched[data.selected]
        ? data.selected
        : null,
    peek: null,
    matched: data.matched as boolean[],
    moves: data.moves,
    elapsedMs: data.elapsedMs,
    lastMatchId: typeof data.lastMatchId === "string" ? data.lastMatchId : null,
    locked: false,
    mismatchId: typeof data.mismatchId === "number" ? data.mismatchId : 0,
    promptId: typeof data.promptId === "number" ? data.promptId : 0,
    used: data.used && typeof data.used === "object" ? data.used : {},
  };
}

function readAll(key = RUNS_STORAGE_KEY): Record<string, string> {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== "object") return {};
    return data as Record<string, string>;
  } catch {
    return {};
  }
}

export function loadRun(playerId: string, ids: readonly string[], key = RUNS_STORAGE_KEY): RunState | null {
  const all = readAll(key);
  const raw = all[playerId];
  if (typeof raw !== "string") return null;
  const run = parseRun(raw, ids);
  if (!run || run.playerId !== playerId || run.phase === "won") return null;
  return run;
}

export function saveRun(run: RunState, key = RUNS_STORAGE_KEY): void {
  if (run.phase === "won") {
    clearRun(run.playerId, key);
    return;
  }
  try {
    const all = readAll(key);
    all[run.playerId] = JSON.stringify(run);
    localStorage.setItem(key, JSON.stringify(all));
  } catch {
    /* Private mode should not block the game. */
  }
}

export function clearRun(playerId: string, key = RUNS_STORAGE_KEY): void {
  try {
    const all = readAll(key);
    delete all[playerId];
    localStorage.setItem(key, JSON.stringify(all));
  } catch {
    /* Ignore storage failures. */
  }
}

export function totals(run: RunState): { moves: number; ms: number } {
  return { moves: run.finishedMoves + run.moves, ms: run.finishedMs + run.elapsedMs };
}

export const rosterIds = characters.map((character) => character.id);
