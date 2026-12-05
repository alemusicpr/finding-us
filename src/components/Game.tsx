"use client";

import { useEffect, useState } from "react";
import { characters, getCharacter } from "@/data/characters";
import { randomSeed, type Mode } from "@/lib/game";
import { loadPlayer, savePlayer } from "@/lib/players";
import { PlayScreen } from "./PlayScreen";
import { SetupScreen } from "./SetupScreen";

const rosterIds = characters.map((character) => character.id);

export function Game() {
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("rapido");
  const [seed, setSeed] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadPlayer(rosterIds);
    if (saved) {
      setPlayerId(saved.id);
      setMode(saved.mode);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !playerId) return;
    savePlayer({ id: playerId, mode });
  }, [hydrated, playerId, mode]);

  const player = playerId ? getCharacter(playerId) : null;

  return (
    <div className="phone">
      <div className="rotate-guard" role="status">
        <p className="guard-title">Gira el teléfono</p>
        <p>Finding Us se juega en vertical.</p>
      </div>
      {seed === null || !player ? (
        <SetupScreen
          playerId={playerId}
          mode={mode}
          onPick={setPlayerId}
          onMode={setMode}
          onStart={() => {
            if (playerId) setSeed(randomSeed());
          }}
        />
      ) : (
        <PlayScreen
          key={seed}
          player={player}
          mode={mode}
          seed={seed}
          onAgain={() => setSeed(randomSeed())}
          onChangePlayer={() => setSeed(null)}
        />
      )}
    </div>
  );
}
