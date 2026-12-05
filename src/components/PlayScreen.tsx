"use client";

import { useEffect, useReducer, useRef, useState, type CSSProperties } from "react";
import { getCharacter, type Character } from "@/data/characters";
import { Avatar } from "./Avatar";
import {
  TILTS,
  createGame,
  flip,
  mulberry32,
  outcome,
  resolveMismatch,
  rowPattern,
  type GameState,
  type Mode,
} from "@/lib/game";
import { Card } from "./Card";

type Action = { type: "flip"; index: number } | { type: "resolve" };

function reducer(state: GameState, action: Action): GameState {
  if (action.type === "flip") return flip(state, action.index);
  return resolveMismatch(state);
}

type Props = {
  /** Index 0 sits at the bottom (pink). Index 1 sits at the top (cyan). */
  players: readonly [Character, Character];
  mode: Mode;
  seed: number;
  onAgain: () => void;
  onExit: () => void;
};

function buzz(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* Some browsers throw if vibration is blocked. */
  }
}

export function PlayScreen({ players, mode, seed, onAgain, onExit }: Props) {
  const [state, dispatch] = useReducer(reducer, seed, (value) => createGame(mode, mulberry32(value)));
  const [cheer, setCheer] = useState(false);
  const [exitArmed, setExitArmed] = useState(false);
  const scoresRef = useRef(state.scores);

  useEffect(() => {
    if (!state.locked) return;
    const timer = window.setTimeout(() => dispatch({ type: "resolve" }), 1000);
    return () => window.clearTimeout(timer);
  }, [state.locked, state.mismatchId]);

  useEffect(() => {
    const previous = scoresRef.current;
    scoresRef.current = state.scores;
    if (state.over) {
      setCheer(false);
      return;
    }
    const scored = state.scores[state.turn] > previous[state.turn];
    if (!scored) return;
    setCheer(true);
    buzz(18);
    const timer = window.setTimeout(() => setCheer(false), 700);
    return () => window.clearTimeout(timer);
  }, [state.scores, state.turn, state.over]);

  useEffect(() => {
    if (!state.over) return;
    buzz(40);
  }, [state.over]);

  useEffect(() => {
    if (!exitArmed) return;
    const timer = window.setTimeout(() => setExitArmed(false), 2200);
    return () => window.clearTimeout(timer);
  }, [exitArmed]);

  const rows = rowPattern(state.tiles.length);
  let cursor = 0;
  const result = outcome(state);
  const leader = result === 0 || result === 1 ? players[result].name : "";
  const status = state.over
    ? result === "tie"
      ? "Empate"
      : `Ganó ${leader}`
    : cheer
      ? `Pareja para ${players[state.turn].name}`
      : `Turno de ${players[state.turn].name}. Marcador ${state.scores[0]} a ${state.scores[1]}`;

  return (
    <div className={`table turn-${state.turn}${state.locked ? " is-locked" : ""}`}>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      <div className="safe-top">
        <div className="rot180">
          <PlayerHud
            character={players[1]}
            score={state.scores[1]}
            active={!state.over && state.turn === 1}
            cheer={cheer && state.turn === 1}
            player={1}
          />
        </div>
      </div>

      <div className={`arena${state.tiles.length > 16 ? " dense" : ""}`} aria-label="Tablero">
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
                          owner={state.owner[index] ?? -1}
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

      <div className="safe-bottom">
        <PlayerHud
          character={players[0]}
          score={state.scores[0]}
          active={!state.over && state.turn === 0}
          cheer={cheer && state.turn === 0}
          player={0}
        />
      </div>

      <div className="edge-tab score" aria-hidden="true">
        <span className="sideways">
          <b className="n-pink">{state.scores[0]}</b>
          <span className="sep">•</span>
          <b className="n-cyan">{state.scores[1]}</b>
        </span>
      </div>

      <button
        type="button"
        className={`edge-tab exit${exitArmed ? " armed" : ""}`}
        aria-label={exitArmed ? "Confirmar salir" : "Salir de la partida"}
        onClick={() => {
          if (state.over || exitArmed) {
            onExit();
            return;
          }
          setExitArmed(true);
        }}
      >
        <span className="sideways exit-label">{exitArmed ? "¿SÍ?" : "SALIR"}</span>
      </button>

      {state.over ? (
        <div className="win-layer">
          <div className="win-safe top">
            <div className="rot180 win-fill">
              <Result
                player={1}
                players={players}
                scores={state.scores}
                winner={result}
                onAgain={onAgain}
              />
            </div>
          </div>
          <div className="win-safe bottom">
            <Result player={0} players={players} scores={state.scores} winner={result} onAgain={onAgain} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PlayerHud({
  character,
  score,
  active,
  cheer,
  player,
}: {
  character: Character;
  score: number;
  active: boolean;
  cheer: boolean;
  player: 0 | 1;
}) {
  return (
    <div className={`hud p${player}${active ? " is-active" : ""}`}>
      <div className="hud-main">
        <Avatar character={character} className="hud-avatar" />
        <span className="hud-name">{character.name}</span>
        <span className="hud-score">{score}</span>
      </div>
      <div className="hud-turn">
        {cheer ? <span className="turn-pill">¡Pareja!</span> : active ? <span className="turn-pill">Tu turno</span> : null}
      </div>
    </div>
  );
}

function Result({
  player,
  players,
  scores,
  winner,
  onAgain,
}: {
  player: 0 | 1;
  players: readonly [Character, Character];
  scores: [number, number];
  winner: ReturnType<typeof outcome>;
  onAgain: () => void;
}) {
  const other = player === 0 ? 1 : 0;
  const winnerCharacter = winner === 0 || winner === 1 ? players[winner] : null;
  const title = winnerCharacter ? `¡Ganó ${winnerCharacter.name}!` : "¡Empate!";
  const tone = winner === "tie" ? "tie" : winner === player ? "won" : "lost";
  const portrait = winnerCharacter ?? players[player];

  return (
    <div className={`result ${tone} p${player}`} data-player={player}>
      <p className="result-kicker">
        {winner === "tie" ? players[player].name : winner === player ? "¡Ganaste!" : "Perdiste"}
      </p>
      <Avatar character={portrait} className="result-avatar" />
      <h2 className="result-title">{title}</h2>
      <p className="result-points">
        {scores[player]}
        <span>{scores[player] === 1 ? " pareja" : " parejas"}</span>
      </p>
      <p className="result-vs">
        {players[other].name} · {scores[other]}
      </p>
      <button type="button" className="again" onClick={onAgain}>
        Otra vez
      </button>
    </div>
  );
}
