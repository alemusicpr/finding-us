"use client";

import type { Character } from "@/data/characters";
import { Avatar } from "./Avatar";

const CONFETTI = [
  { x: "8%", delay: "0s", color: "#ff1493", rot: "-18deg" },
  { x: "18%", delay: "0.12s", color: "#00ffff", rot: "24deg" },
  { x: "28%", delay: "0.04s", color: "#ffe14a", rot: "-8deg" },
  { x: "40%", delay: "0.2s", color: "#8a2be2", rot: "16deg" },
  { x: "52%", delay: "0.08s", color: "#ff1493", rot: "-22deg" },
  { x: "63%", delay: "0.16s", color: "#00ffff", rot: "12deg" },
  { x: "74%", delay: "0.02s", color: "#ffe14a", rot: "-14deg" },
  { x: "86%", delay: "0.18s", color: "#ffffff", rot: "20deg" },
  { x: "14%", delay: "0.28s", color: "#8a2be2", rot: "8deg" },
  { x: "34%", delay: "0.22s", color: "#ff1493", rot: "-28deg" },
  { x: "58%", delay: "0.3s", color: "#ffe14a", rot: "18deg" },
  { x: "78%", delay: "0.1s", color: "#00ffff", rot: "-12deg" },
  { x: "22%", delay: "0.36s", color: "#ffffff", rot: "30deg" },
  { x: "46%", delay: "0.26s", color: "#ff1493", rot: "-6deg" },
  { x: "70%", delay: "0.34s", color: "#8a2be2", rot: "14deg" },
  { x: "92%", delay: "0.14s", color: "#ffe14a", rot: "-20deg" },
];

type Props = {
  character: Character;
  message: string;
  onDismiss: () => void;
};

export function MatchCelebration({ character, message, onDismiss }: Props) {
  return (
    <button type="button" className="celebrate" onClick={onDismiss} aria-label={`${character.name}. ${message}`}>
      <span className="rays" aria-hidden="true" />
      <span className="burst-glow" aria-hidden="true" />
      <span className="confetti" aria-hidden="true">
        {CONFETTI.map((piece, index) => (
          <i
            key={index}
            style={{
              left: piece.x,
              animationDelay: piece.delay,
              background: piece.color,
              ["--rot" as string]: piece.rot,
            }}
          />
        ))}
      </span>
      <span className="celebrate-pop">
        <Avatar character={character} className="celebrate-avatar" />
        <strong className="celebrate-title">{character.name}</strong>
        <span className="speech">{message}</span>
      </span>
    </button>
  );
}
