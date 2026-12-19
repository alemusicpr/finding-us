import { characters, friendCharacters, type Character } from "./characters";
import type { Lang } from "@/lib/i18n";

export type GameStorage = {
  player: string;
  bests: string;
  runs: string;
  lang: string;
  install: string;
};

export type GameConfig = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  /** When this list has one language, the language controls stay hidden. */
  languages: readonly Lang[];
  characters: readonly Character[];
  cover: string;
  /** Wordmark image on the cover. A text title is used when this is empty. */
  logo: boolean;
  /** Family game offers Easy, Medium, and Hard. A single-board game does not. */
  difficulties: boolean;
  /** Player picker columns. The family game stays at 3. */
  pickerColumns: 2 | 3;
  storage: GameStorage;
  manifest: string;
  serviceWorker: string;
  scope: string;
  shell: readonly string[];
};

const ICONS = [
  "/apple-touch-icon.png?v=13",
  "/favicon-32.png?v=13",
  "/icons/icon-192.png?v=13",
  "/icons/icon-512.png?v=13",
  "/icons/icon-512-maskable.png?v=13",
  "/icons/icon-1024.png?v=13",
];

export const familyGame: GameConfig = {
  id: "family",
  title: "Finding Us",
  tagline: "",
  description: "El juego de memoria de Navidad de nuestra familia.",
  languages: ["es", "en"],
  characters,
  cover: "/cover.webp?v=17",
  logo: true,
  difficulties: true,
  pickerColumns: 3,
  storage: {
    player: "finding-us.player",
    bests: "finding-us.bests",
    runs: "finding-us.runs",
    lang: "finding-us.lang",
    install: "finding-us-install-hint",
  },
  manifest: "/manifest.webmanifest",
  serviceWorker: "/sw.js",
  scope: "/",
  shell: ["/", "/manifest.webmanifest", "/cover.webp?v=17", "/logo.webp", "/audio/jingle-bells.mp3", ...ICONS, ...characters.map((character) => character.image)],
};

export const friendsGame: GameConfig = {
  id: "friends",
  title: "Victoria's Friends",
  tagline: "A Christmas memory game.",
  description: "Victoria's Friends, a Christmas memory game.",
  languages: ["en"],
  characters: friendCharacters,
  cover: "/victorias-friends/cover.webp?v=3",
  logo: false,
  difficulties: false,
  pickerColumns: 2,
  storage: {
    player: "victorias-friends.player",
    bests: "victorias-friends.bests",
    runs: "victorias-friends.runs",
    lang: "victorias-friends.lang",
    install: "victorias-friends-install-hint",
  },
  manifest: "/victorias-friends/manifest.webmanifest",
  serviceWorker: "/sw-victorias-friends.js",
  scope: "/victorias-friends",
  shell: [
    "/victorias-friends",
    "/victorias-friends/manifest.webmanifest",
    "/victorias-friends/cover.webp?v=3",
    "/audio/jingle-bells.mp3",
    ...ICONS,
    ...friendCharacters.map((character) => character.image),
  ],
};
