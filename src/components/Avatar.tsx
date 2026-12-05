"use client";

import { useState } from "react";
import type { Character } from "@/data/characters";

type Props = {
  character: Character;
  className?: string;
};

/** Square portrait. Real photos replace the file and still crop with object-fit: cover. */
export function Avatar({ character, className }: Props) {
  const [broken, setBroken] = useState(false);
  const classes = ["avatar", className].filter(Boolean).join(" ");

  if (broken || !character.image) {
    return (
      <span className={`${classes} avatar-fallback`} style={{ background: character.color, color: character.ink }}>
        {character.mark}
      </span>
    );
  }

  return (
    // The accessible name lives on the surrounding button or heading.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={classes}
      src={character.image}
      alt=""
      draggable={false}
      onError={() => setBroken(true)}
    />
  );
}
