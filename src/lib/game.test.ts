import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { characters } from "../data/characters";
import {
  boardLayout,
  createGame,
  flip,
  mulberry32,
  resolveMismatch,
  rowPattern,
} from "./game";

describe("rowPattern", () => {
  it("packs 16 cards into a 4×4", () => {
    assert.deepEqual(rowPattern(16), [4, 4, 4, 4]);
  });

  it("balances 26 cards into rows of 4 and a centered pair of 3s", () => {
    assert.deepEqual(rowPattern(26), [4, 4, 4, 4, 4, 3, 3]);
  });
});

describe("boardLayout", () => {
  it("uses 7 columns and 8 full rows for a 56-card board", () => {
    const layout = boardLayout(56);
    assert.equal(layout.columns, 7);
    assert.deepEqual(layout.rows, [7, 7, 7, 7, 7, 7, 7, 7]);
  });
});

describe("createGame", () => {
  it("is deterministic for a seed", () => {
    const roster = characters.slice(0, 9);
    const a = createGame(roster, mulberry32(7));
    const b = createGame(roster, mulberry32(7));
    assert.deepEqual(a.tiles, b.tiles);
    assert.equal(a.moves, 0);
  });

  it("deals two cards for every character it is given", () => {
    const roster = characters.slice(0, 8);
    const game = createGame(roster, mulberry32(3));
    assert.equal(game.tiles.length, 16);
    const counts = new Map<string, number>();
    for (const tile of game.tiles) counts.set(tile.characterId, (counts.get(tile.characterId) ?? 0) + 1);
    assert.equal(counts.size, 8);
    for (const n of counts.values()) assert.equal(n, 2);
  });
});

describe("flip", () => {
  it("counts one move per pair and ends when the board is clear", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(4));
    const groups = new Map<string, number[]>();
    state.tiles.forEach((tile, index) => {
      const list = groups.get(tile.characterId) ?? [];
      list.push(index);
      groups.set(tile.characterId, list);
    });

    let attempts = 0;
    for (const indexes of groups.values()) {
      state = flip(state, indexes[0]!);
      assert.equal(state.moves, attempts);
      state = flip(state, indexes[1]!);
      attempts += 1;
      assert.equal(state.moves, attempts);
      assert.equal(state.locked, false);
    }

    assert.equal(state.over, true);
    assert.equal(state.moves, 8);
    assert.equal(state.lastMatchId !== null, true);
  });

  it("hides a mismatch and counts it as a move", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(5));
    const second = state.tiles.findIndex((tile, index) => index > 0 && tile.characterId !== state.tiles[0]!.characterId);
    state = flip(state, 0);
    assert.deepEqual(state.open, [0]);
    assert.equal(state.moves, 0);
    state = flip(state, second);
    assert.equal(state.locked, true);
    assert.equal(state.moves, 1);
    assert.equal(flip(state, 3), state);
    state = resolveMismatch(state);
    assert.deepEqual(state.open, []);
    assert.equal(state.locked, false);
    assert.equal(state.moves, 1);
  });

  it("ignores a second tap on the same card and a tap on a matched card", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(8));
    state = flip(state, 0);
    assert.equal(flip(state, 0), state);
    const pair = state.tiles.findIndex((tile, index) => index !== 0 && tile.characterId === state.tiles[0]!.characterId);
    state = flip(state, pair);
    assert.equal(state.matched[0], true);
    assert.equal(flip(state, 0), state);
  });
});
