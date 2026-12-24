"use client";

import { useState } from "react";
import type { Character } from "@/data/characters";
import { canBeginPlay, isPlayLevel, type PlayLevel } from "@/lib/begin";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import type { Difficulty } from "@/lib/run";
import { Avatar } from "./Avatar";
import { BackButton } from "./BackButton";
import { LangToggle } from "./LangToggle";
import { LevelPicks } from "./LevelPicks";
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
  /** Family play stays closed until a level from this visit is chosen. */
  requireLevel?: boolean;
  level?: Difficulty | null;
  onLevel?: (level: PlayLevel) => void;
  onBack?: () => void;
};

export function SetupScreen({
  lang,
  onLang,
  characters,
  playerId,
  resumePart,
  showLanguages,
  title,
  logo,
  pickerColumns,
  onPick,
  onStart,
  requireLevel = false,
  level = null,
  onLevel,
  onBack,
}: Props) {
  const text = copy(lang);
  const ready = canBeginPlay(requireLevel, playerId, level);
  const needsLevel = requireLevel && !isPlayLevel(level);
  const [askLevel, setAskLevel] = useState(false);

  return (
    <form
      className="solo"
      onSubmit={(event) => {
        event.preventDefault();
        if (!playerId) return;
        if (!ready) {
          setAskLevel(true);
          return;
        }
        onStart();
      }}
    >
      <header className="solo-hero safe-top">
        <div className="hero-tools">
          {onBack ? <BackButton label={text.back} onBack={onBack} /> : (
            <p className="holly" aria-hidden="true">
              🎄 ✨ 🎄
            </p>
          )}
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
        {needsLevel ? (
          <LevelPicks
            lang={lang}
            difficulty={level}
            nudge={askLevel}
            onDifficulty={(next) => {
              setAskLevel(false);
              onLevel?.(next);
            }}
          />
        ) : null}
        {askLevel && needsLevel ? (
          <p className="level-hint" role="status">
            {text.chooseLevelFirst}
          </p>
        ) : null}
        <button type="submit" className={`play${requireLevel && !ready ? " is-waiting" : ""}`} disabled={!playerId}>
          {resumePart ? text.continuePart(resumePart) : text.play}
        </button>
      </div>
    </form>
  );
}
