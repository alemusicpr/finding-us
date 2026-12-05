import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { characters } from "../data/characters";
import {
  TODOS_MAX_PAIRS,
  createGame,
  flip,
  mulberry32,
  outcome,
  pickRoster,
  resolveMismatch,
  rowPattern,
} from "./game";
import type { Character } from "../data/characters";

describe("rowPattern", () => {
  it("packs 16 cards into a 4×4", () => {
    assert.deepEqual(rowPattern(16), [4, 4, 4, 4]);
  });

  it("balances 26 cards into rows of 4 and a centered pair of 3s", () => {
    assert.deepEqual(rowPattern(26), [4, 4, 4, 4, 4, 3, 3]);
  });
});

describe("createGame", () => {
  it("is deterministic for a seed", () => {
    const a = createGame("todos", mulberry32(7));
    const b = createGame("todos", mulberry32(7));
    assert.deepEqual(a.tiles, b.tiles);
    assert.equal(a.turn, b.turn);
  });

  it("deals 8 random pairs for Rápido and at most 18 for Todos", () => {
    const quick = createGame("rapido", mulberry32(3));
    const full = createGame("todos", mulberry32(3));
    const todosPeople = Math.min(TODOS_MAX_PAIRS, characters.length);
    assert.equal(quick.tiles.length, 16);
    assert.equal(full.tiles.length, todosPeople * 2);

    const counts = (ids: string[]) => {
      const map = new Map<string, number>();
      for (const id of ids) map.set(id, (map.get(id) ?? 0) + 1);
      return map;
    };

    const quickCounts = counts(quick.tiles.map((tile) => tile.characterId));
    assert.equal(quickCounts.size, 8);
    for (const n of quickCounts.values()) assert.equal(n, 2);

    const fullCounts = counts(full.tiles.map((tile) => tile.characterId));
    assert.equal(fullCounts.size, todosPeople);
    for (const n of fullCounts.values()) assert.equal(n, 2);
  });

  it("fills Todos with portraits first", () => {
    const roster: Character[] = [
      ...Array.from({ length: 20 }, (_, i) => ({
        id: `p${i}`,
        name: `P${i}`,
        image: `/characters/p${i}.webp`,
        color: "#000",
        ink: "#fff",
        mark: `P${i}`,
        portrait: true,
      })),
      ...Array.from({ length: 4 }, (_, i) => ({
        id: `h${i}`,
        name: `H${i}`,
        image: `/characters/h${i}.png`,
        color: "#000",
        ink: "#fff",
        mark: `H${i}`,
      })),
    ];
    const dealt = pickRoster("todos", roster, mulberry32(2));
    assert.equal(dealt.length, TODOS_MAX_PAIRS);
    assert.equal(dealt.every((character) => character.portrait), true);

    const fewPortraits = roster.slice(0, 3).concat(roster.slice(20));
    const mixed = pickRoster("todos", fewPortraits, mulberry32(2));
    assert.equal(mixed.length, fewPortraits.length);
    for (const portrait of fewPortraits.filter((character) => character.portrait)) {
      assert.equal(mixed.some((character) => character.id === portrait.id), true);
    }
  });

  it("does not always pick the same 8 people", () => {
    const people = (seed: number) =>
      [...new Set(createGame("rapido", mulberry32(seed)).tiles.map((tile) => tile.characterId))].sort();
    assert.notDeepEqual(people(1), people(42));
  });
});

describe("flip", () => {
  it("scores a match, keeps the turn, and ends the game when the board is clear", () => {
    let state = createGame("rapido", mulberry32(4));
    const groups = new Map<string, number[]>();
    state.tiles.forEach((tile, index) => {
      const list = groups.get(tile.characterId) ?? [];
      list.push(index);
      groups.set(tile.characterId, list);
    });

    const starter = state.turn;
    for (const indexes of groups.values()) {
      state = flip(state, indexes[0]!);
      state = flip(state, indexes[1]!);
      assert.equal(state.turn, starter);
      assert.equal(state.locked, false);
    }

    assert.equal(state.over, true);
    assert.equal(state.scores[starter], 8);
    assert.equal(state.scores[starter === 0 ? 1 : 0], 0);
    assert.equal(outcome(state), starter);
  });

  it("hides a mismatch and passes the turn", () => {
    let state = createGame("rapido", mulberry32(5));
    const turn = state.turn;
    const second = state.tiles.findIndex((tile, index) => index > 0 && tile.characterId !== state.tiles[0]!.characterId);
    state = flip(state, 0);
    assert.deepEqual(state.open, [0]);
    state = flip(state, second);
    assert.equal(state.locked, true);
    assert.equal(flip(state, 3), state);
    state = resolveMismatch(state);
    assert.deepEqual(state.open, []);
    assert.equal(state.locked, false);
    assert.equal(state.turn, turn === 0 ? 1 : 0);
    assert.deepEqual(state.scores, [0, 0]);
  });

  it("ignores a second tap on the same card and a tap on a matched card", () => {
    let state = createGame("todos", mulberry32(8));
    state = flip(state, 0);
    assert.equal(flip(state, 0), state);
    const pair = state.tiles.findIndex((tile, index) => index !== 0 && tile.characterId === state.tiles[0]!.characterId);
    state = flip(state, pair);
    assert.equal(state.matched[0], true);
    assert.equal(flip(state, 0), state);
  });
});
