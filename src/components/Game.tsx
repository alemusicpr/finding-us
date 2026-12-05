"use client";

import { useState } from "react";
import { randomSeed, type Mode } from "@/lib/game";
import { PlayScreen } from "./PlayScreen";
import { SetupScreen } from "./SetupScreen";

export function Game() {
  const [names, setNames] = useState<[string, string]>(["Jugador 1", "Jugador 2"]);
  const [mode, setMode] = useState<Mode>("rapido");
  const [seed, setSeed] = useState<number | null>(null);

  return (
    <div className="phone">
      <div className="rotate-guard" role="status">
        <p className="guard-title">Gira el teléfono</p>
        <p>Finding Us se juega en vertical, acostado en la mesa.</p>
      </div>
      {seed === null ? (
        <SetupScreen
          names={names}
          mode={mode}
          onNames={setNames}
          onMode={setMode}
          onStart={() => {
            setNames([names[0].trim() || "Jugador 1", names[1].trim() || "Jugador 2"]);
            setSeed(randomSeed());
          }}
        />
      ) : (
        <PlayScreen
          key={seed}
          names={[names[0].trim() || "Jugador 1", names[1].trim() || "Jugador 2"]}
          mode={mode}
          seed={seed}
          onAgain={() => setSeed(randomSeed())}
          onExit={() => setSeed(null)}
        />
      )}
    </div>
  );
}
