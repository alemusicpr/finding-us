"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { familyGame, type GameConfig } from "@/data/games";
import { canBeginPlay, canLeaveCover, isPlayLevel } from "@/lib/begin";
import { mulberry32, randomSeed } from "@/lib/game";
import { loadLang, saveLang, copy, type Lang } from "@/lib/i18n";
import { loadPlayer, savePlayer } from "@/lib/players";
import { clearRun, createRun, createSingleRun, loadRun, saveRun, type Difficulty, type RunState } from "@/lib/run";
import { Carol } from "./Carol";
import { CoverScreen } from "./CoverScreen";
import { DifficultyScreen } from "./DifficultyScreen";
import { LanguageScreen } from "./LanguageScreen";
import { PlayScreen } from "./PlayScreen";
import { Pwa } from "./Pwa";
import { SetupScreen } from "./SetupScreen";
import { Snow } from "./Snow";

export function Game({ game = familyGame }: { game?: GameConfig }) {
  const rosterKey = game.characters.map((character) => character.id).join(",");
  const onlyLang = game.languages.length === 1 ? game.languages[0]! : null;
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [run, setRun] = useState<RunState | null>(null);
  const [playing, setPlaying] = useState(false);
  const [screen, setScreen] = useState<"cover" | "language" | "difficulty" | "pick">("cover");
  const familyStart = game.id === "family";
  const [lang, setLang] = useState<Lang>(onlyLang ?? "es");
  const [hydrated, setHydrated] = useState(false);
  const [resumePart, setResumePart] = useState<number | null>(null);
  const [coverDifficulty, setCoverDifficulty] = useState<Difficulty | null>(null);
  const langTouched = useRef(false);

  useEffect(() => {
    const ids = rosterKey.split(",");
    const saved = loadPlayer(ids, game.storage.player);
    if (saved) setPlayerId(saved.id);
    if (!langTouched.current) {
      const stored = loadLang(game.storage.lang);
      setLang(game.languages.includes(stored) ? stored : (onlyLang ?? "es"));
    }
    setHydrated(true);
  }, [game, onlyLang, rosterKey]);

  useEffect(() => {
    if (!hydrated || !playerId) return;
    savePlayer({ id: playerId }, game.storage.player);
  }, [hydrated, playerId, game.storage.player]);

  useEffect(() => {
    if (!hydrated) return;
    if (game.languages.includes(lang)) saveLang(lang, game.storage.lang);
    document.documentElement.lang = lang;
  }, [hydrated, lang, game]);

  useEffect(() => {
    if (!hydrated || !playerId || playing) return;
    const existing = loadRun(playerId, rosterKey.split(","), game.storage.runs);
    setResumePart(existing && existing.parts.length > 1 ? existing.partIndex + 1 : null);
  }, [hydrated, playerId, playing, game.storage.runs, rosterKey]);

  const onRun = useCallback((next: RunState) => {
    setRun(next);
    if (next.phase === "won") clearRun(next.playerId, game.storage.runs);
    else saveRun(next, game.storage.runs);
  }, [game.storage.runs]);

  function chooseLang(next: Lang) {
    if (!game.languages.includes(next)) return;
    langTouched.current = true;
    setLang(next);
  }

  function deal(difficulty: Difficulty) {
    if (!playerId) return;
    clearRun(playerId, game.storage.runs);
    const next = game.difficulties
      ? createRun(playerId, game.characters, mulberry32(randomSeed()), difficulty)
      : createSingleRun(playerId, game.characters, mulberry32(randomSeed()));
    saveRun(next, game.storage.runs);
    setRun(next);
    setPlaying(true);
  }

  function start() {
    if (!playerId) return;
    const existing = loadRun(playerId, rosterKey.split(","), game.storage.runs);
    if (existing) {
      if (game.difficulties && !canBeginPlay(true, playerId, coverDifficulty)) return;
      setRun(existing);
      setPlaying(true);
      return;
    }
    if (!canBeginPlay(game.difficulties, playerId, coverDifficulty)) return;
    if (game.difficulties) {
      if (isPlayLevel(coverDifficulty)) deal(coverDifficulty);
      return;
    }
    deal("single");
  }

  function playAgain() {
    if (!playerId || !run) return;
    if (!game.difficulties) {
      deal("single");
      return;
    }
    if (isPlayLevel(run.difficulty)) deal(run.difficulty);
  }

  const player = playerId ? game.characters.find((character) => character.id === playerId) ?? null : null;
  const showLanguages = game.languages.length > 1;

  return (
    <div className={game.id === "friends" ? "phone game-friends has-sound" : "phone has-sound"}>
      <Snow />
      <div className="rotate-guard" role="status">
        <p className="guard-title">{copy(lang).turnPhone}</p>
        <p>{copy(lang).turnPhoneDetail}</p>
      </div>
      {screen === "cover" && !playing ? (
        <CoverScreen
          lang={lang}
          onLang={chooseLang}
          onStart={() => {
            if (familyStart) {
              setScreen("language");
              return;
            }
            if (!canLeaveCover(game.difficulties, coverDifficulty)) return;
            setScreen("pick");
          }}
          cover={game.cover}
          showLanguages={showLanguages}
          title={game.title}
          tagline={game.tagline}
          logo={game.logo}
          difficulties={game.difficulties}
          difficulty={coverDifficulty}
          onDifficulty={setCoverDifficulty}
          showMusicCredit
          simpleStart={familyStart}
        />
      ) : screen === "language" && !playing && familyStart ? (
        <LanguageScreen
          lang={lang}
          onChoose={(next) => {
            chooseLang(next);
            setScreen("difficulty");
          }}
          onBack={() => setScreen("cover")}
        />
      ) : screen === "difficulty" && !playing && game.difficulties ? (
        <DifficultyScreen
          lang={lang}
          onChoose={(level) => {
            setCoverDifficulty(level);
            if (familyStart) {
              setScreen("pick");
              return;
            }
            deal(level);
          }}
          onBack={() => setScreen(familyStart ? "language" : "pick")}
        />
      ) : !playing || !player || !run ? (
        <SetupScreen
          lang={lang}
          onLang={chooseLang}
          characters={game.characters}
          playerId={playerId}
          resumePart={resumePart}
          showLanguages={familyStart ? false : showLanguages}
          title={game.title}
          logo={game.logo}
          pickerColumns={game.pickerColumns}
          onPick={setPlayerId}
          onStart={start}
          requireLevel={game.difficulties}
          level={coverDifficulty}
          onLevel={setCoverDifficulty}
          onBack={familyStart ? () => setScreen("difficulty") : undefined}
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
          showLanguages={showLanguages}
          showChangeDifficulty={game.difficulties}
          bestsKey={game.storage.bests}
          title={game.title}
          logo={game.logo}
          onChangePlayer={() => {
            setPlaying(false);
            setScreen("pick");
          }}
          onRestartAll={() => {
            if (playerId) clearRun(playerId, game.storage.runs);
            setRun(null);
            setResumePart(null);
            setCoverDifficulty(null);
            setPlaying(false);
            setScreen(familyStart ? "difficulty" : "pick");
          }}
          onChangeDifficulty={() => {
            if (playerId) clearRun(playerId, game.storage.runs);
            setRun(null);
            setResumePart(null);
            setCoverDifficulty(null);
            setPlaying(false);
            setScreen("difficulty");
          }}
        />
      )}
      <Carol lang={lang} storageKey={game.id === "friends" ? "victorias-friends.muted" : "finding-us.muted"} />
      <Pwa lang={lang} game={game} />
    </div>
  );
}
