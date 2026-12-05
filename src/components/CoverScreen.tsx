import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";

type Props = {
  lang: Lang;
  onLang: (lang: Lang) => void;
  onStart: () => void;
};

export function CoverScreen({ lang, onLang, onStart }: Props) {
  const text = copy(lang);
  return (
    <section className="cover">
      {/* Decorative family illustration. The title is the heading beside it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cover-art" src="/cover.webp" alt="" />
      <div className="cover-scrim" />
      <header className="cover-copy safe-top">
        <h1 className="logo">
          <span className="logo-letter">
            F<i className="santa-hat" aria-hidden="true" />
          </span>
          inding Us
        </h1>
        <p>{text.merryFamily}</p>
      </header>
      <div className="cover-actions safe-bottom">
        <div className="lang-pick" role="group" aria-label={text.language}>
          <button type="button" aria-pressed={lang === "es"} className={lang === "es" ? "on" : ""} onClick={() => onLang("es")}>
            🇪🇸 Español
          </button>
          <button type="button" aria-pressed={lang === "en"} className={lang === "en" ? "on" : ""} onClick={() => onLang("en")}>
            🇺🇸 English
          </button>
        </div>
        <button type="button" className="play" onClick={onStart}>
          {text.start}
        </button>
      </div>
    </section>
  );
}
