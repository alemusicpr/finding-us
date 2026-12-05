const FAMILY_MESSAGES = [
  "¡{player}, te quiero mucho! 💜",
  "{player}, eres lo más lindo de esta familia",
  "Gracias por encontrarme, {player} 🥰",
  "Un abrazo gigante para ti, {player}",
  "{player}, me haces muy feliz",
  "Qué suerte tenerte, {player} 💛",
  "{player}, siempre estoy pensando en ti",
  "Eres mi persona favorita, {player}",
  "{player}, contigo todo es mejor",
  "Te mando un beso enorme, {player}",
  "{player}, esta familia brilla por ti",
  "Me alegra tanto verte, {player} ✨",
  "{player}, gracias por jugar conmigo",
  "Un corazón solo para ti, {player} 💖",
  "{player}, eres un sol",
  "Te quiero hasta el cielo, {player} 🌙",
  "{player}, nunca dejes de sonreír",
  "Qué bonito es encontrarte, {player}",
  "{player}, aquí está mi cariño",
  "Para ti, {player}, todo mi amor 💗",
  "{player}, me haces sentir en casa",
  "Un achuchón de los grandes, {player}",
] as const;

const DOG_MESSAGES = [
  "¡Guau guau! Te quiero, {player} 🐶",
  "{player}, muevo la cola por ti",
  "{player}, eres mi humano favorito 🐾",
  "Un lametón enorme para ti, {player} 🐶",
  "¡Guau, {player}! Qué bien me encontraste",
] as const;

const DRAGON_MESSAGES = [
  "{player}, este dragoncito te quiere 🦎",
  "¡Hola, {player}! Cookie te manda calor de sol",
  "{player}, un dragón barbudo muy enamorado de ti 💛",
  "Gracias por encontrarme, {player}. Qué rico tu cariño",
] as const;

const SELF_MESSAGES = [
  "¡{player}, te encontraste! Qué maravilla eres 💜",
  "{player}, quererte también es un match",
  "¡Hola, yo! {player}, te mereces este cariño",
  "{player}, encontrarte a ti también cuenta 💖",
  "Eres suficiente, {player}. Y muy querido",
] as const;

const DOGS = new Set(["mickey", "coco", "max", "bella"]);

export function messagePool(characterId: string, playerId: string): readonly string[] {
  if (characterId === playerId) return SELF_MESSAGES;
  if (DOG_IDS_HAS(characterId)) return DOG_MESSAGES;
  if (characterId === "cookie") return DRAGON_MESSAGES;
  return FAMILY_MESSAGES;
}

function DOG_IDS_HAS(id: string): boolean {
  return DOGS.has(id);
}

export function fillMessage(template: string, playerName: string): string {
  return template.split("{player}").join(playerName);
}

/** Picks a line that has not been used yet in this game. Falls back to the pool if every line was shown. */
export function pickMessage(pool: readonly string[], used: readonly string[], rng: () => number = Math.random): string {
  const fresh = pool.filter((line) => !used.includes(line));
  const choices = fresh.length > 0 ? fresh : pool;
  const index = Math.min(choices.length - 1, Math.floor(rng() * choices.length));
  return choices[index] ?? pool[0] ?? "";
}
