export type Lang = "es" | "en";

export const LANG_STORAGE_KEY = "finding-us.lang";

export function parseLang(raw: string | null): Lang {
  return raw === "en" ? "en" : "es";
}

export function loadLang(): Lang {
  try {
    return parseLang(localStorage.getItem(LANG_STORAGE_KEY));
  } catch {
    return "es";
  }
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    /* Private mode can block storage. */
  }
}

type Copy = {
  merryFamily: string;
  start: string;
  language: string;
  turnPhone: string;
  turnPhoneDetail: string;
  intro: string;
  boardSize: string;
  quick: string;
  all: string;
  pairs: (count: number) => string;
  chooseWho: string;
  play: string;
  playing: (name: string) => string;
  change: string;
  board: string;
  faceDown: string;
  matchedCard: (name: string) => string;
  moves: (count: number) => string;
  boardClear: (moves: string, time: string) => string;
  result: string;
  merry: string;
  foundFamily: string;
  firstRecord: string;
  before: (moves: string, time: string) => string;
  best: (moves: string, time: string) => string;
  again: string;
  changePlayer: string;
  continue: string;
  partOf: (part: number) => string;
  partDone: (part: number) => string;
  nextPart: string;
  continuePart: (part: number) => string;
  install: string;
  installOk: string;
  pickRevealed: string;
  selectedCard: (name: string) => string;
  startOver: string;
  restartPart: string;
  restartAll: string;
  cancel: string;
};

const es: Copy = {
  merryFamily: "¡Feliz Navidad, familia! 🎄",
  start: "Empezar a jugar",
  language: "Idioma",
  turnPhone: "Gira el teléfono",
  turnPhoneDetail: "Finding Us se juega en vertical.",
  intro: "Escoge quién eres.",
  boardSize: "Tamaño del tablero",
  quick: "Rápido",
  all: "Todos",
  pairs: (count) => `${count} ${count === 1 ? "pareja" : "parejas"}`,
  chooseWho: "Elige tu persona",
  play: "Jugar",
  playing: (name) => `Juega: ${name}`,
  change: "Cambiar",
  board: "Tablero",
  faceDown: "Carta boca abajo",
  matchedCard: (name) => `${name}, pareja encontrada`,
  moves: (count) => `${count} ${count === 1 ? "movimiento" : "movimientos"}`,
  boardClear: (moves, time) => `Tablero completo en ${moves} y ${time}`,
  result: "Resultado",
  merry: "¡Feliz Navidad!",
  foundFamily: "Encontraste a toda la familia",
  firstRecord: "Tu primera marca",
  before: (moves, time) => `Antes: ${moves} · ${time}`,
  best: (moves, time) => `Tu mejor: ${moves} · ${time}`,
  again: "Jugar otra vez",
  changePlayer: "Cambiar jugador",
  continue: "Continuar",
  partOf: (part) => `Parte ${part} de 3`,
  partDone: (part) => `¡Parte ${part} completada!`,
  nextPart: "Siguiente parte",
  continuePart: (part) => `Continuar · Parte ${part}`,
  install: "Para instalarlo, toca Compartir y luego «Agregar a pantalla de inicio».",
  installOk: "Entendido",
  pickRevealed: "Primero escoge una tarjeta descubierta",
  selectedCard: (name) => `${name}, seleccionada`,
  startOver: "Empezar de nuevo",
  restartPart: "Reiniciar esta parte",
  restartAll: "Empezar todo de nuevo",
  cancel: "Cancelar",
};

const en: Copy = {
  merryFamily: "Merry Christmas, family! 🎄",
  start: "Start playing",
  language: "Language",
  turnPhone: "Turn your phone",
  turnPhoneDetail: "Finding Us is played upright.",
  intro: "Choose who you are.",
  boardSize: "Board size",
  quick: "Quick",
  all: "All",
  pairs: (count) => `${count} ${count === 1 ? "pair" : "pairs"}`,
  chooseWho: "Choose who you are",
  play: "Play",
  playing: (name) => `Playing: ${name}`,
  change: "Change",
  board: "Board",
  faceDown: "Face-down card",
  matchedCard: (name) => `${name}, pair found`,
  moves: (count) => `${count} ${count === 1 ? "move" : "moves"}`,
  boardClear: (moves, time) => `Board cleared in ${moves} and ${time}`,
  result: "Result",
  merry: "Merry Christmas!",
  foundFamily: "You found the whole family",
  firstRecord: "Your first record",
  before: (moves, time) => `Before: ${moves} · ${time}`,
  best: (moves, time) => `Your best: ${moves} · ${time}`,
  again: "Play again",
  changePlayer: "Change player",
  continue: "Continue",
  partOf: (part) => `Part ${part} of 3`,
  partDone: (part) => `Part ${part} complete!`,
  nextPart: "Next part",
  continuePart: (part) => `Continue · Part ${part}`,
  install: "To install it, tap Share, then “Add to Home Screen”.",
  installOk: "Got it",
  pickRevealed: "First pick a revealed card",
  selectedCard: (name) => `${name}, selected`,
  startOver: "Start over",
  restartPart: "Restart this part",
  restartAll: "Start the whole game over",
  cancel: "Cancel",
};

export function copy(lang: Lang): Copy {
  return lang === "en" ? en : es;
}
