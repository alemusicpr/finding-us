/**
 * Family roster for Finding Us.
 *
 * Each person has an id (the filename slug), the name shown on the card,
 * and an image under public/characters/. The color, ink, and mark draw the
 * fallback badge if the file is missing.
 *
 * To swap in a real photo or funny avatar, replace
 * public/characters/<id>.png (square, at least 512×512) or point `image`
 * at a new .png or .webp. See the README.
 */
export type Character = {
  id: string;
  name: string;
  image: string;
  /** Flat color used if the image fails to load. */
  color: string;
  /** Text color on that fallback. */
  ink: string;
  /** Short mark on the fallback, unique within the roster. */
  mark: string;
  /** Real portrait, as opposed to a generated placeholder badge. */
  portrait?: boolean;
};

export const characters: readonly Character[] = [
  { id: "victoria", name: "Victoria", image: "/characters/victoria.webp", color: "#E91E63", ink: "#FFFFFF", mark: "Vi", portrait: true },
  { id: "tulia", name: "Tulia", image: "/characters/tulia.webp", color: "#00E5FF", ink: "#08343A", mark: "Tu", portrait: true },
  { id: "ale", name: "Ale", image: "/characters/ale.webp", color: "#9B1C2E", ink: "#FFFFFF", mark: "Al", portrait: true },
  { id: "peggy", name: "Peggy", image: "/characters/peggy.webp", color: "#FFB300", ink: "#3E2723", mark: "Pe", portrait: true },
  { id: "julio", name: "Julio", image: "/characters/julio.webp", color: "#F4511E", ink: "#FFFFFF", mark: "Ju", portrait: true },
  { id: "danna", name: "Danna", image: "/characters/danna.webp", color: "#1565C0", ink: "#FFFFFF", mark: "Da", portrait: true },
  { id: "lauren", name: "Lauren", image: "/characters/lauren.webp", color: "#37474F", ink: "#FFFFFF", mark: "La", portrait: true },
  { id: "sam", name: "Sam", image: "/characters/sam.webp", color: "#1B8A3E", ink: "#FFFFFF", mark: "Sa", portrait: true },
  { id: "mickey", name: "Mickey", image: "/characters/mickey.webp", color: "#D32F2F", ink: "#FFFFFF", mark: "Mi", portrait: true },
  { id: "cookie", name: "Cookie", image: "/characters/cookie.webp", color: "#8D6E63", ink: "#FFFFFF", mark: "Co", portrait: true },
  { id: "bella", name: "Bella", image: "/characters/bella.webp", color: "#EC407A", ink: "#4A1030", mark: "Be", portrait: true },
  { id: "violet", name: "Violet", image: "/characters/violet.webp", color: "#1F6B45", ink: "#FFFFFF", mark: "Vt", portrait: true },
  { id: "delilah", name: "Delilah", image: "/characters/delilah.webp", color: "#00796B", ink: "#FFFFFF", mark: "De", portrait: true },
  { id: "santiago", name: "Santiago", image: "/characters/santiago.webp", color: "#00695C", ink: "#FFFFFF", mark: "St", portrait: true },
  { id: "claudia", name: "Claudia", image: "/characters/claudia.webp", color: "#AD1457", ink: "#FFFFFF", mark: "Cl", portrait: true },
  { id: "pedro", name: "Pedro", image: "/characters/pedro.webp", color: "#1A237E", ink: "#FFFFFF", mark: "Pd", portrait: true },
  { id: "stephany", name: "Stephany", image: "/characters/stephany.webp", color: "#C0CA33", ink: "#1B3300", mark: "Sy", portrait: true },
  { id: "mateo", name: "Mateo", image: "/characters/mateo.webp", color: "#039BE5", ink: "#FFFFFF", mark: "Ma", portrait: true },
  { id: "julio-mario", name: "Julio Mario", image: "/characters/julio-mario.webp", color: "#6D4C41", ink: "#FFFFFF", mark: "Jm", portrait: true },
  { id: "rudy", name: "Rudy", image: "/characters/rudy.webp", color: "#D81B60", ink: "#FFFFFF", mark: "Ru", portrait: true },
  { id: "camila", name: "Camila", image: "/characters/camila.webp", color: "#8E24AA", ink: "#FFFFFF", mark: "Ca", portrait: true },
  { id: "piedad", name: "Piedad", image: "/characters/piedad.webp", color: "#3949AB", ink: "#FFFFFF", mark: "Pi", portrait: true },
  { id: "german", name: "Germán", image: "/characters/german.webp", color: "#5D4037", ink: "#FFFFFF", mark: "Ge", portrait: true },
  { id: "thalia", name: "Thalia", image: "/characters/thalia.webp", color: "#00838F", ink: "#FFFFFF", mark: "Th", portrait: true },
  { id: "david", name: "David", image: "/characters/david.webp", color: "#558B2F", ink: "#FFFFFF", mark: "Dv", portrait: true },
  { id: "madeleine", name: "Madeleine", image: "/characters/madeleine.webp", color: "#FF8A65", ink: "#3E2723", mark: "Md", portrait: true },
  { id: "coco", name: "Coco", image: "/characters/coco.webp", color: "#4E342E", ink: "#FFFFFF", mark: "Cc", portrait: true },
  { id: "max", name: "Max", image: "/characters/max.webp", color: "#0277BD", ink: "#FFFFFF", mark: "Mx", portrait: true },
  { id: "isa", name: "Isa", image: "/characters/isa.webp?v=2", color: "#00838F", ink: "#FFFFFF", mark: "Is", portrait: true },
  { id: "tono", name: "Toño", image: "/characters/tono.webp", color: "#546E7A", ink: "#FFFFFF", mark: "To", portrait: true },
];

const byId = new Map(characters.map((character) => [character.id, character]));

export function getCharacter(id: string): Character {
  return (
    byId.get(id) ?? {
      id,
      name: id,
      image: "",
      color: "#9B1C2E",
      ink: "#FFFFFF",
      mark: "?",
    }
  );
}
