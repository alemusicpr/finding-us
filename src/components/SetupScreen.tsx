"use client";

import type { Character } from "@/data/characters";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import { Avatar } from "./Avatar";
import { LangToggle } from "./LangToggle";
import { Logo } from "./Logo";

type Props = {
  lang: Lang;
  onLang: (lang: Lang) => void;
  characters: readonly Character[];
  playerId: string | null;
  resumePart: number | null;
  showLanguages: boolean;
  title: string;
  logo: boolean;
  pickerColumns: 2 | 3;
  onPick: (id: string) => void;
  onStart: () => void;
};

export function SetupScreen({ lang, onLang, characters, playerId, resumePart, showLanguages, title, logo, pickerColumns, onPick, onStart }: Props) {
  const text = copy(lang);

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
          {showLanguages ? <LangToggle lang={lang} onChange={onLang} /> : <span />}
        </div>
        <h1 className="logo">
          {logo ? <Logo size="picker" /> : <span className="cover-wordmark cover-wordmark-small">{title}</span>}
        </h1>
        <p>{text.intro}</p>
      </header>

      <div className={pickerColumns === 2 ? "picker-grid cols-2" : "picker-grid solo-grid"} role="listbox" aria-label={text.chooseWho}>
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
          {resumePart ? text.continuePart(resumePart) : text.play}
        </button>
      </div>
    </form>
  );
}
