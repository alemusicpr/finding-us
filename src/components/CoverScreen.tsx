import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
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
};

export function CoverScreen({ lang, onLang, onStart, cover, showLanguages, title, tagline, logo }: Props) {
  const text = copy(lang);
  return (
    <section className="cover">
      {/* Decorative family illustration. The title is the heading beside it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cover-art" src={cover} alt="" />
      <div className="cover-scrim" />
      <header className="cover-copy safe-top">
        <h1 className="logo">
          {logo ? <Logo size="cover" /> : <span className="cover-wordmark">{title}</span>}
        </h1>
        <p>{tagline || text.merryFamily}</p>
      </header>
      <div className="cover-actions safe-bottom">
        {showLanguages ? (
          <div className="lang-pick" role="group" aria-label={text.language}>
            <button type="button" aria-pressed={lang === "es"} className={lang === "es" ? "on" : ""} onClick={() => onLang("es")}>
              🇪🇸 Español
            </button>
            <button type="button" aria-pressed={lang === "en"} className={lang === "en" ? "on" : ""} onClick={() => onLang("en")}>
              🇺🇸 English
            </button>
          </div>
        ) : null}
        <button type="button" className="play" onClick={onStart}>
          {text.start}
        </button>
      </div>
    </section>
  );
}
