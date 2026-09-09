"use strict";

import { currentRoute, handleRoute } from "./router.js";
import { BOOT, HOME } from "./routes.js";
import { startBoot } from "./views/boot.js";
import { initTerminal, renderCommands } from "./terminal.js";

const SESSION_KEY = "sunnar_booted";

// sessionStorage lança em alguns modos restritos do navegador — a falha
// degrada para "não bootado", nunca para uma exceção que deixaria a
// página em branco.
function hasBooted() {
  try {
    return sessionStorage.getItem(SESSION_KEY) !== null;
  } catch {
    return false;
  }
}

function handleSession() {
  const hash = window.location.hash;
  const atRoot = hash === "" || hash === `#${BOOT}`;

  if (!hasBooted()) {
    if (atRoot) {
      window.location.hash = `#${BOOT}`;
      return hash !== `#${BOOT}`; // só mudou o hash se estava vazio
    }
  } else if (atRoot) {
    window.location.hash = `#${HOME}`;
    return true;
  }

  return false;
}

function completeBoot() {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // Sem sessionStorage o boot roda a cada carga — degradação aceitável.
  }
  window.location.hash = `#${HOME}`;
}

function onRoute() {
  // O botão Voltar cai em #boot depois do boot já ter rodado; `replace`
  // troca a entrada atual em vez de empilhar outra e prender num laço.
  if (currentRoute() === BOOT && hasBooted()) {
    window.location.replace(`#${HOME}`);
    return;
  }

  const route = handleRoute();
  renderCommands(route);
  if (route === BOOT) {
    startBoot(completeBoot);
  }
}

function init() {
  initTerminal();

  const redirected = handleSession();
  if (!redirected) {
    onRoute();
  }
}

document.addEventListener("DOMContentLoaded", init);
window.addEventListener("hashchange", onRoute);
