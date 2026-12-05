import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatTime, isBetter, parseBests, parseSavedPlayer } from "./players";

const ids = ["victoria", "ale", "sam"];

describe("parseSavedPlayer", () => {
  it("keeps a person who is still on the roster", () => {
    const raw = JSON.stringify({ id: "ale", mode: "todos" });
    assert.deepEqual(parseSavedPlayer(raw, ids), { id: "ale", mode: "todos" });
  });

  it("rejects an unknown person and broken JSON", () => {
    assert.equal(parseSavedPlayer(JSON.stringify({ id: "nadie", mode: "rapido" }), ids), null);
    assert.equal(parseSavedPlayer("nope", ids), null);
    assert.equal(parseSavedPlayer(null, ids), null);
  });
});

describe("parseBests", () => {
  it("keeps numeric records and drops junk", () => {
    const raw = JSON.stringify({
      ale: { rapido: { moves: 12, ms: 65000 }, todos: { moves: -1, ms: 10 }, extra: 1 },
      sam: { todos: { moves: 20, ms: 90000 } },
    });
    assert.deepEqual(parseBests(raw), {
      ale: { rapido: { moves: 12, ms: 65000 } },
      sam: { todos: { moves: 20, ms: 90000 } },
    });
    assert.deepEqual(parseBests("nope"), {});
  });
});

describe("isBetter", () => {
  it("prefers fewer moves, then less time", () => {
    assert.equal(isBetter({ moves: 10, ms: 5000 }, null), true);
    assert.equal(isBetter({ moves: 9, ms: 90000 }, { moves: 10, ms: 1000 }), true);
    assert.equal(isBetter({ moves: 10, ms: 4000 }, { moves: 10, ms: 5000 }), true);
    assert.equal(isBetter({ moves: 11, ms: 1000 }, { moves: 10, ms: 9000 }), false);
    assert.equal(isBetter({ moves: 10, ms: 5000 }, { moves: 10, ms: 5000 }), false);
  });
});

describe("formatTime", () => {
  it("renders minutes and seconds", () => {
    assert.equal(formatTime(0), "0:00");
    assert.equal(formatTime(65000), "1:05");
    assert.equal(formatTime(59999), "0:59");
  });
});
