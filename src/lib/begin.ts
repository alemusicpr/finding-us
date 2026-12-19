export type PlayLevel = "easy" | "medium" | "hard";

/** A level the player tapped. "single" and anything saved from an older visit do not count. */
export function isPlayLevel(value: string | null | undefined): value is PlayLevel {
  return value === "easy" || value === "medium" || value === "hard";
}

/** The cover start stays closed until a level is chosen. A game without levels can always leave. */
export function canLeaveCover(requiresLevel: boolean, level: string | null): boolean {
  if (!requiresLevel) return true;
  return isPlayLevel(level);
}

/**
 * Play starts only when someone is chosen and, for a game with levels, a level
 * was tapped in this visit. A missing level is not treated as Easy.
 */
export function canBeginPlay(requiresLevel: boolean, playerId: string | null, level: string | null): boolean {
  if (!playerId) return false;
  if (!requiresLevel) return true;
  return isPlayLevel(level);
}
