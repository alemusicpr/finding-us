"use client";

import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import type { Difficulty } from "@/lib/run";
import { LangToggle } from "./LangToggle";
import { Logo } from "./Logo";

type Props = {
  lang: Lang;
  onLang: (lang: Lang) => void;
  onChoose: (difficulty: Difficulty) => void;
  onBack: () => void;
};

const LEVELS: { id: Exclude<Difficulty, "single">; tone: string }[] = [
  { id: "easy", tone: "easy" },
  { id: "medium", tone: "medium" },
  { id: "hard", tone: "hard" },
];

export function DifficultyScreen({ lang, onLang, onChoose, onBack }: Props) {
  const text = copy(lang);
  const detail = {
    easy: text.easyDetail,
    medium: text.mediumDetail,
    hard: text.hardDetail,
  };
  const name = { easy: text.easy, medium: text.medium, hard: text.hard };

  return (
    <div className="solo difficulty">
      <header className="solo-hero safe-top">
        <div className="hero-tools">
          <p className="holly" aria-hidden="true">
            🎄 ✨ 🎄
          </p>
          <LangToggle lang={lang} onChange={onLang} />
        </div>
        <h1 className="logo">
          <Logo size="picker" />
        </h1>
        <p>{text.difficultyTitle}</p>
      </header>
      <div className="diff-list" role="group" aria-label={text.difficultyTitle}>
        {LEVELS.map((level) => (
          <button key={level.id} type="button" className={`diff diff-${level.tone}`} onClick={() => onChoose(level.id)}>
            <span className="diff-name">{name[level.id]}</span>
            <span className="diff-note">{detail[level.id]}</span>
          </button>
        ))}
      </div>
      <div className="solo-actions safe-bottom">
        <button type="button" className="text-button" onClick={onBack}>
          {text.change}
        </button>
      </div>
    </div>
  );
}
