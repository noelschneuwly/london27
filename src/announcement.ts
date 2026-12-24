// „Mind the gap“-Durchsage. Feste Audiodatei statt Sprachausgabe des Browsers,
// damit auf jedem Gerät dieselbe Männerstimme zu hören ist.
import type { LegKind } from "./data";

const TUBE_KINDS: ReadonlySet<LegKind> = new Set<LegKind>(["piccadilly", "district", "jubilee"]);
export const isTube = (kind: LegKind): boolean => TUBE_KINDS.has(kind);

const audio = new Audio("./audio/mind-the-gap.mp3");
audio.preload = "auto";

export function mindTheGap(): void {
  audio.currentTime = 0; // bei schnellen Klicks von vorne beginnen
  audio.play().catch((error) => console.warn("Durchsage konnte nicht abgespielt werden", error));
}

/**
 * iOS erlaubt Ton erst nach einem Klick. Der Treffertest auf der Karte ist asynchron,
 * daher das Audioelement direkt beim ersten Klick mit load() freischalten.
 */
export function unlockAudio(): void {
  window.addEventListener("click", () => audio.load(), { once: true, capture: true });
}
