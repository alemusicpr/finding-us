import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";

type Props = {
  lang: Lang;
  onChange: (lang: Lang) => void;
};

export function LangToggle({ lang, onChange }: Props) {
  const text = copy(lang);
  return (
    <div className="lang-toggle" role="group" aria-label={text.language}>
      <button type="button" aria-pressed={lang === "es"} className={lang === "es" ? "on" : ""} onClick={() => onChange("es")}>
        ES
      </button>
      <button type="button" aria-pressed={lang === "en"} className={lang === "en" ? "on" : ""} onClick={() => onChange("en")}>
        EN
      </button>
    </div>
  );
}
