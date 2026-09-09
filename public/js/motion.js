"use strict";

// Usado por boot.js e terminal.js para desligar suas coreografias
// animadas quando o usuário pede movimento reduzido no sistema.
export function prefersReducedMotion() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
