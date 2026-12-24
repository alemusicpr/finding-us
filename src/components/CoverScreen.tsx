"use client";

import { useState } from "react";
import { canLeaveCover, type PlayLevel } from "@/lib/begin";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import type { Difficulty } from "@/lib/run";
import { LevelPicks } from "./LevelPicks";
import { Logo } from "./Logo";

type Props = {
  lang: Lang;
  onLang: (lang: Lang) => void;
  onStart: () => void;
  cover: string;
  showLanguages: boolean;
  title: string;
  tagline: string;
  logo: boolean;
  /** Family cover offers Easy, Medium, and Hard in the snow. */
  difficulties?: boolean;
  difficulty?: Difficulty | null;
  onDifficulty?: (difficulty: PlayLevel) => void;
  /** Family cover credits the background music. */
  showMusicCredit?: boolean;
  /** Family cover is only the start button. Language and level come on the next screens. */
  simpleStart?: boolean;
};

export function CoverScreen({
  lang,
  onLang,
  onStart,
  cover,
  showLanguages,
  title,
  tagline,
  logo,
  difficulties = false,
  difficulty = null,
  onDifficulty,
  showMusicCredit = false,
  simpleStart = false,
}: Props) {
  const text = copy(lang);
  const ready = simpleStart || canLeaveCover(difficulties, difficulty);
  const [askLevel, setAskLevel] = useState(false);

  function chooseLevel(level: PlayLevel) {
    setAskLevel(false);
    onDifficulty?.(level);
  }

  function pressStart() {
    if (!ready) {
      setAskLevel(true);
      return;
    }
    onStart();
  }

  return (
    <section className="cover">
      {/* Decorative family illustration. The title is the heading beside it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cover-art" src={cover} alt="" />
      <div className="cover-scrim" />
      <header className="cover-copy safe-top">
        {showLanguages && !simpleStart ? (
          <div className="lang-pick cover-lang" role="group" aria-label={text.language}>
            <button type="button" aria-pressed={lang === "es"} className={lang === "es" ? "on" : ""} onClick={() => onLang("es")}>
              🇪🇸 Español
            </button>
            <button type="button" aria-pressed={lang === "en"} className={lang === "en" ? "on" : ""} onClick={() => onLang("en")}>
              🇺🇸 English
            </button>
          </div>
        ) : null}
        <h1 className="logo">
          {logo ? <Logo size="cover" /> : <span className="cover-wordmark">{title}</span>}
        </h1>
        <p>{tagline || text.merryFamily}</p>
      </header>
      <div className="cover-actions safe-bottom">
        {difficulties && !simpleStart ? (
          <LevelPicks lang={lang} difficulty={difficulty} nudge={askLevel && !ready} onDifficulty={chooseLevel} />
        ) : null}
        <button type="button" className={`play${ready ? "" : " is-waiting"}`} onClick={pressStart}>
          {simpleStart ? copy("es").startCover : text.start}
        </button>
        {showMusicCredit || (askLevel && !ready && !simpleStart) ? (
          <p className={`cover-note${askLevel && !ready ? " is-hint" : ""}`} role={askLevel && !ready ? "status" : undefined}>
            {askLevel && !ready ? text.chooseLevelFirst : text.musicCredit}
          </p>
        ) : null}
      </div>
    </section>
  );
}
