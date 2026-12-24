"use client";

import { useState, type CSSProperties } from "react";
import type { Character } from "@/data/characters";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";

type Props = {
  character: Character;
  faceUp: boolean;
  matched: boolean;
  selected?: boolean;
  tilt: number;
  disabled: boolean;
  lang: Lang;
  onFlip: () => void;
};

export function Card({ character, faceUp, matched, selected = false, tilt, disabled, lang, onFlip }: Props) {
  const [broken, setBroken] = useState(false);
  const text = copy(lang);
  const label = faceUp
    ? matched
      ? text.matchedCard(character.name)
      : selected
        ? text.selectedCard(character.name)
        : character.name
    : text.faceDown;

  return (
    <button
      type="button"
      className={`card-btn${faceUp ? " is-up" : ""}${selected ? " is-selected" : ""}`}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
      onClick={() => {
        if (!disabled) onFlip();
      }}
      aria-label={label}
      data-character={character.id}
      data-testid="card"
    >
      <span className={`inner${matched ? " matched" : ""}`}>
        <span className="face back" aria-hidden="true">
          <span className="ribbon ribbon-v" />
          <span className="ribbon ribbon-h" />
          <span className="bow">
            <span className="bow-loop left" />
            <span className="bow-loop right" />
          </span>
        </span>
        <span className="face front" style={{ background: character.color }}>
          <span className="clip">
            {broken || !character.image ? (
              <span className="fallback" style={{ background: character.color, color: character.ink }}>
                {character.mark}
              </span>
            ) : (
              // Portrait art is decorative; the button name is the accessible label.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={character.image} alt="" draggable={false} onError={() => setBroken(true)} />
            )}
            <span className="name-tag bottom">{character.name}</span>
          </span>
        </span>
      </span>
    </button>
  );
}
