"use client";

import { characters, getCharacter } from "@/data/characters";
import { pairCount, type Mode } from "@/lib/game";

const PEEK = ["victoria", "julio", "sam", "bella", "delilah"];

type Props = {
  names: [string, string];
  mode: Mode;
  onNames: (names: [string, string]) => void;
  onMode: (mode: Mode) => void;
  onStart: () => void;
};

export function SetupScreen({ names, mode, onNames, onMode, onStart }: Props) {
  const rapido = pairCount("rapido");
  const todos = pairCount("todos");

  return (
    <form
      className="setup"
      onSubmit={(event) => {
        event.preventDefault();
        onStart();
      }}
    >
      <header className="setup-hero">
        <p className="eyebrow">para dos, cara a cara</p>
        <h1>Finding Us</h1>
        <p className="lede">
          Acuesten el teléfono en la mesa. Cada quien se sienta en un extremo: el nombre de arriba
          queda de ese lado.
        </p>
      </header>

      <div className="peek" aria-hidden="true">
        {PEEK.map((id) => {
          const character = getCharacter(id);
          return <img key={id} src={character.image} alt="" draggable={false} />;
        })}
      </div>

      <label className="field">
        <span className="field-label">
          <i className="swatch cyan" aria-hidden="true" />
          Arriba
        </span>
        <input
          value={names[1]}
          maxLength={16}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="next"
          aria-label="Nombre de quien se sienta arriba"
          onChange={(event) => onNames([names[0], event.target.value])}
        />
      </label>

      <label className="field">
        <span className="field-label">
          <i className="swatch pink" aria-hidden="true" />
          Abajo
        </span>
        <input
          value={names[0]}
          maxLength={16}
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          aria-label="Nombre de quien se sienta abajo"
          onChange={(event) => onNames([event.target.value, names[1]])}
        />
      </label>

      <div className="modes" role="radiogroup" aria-label="Tamaño del tablero">
        <button
          type="button"
          role="radio"
          aria-checked={mode === "rapido"}
          className={`mode${mode === "rapido" ? " on" : ""}`}
          onClick={() => onMode("rapido")}
        >
          <span className="mode-title">Rápido</span>
          <span className="mode-detail">
            {rapido} parejas{rapido === 8 ? " · 4×4" : ""}, al azar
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
          <span className="mode-detail">
            {todos} parejas · {characters.length} personas
          </span>
        </button>
      </div>

      <p className="rules">Voltea dos cartas. Si coinciden, sumas un punto y juegas otra vez.</p>

      <button type="submit" className="play">
        Jugar
      </button>
      <p className="fine">Los dibujos son provisionales. Luego se cambian por sus fotos.</p>
    </form>
  );
}
