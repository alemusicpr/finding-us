/**
 * Family roster for Finding Us.
 *
 * Each person has an id (the filename slug), the name shown on the card,
 * and an image under public/characters/. The color is the solid tile behind
 * the portrait. Transparent PNG cutouts are drawn on top of that color.
 * Ink and mark draw the fallback badge if the file is missing.
 *
 * To swap in a real photo or funny avatar, replace
 * public/characters/<id>.png (square, at least 512×512) or point `image`
 * at a new .png or .webp. See the README.
 */

/** Solid Christmas tiles. Portraits alternate so neighboring cards differ. */
const TILES = [
  { color: "#D7263D", ink: "#FFFFFF" },
  { color: "#1B9E4B", ink: "#FFFFFF" },
  { color: "#F4C430", ink: "#0B3D2E" },
] as const;

export type Character = {
  id: string;
  name: string;
  image: string;
  /** Solid tile behind the portrait. */
  color: string;
  /** Text color on that fallback. */
  ink: string;
  /** Short mark on the fallback, unique within the roster. */
  mark: string;
  /** Real portrait, as opposed to a generated placeholder badge. */
  portrait?: boolean;
};

const roster = [
  { id: "victoria", name: "Victoria", image: "/characters/victoria.webp", mark: "Vi" },
  { id: "tulia", name: "Tulia", image: "/characters/tulia.webp", mark: "Tu" },
  { id: "ale", name: "Ale", image: "/characters/ale.webp", mark: "Al" },
  { id: "peggy", name: "Peggy", image: "/characters/peggy.webp", mark: "Pe" },
  { id: "julio", name: "Julio", image: "/characters/julio.webp", mark: "Ju" },
  { id: "danna", name: "Danna", image: "/characters/danna.webp", mark: "Da" },
  { id: "lauren", name: "Lauren", image: "/characters/lauren.webp", mark: "La" },
  { id: "sam", name: "Sam", image: "/characters/sam.webp", mark: "Sa" },
  { id: "mickey", name: "Mickey", image: "/characters/mickey.webp", mark: "Mi" },
  { id: "cookie", name: "Cookie", image: "/characters/cookie.webp", mark: "Co" },
  { id: "bella", name: "Bella", image: "/characters/bella.webp", mark: "Be" },
  { id: "violet", name: "Violet", image: "/characters/violet.webp", mark: "Vt" },
  { id: "delilah", name: "Delilah", image: "/characters/delilah.webp", mark: "De" },
  { id: "santiago", name: "Santiago", image: "/characters/santiago.webp", mark: "St" },
  { id: "claudia", name: "Claudia", image: "/characters/claudia.webp", mark: "Cl" },
  { id: "pedro", name: "Pedro", image: "/characters/pedro.webp", mark: "Pd" },
  { id: "stephany", name: "Stephany", image: "/characters/stephany.webp", mark: "Sy" },
  { id: "mateo", name: "Mateo", image: "/characters/mateo.webp", mark: "Ma" },
  { id: "julio-mario", name: "Julio Mario", image: "/characters/julio-mario.webp", mark: "Jm" },
  { id: "rudy", name: "Rudy", image: "/characters/rudy.webp", mark: "Ru" },
  { id: "camila", name: "Camila", image: "/characters/camila.webp", mark: "Ca" },
  { id: "piedad", name: "Piedad", image: "/characters/piedad.webp", mark: "Pi" },
  { id: "german", name: "Germán", image: "/characters/german.webp", mark: "Ge" },
  { id: "thalia", name: "Thalia", image: "/characters/thalia.webp", mark: "Th" },
  { id: "david", name: "David", image: "/characters/david.webp", mark: "Dv" },
  { id: "madeleine", name: "Madeleine", image: "/characters/madeleine.webp", mark: "Md" },
  { id: "coco", name: "Coco", image: "/characters/coco.webp", mark: "Cc" },
  { id: "max", name: "Max", image: "/characters/max.webp", mark: "Mx" },
  { id: "isa", name: "Isa", image: "/characters/isa.webp", mark: "Is" },
  { id: "tono", name: "Toño", image: "/characters/tono.webp", mark: "To" },
] as const;

export const characters: readonly Character[] = roster.map((person, index) => {
  const tile = TILES[index % TILES.length]!;
  return { ...person, image: `${person.image}?v=3`, color: tile.color, ink: tile.ink, portrait: true };
});

const byId = new Map(characters.map((character) => [character.id, character]));

export function getCharacter(id: string): Character {
  return (
    byId.get(id) ?? {
      id,
      name: id,
      image: "",
      color: "#D7263D",
      ink: "#FFFFFF",
      mark: "?",
    }
  );
}
