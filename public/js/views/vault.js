// View #vault — a rota é a saída de `ls -la ./the_vault`. Renderiza o
// mosaico a partir de js/data/products.js; a geometria vem de
// js/mosaico.js, este módulo só escreve data-span/data-flow/data-tall
// no <article>. A decisão de pixel vive toda no main.css.

"use strict";

import { PRODUCTS } from "../data/products.js";
import { planLayout, SPANS, FLOWS } from "../mosaico.js";
import { esc } from "../esc.js";

// Allowlists de tudo que vira classe ou atributo com regra CSS
// correspondente. esc() impede quebrar o atributo, não impede um
// valor arbitrário que não casa com nenhuma regra — daí o filtro.
const TYPES = ["web", "cli", "infra", "embarcado"];
const LINE_CLS = ["run", "ok", "warn", "sum"];
const MEDIA_KINDS = ["img", "term"];

function indice(i, total) {
  const n = (v) => String(v).padStart(2, "0");
  return `${n(i + 1)}/${n(total)}`;
}

// Cabeçalho da moldura: ponto, caminho, guia pontilhada e índice —
// mesma linguagem visual do boot log.
function mediaHeadHTML(path, i, total) {
  return `
    <p class="media-head">
      <span class="dot" aria-hidden="true"></span>
      <span class="path">${esc(path || "")}</span>
      <span class="lead" aria-hidden="true"></span>
      <span class="idx">${esc(indice(i, total))}</span>
    </p>
  `;
}

function mediaTermHTML(media) {
  const linhas = (media.lines || [])
    .map((l) => {
      const cls = LINE_CLS.includes(l.cls) ? ` class="${l.cls}"` : "";
      return `<span${cls}>${esc(l.t)}</span>`;
    })
    .join("\n");
  return `<pre class="media-body">${linhas}</pre>`;
}

// CSP (img-src 'self') bloqueia data: e host externo — o arquivo
// sempre mora em public/.
function mediaImgHTML(media) {
  const dim = media.w && media.h ? ` width="${esc(media.w)}" height="${esc(media.h)}"` : "";
  return (
    `<img class="media-body" src="${esc(media.src)}" alt="${esc(media.alt || "")}"` +
    `${dim} loading="lazy" decoding="async" />`
  );
}

function mediaHTML(p, i, total) {
  const m = p.media;
  if (!m || !MEDIA_KINDS.includes(m.kind)) return "";
  if (m.kind === "img" && !m.src) return "";

  const corpo = m.kind === "term" ? mediaTermHTML(m) : mediaImgHTML(m);
  return `
    <div class="card-media">
      <div class="media-frame">
        ${mediaHeadHTML(m.path, i, total)}
        ${corpo}
      </div>
    </div>
  `;
}

// Com demo, saem dois botões e o de código é secundário; só repo,
// sai um e é primário; sem os dois, não sai bloco de ações.
function actionsHTML(p) {
  if (!p.repo && !p.demo) return "";

  const botoes = [];
  if (p.demo) {
    botoes.push(
      `<a class="cta" href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">` +
        `Rodar <span aria-hidden="true">&rarr;</span></a>`
    );
  }
  if (p.repo) {
    const classe = p.demo ? "cta cta--ghost" : "cta";
    const seta = p.demo ? "" : ` <span aria-hidden="true">&rarr;</span>`;
    botoes.push(
      `<a class="${classe}" href="${esc(p.repo)}" target="_blank" rel="noopener noreferrer">` +
        `Código${seta}</a>`
    );
  }
  return `<div class="card-actions">${botoes.join("")}</div>`;
}

function tagHTML(p) {
  if (p.placeholder) return `<span class="tag tag--vazio">vazio</span>`;
  const tipo = TYPES.includes(p.type) ? p.type : "";
  const mod = tipo ? ` tag--${tipo}` : "";
  return `<span class="tag${mod}">${esc(tipo || "—")}</span>`;
}

function chipsHTML(p) {
  if (p.placeholder) {
    return `<ul class="card-chips" aria-hidden="true">${'<li class="chip-ghost"></li>'.repeat(3)}</ul>`;
  }
  const chips = (p.chips || []).slice(0, 3);
  if (!chips.length) return "";
  return `<ul class="card-chips">${chips.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`;
}

function cardHTML(p, layout, i, total) {
  const span = SPANS.includes(layout.span) ? layout.span : "half";
  const flow = FLOWS.includes(layout.flow) ? layout.flow : "v";
  const tall = layout.tall ? " data-tall" : "";
  const vazio = p.placeholder ? " data-placeholder" : "";

  // Em 2/6 de largura a linha do porquê vira parede de texto.
  const why =
    p.why && span !== "third"
      ? `<p class="card-why">${esc(p.why)}</p>`
      : "";

  // Slot vazio não é seção de conteúdo: vários <h2> iguais seriam
  // ruído para leitor de tela.
  const nome = p.placeholder
    ? `<p class="card-name">${esc(p.name)}</p>`
    : `<h2 class="card-name">${esc(p.name)}</h2>`;

  return `
    <article class="product-card glass" data-span="${span}" data-flow="${flow}"${tall}${vazio}>
      ${mediaHTML(p, i, total)}
      <div class="card-body">
        <div class="card-top">
          <span class="card-code">${esc(p.code)}</span>
          ${tagHTML(p)}
        </div>
        ${nome}
        <p class="card-tagline">${esc(p.tagline)}</p>
        ${why}
        ${chipsHTML(p)}
        <div class="card-footer">
          <span class="card-meta">${esc(p.meta)}</span>
          ${actionsHTML(p)}
        </div>
      </div>
    </article>
  `;
}

// Idempotente: só popula uma vez (evita re-render a cada rota).
export function renderVault() {
  const root = document.getElementById("vault");
  if (!root || root.dataset.rendered === "true") return;

  const total = PRODUCTS.length;
  const plano = planLayout(PRODUCTS);
  const cards = PRODUCTS.map((p, i) => cardHTML(p, plano[i] || {}, i, total)).join("");

  // Slot não é módulo: o total conta só o que é projeto de verdade.
  const modulos = PRODUCTS.filter((p) => !p.placeholder).length;

  const aviso = modulos
    ? ""
    : `<p class="vault-note">&gt; nenhum módulo indexado. as posições abaixo estão reservadas.</p>`;

  root.innerHTML = `
    <div class="section-inner">
      <header class="vault-header">
        <p class="route-cmd"><span class="u">sunnar@root:~$</span> ls -la ./the_vault</p>
        <h1 class="vault-title">THE_VAULT</h1>
        <p class="vault-subtitle">
          O que eu construí e está no ar. Cada módulo tem código visível e roda.
        </p>
      </header>

      <div class="vault-bar">
        <span class="tot">total ${esc(modulos)}</span>
        <span class="rule" aria-hidden="true"></span>
        <span>${modulos === 1 ? "módulo" : "módulos"}</span>
      </div>
      ${aviso}

      <div class="vault-grid">${cards}</div>
    </div>
  `;

  root.dataset.rendered = "true";
}
