"use client";

import { characters } from "@/data/characters";
import { pairCount, type Mode } from "@/lib/game";
import { Avatar } from "./Avatar";

type Props = {
  playerId: string | null;
  mode: Mode;
  onPick: (id: string) => void;
  onMode: (mode: Mode) => void;
  onStart: () => void;
};

export function SetupScreen({ playerId, mode, onPick, onMode, onStart }: Props) {
  const rapido = pairCount("rapido");
  const todos = pairCount("todos");

  return (
    <form
      className="solo"
      onSubmit={(event) => {
        event.preventDefault();
        if (playerId) onStart();
      }}
    >
      <header className="solo-hero safe-top">
        <h1>Finding Us</h1>
        <p>Es el juego de nuestra familia. Escoge quién eres.</p>
      </header>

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

      <div className="picker-grid solo-grid" role="listbox" aria-label="Elige tu persona">
        {characters.map((character) => {
          const selected = playerId === character.id;
          return (
            <button
              key={character.id}
              type="button"
              role="option"
              aria-selected={selected}
              className={`pick${selected ? " on" : ""}`}
              data-character={character.id}
              aria-label={character.name}
              onClick={() => onPick(character.id)}
            >
              <Avatar character={character} />
              <span className="pick-name">{character.name}</span>
            </button>
          );
        })}
      </div>

      <div className="solo-actions safe-bottom">
        <button type="submit" className="play" disabled={!playerId}>
          Jugar
        </button>
      </div>
    </form>
  );
}
