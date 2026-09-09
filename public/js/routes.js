// Fonte única da verdade das rotas da SPA: id, renderizador e comando
// do terminal. router.js, terminal.js e app.js derivam tudo daqui —
// adicionar uma rota é editar este arquivo, criar a view e pôr a
// <section> no index.html.

"use strict";

import { renderMainframe } from "./views/mainframe.js";
import { renderVault } from "./views/vault.js";
import { renderWhoami } from "./views/whoami.js";

export const HOME = "mainframe";
export const BOOT = "boot";

/**
 * @typedef {Object} Route
 * @property {string} id  Casa com o hash e com o id da <section class="view">
 * @property {(() => void)|null} render  Renderizador lazy da view
 * @property {{label: string, typed: string}|null} command
 *           Botão no terminal global: `label` é o rótulo exibido, `typed` é
 *           o que a coreografia digita no prompt.
 */

/** A ordem deste array é a ordem dos botões no terminal.
 * @type {Route[]} */
export const ROUTES = [
  { id: BOOT, render: null, command: null },
  {
    id: "vault",
    render: renderVault,
    command: { label: "LIST: ./the_vault", typed: "ls -la ./the_vault" },
  },
  {
    id: "whoami",
    render: renderWhoami,
    command: { label: "RUN: whoami", typed: "whoami" },
  },
  {
    id: HOME,
    render: renderMainframe,
    command: { label: "cd: ~", typed: "cd ~" },
  },
];

export const VALID_ROUTES = ROUTES.map((r) => r.id);

export function getRoute(id) {
  return ROUTES.find((r) => r.id === id) || ROUTES.find((r) => r.id === HOME);
}
