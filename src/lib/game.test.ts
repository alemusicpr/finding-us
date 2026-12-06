import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { characters } from "../data/characters";
import {
  boardLayout,
  createGame,
  mulberry32,
  resolveMismatch,
  rowPattern,
  tapCard,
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

  it("uses 6 columns and 10 rows for the 60-card board", () => {
    const layout = boardLayout(60);
    assert.equal(layout.columns, 6);
    assert.deepEqual(layout.rows, [6, 6, 6, 6, 6, 6, 6, 6, 6, 6]);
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
    for (const indexes of copies(game)) {
      const shown = indexes.filter((index) => game.revealed[index]);
      assert.equal(shown.length, 1);
    }
  });

  it("can deal every card face down", () => {
    const game = createGame(characters.slice(0, 4), mulberry32(1), false);
    assert.equal(game.revealed.some(Boolean), false);
    assert.equal(game.tiles.length, 8);
  });
});

function copies(state: ReturnType<typeof createGame>): number[][] {
  const groups = new Map<string, number[]>();
  state.tiles.forEach((tile, index) => {
    const list = groups.get(tile.characterId) ?? [];
    list.push(index);
    groups.set(tile.characterId, list);
  });
  return [...groups.values()];
}

describe("tapCard", () => {
  it("matches the hidden twin and clears the board", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(4));
    let attempts = 0;
    for (const indexes of copies(state)) {
      const shown = indexes.find((index) => state.revealed[index])!;
      const hidden = indexes.find((index) => !state.revealed[index])!;
      state = tapCard(state, shown);
      assert.equal(state.selected, shown);
      state = tapCard(state, hidden);
      attempts += 1;
      assert.equal(state.moves, attempts);
      assert.equal(state.matched[shown], true);
      assert.equal(state.matched[hidden], true);
      assert.equal(state.selected, null);
    }
    assert.equal(state.over, true);
    assert.equal(state.moves, 8);
  });

  it("lets a gift be the first pick and then matches its twin", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(4));
    const indexes = copies(state)[0]!;
    const shown = indexes.find((index) => state.revealed[index])!;
    const hidden = indexes.find((index) => !state.revealed[index])!;
    state = tapCard(state, hidden);
    assert.equal(state.selected, hidden);
    assert.equal(state.moves, 0);
    state = tapCard(state, shown);
    assert.equal(state.matched[hidden], true);
    assert.equal(state.matched[shown], true);
    assert.equal(state.moves, 1);
  });

  it("switches between two face-up cards without spending a move", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(5));
    const shown = state.revealed.flatMap((up, index) => (up ? [index] : []));
    state = tapCard(state, shown[0]!);
    state = tapCard(state, shown[1]!);
    assert.equal(state.selected, shown[1]);
    assert.equal(state.moves, 0);
    assert.equal(state.locked, false);
  });

  it("shows a wrong gift briefly and keeps the face-up selection", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(5));
    const shown = state.revealed.findIndex(Boolean);
    const wrong = state.tiles.findIndex((tile, index) => !state.revealed[index] && tile.characterId !== state.tiles[shown]!.characterId);
    state = tapCard(state, wrong);
    assert.equal(state.selected, wrong);
    assert.equal(state.moves, 0);
    state = tapCard(state, shown);
    assert.equal(state.locked, true);
    assert.equal(state.peek, null);
    assert.equal(state.selected, wrong);
    state = resolveMismatch(state);
    assert.equal(state.selected, null);
    state = tapCard(state, shown);
    state = tapCard(state, wrong);
    assert.equal(state.locked, true);
    assert.equal(state.peek, wrong);
    assert.equal(state.selected, shown);
    assert.equal(state.moves, 2);
    state = resolveMismatch(state);
    assert.equal(state.peek, null);
    assert.equal(state.locked, false);
    assert.equal(state.selected, shown);
  });

  it("opens two gifts and flips both back when they differ", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(6));
    const hidden = state.revealed.flatMap((up, index) => (up ? [] : [index]));
    state = tapCard(state, hidden[0]!);
    state = tapCard(state, hidden[1]!);
    assert.equal(state.locked, true);
    assert.equal(state.selected, hidden[0]);
    assert.equal(state.peek, hidden[1]);
    assert.equal(state.moves, 1);
    state = resolveMismatch(state);
    assert.equal(state.selected, null);
    assert.equal(state.peek, null);
    assert.equal(state.revealed[hidden[0]!] , false);
  });

  it("matches two gifts when they are the pair", () => {
    let state = createGame(characters.slice(0, 4), mulberry32(2));
    const indexes = copies(state)[0]!;
    state = { ...state, revealed: state.revealed.map(() => false) };
    state = tapCard(state, indexes[0]!);
    state = tapCard(state, indexes[1]!);
    assert.equal(state.matched[indexes[0]!], true);
    assert.equal(state.matched[indexes[1]!], true);
    assert.equal(state.moves, 1);
  });

  it("ignores a matched card", () => {
    let state = createGame(characters.slice(0, 8), mulberry32(8));
    const indexes = copies(state)[0]!;
    const shown = indexes.find((index) => state.revealed[index])!;
    const hidden = indexes.find((index) => !state.revealed[index])!;
    state = tapCard(state, shown);
    state = tapCard(state, hidden);
    assert.equal(tapCard(state, shown), state);
    assert.equal(tapCard(state, hidden), state);
  });
});
