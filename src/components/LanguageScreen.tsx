"use client";

import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import { BackButton } from "./BackButton";
import { Logo } from "./Logo";

type Props = {
  lang: Lang;
  onChoose: (lang: Lang) => void;
  onBack: () => void;
};

export function LanguageScreen({ lang, onChoose, onBack }: Props) {
  const text = copy(lang);
  return (
    <div className="solo language-screen">
      <header className="solo-hero safe-top">
        <div className="hero-tools">
          <BackButton label={text.back} onBack={onBack} />
          <span />
        </div>
        <h1 className="logo">
          <Logo size="picker" />
        </h1>
        <p className="language-question">{text.languageTitle}</p>
        <p className="language-question-alt">{text.languageTitleAlt}</p>
      </header>
      <div className="language-choices" role="group" aria-label={text.language}>
        <button type="button" className="language-choice" onClick={() => onChoose("es")}>
          Español
        </button>
        <button type="button" className="language-choice language-choice-en" onClick={() => onChoose("en")}>
          English
        </button>
      </div>
    </div>
  );
}
