"use client";

import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { getCharacter, type Character } from "@/data/characters";
import { Avatar } from "./Avatar";
import {
  createGame,
  flip,
  mulberry32,
  resolveMismatch,
  boardLayout,
  type GameState,
  type Mode,
} from "@/lib/game";
import { hintText, hintVoice, pickHints, spotsFor, type HintPick } from "@/lib/hints";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";
import { fillMessage, messagePool, poolKind } from "@/lib/messages";
import { formatTime, isBetter, loadBests, saveBest, type Best } from "@/lib/players";
import { Card } from "./Card";
import { LangToggle } from "./LangToggle";
import { MatchCelebration } from "./MatchCelebration";

type Action = { type: "flip"; index: number } | { type: "resolve" };

function reducer(state: GameState, action: Action): GameState {
  if (action.type === "flip") return flip(state, action.index);
  return resolveMismatch(state);
}

type Props = {
  lang: Lang;
  onLang: (lang: Lang) => void;
  player: Character;
  mode: Mode;
  seed: number;
  onAgain: () => void;
  onChangePlayer: () => void;
};

function buzz(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* Some browsers throw if vibration is blocked. */
  }
}

export function PlayScreen({ lang, onLang, player, mode, seed, onAgain, onChangePlayer }: Props) {
  const [state, dispatch] = useReducer(reducer, seed, (value) => createGame(mode, mulberry32(value)));
  const [celebration, setCelebration] = useState<{ character: Character; index: number; kind: ReturnType<typeof poolKind> } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [previousBest, setPreviousBest] = useState<Best | null>(null);
  const [record, setRecord] = useState(false);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);
  const pauseBegan = useRef<number | null>(null);
  const frozenRef = useRef<number | null>(null);
  const recorded = useRef(false);
  const celebrated = useRef<string | null>(null);
  const usedIndex = useRef<Partial<Record<ReturnType<typeof poolKind>, number[]>>>({});
  const lastHintId = useRef<string | null>(null);
  const misses = useRef(0);
  const hintLeft = useRef(2000);
  const hintTick = useRef<number | null>(null);
  const celebratingRef = useRef(false);
  const langRef = useRef(lang);
  langRef.current = lang;
  const [hint, setHint] = useState<{ id: string; pick: HintPick } | null>(null);

  function readElapsed(): number {
    if (frozenRef.current != null) return frozenRef.current;
    const now = performance.now();
    const pausing = pauseBegan.current == null ? 0 : now - pauseBegan.current;
    return Math.max(0, now - (startRef.current ?? now) - pausedRef.current - pausing);
  }

  useEffect(() => {
    startRef.current = performance.now();
    const timer = window.setInterval(() => setElapsed(readElapsed()), 200);
    return () => window.clearInterval(timer);
  }, []);

  function refreshHint() {
    const current = stateRef.current;
    const layoutNow = boardLayout(current.tiles.length);
    const unmatched = [
      ...new Set(current.tiles.filter((_, index) => !current.matched[index]).map((tile) => tile.characterId)),
    ];
    const pool = unmatched.filter((id) => id !== lastHintId.current);
    const options = pool.length > 0 ? pool : unmatched;
    if (options.length === 0) {
      setHint(null);
      return;
    }
    const id = options[Math.floor(Math.random() * options.length)] ?? options[0]!;
    lastHintId.current = id;
    const spots = spotsFor(current.tiles, id, layoutNow.rows);
    const choices = pickHints(spots, layoutNow.columns, layoutNow.rows.length, hintVoice(id));
    const picked = choices[Math.floor(Math.random() * choices.length)];
    if (!picked) return;
    setHint({ id, pick: picked });
  }

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    hintTick.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const last = hintTick.current ?? now;
      hintTick.current = now;
      if (celebratingRef.current) return;
      hintLeft.current -= now - last;
      if (hintLeft.current <= 0) {
        refreshHint();
        hintLeft.current = 18000;
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (state.mismatchId === 0) return;
    misses.current += 1;
    if (misses.current >= 2) {
      misses.current = 0;
      refreshHint();
      hintLeft.current = 18000;
    }
  }, [state.mismatchId]);

  useEffect(() => {
    if (!state.lastMatchId) return;
    misses.current = 0;
    if (state.lastMatchId === lastHintId.current) {
      refreshHint();
      hintLeft.current = 18000;
    }
  }, [state.lastMatchId]);

  useEffect(() => {
    if (!state.locked) return;
    const timer = window.setTimeout(() => dispatch({ type: "resolve" }), 900);
    return () => window.clearTimeout(timer);
  }, [state.locked, state.mismatchId]);

  useEffect(() => {
    const matchId = state.lastMatchId;
    if (!matchId || celebrated.current === matchId) return;
    celebrated.current = matchId;
    const kind = poolKind(matchId, player.id);
    const pool = messagePool(matchId, player.id, langRef.current);
    const used = usedIndex.current[kind] ?? [];
    const fresh = pool.map((line, index) => ({ line, index })).filter((item) => !used.includes(item.index));
    const choices = fresh.length > 0 ? fresh : pool.map((line, index) => ({ line, index }));
    const picked = choices[Math.min(choices.length - 1, Math.floor(Math.random() * choices.length))] ?? choices[0];
    if (!picked) return;
    usedIndex.current[kind] = [...used, picked.index];
    setCelebration({ character: getCharacter(matchId), index: picked.index, kind });
    buzz(18);
  }, [state.lastMatchId, player.id]);

  useEffect(() => {
    celebratingRef.current = celebration !== null;
    if (!celebration) {
      if (pauseBegan.current != null) {
        pausedRef.current += performance.now() - pauseBegan.current;
        pauseBegan.current = null;
        setElapsed(readElapsed());
      }
      return;
    }
    if (pauseBegan.current == null) pauseBegan.current = performance.now();
  }, [celebration]);

  useEffect(() => {
    if (!state.over || recorded.current || startRef.current == null) return;
    recorded.current = true;
    const ms = Math.round(readElapsed());
    frozenRef.current = ms;
    setElapsed(ms);
    buzz(40);
    const current = { moves: state.moves, ms };
    const stored = loadBests()[player.id]?.[mode] ?? null;
    setPreviousBest(stored);
    if (isBetter(current, stored)) {
      setRecord(true);
      saveBest(player.id, mode, current);
    }
  }, [state.over, state.moves, mode, player.id]);

  const text = copy(lang);
  const layout = boardLayout(state.tiles.length);
  const rows = layout.rows;
  let cursor = 0;
  const moveLabel = text.moves(state.moves);
  const celebrationLine = celebration
    ? fillMessage(messagePool(celebration.character.id, player.id, lang)[celebration.index] ?? "", player.name)
    : "";
  const status = state.over
    ? text.boardClear(moveLabel, formatTime(elapsed))
    : celebration
      ? celebrationLine
      : `${moveLabel}. ${formatTime(elapsed)}`;

  return (
    <div className={`table${state.locked ? " is-locked" : ""}`}>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      <header className="solo-header safe-top">
        <Avatar character={player} className="hud-avatar" />
        <div className="solo-who">
          <p className="solo-plays">{text.playing(player.name)}</p>
          <p className="solo-live">{`${state.moves} · ${formatTime(elapsed)}`}</p>
        </div>
        <LangToggle lang={lang} onChange={onLang} />
        <button type="button" className="text-button" onClick={onChangePlayer}>
          {text.change}
        </button>
      </header>

      <div className="play-body">
      <div className="arena" aria-label={text.board}>
        <div
          className={`board${layout.columns > 4 ? " dense" : ""}`}
          style={{ "--rows": rows.length, "--cols": layout.columns } as CSSProperties}
        >
          {rows.map((count, rowIndex) => {
            const start = cursor;
            cursor += count;
            return (
              <div className="row" key={rowIndex}>
                {state.tiles.slice(start, start + count).map((tile, offset) => {
                  const index = start + offset;
                  const faceUp = state.matched[index] || state.open.includes(index);
                  const hinted = hint?.pick.rows.includes(rowIndex + 1) ?? false;
                  return (
                    <div className={`slot${faceUp ? " raised" : ""}${hinted && !celebration ? " hint-glow" : ""}`} key={tile.key}>
                      <div className="square">
                        <Card
                          character={getCharacter(tile.characterId)}
                          faceUp={faceUp}
                          matched={state.matched[index] ?? false}
                          tilt={0}
                          lang={lang}
                          disabled={state.locked || state.over || faceUp}
                          onFlip={() => dispatch({ type: "flip", index })}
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
      {hint && !celebration ? (
        <aside className="hint" aria-live="polite">
          <div className="hint-who">
            <Avatar character={getCharacter(hint.id)} className="hint-avatar" />
            <span className="hint-name">{getCharacter(hint.id).name}</span>
          </div>
          <p className="hint-bubble">
            <strong>{getCharacter(hint.id).name}:</strong> {hintText(lang, hint.pick)}
          </p>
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

      {state.over ? (
        <div className="win-layer">
          <div className="win-card" role="dialog" aria-label={text.result}>
            <Avatar character={player} className="result-avatar" />
            <p className="result-kicker">{text.playing(player.name)}</p>
            <h2 className="result-title">{text.merry}</h2>
            <p className="result-kicker">{text.foundFamily}</p>
            <p className="result-stat">{moveLabel}</p>
            <p className="result-stat">{formatTime(elapsed)}</p>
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
