import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hintCatalog, hintChoices, hintText, hintVoice, pickHints, spotsFor } from "./hints";

describe("spotsFor", () => {
  it("numbers rows and columns from the top left", () => {
    const tiles = [
      { characterId: "a" },
      { characterId: "b" },
      { characterId: "a" },
      { characterId: "c" },
    ];
    assert.deepEqual(spotsFor(tiles, "a", [2, 2]), [
      { row: 1, col: 1 },
      { row: 2, col: 1 },
    ]);
  });
});

describe("hintChoices", () => {
  it("only mentions places where the cards really are", () => {
    const spots = [
      { row: 3, col: 7 },
      { row: 6, col: 2 },
    ];
    const es = hintChoices(spots, 7, 8, "family", "es").map((choice) => choice.text);
    const en = hintChoices(spots, 7, 8, "family", "en").map((choice) => choice.text);
    assert.equal(es.includes("¡Psst! Una de mis cartas está en la fila 3"), true);
    assert.equal(en.includes("Psst! One of my cards is in row 3"), true);
    assert.equal(es.includes("Estoy escondido en la columna de la orilla derecha"), true);
    assert.equal(en.includes("I am hiding in the column on the right edge"), true);
    assert.equal(es.some((line) => line.includes("fila 1")), false);
    assert.equal(en.some((line) => line.includes("row 1")), false);
    assert.equal(es.some((line) => line.includes("mitad de abajo")), false);

    const lower = pickHints(
      [
        { row: 6, col: 7 },
        { row: 8, col: 2 },
      ],
      7,
      8,
      "family",
    ).find((pick) => pick.kind === "bottom");
    assert.ok(lower);
    assert.equal(hintText("es", lower).includes("mitad de abajo"), true);
    assert.equal(hintText("en", lower).includes("bottom half"), true);
  });

  it("gives dogs and Cookie their own voice in both languages", () => {
    assert.equal(hintVoice("coco"), "dog");
    assert.equal(hintVoice("cookie"), "dragon");
    const dogEs = hintChoices([{ row: 5, col: 1 }], 7, 8, "dog", "es").map((choice) => choice.text);
    const dogEn = hintChoices([{ row: 5, col: 1 }], 7, 8, "dog", "en").map((choice) => choice.text);
    assert.equal(dogEs.some((line) => line.startsWith("¡Guau!")), true);
    assert.equal(dogEn.some((line) => line.startsWith("Woof!")), true);
    assert.equal(dogEs.length, dogEn.length);
  });

  it("has every hint line in both languages", () => {
    const es = hintCatalog("es");
    const en = hintCatalog("en");
    assert.equal(es.length, en.length);
    assert.equal(es.length > 0, true);
    assert.equal(new Set(es).size, es.length);
    assert.equal(new Set(en).size, en.length);
    for (const line of [...es, ...en]) {
      assert.equal(line.trim().length > 0, true);
    }
  });
});
