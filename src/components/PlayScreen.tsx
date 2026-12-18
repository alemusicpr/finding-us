"use client";

import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { getCharacter, type Character } from "@/data/characters";
import { Avatar } from "./Avatar";
import { boardLayout, fittingBoardLayout, mulberry32, randomSeed } from "@/lib/game";
import { hintText, hintVoice, pickHints, spotAt, type HintPick } from "@/lib/hints";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import { fillMessage, messagePool, poolKind, type PoolKind } from "@/lib/messages";
import { formatTime, isBetter, loadBests, saveBest, type Best } from "@/lib/players";
import { completePart, resolveRun, restartCurrentPart, startNextPart, tapRun, totals, type RunState } from "@/lib/run";
import { Card } from "./Card";
import { LangToggle } from "./LangToggle";
import { Logo } from "./Logo";
import { MatchCelebration } from "./MatchCelebration";

type Action =
  | { type: "tap"; index: number }
  | { type: "resolve" }
  | { type: "complete"; ms: number }
  | { type: "replace"; run: RunState }
  | { type: "remember"; used: Partial<Record<PoolKind, number[]>> }
  | { type: "elapsed"; ms: number };

function reducer(state: RunState, action: Action): RunState {
  if (action.type === "tap") return tapRun(state, action.index);
  if (action.type === "resolve") return resolveRun(state);
  if (action.type === "complete") return completePart(state, action.ms);
  if (action.type === "replace") return action.run;
  if (action.type === "remember") return { ...state, used: action.used };
  return { ...state, elapsedMs: action.ms };
}

type Props = {
  lang: Lang;
  onLang: (lang: Lang) => void;
  player: Character;
  initialRun: RunState;
  onRun: (run: RunState) => void;
  onAgain: () => void;
  onChangePlayer: () => void;
  onRestartAll: () => void;
  onChangeDifficulty: () => void;
  showLanguages: boolean;
  showChangeDifficulty: boolean;
  bestsKey: string;
  title: string;
  logo: boolean;
};

function buzz(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* Some browsers throw if vibration is blocked. */
  }
}

