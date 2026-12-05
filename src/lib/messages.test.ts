import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { characters } from "../data/characters";
import type { Lang } from "./i18n";
import { fillMessage, messagePool, pickMessage } from "./messages";

const rosterIds = characters.map((character) => character.id);
const langs: Lang[] = ["es", "en"];

describe("messagePool", () => {
  it("uses self-love, pet, and family lines", () => {
    assert.match(messagePool("ale", "ale", "es")[0] ?? "", /encontraste/i);
    assert.match(messagePool("ale", "ale", "en")[0] ?? "", /found yourself/i);
    assert.equal(messagePool("cookie", "ale", "es").some((line) => line.includes("dragón")), true);
    assert.equal(messagePool("cookie", "ale", "en").some((line) => /dragon/i.test(line)), true);
    assert.equal(messagePool("bella", "ale", "es").some((line) => line.includes("Guau")), true);
    assert.equal(messagePool("coco", "victoria", "en").some((line) => line.includes("Woof")), true);
  });

  it("has every celebration line in both languages, speaking to {player}", () => {
    for (const lang of langs) {
      assert.equal(messagePool("victoria", "ale", lang).length >= 40, true);
      assert.equal(messagePool("mickey", "ale", lang).length >= 10, true);
      assert.equal(messagePool("cookie", "victoria", lang).length >= 10, true);
      assert.equal(messagePool("ale", "ale", lang).length >= 1, true);
    }
    for (const characterId of rosterIds) {
      for (const playerId of ["ale", characterId]) {
        const es = messagePool(characterId, playerId, "es");
        const en = messagePool(characterId, playerId, "en");
        assert.equal(es.length, en.length);
        assert.equal(new Set(es).size, es.length);
        assert.equal(new Set(en).size, en.length);
        for (const line of [...es, ...en]) {
          assert.equal(line.includes("{player}"), true, line);
          const spoken = fillMessage(line, "Tulia");
          assert.equal(spoken.includes("Tulia"), true);
          assert.equal(spoken.includes("{player}"), false);
        }
      }
    }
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

  it("covers a full 29-person game without repeating a family line", () => {
    for (const lang of langs) {
      const pool = messagePool("victoria", "ale", lang);
      const used: string[] = [];
      for (let pair = 0; pair < 29; pair += 1) {
        const line = pickMessage(pool, used, () => 0.5);
        assert.equal(used.includes(line), false);
        used.push(line);
      }
    }
  });
});
