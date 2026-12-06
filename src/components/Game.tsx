"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { characters, getCharacter } from "@/data/characters";
import { mulberry32, randomSeed } from "@/lib/game";
import { loadLang, saveLang, copy, type Lang } from "@/lib/i18n";
import { loadPlayer, savePlayer } from "@/lib/players";
import { clearRun, createRun, loadRun, saveRun, type Difficulty, type RunState } from "@/lib/run";
import { CoverScreen } from "./CoverScreen";
import { DifficultyScreen } from "./DifficultyScreen";
import { PlayScreen } from "./PlayScreen";
import { Pwa } from "./Pwa";
import { SetupScreen } from "./SetupScreen";
import { Snow } from "./Snow";

const rosterIds = characters.map((character) => character.id);

export function Game() {
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [run, setRun] = useState<RunState | null>(null);
  const [playing, setPlaying] = useState(false);
  const [screen, setScreen] = useState<"cover" | "pick" | "difficulty">("cover");
  const [lang, setLang] = useState<Lang>("es");
  const [hydrated, setHydrated] = useState(false);
  const [resumePart, setResumePart] = useState<number | null>(null);
  const langTouched = useRef(false);

  useEffect(() => {
    const saved = loadPlayer(rosterIds);
    if (saved) setPlayerId(saved.id);
    if (!langTouched.current) setLang(loadLang());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !playerId) return;
    savePlayer({ id: playerId });
  }, [hydrated, playerId]);

  useEffect(() => {
    if (!hydrated) return;
    saveLang(lang);
    document.documentElement.lang = lang;
  }, [hydrated, lang]);

  useEffect(() => {
    if (!hydrated || !playerId || playing) return;
    const existing = loadRun(playerId, rosterIds);
    setResumePart(existing ? existing.partIndex + 1 : null);
  }, [hydrated, playerId, playing]);

  const onRun = useCallback((next: RunState) => {
    setRun(next);
    if (next.phase === "won") clearRun(next.playerId);
    else saveRun(next);
  }, []);

  function chooseLang(next: Lang) {
    langTouched.current = true;
    setLang(next);
  }

  function start() {
    if (!playerId) return;
    const existing = loadRun(playerId, rosterIds);
    if (existing) {
      setRun(existing);
      setPlaying(true);
      return;
    }
    setScreen("difficulty");
  }

  function begin(difficulty: Difficulty) {
    if (!playerId) return;
    clearRun(playerId);
    const next = createRun(playerId, characters, mulberry32(randomSeed()), difficulty);
    saveRun(next);
    setRun(next);
    setPlaying(true);
  }

  function playAgain() {
    if (!playerId) return;
    const difficulty = run?.difficulty ?? "easy";
    clearRun(playerId);
    const next = createRun(playerId, characters, mulberry32(randomSeed()), difficulty);
    saveRun(next);
    setRun(next);
  }

  const player = playerId ? getCharacter(playerId) : null;
  const text = copy(lang);

  return (
    <div className="phone">
      <Snow />
      <div className="rotate-guard" role="status">
        <p className="guard-title">{text.turnPhone}</p>
        <p>{text.turnPhoneDetail}</p>
      </div>
      {screen === "cover" && !playing ? (
        <CoverScreen lang={lang} onLang={chooseLang} onStart={() => setScreen("pick")} />
      ) : screen === "difficulty" && !playing && player ? (
        <DifficultyScreen
          lang={lang}
          onLang={chooseLang}
          onChoose={begin}
          onBack={() => setScreen("pick")}
        />
      ) : !playing || !player || !run ? (
        <SetupScreen
          lang={lang}
          onLang={chooseLang}
          playerId={playerId}
          resumePart={resumePart}
          onPick={setPlayerId}
          onStart={start}
        />
      ) : (
        <PlayScreen
          key={run.id}
          lang={lang}
          onLang={chooseLang}
          player={player}
          initialRun={run}
          onRun={onRun}
          onAgain={playAgain}
          onChangePlayer={() => {
            setPlaying(false);
            setScreen("pick");
          }}
          onRestartAll={() => {
            if (playerId) clearRun(playerId);
            setRun(null);
            setResumePart(null);
            setPlaying(false);
            setScreen("pick");
          }}
          onChangeDifficulty={() => {
            if (playerId) clearRun(playerId);
            setRun(null);
            setResumePart(null);
            setPlaying(false);
            setScreen("difficulty");
          }}
        />
      )}
      <Pwa lang={lang} />
    </div>
  );
}
