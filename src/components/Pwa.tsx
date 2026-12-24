"use client";

import { useEffect, useState } from "react";
import type { GameConfig } from "@/data/games";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function Pwa({ lang, game }: { lang: Lang; game: GameConfig }) {
  const [showHint, setShowHint] = useState(false);
  const text = copy(lang);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      const urls = [...game.shell];
      navigator.serviceWorker
        .register(game.serviceWorker, { scope: game.scope })
        .then(() => {
          navigator.serviceWorker.ready.then((registration) => {
            registration.active?.postMessage({ type: "cache", urls });
          });
        })
        .catch(() => undefined);
    }

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(game.storage.install) === "1";
    } catch {
      dismissed = true;
    }
    if (ios && !isStandalone() && !dismissed) setShowHint(true);
  }, [game]);

  if (!showHint) return null;

  return (
    <div className="install-hint safe-bottom" role="note">
      <p>{text.install}</p>
      <button
        type="button"
        onClick={() => {
          try {
            localStorage.setItem(game.storage.install, "1");
          } catch {
            /* private mode */
          }
          setShowHint(false);
        }}
      >
        {text.installOk}
      </button>
    </div>
  );
}
