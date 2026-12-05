"use client";

import type { CSSProperties } from "react";
import { characters, getCharacter } from "@/data/characters";
import { pairCount, type Mode } from "@/lib/game";
import { Avatar } from "./Avatar";

const PICKER_COLUMNS = 5;

type Props = {
  bottomId: string | null;
  topId: string | null;
  mode: Mode;
  onPick: (player: 0 | 1, id: string) => void;
  onMode: (mode: Mode) => void;
  onStart: () => void;
};

export function SetupScreen({ bottomId, topId, mode, onPick, onMode, onStart }: Props) {
  const ready = Boolean(bottomId && topId && bottomId !== topId);
  const rapido = pairCount("rapido");
  const todos = pairCount("todos");

  return (
    <form
      className="picker"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) onStart();
      }}
    >
      <section className="picker-half p1 safe-top" aria-label="Jugador de arriba">
        <div className="rot180 picker-rot">
          <PickerPane player={1} mine={topId} other={bottomId} onPick={onPick} />
        </div>
      </section>

      <div className="picker-bar">
        <p className="picker-title">Finding Us</p>
        <div className="mode-row" role="radiogroup" aria-label="Tamaño del tablero">
          <button
            type="button"
            role="radio"
            aria-checked={mode === "rapido"}
            className={`mode${mode === "rapido" ? " on" : ""}`}
            onClick={() => onMode("rapido")}
          >
            <span className="mode-title">Rápido</span>
            <span className="mode-detail">
              {rapido} parejas{rapido === 8 ? " · 4×4" : ""}
            </span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={mode === "todos"}
            className={`mode${mode === "todos" ? " on" : ""}`}
            onClick={() => onMode("todos")}
          >
            <span className="mode-title">Todos</span>
            <span className="mode-detail">{todos} parejas</span>
          </button>
        </div>
        <button type="submit" className="play" disabled={!ready}>
          Jugar
        </button>
      </div>

      <section className="picker-half p0 safe-bottom" aria-label="Jugador de abajo">
        <div className="picker-rot">
          <PickerPane player={0} mine={bottomId} other={topId} onPick={onPick} />
        </div>
      </section>
    </form>
  );
}

function PickerPane({
  player,
  mine,
  other,
  onPick,
}: {
  player: 0 | 1;
  mine: string | null;
  other: string | null;
  onPick: (player: 0 | 1, id: string) => void;
}) {
  const chosen = mine ? getCharacter(mine) : null;

  return (
    <>
      <header className="picker-head">
        <h2>¿Quién eres?</h2>
        <span>{chosen ? chosen.name : "Toca tu foto"}</span>
      </header>
      <div
        className="picker-grid"
        data-player={player}
        role="listbox"
        aria-label="Elige tu persona"
        style={
          {
            "--cols": PICKER_COLUMNS,
            "--rows": Math.ceil(characters.length / PICKER_COLUMNS),
          } as CSSProperties
        }
      >
        {characters.map((character) => {
          const selected = mine === character.id;
          const taken = other === character.id;
          return (
            <button
              key={character.id}
              type="button"
              role="option"
              aria-selected={selected}
              className={`pick${selected ? " on" : ""}${taken ? " taken" : ""}`}
              data-character={character.id}
              disabled={taken}
              aria-label={taken ? `${character.name}, ya la eligió el otro` : character.name}
              onClick={() => onPick(player, character.id)}
            >
              <Avatar character={character} />
              <span className="pick-name">{character.name}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
