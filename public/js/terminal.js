// Motor do terminal global fixo (#terminal-nav): monta os botões-comando,
// simula a digitação no prompt e navega por hash. Não importa o router
// (evitaria ciclo) — só seta window.location.hash e deixa o hashchange
// acionar o roteamento.

"use strict";

import { ROUTES } from "./routes.js";
import { prefersReducedMotion } from "./motion.js";
import { esc } from "./esc.js";

// Derivado do registro de rotas — renderCommands omite o comando da
// rota atual, então não se navega para si mesmo.
const COMMANDS = ROUTES.filter((r) => r.command).map((r) => ({
  id: r.id,
  label: r.command.label,
  typed: r.command.typed,
  route: `#${r.id}`,
}));

// Timings da coreografia de digitação (ms)
const CHAR_DELAY = 42;
const EXEC_DELAY = 480;
const REDUCED_DELAY = 120;

// Breakpoint do layout colapsável — o mesmo do main.css.
const MOBILE_QUERY = "(max-width: 640px)";

let isTyping = false; // trava de reentrância
let els = null;

function cacheEls() {
  if (els) return els;
  els = {
    nav: document.getElementById("terminal-nav"),
    toggle: document.getElementById("prompt-toggle"),
    input: document.querySelector("#terminal-nav .prompt-input"),
    list: document.getElementById("cmd-list"),
    status: document.getElementById("cmd-status"),
  };
  return els;
}

function isCollapsible() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia(MOBILE_QUERY).matches
  );
}

// No desktop a lista de comandos está sempre visível — anunciar
// aria-expanded="false" ali seria mentira para leitor de tela.
function syncExpanded() {
  const { nav, toggle } = cacheEls();
  if (!nav || !toggle) return;
  const expanded = isCollapsible() ? nav.classList.contains("expanded") : true;
  toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
}

export function renderCommands(route) {
  const { list } = cacheEls();
  if (!list) return;

  const visible = COMMANDS.filter((c) => c.id !== route);
  list.innerHTML = visible
    .map(
      (c) =>
        `<button type="button" class="cmd-btn glass" data-route="${esc(c.route)}" ` +
        `data-typed="${esc(c.typed)}">[ ${esc(c.label)} ]</button>`
    )
    .join("");
}

function runCommand(cmd) {
  if (isTyping) return;
  const { nav, input, list, status } = cacheEls();
  if (!nav || !input || !list) return;

  isTyping = true;
  nav.classList.add("executing");
  input.textContent = "";
  list.querySelectorAll(".cmd-btn").forEach((b) => (b.disabled = true));

  const navigate = () => {
    try {
      // Anúncio único; o prompt não tem aria-live de propósito —
      // anunciaria um caractere por vez durante a digitação.
      if (status) status.textContent = `Executando ${cmd.typed}`;

      window.location.hash = cmd.route;
      input.textContent = "";
      nav.classList.remove("executing");
      nav.classList.remove("expanded"); // colapsa no mobile após navegar
      syncExpanded();
    } finally {
      // Destrava mesmo se algo acima falhar — senão o terminal
      // morreria até um F5.
      isTyping = false;
    }
  };

  if (prefersReducedMotion()) {
    input.textContent = cmd.typed;
    window.setTimeout(navigate, REDUCED_DELAY);
    return;
  }

  const chars = cmd.typed.split("");
  let i = 0;
  const typeNext = () => {
    if (i < chars.length) {
      input.textContent += chars[i++];
      window.setTimeout(typeNext, CHAR_DELAY);
    } else {
      window.setTimeout(navigate, EXEC_DELAY);
    }
  };
  typeNext();
}

export function initTerminal() {
  const { nav, toggle, list } = cacheEls();

  if (list) {
    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".cmd-btn");
      if (!btn || btn.disabled) return;
      runCommand({ route: btn.dataset.route, typed: btn.dataset.typed });
    });
  }

  if (nav && toggle) {
    toggle.addEventListener("click", () => {
      nav.classList.toggle("expanded");
      syncExpanded();
    });
  }

  // O valor correto de aria-expanded depende do breakpoint: ao cruzar
  // o limite, o estado anunciado precisa acompanhar.
  if (typeof window.matchMedia === "function") {
    const mq = window.matchMedia(MOBILE_QUERY);
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", syncExpanded);
    } else if (typeof mq.addListener === "function") {
      mq.addListener(syncExpanded); // Safari < 14
    }
  }

  syncExpanded();
}
