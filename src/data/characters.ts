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
};

export const characters: readonly Character[] = [
  { id: "victoria", name: "Victoria", image: "/characters/victoria.webp", color: "#E91E63", ink: "#FFFFFF", mark: "Vi" },
  { id: "tulia", name: "Tulia", image: "/characters/tulia.webp", color: "#00E5FF", ink: "#08343A", mark: "Tu" },
  { id: "ale", name: "Ale", image: "/characters/ale.webp", color: "#8A2BE2", ink: "#FFFFFF", mark: "Al" },
  { id: "peggy", name: "Peggy", image: "/characters/peggy.png", color: "#FFB300", ink: "#3E2723", mark: "Pe" },
  { id: "julio", name: "Julio", image: "/characters/julio.png", color: "#F4511E", ink: "#FFFFFF", mark: "Ju" },
  { id: "danna", name: "Danna", image: "/characters/danna.png", color: "#1565C0", ink: "#FFFFFF", mark: "Da" },
  { id: "lauren", name: "Lauren", image: "/characters/lauren.png", color: "#37474F", ink: "#FFFFFF", mark: "La" },
  { id: "sam", name: "Sam", image: "/characters/sam.png", color: "#1B8A3E", ink: "#FFFFFF", mark: "Sa" },
  { id: "mickey", name: "Mickey", image: "/characters/mickey.png", color: "#D32F2F", ink: "#FFFFFF", mark: "Mi" },
  { id: "cookie", name: "Cookie", image: "/characters/cookie.png", color: "#8D6E63", ink: "#FFFFFF", mark: "Co" },
  { id: "bella", name: "Bella", image: "/characters/bella.png", color: "#EC407A", ink: "#4A1030", mark: "Be" },
  { id: "violet", name: "Violet", image: "/characters/violet.webp", color: "#7E57C2", ink: "#FFFFFF", mark: "Vt" },
  { id: "delilah", name: "Delilah", image: "/characters/delilah.webp", color: "#00796B", ink: "#FFFFFF", mark: "De" },
];

const byId = new Map(characters.map((character) => [character.id, character]));

export function getCharacter(id: string): Character {
  return (
    byId.get(id) ?? {
      id,
      name: id,
      image: "",
      color: "#8A2BE2",
      ink: "#FFFFFF",
      mark: "?",
    }
  );
}
