import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import type { Difficulty } from "@/lib/run";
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
  onDifficulty?: (difficulty: Difficulty) => void;
};

const COVER_LEVELS: { id: Exclude<Difficulty, "single">; tone: string }[] = [
  { id: "easy", tone: "easy" },
  { id: "medium", tone: "medium" },
  { id: "hard", tone: "hard" },
];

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
}: Props) {
  const text = copy(lang);
  const levelName = { easy: text.easy, medium: text.medium, hard: text.hard };
  return (
    <section className="cover">
      {/* Decorative family illustration. The title is the heading beside it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cover-art" src={cover} alt="" />
      <div className="cover-scrim" />
      <header className="cover-copy safe-top">
        {showLanguages ? (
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
        {difficulties ? (
          <div className="cover-diffs" role="group" aria-label={text.difficultyTitle}>
            {COVER_LEVELS.map((level) => (
              <button
                key={level.id}
                type="button"
                className={`cover-diff cover-diff-${level.tone}${difficulty === level.id ? " is-on" : ""}`}
                aria-pressed={difficulty === level.id}
                onClick={() => onDifficulty?.(level.id)}
              >
                {levelName[level.id]}
              </button>
            ))}
          </div>
        ) : null}
        <button type="button" className="play" onClick={onStart}>
          {text.start}
        </button>
      </div>
    </section>
  );
}
