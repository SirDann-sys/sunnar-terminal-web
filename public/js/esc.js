"use strict";

// Escapa texto para injeção segura via innerHTML (usado por #vault e
// #whoami). Cobre conteúdo de elemento e valor de atributo entre aspas.
export function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
