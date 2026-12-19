import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canBeginPlay, canLeaveCover, isPlayLevel } from "./begin";

describe("level required before play", () => {
  it("starts the cover with no level selected", () => {
    assert.equal(canLeaveCover(true, null), false);
    assert.equal(canBeginPlay(true, "ale", null), false);
  });

  it("opens the cover only after Fácil, Mediano, or Difícil", () => {
    assert.equal(canLeaveCover(true, "easy"), true);
    assert.equal(canLeaveCover(true, "medium"), true);
    assert.equal(canLeaveCover(true, "hard"), true);
  });

  it("does not treat a remembered or non-level value as a choice", () => {
    assert.equal(isPlayLevel("single"), false);
    assert.equal(isPlayLevel(""), false);
    assert.equal(isPlayLevel(null), false);
    assert.equal(canLeaveCover(true, "single"), false);
    assert.equal(canBeginPlay(true, "ale", "single"), false);
    assert.equal(canBeginPlay(true, "victoria", "remembered"), false);
  });

  it("requires both a player and a level", () => {
    assert.equal(canBeginPlay(true, null, "easy"), false);
    assert.equal(canBeginPlay(true, "tulia", null), false);
    assert.equal(canBeginPlay(true, "tulia", "hard"), true);
  });

  it("leaves a game without levels free to start once a player is chosen", () => {
    assert.equal(canLeaveCover(false, null), true);
    assert.equal(canBeginPlay(false, null, null), false);
    assert.equal(canBeginPlay(false, "jahselin", null), true);
  });
});
