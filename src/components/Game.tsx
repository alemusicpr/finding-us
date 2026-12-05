"use client";

import { useEffect, useRef, useState } from "react";
import { characters, getCharacter } from "@/data/characters";
import { randomSeed, type Mode } from "@/lib/game";
import { loadLang, saveLang, copy, type Lang } from "@/lib/i18n";
import { loadPlayer, savePlayer } from "@/lib/players";
import { CoverScreen } from "./CoverScreen";
import { PlayScreen } from "./PlayScreen";
import { Pwa } from "./Pwa";
import { SetupScreen } from "./SetupScreen";
import { Snow } from "./Snow";

const rosterIds = characters.map((character) => character.id);

export function Game() {
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("rapido");
  const [seed, setSeed] = useState<number | null>(null);
  const [screen, setScreen] = useState<"cover" | "pick">("cover");
  const [lang, setLang] = useState<Lang>("es");
  const [hydrated, setHydrated] = useState(false);
  const langTouched = useRef(false);

  useEffect(() => {
    const saved = loadPlayer(rosterIds);
    if (saved) {
      setPlayerId(saved.id);
      setMode(saved.mode);
    }
    if (!langTouched.current) setLang(loadLang());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !playerId) return;
    savePlayer({ id: playerId, mode });
  }, [hydrated, playerId, mode]);

  useEffect(() => {
    if (!hydrated) return;
    saveLang(lang);
    document.documentElement.lang = lang;
  }, [hydrated, lang]);

  function chooseLang(next: Lang) {
    langTouched.current = true;
    setLang(next);
  }

  const player = playerId ? getCharacter(playerId) : null;
  const text = copy(lang);

  return (
    <div className="phone">
      <Snow />
      <Pwa lang={lang} />
      <div className="rotate-guard" role="status">
        <p className="guard-title">{text.turnPhone}</p>
        <p>{text.turnPhoneDetail}</p>
      </div>
      {screen === "cover" && seed === null ? (
        <CoverScreen lang={lang} onLang={chooseLang} onStart={() => setScreen("pick")} />
      ) : seed === null || !player ? (
        <SetupScreen
          lang={lang}
          onLang={chooseLang}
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
          lang={lang}
          onLang={chooseLang}
          player={player}
          mode={mode}
          seed={seed}
          onAgain={() => setSeed(randomSeed())}
          onChangePlayer={() => {
            setSeed(null);
            setScreen("pick");
          }}
        />
      )}
    </div>
  );
}
