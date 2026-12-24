"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { copy } from "@/lib/i18n";

const SRC = "/audio/jingle-bells.mp3";

export function Carol({ lang, storageKey = "finding-us.muted" }: { lang: Lang; storageKey?: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  const text = copy(lang);

  useEffect(() => {
    let stored = false;
    try {
      stored = localStorage.getItem(storageKey) === "1";
    } catch {
      stored = false;
    }
    mutedRef.current = stored;
    setMuted(stored);

    const audio = new Audio(SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.35;
    audioRef.current = audio;

    const start = () => {
      const node = audioRef.current;
      if (!node || mutedRef.current || document.hidden) return;
      node.volume = 0.35;
      void node.play().then(
        () => {
          window.removeEventListener("pointerdown", start);
          window.removeEventListener("touchstart", start);
        },
        () => undefined,
      );
    };

    window.addEventListener("pointerdown", start);
    window.addEventListener("touchstart", start, { passive: true });
    if (!stored) start();

    const onVisibility = () => {
      const node = audioRef.current;
      if (!node) return;
      if (document.hidden) {
        node.pause();
        return;
      }
      if (!mutedRef.current) {
        node.volume = 0.35;
        void node.play().catch(() => undefined);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("touchstart", start);
      document.removeEventListener("visibilitychange", onVisibility);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, [storageKey]);

  function toggle() {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    try {
      localStorage.setItem(storageKey, next ? "1" : "0");
    } catch {
      /* Private mode can block storage. */
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (next) {
      audio.pause();
      return;
    }
    audio.volume = 0.35;
    void audio.play().catch(() => undefined);
  }

  const label = muted ? text.unmuteMusic : text.muteMusic;

  return (
    <button
      type="button"
      className={`sound-toggle${muted ? " is-muted" : ""}`}
      aria-pressed={muted}
      aria-label={label}
      onClick={toggle}
    >
      {muted ? <SpeakerOff /> : <SpeakerOn />}
    </button>
  );
}

function SpeakerOn() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="sound-icon">
      <path d="M4 9.2h3.1L12 5.4v13.2L7.1 14.8H4V9.2z" fill="currentColor" />
      <path d="M15.1 8.6a4.6 4.6 0 0 1 0 6.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17.4 6.2a7.6 7.6 0 0 1 0 11.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SpeakerOff() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="sound-icon">
      <path d="M4 9.2h3.1L12 5.4v13.2L7.1 14.8H4V9.2z" fill="currentColor" />
      <path d="M16 9.2l5 5.6M21 9.2l-5 5.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
