import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseSavedPlayers } from "./players";

const ids = ["victoria", "ale", "sam"];

describe("parseSavedPlayers", () => {
  it("keeps a pair of different people who are still on the roster", () => {
    const raw = JSON.stringify({ bottomId: "victoria", topId: "ale", mode: "todos" });
    assert.deepEqual(parseSavedPlayers(raw, ids), {
      bottomId: "victoria",
      topId: "ale",
      mode: "todos",
    });
  });

  it("rejects the same person twice, unknown ids, and broken JSON", () => {
    assert.equal(
      parseSavedPlayers(JSON.stringify({ bottomId: "victoria", topId: "victoria", mode: "rapido" }), ids),
      null,
    );
    assert.equal(
      parseSavedPlayers(JSON.stringify({ bottomId: "victoria", topId: "nadie", mode: "rapido" }), ids),
      null,
    );
    assert.equal(parseSavedPlayers("nope", ids), null);
    assert.equal(parseSavedPlayers(null, ids), null);
  });
});
