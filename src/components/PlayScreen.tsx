"use client";

import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { getCharacter, type Character } from "@/data/characters";
import { Avatar } from "./Avatar";
import {
  TILTS,
  createGame,
  flip,
  mulberry32,
  resolveMismatch,
  boardLayout,
  type GameState,
  type Mode,
} from "@/lib/game";
import { fillMessage, messagePool, pickMessage } from "@/lib/messages";
import { formatTime, isBetter, loadBests, saveBest, type Best } from "@/lib/players";
import { Card } from "./Card";
import { MatchCelebration } from "./MatchCelebration";

type Action = { type: "flip"; index: number } | { type: "resolve" };

function reducer(state: GameState, action: Action): GameState {
  if (action.type === "flip") return flip(state, action.index);
  return resolveMismatch(state);
}

type Props = {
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

function moveLabel(moves: number): string {
  return `${moves} ${moves === 1 ? "movimiento" : "movimientos"}`;
}

export function PlayScreen({ player, mode, seed, onAgain, onChangePlayer }: Props) {
  const [state, dispatch] = useReducer(reducer, seed, (value) => createGame(mode, mulberry32(value)));
  const [celebration, setCelebration] = useState<{ character: Character; message: string } | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [previousBest, setPreviousBest] = useState<Best | null>(null);
  const [record, setRecord] = useState(false);
  const startRef = useRef<number | null>(null);
  const pausedRef = useRef(0);
  const pauseBegan = useRef<number | null>(null);
  const frozenRef = useRef<number | null>(null);
  const recorded = useRef(false);
  const celebrated = useRef<string | null>(null);
  const usedLines = useRef<string[]>([]);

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

  useEffect(() => {
    if (!state.locked) return;
    const timer = window.setTimeout(() => dispatch({ type: "resolve" }), 900);
    return () => window.clearTimeout(timer);
  }, [state.locked, state.mismatchId]);

  useEffect(() => {
    const matchId = state.lastMatchId;
    if (!matchId || celebrated.current === matchId) return;
    celebrated.current = matchId;
    const template = pickMessage(messagePool(matchId, player.id), usedLines.current);
    usedLines.current = [...usedLines.current, template];
    setCelebration({ character: getCharacter(matchId), message: fillMessage(template, player.name) });
    buzz(18);
  }, [state.lastMatchId, player.id, player.name]);

  useEffect(() => {
    if (!celebration) {
      if (pauseBegan.current != null) {
        pausedRef.current += performance.now() - pauseBegan.current;
        pauseBegan.current = null;
        setElapsed(readElapsed());
      }
      return;
    }
    if (pauseBegan.current == null) pauseBegan.current = performance.now();
    const timer = window.setTimeout(() => setCelebration(null), 2500);
    return () => window.clearTimeout(timer);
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

  const layout = boardLayout(state.tiles.length);
  const rows = layout.rows;
  let cursor = 0;
  const status = state.over
    ? `Tablero completo en ${moveLabel(state.moves)} y ${formatTime(elapsed)}`
    : celebration
      ? celebration.message
      : `${moveLabel(state.moves)}. ${formatTime(elapsed)}`;

  return (
    <div className={`table${state.locked ? " is-locked" : ""}`}>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      <header className="solo-header safe-top">
        <Avatar character={player} className="hud-avatar" />
        <div className="solo-who">
          <p className="solo-plays">Juega: {player.name}</p>
          <p className="solo-live">{`${state.moves} · ${formatTime(elapsed)}`}</p>
        </div>
        <button type="button" className="text-button" onClick={onChangePlayer}>
          Cambiar
        </button>
      </header>

      <div className="arena" aria-label="Tablero">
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
                  return (
                    <div className={`slot${faceUp ? " raised" : ""}`} key={tile.key}>
                      <div className="square">
                        <Card
                          character={getCharacter(tile.characterId)}
                          faceUp={faceUp}
                          matched={state.matched[index] ?? false}
                          tilt={TILTS[index % TILTS.length] ?? 0}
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

      {celebration ? (
        <MatchCelebration
          character={celebration.character}
          message={celebration.message}
          onDismiss={() => setCelebration(null)}
        />
      ) : null}

      {state.over ? (
        <div className="win-layer">
          <div className="win-card" role="dialog" aria-label="Resultado">
            <Avatar character={player} className="result-avatar" />
            <p className="result-kicker">Juega: {player.name}</p>
            <h2 className="result-title">{record ? "¡Nuevo récord!" : "¡Listo!"}</h2>
            <p className="result-stat">{moveLabel(state.moves)}</p>
            <p className="result-stat">{formatTime(elapsed)}</p>
            <p className="result-best">
              {record && previousBest
                ? `Antes: ${moveLabel(previousBest.moves)} · ${formatTime(previousBest.ms)}`
                : record
                  ? "Tu primera marca"
                  : previousBest
                    ? `Tu mejor: ${moveLabel(previousBest.moves)} · ${formatTime(previousBest.ms)}`
                    : null}
            </p>
            <button type="button" className="again" onClick={onAgain}>
              Jugar otra vez
            </button>
            <button type="button" className="change" onClick={onChangePlayer}>
              Cambiar jugador
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
