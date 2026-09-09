// View #whoami — saída do comando `whoami`: identificação do operador
// do domínio. A rota é a saída de um comando real, não uma página
// "sobre" — o tom é de relatório.

"use strict";

import { esc } from "../esc.js";

/** @type {{key: string, value: string, note?: string, tone?: "live"}[]} */
const SPEC = [
  { key: "local", value: "goiânia · go · br", note: "// aberto a mudança" },
  {
    key: "edu",
    value: "análise e desenvolvimento de sistemas · fiap",
    note: "// em curso",
  },
  { key: "edu_prev", value: "técnico em eletrônica · ifg", note: "// concluído" },
  {
    key: "work_prev",
    value: "técnico eletrônico jr · kantar",
    note: "// bancada e servidores",
  },
  { key: "lang", value: "python · java · c · dart" },
  { key: "infra", value: "linux · docker · git · redes" },
  { key: "idiomas", value: "português nativo · inglês técnico", note: "// leitura" },
  { key: "status", value: "aberto a estágio em desenvolvimento", tone: "live" },
];

// Trajetória em primeira pessoa. `lead` (opcional) é a frase de
// abertura destacada do parágrafo.
/** @type {{lead?: string, text: string}[]} */
const TRAJECTORY = [
  {
    text:
      "Vim do hardware. Fiz técnico em eletrônica no IFG e passei quase dois anos em bancada " +
      "de assistência técnica, diagnosticando equipamento de medição de audiência, dispositivos " +
      "de rede e servidores de recepção.",
  },
  {
    lead: "Bancada não é coisa que eu deixei para trás. É onde eu aprendi a trabalhar.",
    text:
      "Depurar uma placa é a mesma disciplina que depurar um sistema: isolar a variável, " +
      "reproduzir a falha, provar a causa antes de trocar a peça. Mudou o substrato, não o raciocínio.",
  },
  {
    text:
      "Hoje estudo Análise e Desenvolvimento de Sistemas na FIAP e levo o resto do ofício junto: " +
      "operar sob SLA e registrar o que foi feito para o próximo entender sem precisar perguntar. " +
      "Este domínio é onde eu testo coisas: o que sobrevive ao teste vira módulo no vault, o resto " +
      "fica como aprendizado.",
  },
];

// Reaproveita o .card-chips do #vault.
const STACK = [
  "Python",
  "Java",
  "C",
  "Dart / Flutter",
  "HTML / CSS",
  "JavaScript",
  "Git",
  "Linux",
  "Docker",
  "Arduino",
];

// `external: true` abre em nova aba (com rel de segurança); mailto:
// navega na própria aba.
/** @type {{label: string, href: string, external?: boolean}[]} */
const CONTACTS = [
  {
    label: "OPEN: linkedin",
    href: "https://www.linkedin.com/in/danilo-mendestc/",
    external: true,
  },
  { label: "OPEN: github", href: "https://github.com/SirDann-sys", external: true },
  { label: "MAIL: contato", href: "mailto:contato@sunnar.com.br" },
];

function specRowHTML({ key, value, note, tone }) {
  const valClass = tone ? ` ${esc(tone)}` : "";
  const noteHTML = note ? ` <span class="dim">${esc(note)}</span>` : "";

  return `
    <div class="whoami-spec-row">
      <span class="whoami-spec-key">${esc(key)}</span>
      <span class="whoami-spec-val${valClass}">${esc(value)}${noteHTML}</span>
    </div>
  `;
}

function trajectoryHTML({ lead, text }) {
  const leadHTML = lead ? `<strong>${esc(lead)}</strong> ` : "";
  return `<p>${leadHTML}${esc(text)}</p>`;
}

function contactHTML({ label, href, external }) {
  const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
  return `<a class="cmd-btn glass" href="${esc(href)}"${attrs}>[ ${esc(label)} ]</a>`;
}

export function renderWhoami() {
  const root = document.getElementById("whoami");
  if (!root || root.dataset.rendered === "true") return;

  const spec = SPEC.map(specRowHTML).join("");
  const trajectory = TRAJECTORY.map(trajectoryHTML).join("");
  const stack = STACK.map((s) => `<li>${esc(s)}</li>`).join("");
  const contacts = CONTACTS.map(contactHTML).join("");

  root.innerHTML = `
    <div class="section-inner">
      <div class="whoami-wrap">

        <p class="route-cmd"><span class="u">sunnar@root:~$</span> whoami</p>
        <h1 class="whoami-out">danilo_mendes</h1>
        <p class="whoami-role">&gt; desenvolvedor em formação · base em hardware, redes e linux</p>

        <div class="whoami-spec glass">${spec}</div>

        <h2 class="whoami-h">// TRAJETÓRIA</h2>
        <div class="whoami-prose">${trajectory}</div>

        <h2 class="whoami-h">// STACK</h2>
        <ul class="card-chips">${stack}</ul>

        <h2 class="whoami-h">// CONTATO</h2>
        <div class="whoami-links">${contacts}</div>

        <p class="whoami-log">&gt; LOG: sessão de usuário carregada.</p>

      </div>
    </div>
  `;

  root.dataset.rendered = "true";
}
