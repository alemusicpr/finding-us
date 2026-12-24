import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { characters } from "../data/characters";
import { boardLayout, mulberry32 } from "./game";
import { completePart, createRun, dealParts, parseRun, restartCurrentPart, startNextPart, tapRun } from "./run";

const PETS = ["mickey", "coco", "max", "bella", "cookie"];

describe("dealParts", () => {
  it("splits the family into 10, 10, and 10 with no repeats", () => {
    const parts = dealParts(characters, mulberry32(4));
    assert.deepEqual(
      parts.map((part) => part.length),
      [10, 10, 10],
    );
    const ids = parts.flat().map((character) => character.id);
    assert.equal(ids.includes("isa"), true);
    assert.equal(ids.includes("tono"), true);
    assert.equal(new Set(ids).size, characters.length);
    assert.equal(ids.length, characters.length);
  });

  it("mixes the pets across the three parts", () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const parts = dealParts(characters, mulberry32(seed));
      const counts = parts.map((part) => part.filter((character) => PETS.includes(character.id)).length);
      assert.equal(
        counts.reduce((sum, count) => sum + count, 0),
        PETS.length,
      );
      assert.equal(counts.every((count) => count >= 1 && count <= 2), true);
    }
  });

  it("changes who is in each part when the game is new", () => {
    const ids = (seed: number) => dealParts(characters, mulberry32(seed))[0]!.map((character) => character.id).sort();
    assert.notDeepEqual(ids(1), ids(99));
  });
});

describe("boardLayout", () => {
  it("uses four columns for an 18-card and a 20-card part", () => {
    assert.equal(boardLayout(18).columns, 4);
    assert.equal(boardLayout(18).rows.reduce((sum, count) => sum + count, 0), 18);
    assert.deepEqual(boardLayout(20).rows, [4, 4, 4, 4, 4]);
  });
});

describe("a three-part run", () => {
  it("moves to the next part without repeating a character", () => {
    let run = createRun("ale", characters, mulberry32(6));
    const first = new Set(run.parts[0]);
    while (!run.matched.every(Boolean)) {
      const groups = new Map<string, number[]>();
      run.tiles.forEach((tile, index) => {
        if (run.matched[index]) return;
        const list = groups.get(tile.characterId) ?? [];
        list.push(index);
        groups.set(tile.characterId, list);
      });
      const pair = [...groups.values()][0]!;
      const shown = pair.find((index) => run.revealed[index])!;
      const hidden = pair.find((index) => !run.revealed[index])!;
      run = tapRun(run, shown);
      run = tapRun(run, hidden);
    }
    run = completePart(run, 12000);
    assert.equal(run.phase, "between");
    run = startNextPart(run, mulberry32(8));
    assert.equal(run.partIndex, 1);
    assert.equal(run.phase, "play");
    assert.equal(run.moves, 0);
    assert.equal(run.finishedMoves > 0, true);
    for (const tile of run.tiles) assert.equal(first.has(tile.characterId), false);
  });

  it("reshuffles only the current part", () => {
    let run = createRun("ale", characters, mulberry32(3));
    run = { ...run, moves: 4, elapsedMs: 8000, partIndex: 1, finishedMoves: 11, finishedMs: 20000, phase: "play" };
    const before = run.tiles.map((tile) => tile.key).join(",");
    const again = restartCurrentPart(run, mulberry32(99));
    assert.equal(again.partIndex, 1);
    assert.equal(again.finishedMoves, 11);
    assert.equal(again.finishedMs, 20000);
    assert.equal(again.moves, 0);
    assert.equal(again.elapsedMs, 0);
    assert.deepEqual(again.parts, run.parts);
    assert.notEqual(again.tiles.map((tile) => tile.key).join(","), before);
    assert.equal(again.revealed.filter(Boolean).length, again.parts[1]!.length);
  });

  it("round-trips a saved run", () => {
    const run = createRun("ale", characters, mulberry32(2));
    const parsed = parseRun(JSON.stringify(run), characters.map((character) => character.id));
    assert.equal(parsed?.partIndex, 0);
    assert.equal(parsed?.tiles.length, 20);
    assert.equal(parseRun("{", characters.map((character) => character.id)), null);
  });

  it("deals medium face down and hard as one full board", () => {
    const medium = createRun("ale", characters, mulberry32(4), "medium");
    assert.equal(medium.parts.length, 3);
    assert.equal(medium.tiles.length, 20);
    assert.equal(medium.revealed.some(Boolean), false);
    const hard = createRun("ale", characters, mulberry32(4), "hard");
    assert.equal(hard.parts.length, 1);
    assert.equal(hard.parts[0]!.length, characters.length);
    assert.equal(hard.tiles.length, characters.length * 2);
    assert.equal(hard.revealed.some(Boolean), false);
    const matched = { ...hard, matched: hard.matched.map(() => true) };
    assert.equal(completePart(matched, 1000).phase, "won");
    const again = restartCurrentPart(medium, mulberry32(9));
    assert.equal(again.revealed.some(Boolean), false);
    assert.equal(again.difficulty, "medium");
  });

  it("drops a saved game from an older version", () => {
    const previous = characters.filter((character) => character.id !== "isa" && character.id !== "tono").map((character) => character.id);
    const parts = [previous.slice(0, 9), previous.slice(9, 18), previous.slice(18)];
    const raw = JSON.stringify({
      version: 2,
      id: 1,
      playerId: "ale",
      parts,
      partIndex: 1,
      phase: "play",
      finishedMoves: 12,
      finishedMs: 40000,
      tiles: parts[1]!.flatMap((id) => [
        { key: `${id}-a`, characterId: id },
        { key: `${id}-b`, characterId: id },
      ]),
      matched: Array.from({ length: 18 }, () => false),
      moves: 3,
      elapsedMs: 1000,
      lastMatchId: null,
      used: {},
    });
    assert.equal(parseRun(raw, characters.map((character) => character.id)), null);
  });
});
