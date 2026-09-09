// View #mainframe (home) — hero com o logo SUNNAR e posicionamento
// curto. Quem opera o domínio vive em #whoami; a navegação vive no
// terminal global da base (#terminal-nav).

"use strict";

export function renderMainframe() {
  const root = document.getElementById("mainframe");
  if (!root || root.dataset.rendered === "true") return;

  root.innerHTML = `
    <div class="mainframe-hero">
      <p class="eyebrow">// SUNNAR_TERMINAL · MAINFRAME</p>

      <h1 class="mainframe-logo">SUNNAR</h1>

      <!-- Evite ã/õ nesta linha: em Orbitron o til lê como acento grave
           neste corpo. Agudos e circunflexos renderizam bem. -->
      <p class="mainframe-tagline">
        &gt; Este domínio é a minha bancada de testes.
      </p>

      <p class="mainframe-sub">
        engenharia de software · infraestrutura local · eletrônica
      </p>

      <p class="mainframe-status">&gt; STATUS: Ativo. Aberto a oportunidades de estágio.</p>
    </div>
  `;

  root.dataset.rendered = "true";
}
