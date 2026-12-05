"use client";

import { useState, type CSSProperties } from "react";
import type { Character } from "@/data/characters";

type Props = {
  character: Character;
  faceUp: boolean;
  matched: boolean;
  owner: number;
  tilt: number;
  disabled: boolean;
  onFlip: () => void;
};

export function Card({ character, faceUp, matched, owner, tilt, disabled, onFlip }: Props) {
  const [broken, setBroken] = useState(false);
  const label = faceUp
    ? matched
      ? `${character.name}, pareja encontrada`
      : character.name
    : "Carta boca abajo";

  return (
    <button
      type="button"
      className={`card-btn${faceUp ? " is-up" : ""}`}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
      onClick={() => {
        if (!disabled) onFlip();
      }}
      aria-label={label}
      data-character={character.id}
      data-testid="card"
    >
      <span className={`inner${owner >= 0 ? ` own-${owner}` : ""}`}>
        <span className="face back" aria-hidden="true">
          ?
        </span>
        <span className="face front">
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
            <span className="name-tag top">{character.name}</span>
            <span className="name-tag bottom">{character.name}</span>
          </span>
        </span>
      </span>
    </button>
  );
}