export function PlayScreen({ lang, onLang, player, initialRun, onRun, onAgain, onChangePlayer, onRestartAll, onChangeDifficulty, showLanguages, showChangeDifficulty, bestsKey, title, logo }: Props) {
  const [run, dispatch] = useReducer(reducer, initialRun);
  const [celebration, setCelebration] = useState<{ character: Character; index: number; kind: PoolKind } | null>(null);
  const [elapsed, setElapsed] = useState(initialRun.elapsedMs);
  const [previousBest, setPreviousBest] = useState<Best | null>(null);
  const [record, setRecord] = useState(false);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);
  const pauseBegan = useRef<number | null>(null);
  const frozenRef = useRef<number | null>(initialRun.phase === "play" ? null : initialRun.elapsedMs);
  const recorded = useRef(false);
  const celebrated = useRef<string | null>(initialRun.lastMatchId);
  const usedIndex = useRef(initialRun.used);
  const lastHintId = useRef<string | null>(null);
  const misses = useRef(0);
  const hintLeft = useRef(2000);
  const hintTick = useRef<number | null>(null);
  const celebratingRef = useRef(false);
  const langRef = useRef(lang);
  const runRef = useRef(run);
  langRef.current = lang;
  runRef.current = run;
  const [hint, setHint] = useState<{ id: string; pick: HintPick } | null>(null);
  const [confirmRestart, setConfirmRestart] = useState(false);

  function readElapsed(): number {
    if (frozenRef.current != null) return frozenRef.current;
    const now = performance.now();
    const pausing = pauseBegan.current == null ? 0 : now - pauseBegan.current;
    return Math.max(0, now - (startRef.current ?? now) - pausedRef.current - pausing);
  }

  useEffect(() => {
    startRef.current = performance.now() - initialRun.elapsedMs;
    const timer = window.setInterval(() => setElapsed(readElapsed()), 200);
    return () => window.clearInterval(timer);
  }, [initialRun.elapsedMs]);

  useEffect(() => {
    onRun(run);
  }, [run, onRun]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (runRef.current.phase !== "play") return;
      const ms = Math.round(readElapsed());
      if (Math.abs(ms - runRef.current.elapsedMs) < 1500) return;
      dispatch({ type: "elapsed", ms });
    }, 2000);
    return () => window.clearInterval(timer);
  }, []);

  function refreshHint() {
    const current = runRef.current;
    if (current.phase !== "play" || current.selected == null) {
      setHint(null);
      return;
    }
    const id = current.tiles[current.selected]?.characterId;
    if (!id) {
      setHint(null);
      return;
    }
    const partner = current.tiles.findIndex(
      (tile, index) => tile.characterId === id && index !== current.selected && !current.matched[index],
    );
    if (partner < 0) {
      setHint(null);
      return;
    }
    const layoutNow = current.difficulty === "single" ? fittingBoardLayout(current.tiles.length) : boardLayout(current.tiles.length);
    const choices = pickHints([spotAt(partner, layoutNow.rows)], layoutNow.columns, layoutNow.rows.length, hintVoice(id));
    const fresh = choices.filter((choice) => hintText(langRef.current, choice) !== lastHintId.current);
    const pool = fresh.length > 0 ? fresh : choices;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (!picked) return;
    lastHintId.current = hintText(langRef.current, picked);
    setHint({ id, pick: picked });
  }

  useEffect(() => {
    hintTick.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const last = hintTick.current ?? now;
      hintTick.current = now;
      if (celebratingRef.current || runRef.current.phase !== "play") return;
      hintLeft.current -= now - last;
      if (hintLeft.current <= 0) {
        refreshHint();
        hintLeft.current = 18000;
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    refreshHint();
  }, [run.selected, run.partIndex]);

  useEffect(() => {
    if (run.mismatchId === 0) return;
    misses.current += 1;
    if (misses.current >= 2) {
      misses.current = 0;
      refreshHint();
      hintLeft.current = 18000;
    }
  }, [run.mismatchId]);

  useEffect(() => {
    if (!run.lastMatchId) return;
    misses.current = 0;
    if (run.lastMatchId === lastHintId.current) {
      refreshHint();
      hintLeft.current = 18000;
    }
  }, [run.lastMatchId]);

  useEffect(() => {
    if (!run.locked) return;
    const timer = window.setTimeout(() => dispatch({ type: "resolve" }), 900);
    return () => window.clearTimeout(timer);
  }, [run.locked, run.mismatchId]);

  useEffect(() => {
    const matchId = run.lastMatchId;
    if (!matchId || celebrated.current === matchId) return;
    celebrated.current = matchId;
    const kind = poolKind(matchId, player.id);
    const pool = messagePool(matchId, player.id, langRef.current);
    const used = usedIndex.current[kind] ?? [];
    const fresh = pool.map((line, index) => ({ line, index })).filter((item) => !used.includes(item.index));
    const choices = fresh.length > 0 ? fresh : pool.map((line, index) => ({ line, index }));
    const picked = choices[Math.min(choices.length - 1, Math.floor(Math.random() * choices.length))] ?? choices[0];
    if (!picked) return;
    usedIndex.current = { ...usedIndex.current, [kind]: [...used, picked.index] };
    dispatch({ type: "remember", used: usedIndex.current });
    setCelebration({ character: getCharacter(matchId), index: picked.index, kind });
    buzz(18);
  }, [run.lastMatchId, player.id]);

  useEffect(() => {
    celebratingRef.current = celebration !== null || run.phase !== "play";
    if (!celebration) {
      if (pauseBegan.current != null) {
        pausedRef.current += performance.now() - pauseBegan.current;
        pauseBegan.current = null;
        setElapsed(readElapsed());
      }
      return;
    }
    if (pauseBegan.current == null) pauseBegan.current = performance.now();
  }, [celebration, run.phase]);

  const boardClear = run.phase === "play" && run.matched.length > 0 && run.matched.every(Boolean);
  useEffect(() => {
    if (!boardClear) return;
    const ms = Math.round(readElapsed());
    frozenRef.current = ms;
    setElapsed(ms);
    dispatch({ type: "complete", ms });
    buzz(40);
  }, [boardClear]);

  useEffect(() => {
    if (run.phase !== "won" || recorded.current) return;
    recorded.current = true;
    const current = totals(run);
    const stored = loadBests(bestsKey)[player.id] ?? null;
    setPreviousBest(stored);
    if (isBetter(current, stored)) {
      setRecord(true);
      saveBest(player.id, current, bestsKey);
    }
  }, [run, player.id]);

  function resetClock() {
    frozenRef.current = null;
    pausedRef.current = 0;
    pauseBegan.current = null;
    startRef.current = performance.now();
    setElapsed(0);
    setCelebration(null);
    setHint(null);
    lastHintId.current = null;
    misses.current = 0;
  }

  function goNext() {
    resetClock();
    dispatch({ type: "replace", run: startNextPart(runRef.current, mulberry32(randomSeed())) });
  }

  function restartPart() {
    resetClock();
    setConfirmRestart(false);
    dispatch({ type: "replace", run: restartCurrentPart(runRef.current, mulberry32(randomSeed())) });
  }

  const text = copy(lang);
  const layout = run.difficulty === "single" ? fittingBoardLayout(run.tiles.length) : boardLayout(run.tiles.length);
  const rows = layout.rows;
  let cursor = 0;
  const showingPart = run.partIndex + 1;
  const partMoves = text.moves(run.moves);
  const total = totals(run);
  const levelName = run.difficulty === "hard" ? text.hard : run.difficulty === "medium" ? text.medium : text.easy;
  const liveMoves = run.phase === "won" ? total.moves : run.moves;
  const liveTime = formatTime(run.phase === "play" ? elapsed : run.phase === "won" ? total.ms : run.elapsedMs);
  const totalMoves = text.moves(total.moves);
  const celebrationLine = celebration
    ? fillMessage(messagePool(celebration.character.id, player.id, lang)[celebration.index] ?? "", player.name)
    : "";
  const status =
    run.phase === "won"
      ? text.boardClear(totalMoves, formatTime(total.ms))
      : celebration
        ? celebrationLine
        : `${text.partOf(showingPart, run.parts.length)}. ${partMoves}. ${formatTime(elapsed)}`;

  return (
    <div className={`table${run.locked ? " is-locked" : ""}${run.tiles.length > 20 ? " packed" : ""}`}>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      <header className="hud-bar safe-top">
        <div className="hud-brand">
          <button type="button" className="icon-btn" aria-label={text.startOver} onClick={() => setConfirmRestart(true)}>
            <span aria-hidden="true">↻</span>
          </button>
          {logo ? <Logo size="hud" /> : <span className="hud-title">{title}</span>}
          {showLanguages ? <LangToggle lang={lang} onChange={onLang} /> : <span className="icon-btn icon-btn-spacer" aria-hidden="true" />}
        </div>
        <div className="hud-strip">
          <Avatar character={player} className="hud-avatar" />
          <div className="hud-who">
            <p className="hud-player">{player.name}</p>
            <p className="hud-stats">
              <span>
                <span aria-hidden="true">⭐ </span>
                {liveMoves}
              </span>
              <span>
                <span aria-hidden="true">⏱ </span>
                {liveTime}
              </span>
            </p>
          </div>
          {run.difficulty === "single" ? null : (
          <div className="hud-part">
            <p className="hud-part-label">
              {run.difficulty === "hard" ? levelName : text.partOf(showingPart, run.parts.length)}
            </p>
            {run.difficulty === "hard" ? null : (
              <div className="part-dots" aria-hidden="true">
                {run.parts.map((_, index) => {
                  const mark =
                    index < run.partIndex || (index === run.partIndex && run.phase !== "play")
                      ? "done"
                      : index === run.partIndex
                        ? "now"
                        : "";
                  return <i key={index} className={mark} />;
                })}
              </div>
            )}
          </div>
          )}
        </div>
      </header>

      <div className="play-body">
        <div className="arena" aria-label={text.board}>
          <div className={`board${layout.columns >= 6 ? " packed" : ""}`} style={{ "--rows": rows.length, "--cols": layout.columns } as CSSProperties}>
            {rows.map((count, rowIndex) => {
              const start = cursor;
              cursor += count;
              return (
                <div className="row" key={`${run.partIndex}-${rowIndex}`}>
                  {run.tiles.slice(start, start + count).map((tile, offset) => {
                    const index = start + offset;
                    const matched = run.matched[index] ?? false;
                    const faceUp = matched || Boolean(run.revealed[index]) || run.peek === index || (run.selected === index && !run.revealed[index]);
                    const selected = run.selected === index && !matched;
                    const hinted = hint?.pick.rows.includes(rowIndex + 1) ?? false;
                    return (
                      <div className={`slot${faceUp ? " raised" : ""}${selected ? " is-selected" : ""}${hinted && !celebration && run.phase === "play" ? " hint-glow" : ""}`} key={tile.key}>
                        <div className="square">
                          <Card
                            character={getCharacter(tile.characterId)}
                            faceUp={faceUp}
                            matched={matched}
                            selected={selected}
                            tilt={0}
                            lang={lang}
                            disabled={run.locked || run.phase !== "play" || matched}
                            onFlip={() => dispatch({ type: "tap", index })}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
        {run.difficulty === "hard" || run.difficulty === "single" || (hint && !celebration && run.phase === "play") ? (
          <aside className={`hint${hint && !celebration && run.phase === "play" ? "" : " is-reserved"}`} aria-live="polite">
            {hint && !celebration && run.phase === "play" ? (
              <>
                <Avatar character={getCharacter(hint.id)} className="hint-avatar" />
                <p className="hint-line">
                  <strong>{getCharacter(hint.id).name}:</strong> {hintText(lang, hint.pick)}
                </p>
              </>
            ) : null}
          </aside>
        ) : null}
      </div>

      {celebration ? (
        <MatchCelebration
          character={celebration.character}
          message={celebrationLine}
          continueLabel={text.continue}
          onDismiss={() => setCelebration(null)}
        />
      ) : null}

      {run.phase === "between" && !celebration ? (
        <div className="win-layer">
          <div className="win-card" role="dialog" aria-label={text.partDone(showingPart)}>
            <Avatar character={player} className="result-avatar" />
            <h2 className="result-title">{text.partDone(showingPart)}</h2>
            <p className="result-stat">{partMoves}</p>
            <p className="result-stat">{formatTime(run.elapsedMs)}</p>
            <button type="button" className="again" onClick={goNext}>
              {text.nextPart}
            </button>
          </div>
        </div>
      ) : null}

      {confirmRestart ? (
        <div className="confirm-layer">
          <div className="confirm-sheet" role="dialog" aria-label={text.startOver}>
            <button type="button" className="again" onClick={restartPart}>
              {text.restartPart}
            </button>
            <button type="button" className="change" onClick={onRestartAll}>
              {text.restartAll}
            </button>
            {showChangeDifficulty ? (
              <button type="button" className="change" onClick={onChangeDifficulty}>
                {text.changeDifficulty}
              </button>
            ) : null}
            <button type="button" className="change" onClick={onChangePlayer}>
              {text.changePlayer}
            </button>
            <button type="button" className="text-button confirm-cancel" onClick={() => setConfirmRestart(false)}>
              {text.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {run.phase === "won" && !celebration ? (
        <div className="win-layer">
          <div className="win-card" role="dialog" aria-label={text.result}>
            <Avatar character={player} className="result-avatar" />
            <p className="result-kicker">{text.playing(player.name)}</p>
            <h2 className="result-title">{text.merry}</h2>
            <p className="result-kicker">{text.foundFamily}</p>
            <p className="result-stat">{totalMoves}</p>
            <p className="result-stat">{formatTime(total.ms)}</p>
            <p className="result-best">
              {record && previousBest
                ? text.before(text.moves(previousBest.moves), formatTime(previousBest.ms))
                : record
                  ? text.firstRecord
                  : previousBest
                    ? text.best(text.moves(previousBest.moves), formatTime(previousBest.ms))
                    : null}
            </p>
            <button type="button" className="again" onClick={onAgain}>
              {text.again}
            </button>
            <button type="button" className="change" onClick={onChangePlayer}>
              {text.changePlayer}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
