// View #whoami — saída do comando `whoami`: identificação do operador
// do domínio. A rota é a saída de um comando real, não uma página
// "sobre" — o tom é de relatório.

"use strict";

import { esc } from "../esc.js";

/** @type {{key: string, value: string, note?: string, tone?: "live"}[]} */
const SPEC = [
  { key: "local", value: "goiânia · go · br", note: "// disponível para remoto" },
  { key: "foco", value: "back-end python · ia generativa" },
  {
    key: "edu",
    value: "análise e desenvolvimento de sistemas · fiap",
    note: "// 2026 – 2028",
  },
  { key: "edu_prev", value: "técnico em eletrônica · ifg", note: "// concluído" },
  {
    key: "work_prev",
    value: "técnico eletrônico jr · kantar ibope media",
    note: "// troubleshooting e servidores sob SLA",
  },
  { key: "lang", value: "python · sql · java · javascript" },
  { key: "idiomas", value: "português nativo · inglês intermediário" },
  { key: "status", value: "aberto a estágio ou júnior em desenvolvimento", tone: "live" },
];

// Trajetória em primeira pessoa. `lead` (opcional) é a frase de
// abertura destacada do parágrafo.
/** @type {{lead?: string, text: string}[]} */
const TRAJECTORY = [
  {
    text:
      "Desenvolvo em Python com foco em back-end e IA generativa: pipelines com LLM e saída " +
      "validada por JSON Schema, filas de jobs em SQLite, automação RPA e testes com pytest " +
      "rodando em CI.",
  },
  {
    lead: "Vim do hardware.",
    text:
      "Fiz técnico em eletrônica no IFG e passei quase dois anos na Kantar IBOPE Media " +
      "diagnosticando equipamentos de medição de audiência, dispositivos de rede e servidores " +
      "de recepção, sob SLA. De lá trouxe o hábito de reproduzir a falha e provar a causa antes " +
      "de mexer no código.",
  },
  {
    text:
      "Hoje curso Análise e Desenvolvimento de Sistemas na FIAP. Os projetos que considero " +
      "prontos estão no vault, cada um com código público e, quando roda no navegador, uma demo.",
  },
];

// Reaproveita o .card-chips do #vault.
const STACK = [
  "Python",
  "FastAPI",
  "SQL / PostgreSQL",
  "SQLite",
  "LLMs / Claude API",
  "RPA / BotCity",
  "pytest",
  "GitHub Actions",
  "Docker",
  "Git",
  "Linux",
  "JavaScript",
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
        <p class="whoami-role">&gt; desenvolvedor python · back-end e ia generativa</p>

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
