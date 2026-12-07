import type { Lang } from "./i18n";

export type Spot = { row: number; col: number };

export type HintVoice = "family" | "dog" | "dragon";

export type HintKind = "row" | "col" | "right" | "left" | "corner" | "bottom" | "top";

export type HintPick = {
  voice: HintVoice;
  kind: HintKind;
  rows: number[];
  row?: number;
  col?: number;
};

export type HintChoice = { text: string; rows: number[] };

const DOGS = new Set(["mickey", "coco", "max", "bella"]);

const LINES: Record<Lang, Record<HintVoice, Record<HintKind, string>>> = {
  es: {
    family: {
      row: "¡Psst! Mi carta escondida está en la fila {row}",
      col: "Búscame en la columna {col}",
      right: "Estoy escondido en la columna de la orilla derecha",
      left: "Estoy escondido en la columna de la orilla izquierda",
      corner: "Mi pareja está cerquita de la esquina de arriba",
      bottom: "Búscame en la mitad de abajo 🎄",
      top: "Búscame en la mitad de arriba 🎄",
    },
    dog: {
      row: "¡Guau! Olfateé mi carta escondida en la fila {row}",
      col: "¡Guau! También estoy en la columna {col} 🐶",
      right: "¡Guau! Estoy en la orilla derecha 🐶",
      left: "¡Guau! Estoy en la orilla izquierda 🐶",
      corner: "¡Guau! Mi pareja está cerquita de la esquina de arriba 🐶",
      bottom: "¡Guau! Búscame en la mitad de abajo 🐶",
      top: "¡Guau! Búscame en la mitad de arriba 🐶",
    },
    dragon: {
      row: "¡Psst! Mi carta escondida toma el sol en la fila {row} 🦎",
      col: "Búscame tomando el sol en la columna {col} 🦎",
      right: "Estoy escondido en la orilla derecha, al sol 🦎",
      left: "Estoy escondido en la orilla izquierda, al sol 🦎",
      corner: "Mi pareja toma el sol cerquita de la esquina de arriba 🦎",
      bottom: "Búscame en la mitad de abajo, dragoncito al sol 🦎",
      top: "Búscame en la mitad de arriba, donde da el sol 🦎",
    },
  },
  en: {
    family: {
      row: "Psst! My hidden card is in row {row}",
      col: "Look for me in column {col}",
      right: "I am hiding in the column on the right edge",
      left: "I am hiding in the column on the left edge",
      corner: "My pair is close to the top corner",
      bottom: "Look for me in the bottom half 🎄",
      top: "Look for me in the top half 🎄",
    },
    dog: {
      row: "Woof! I sniffed my hidden card on row {row}",
      col: "Woof! I am also in column {col} 🐶",
      right: "Woof! I am on the right edge 🐶",
      left: "Woof! I am on the left edge 🐶",
      corner: "Woof! My pair is close to the top corner 🐶",
      bottom: "Woof! Look for me in the bottom half 🐶",
      top: "Woof! Look for me in the top half 🐶",
    },
    dragon: {
      row: "Psst! My hidden card is sunning on row {row} 🦎",
      col: "Look for me sunning in column {col} 🦎",
      right: "I am hiding on the right edge, in the sun 🦎",
      left: "I am hiding on the left edge, in the sun 🦎",
      corner: "My pair is sunning close to the top corner 🦎",
      bottom: "Look for me in the bottom half, little dragon in the sun 🦎",
      top: "Look for me in the top half, where the sun is 🦎",
    },
  },
};

export function hintVoice(characterId: string): HintVoice {
  if (characterId === "cookie") return "dragon";
  if (DOGS.has(characterId)) return "dog";
  return "family";
}

/** Every hint template, in both languages. Placeholders stay as {row} and {col}. */
export function hintCatalog(lang: Lang): string[] {
  return (Object.keys(LINES[lang]) as HintVoice[]).flatMap((voice) => Object.values(LINES[lang][voice]));
}

/** 1-indexed row and column of each copy of a character. */
export function spotsFor(
  tiles: readonly { characterId: string }[],
  characterId: string,
  rows: readonly number[],
): Spot[] {
  const spots: Spot[] = [];
  let index = 0;
  rows.forEach((count, rowIndex) => {
    for (let col = 0; col < count; col += 1) {
      if (tiles[index]?.characterId === characterId) {
        spots.push({ row: rowIndex + 1, col: col + 1 });
      }
      index += 1;
    }
  });
  return spots;
}

export function spotAt(index: number, rows: readonly number[]): Spot {
  let cursor = 0;
  for (let row = 0; row < rows.length; row += 1) {
    const count = rows[row] ?? 0;
    if (index < cursor + count) return { row: row + 1, col: index - cursor + 1 };
    cursor += count;
  }
  return { row: 1, col: 1 };
}

export function pickHints(spots: readonly Spot[], columns: number, rowCount: number, voice: HintVoice): HintPick[] {
  if (spots.length === 0 || columns < 1 || rowCount < 1) return [];
  const picks: HintPick[] = [];
  for (const spot of spots) {
    picks.push({ voice, kind: "row", rows: [spot.row], row: spot.row });
    picks.push({ voice, kind: "col", rows: [], col: spot.col });
  }
  if (spots.some((spot) => spot.col === columns)) {
    picks.push({
      voice,
      kind: "right",
      rows: spots.filter((spot) => spot.col === columns).map((spot) => spot.row),
    });
  }
  if (spots.some((spot) => spot.col === 1)) {
    picks.push({
      voice,
      kind: "left",
      rows: spots.filter((spot) => spot.col === 1).map((spot) => spot.row),
    });
  }
  if (spots.some((spot) => spot.row === 1 && (spot.col === 1 || spot.col === columns))) {
    picks.push({ voice, kind: "corner", rows: [1] });
  }
  const middle = rowCount / 2;
  if (spots.every((spot) => spot.row > middle)) {
    picks.push({ voice, kind: "bottom", rows: spots.map((spot) => spot.row) });
  }
  if (spots.every((spot) => spot.row <= middle)) {
    picks.push({ voice, kind: "top", rows: spots.map((spot) => spot.row) });
  }
  return picks;
}

export function hintText(lang: Lang, pick: HintPick): string {
  return LINES[lang][pick.voice][pick.kind]
    .replaceAll("{row}", String(pick.row ?? ""))
    .replaceAll("{col}", String(pick.col ?? ""));
}

export function hintChoices(
  spots: readonly Spot[],
  columns: number,
  rowCount: number,
  voice: HintVoice,
  lang: Lang = "es",
): HintChoice[] {
  return pickHints(spots, columns, rowCount, voice).map((pick) => ({
    text: hintText(lang, pick),
    rows: pick.rows,
  }));
}
