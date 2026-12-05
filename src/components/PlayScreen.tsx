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
  rowPattern,
  type GameState,
  type Mode,
} from "@/lib/game";
import { formatTime, isBetter, loadBests, saveBest, type Best } from "@/lib/players";
import { Card } from "./Card";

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
  const [cheer, setCheer] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [previousBest, setPreviousBest] = useState<Best | null>(null);
  const [record, setRecord] = useState(false);
  const startRef = useRef<number | null>(null);
  const movesRef = useRef(state.moves);
  const recorded = useRef(false);

  useEffect(() => {
    startRef.current = performance.now();
    const timer = window.setInterval(() => {
      if (startRef.current == null) return;
      setElapsed(performance.now() - startRef.current);
    }, 200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!state.locked) return;
    const timer = window.setTimeout(() => dispatch({ type: "resolve" }), 900);
    return () => window.clearTimeout(timer);
  }, [state.locked, state.mismatchId]);

  useEffect(() => {
    const previous = movesRef.current;
    movesRef.current = state.moves;
    if (state.moves > previous && !state.locked && !state.over) {
      setCheer(true);
      buzz(18);
      const timer = window.setTimeout(() => setCheer(false), 700);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [state.moves, state.locked, state.over]);

  useEffect(() => {
    if (!state.over || recorded.current || startRef.current == null) return;
    recorded.current = true;
    const ms = Math.round(performance.now() - startRef.current);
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

  const rows = rowPattern(state.tiles.length);
  let cursor = 0;
  const status = state.over
    ? `Tablero completo en ${moveLabel(state.moves)} y ${formatTime(elapsed)}`
    : cheer
      ? "Pareja"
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
          <p className="solo-live">{cheer ? "¡Pareja!" : `${state.moves} · ${formatTime(elapsed)}`}</p>
        </div>
        <button type="button" className="text-button" onClick={onChangePlayer}>
          Cambiar
        </button>
      </header>

      <div className="arena" aria-label="Tablero">
        <div className="board" style={{ "--rows": rows.length } as CSSProperties}>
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
