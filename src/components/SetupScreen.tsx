"use client";

import { characters } from "@/data/characters";
import { pairCount, type Mode } from "@/lib/game";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import { Avatar } from "./Avatar";
import { LangToggle } from "./LangToggle";

type Props = {
  lang: Lang;
  onLang: (lang: Lang) => void;
  playerId: string | null;
  mode: Mode;
  onPick: (id: string) => void;
  onMode: (mode: Mode) => void;
  onStart: () => void;
};

export function SetupScreen({ lang, onLang, playerId, mode, onPick, onMode, onStart }: Props) {
  const text = copy(lang);
  const rapido = pairCount("rapido");
  const todos = pairCount("todos");

  return (
    <form
      className="solo"
      onSubmit={(event) => {
        event.preventDefault();
        if (playerId) onStart();
      }}
    >
      <header className="solo-hero safe-top">
        <div className="hero-tools">
          <p className="holly" aria-hidden="true">
            🎄 ✨ 🎄
          </p>
          <LangToggle lang={lang} onChange={onLang} />
        </div>
        <h1>Finding Us</h1>
        <p>{text.intro}</p>
      </header>

      <div className="mode-row" role="radiogroup" aria-label={text.boardSize}>
        <button
          type="button"
          role="radio"
          aria-checked={mode === "rapido"}
          className={`mode${mode === "rapido" ? " on" : ""}`}
          onClick={() => onMode("rapido")}
        >
          <span className="mode-title">{text.quick}</span>
          <span className="mode-detail">
            {text.pairs(rapido)}
            {rapido === 8 ? " · 4×4" : ""}
          </span>
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={mode === "todos"}
          className={`mode${mode === "todos" ? " on" : ""}`}
          onClick={() => onMode("todos")}
        >
          <span className="mode-title">{text.all}</span>
          <span className="mode-detail">{text.pairs(todos)}</span>
        </button>
      </div>

      <div className="picker-grid solo-grid" role="listbox" aria-label={text.chooseWho}>
        {characters.map((character) => {
          const selected = playerId === character.id;
          return (
            <button
              key={character.id}
              type="button"
              role="option"
              aria-selected={selected}
              className={`pick${selected ? " on" : ""}`}
              data-character={character.id}
              aria-label={character.name}
              onClick={() => onPick(character.id)}
            >
              <Avatar character={character} />
              <span className="pick-name">{character.name}</span>
            </button>
          );
        })}
      </div>

      <div className="solo-actions safe-bottom">
        <button type="submit" className="play" disabled={!playerId}>
          {text.play}
        </button>
      </div>
    </form>
  );
}
