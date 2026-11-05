import confetti from 'canvas-confetti';
import type { Theme } from '../../shared/types';

export function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* unsupported */
  }
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Big celebratory burst in the theme's style. */
export function celebrate(theme: Theme) {
  if (prefersReducedMotion()) return;
  const scalar = 2.2;
  const shapes =
    theme === 'romantic'
      ? ['💖', '💗', '❤️', '🌹'].map((text) => confetti.shapeFromText({ text, scalar }))
      : ['😘', '🎉', '💅', '💖', '🔥'].map((text) => confetti.shapeFromText({ text, scalar }));
  const colors = theme === 'romantic' ? ['#ff4f87', '#f7c9a6', '#ffd1dc', '#ffffff'] : ['#ff2e88', '#c8ff3d', '#1b1020', '#7c5cff'];

  const fire = (ratio: number, opts: confetti.Options) =>
    confetti({ origin: { y: 0.65 }, particleCount: Math.floor(160 * ratio), ...opts });

  fire(0.3, { spread: 30, startVelocity: 55, shapes, scalar, colors });
  fire(0.25, { spread: 70, shapes: ['circle'], colors });
  fire(0.35, { spread: 110, decay: 0.91, scalar: 0.9, colors });
  setTimeout(() => {
    confetti({ particleCount: 40, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, shapes, scalar, colors });
    confetti({ particleCount: 40, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, shapes, scalar, colors });
  }, 280);
}
