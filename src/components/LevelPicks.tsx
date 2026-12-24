import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import type { PlayLevel } from "@/lib/begin";
import type { Difficulty } from "@/lib/run";

const LEVELS: { id: PlayLevel; tone: string }[] = [
  { id: "easy", tone: "easy" },
  { id: "medium", tone: "medium" },
  { id: "hard", tone: "hard" },
];

type Props = {
  lang: Lang;
  difficulty: Difficulty | null;
  nudge?: boolean;
  onDifficulty: (level: PlayLevel) => void;
};

export function LevelPicks({ lang, difficulty, nudge = false, onDifficulty }: Props) {
  const text = copy(lang);
  const levelName = { easy: text.easy, medium: text.medium, hard: text.hard };
  return (
    <div className={`cover-diffs${nudge ? " is-nudge" : ""}`} role="group" aria-label={text.difficultyTitle}>
      {LEVELS.map((level) => {
        const on = difficulty === level.id;
        return (
          <button
            key={level.id}
            type="button"
            className={`cover-diff cover-diff-${level.tone}${on ? " is-on" : ""}`}
            aria-pressed={on}
            onClick={() => onDifficulty(level.id)}
          >
            {levelName[level.id]}
            {on ? (
              <span className="diff-check" aria-hidden="true">
                ✓
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
