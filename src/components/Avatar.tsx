"use client";

import { useState } from "react";
import type { Character } from "@/data/characters";

type Props = {
  character: Character;
  className?: string;
};

/**
 * Rounded-square tile. The portrait is drawn on top of a solid Christmas color
 * so a transparent PNG cutout sits on that color. Current art may still be opaque.
 */
export function Avatar({ character, className }: Props) {
  const [broken, setBroken] = useState(false);
  const tile = ["avatar-tile", className].filter(Boolean).join(" ");

  if (broken || !character.image) {
    return (
      <span className={`${tile} avatar-fallback`} style={{ background: character.color, color: character.ink }}>
        {character.mark}
      </span>
    );
  }

  return (
    <span className={tile} style={{ background: character.color }}>
      {/* The accessible name lives on the surrounding button or heading. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="avatar" src={character.image} alt="" draggable={false} onError={() => setBroken(true)} />
    </span>
  );
}
