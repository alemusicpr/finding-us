import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fillMessage, messagePool, pickMessage } from "./messages";

describe("messagePool", () => {
  it("uses self-love, pet, and family lines", () => {
    assert.equal(messagePool("ale", "ale")[0]?.includes("te encontraste"), true);
    assert.equal(messagePool("cookie", "ale").some((line) => line.includes("dragón")), true);
    assert.equal(messagePool("bella", "ale").some((line) => line.includes("Guau")), true);
    assert.equal(messagePool("coco", "victoria").some((line) => line.includes("Guau")), true);
    assert.equal(messagePool("victoria", "ale").length >= 20, true);
  });
});

describe("pickMessage", () => {
  it("fills the player name and does not repeat until the pool is used", () => {
    const pool = ["Hola {player}", "Adiós {player}", "Beso {player}"];
    const used: string[] = [];
    const sequence = [0, 0, 0, 0].map(() => {
      const line = pickMessage(pool, used, () => 0);
      used.push(line);
      return line;
    });
    assert.deepEqual(sequence.slice(0, 3), pool);
    assert.equal(pool.includes(sequence[3] ?? ""), true);
    assert.equal(fillMessage(sequence[0] ?? "", "Ale"), "Hola Ale");
  });
});
