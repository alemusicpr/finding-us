"use client";

import type { Character } from "@/data/characters";
import { Avatar } from "./Avatar";

const CONFETTI = [
  { x: "8%", delay: "0s", color: "#D7263D", rot: "-18deg" },
  { x: "18%", delay: "0.12s", color: "#F4C430", rot: "24deg" },
  { x: "28%", delay: "0.04s", color: "#FFFFFF", rot: "-8deg" },
  { x: "40%", delay: "0.2s", color: "#1B9E4B", rot: "16deg" },
  { x: "52%", delay: "0.08s", color: "#E63946", rot: "-22deg" },
  { x: "63%", delay: "0.16s", color: "#FFD54F", rot: "12deg" },
  { x: "74%", delay: "0.02s", color: "#FFF8F0", rot: "-14deg" },
  { x: "86%", delay: "0.18s", color: "#2BB673", rot: "20deg" },
  { x: "14%", delay: "0.28s", color: "#F4C430", rot: "8deg" },
  { x: "34%", delay: "0.22s", color: "#D7263D", rot: "-28deg" },
  { x: "58%", delay: "0.3s", color: "#FFD54F", rot: "18deg" },
  { x: "78%", delay: "0.1s", color: "#FFFFFF", rot: "-12deg" },
  { x: "22%", delay: "0.36s", color: "#1B9E4B", rot: "30deg" },
  { x: "46%", delay: "0.26s", color: "#E63946", rot: "-6deg" },
  { x: "70%", delay: "0.34s", color: "#2BB673", rot: "14deg" },
  { x: "92%", delay: "0.14s", color: "#F4C430", rot: "-20deg" },
];

type Props = {
  character: Character;
  message: string;
  continueLabel: string;
  onDismiss: () => void;
};

export function MatchCelebration({ character, message, continueLabel, onDismiss }: Props) {
  return (
    <div className="celebrate" role="dialog" aria-label={`${character.name}. ${message}`}>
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
        <button type="button" className="continue-btn" onClick={onDismiss}>
          {continueLabel}
        </button>
      </span>
    </div>
  );
}
