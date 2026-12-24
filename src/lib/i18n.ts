export type Lang = "es" | "en";

export const LANG_STORAGE_KEY = "finding-us.lang";

export function parseLang(raw: string | null): Lang {
  return raw === "en" ? "en" : "es";
}

export function loadLang(key = LANG_STORAGE_KEY): Lang {
  try {
    return parseLang(localStorage.getItem(key));
  } catch {
    return "es";
  }
}

export function saveLang(lang: Lang, key = LANG_STORAGE_KEY) {
  try {
    localStorage.setItem(key, lang);
  } catch {
    /* Private mode can block storage. */
  }
}

type Copy = {
  merryFamily: string;
  start: string;
  startCover: string;
  language: string;
  languageTitle: string;
  languageTitleAlt: string;
  back: string;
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
  partOf: (part: number, total: number) => string;
  difficultyTitle: string;
  easy: string;
  medium: string;
  hard: string;
  easyDetail: string;
  mediumDetail: string;
  hardDetail: string;
  changeDifficulty: string;
  partDone: (part: number) => string;
  nextPart: string;
  continuePart: (part: number) => string;
  install: string;
  installOk: string;
  selectedCard: (name: string) => string;
  startOver: string;
  restartPart: string;
  restartAll: string;
  cancel: string;
  chooseLevelFirst: string;
  muteMusic: string;
  unmuteMusic: string;
  musicCredit: string;
};

const es: Copy = {
  merryFamily: "¡Feliz Navidad, familia! 🎄",
  start: "Empezar a jugar",
  startCover: "Comenzar",
  language: "Idioma",
  languageTitle: "¿En qué idioma quieres jugar?",
  languageTitleAlt: "Which language?",
  back: "Atrás",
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
  partOf: (part, total) => `Parte ${part} de ${total}`,
  difficultyTitle: "¿Qué tan difícil lo quieres?",
  easy: "Fácil",
  medium: "Mediano",
  hard: "Difícil",
  easyDetail: "Una carta de cada pareja ya destapada",
  mediumDetail: "3 partes, todas tapadas",
  hardDetail: "Las 30 parejas en un solo tablero",
  changeDifficulty: "Cambiar dificultad",
  partDone: (part) => `¡Parte ${part} completada!`,
  nextPart: "Siguiente parte",
  continuePart: (part) => `Continuar · Parte ${part}`,
  install: "Para instalarlo, toca Compartir y luego «Agregar a pantalla de inicio».",
  installOk: "Entendido",
  selectedCard: (name) => `${name}, seleccionada`,
  startOver: "Empezar de nuevo",
  restartPart: "Reiniciar esta parte",
  restartAll: "Empezar todo de nuevo",
  cancel: "Cancelar",
  chooseLevelFirst: "Escoge un nivel primero",
  muteMusic: "Silenciar música",
  unmuteMusic: "Activar música",
  musicCredit: "\"Jingle Bells\" by Kevin MacLeod (incompetech.com), CC BY 3.0",
};

const en: Copy = {
  merryFamily: "Merry Christmas, family! 🎄",
  start: "Start playing",
  startCover: "Start",
  language: "Language",
  languageTitle: "Which language?",
  languageTitleAlt: "¿En qué idioma quieres jugar?",
  back: "Back",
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
  partOf: (part, total) => `Part ${part} of ${total}`,
  difficultyTitle: "How hard do you want it?",
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  easyDetail: "One card of each pair already showing",
  mediumDetail: "3 parts, all hidden",
  hardDetail: "All 30 pairs on one board",
  changeDifficulty: "Change difficulty",
  partDone: (part) => `Part ${part} complete!`,
  nextPart: "Next part",
  continuePart: (part) => `Continue · Part ${part}`,
  install: "To install it, tap Share, then “Add to Home Screen”.",
  installOk: "Got it",
  selectedCard: (name) => `${name}, selected`,
  startOver: "Start over",
  restartPart: "Restart this part",
  restartAll: "Start the whole game over",
  cancel: "Cancel",
  chooseLevelFirst: "Choose a level first",
  muteMusic: "Mute music",
  unmuteMusic: "Unmute music",
  musicCredit: "\"Jingle Bells\" by Kevin MacLeod (incompetech.com), CC BY 3.0",
};

export function copy(lang: Lang): Copy {
  return lang === "en" ? en : es;
}
