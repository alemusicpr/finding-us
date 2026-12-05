"use client";

import { useEffect, useState } from "react";
import { characters, getCharacter } from "@/data/characters";
import { randomSeed, type Mode } from "@/lib/game";
import { loadPlayers, savePlayers } from "@/lib/players";
import { PlayScreen } from "./PlayScreen";
import { SetupScreen } from "./SetupScreen";

const rosterIds = characters.map((character) => character.id);

export function Game() {
  const [bottomId, setBottomId] = useState<string | null>(null);
  const [topId, setTopId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("rapido");
  const [seed, setSeed] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadPlayers(rosterIds);
    if (saved) {
      setBottomId(saved.bottomId);
      setTopId(saved.topId);
      setMode(saved.mode);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !bottomId || !topId || bottomId === topId) return;
    savePlayers({ bottomId, topId, mode });
  }, [hydrated, bottomId, topId, mode]);

  function pick(player: 0 | 1, id: string) {
    if (player === 0) {
      if (id === topId) return;
      setBottomId(id);
    } else if (id !== bottomId) {
      setTopId(id);
    }
  }

  const players =
    bottomId && topId && bottomId !== topId
      ? ([getCharacter(bottomId), getCharacter(topId)] as const)
      : null;

  return (
    <div className="phone">
      <div className="rotate-guard" role="status">
        <p className="guard-title">Gira el teléfono</p>
        <p>Finding Us se juega en vertical, acostado en la mesa.</p>
      </div>
      {seed === null || !players ? (
        <SetupScreen
          bottomId={bottomId}
          topId={topId}
          mode={mode}
          onPick={pick}
          onMode={setMode}
          onStart={() => setSeed(randomSeed())}
        />
      ) : (
        <PlayScreen
          key={seed}
          players={players}
          mode={mode}
          seed={seed}
          onAgain={() => setSeed(randomSeed())}
          onExit={() => setSeed(null)}
        />
      )}
    </div>
  );
}
