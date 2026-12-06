"use client";

import { useEffect, useState } from "react";
import { characters } from "@/data/characters";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";

const DISMISS_KEY = "finding-us-install-hint";

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function Pwa({ lang }: { lang: Lang }) {
  const [showHint, setShowHint] = useState(false);
  const text = copy(lang);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      const portraits = characters.map((character) => character.image);
      const urls = ["/", "/cover.webp?v=13", "/manifest.webmanifest", ...portraits];
      navigator.serviceWorker.register("/sw.js").then(() => {
        navigator.serviceWorker.ready.then((registration) => {
          registration.active?.postMessage({ type: "cache", urls });
        });
      }).catch(() => undefined);
    }

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      dismissed = true;
    }
    if (ios && !isStandalone() && !dismissed) setShowHint(true);
  }, []);

  if (!showHint) return null;

  return (
    <div className="install-hint safe-bottom" role="note">
      <p>{text.install}</p>
      <button
        type="button"
        onClick={() => {
          try {
            localStorage.setItem(DISMISS_KEY, "1");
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
