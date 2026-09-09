"use strict";

import { BOOT, HOME, VALID_ROUTES, getRoute } from "./routes.js";

// O primeiro roteamento não move o foco: a página acabou de carregar
// e roubar o foco atrapalharia quem chegou por deep-link.
let firstRoute = true;

export function currentRoute() {
  const id = window.location.hash.replace("#", "") || HOME;
  return VALID_ROUTES.includes(id) ? id : HOME;
}

// Os botões do terminal são recriados a cada rota, então o foco cairia
// no <body> sem isto — move para o h1 pra leitores de tela anunciarem.
function focusView(view) {
  const heading = view.querySelector("h1");
  if (!heading) return;
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });
}

export function handleRoute() {
  const id = currentRoute();

  // 1) Render lazy do conteúdo (idempotente por view).
  const route = getRoute(id);
  if (route.render) route.render();

  // 2) Alterna a view ativa.
  let active = null;
  document.querySelectorAll(".view").forEach((view) => {
    const isActive = view.id === id;
    view.classList.toggle("active", isActive);
    if (isActive) active = view;
  });

  // 3) Terminal global: oculto no boot, visível nas demais views.
  const terminal = document.getElementById("terminal-nav");
  if (terminal) {
    const hideTerminal = id === BOOT;
    terminal.classList.toggle("hidden", hideTerminal);
    if (hideTerminal) terminal.classList.remove("expanded");
  }

  // Topo sem animação: o scroll-behavior smooth do CSS competiria
  // com o fade-in da view.
  window.scrollTo({ top: 0, behavior: "instant" });

  // Sem foco no primeiro render nem no boot, que tem o próprio botão
  // de pular como alvo natural.
  if (!firstRoute && id !== BOOT && active) focusView(active);
  firstRoute = false;

  return id;
}
