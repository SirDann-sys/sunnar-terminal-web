// Planejador de layout do mosaico (#vault): calcula a geometria dos
// cards a partir da quantidade de projetos, para que adicionar um
// projeto continue sendo só acrescentar um objeto ao products.js.
// Função pura, sem DOM — o render consome o plano, não o calcula.

"use strict";

export const COLS = 6;
export const WIDTH = { full: 6, wide: 4, half: 3, third: 2 };

// Allowlists — valor fora daqui cai no padrão, nunca gera atributo solto.
export const SPANS = ["full", "wide", "half", "third"];
export const FLOWS = ["h", "v"];

// Arranjos fixos para as contagens pequenas. Toda linha soma 6:
//   1 [6] · 2 [3+3] · 3 [6][3+3] · 4 [6][2+2+2]
//   5 [6][4+2][3+3] · 6 [6][3+3][2+2+2]
const ARRANJOS = {
  1: ["full"],
  2: ["half", "half"],
  3: ["full", "half", "half"],
  4: ["full", "third", "third", "third"],
  5: ["full", "wide", "third", "half", "half"],
  6: ["full", "half", "half", "third", "third", "third"],
};

// Formatos de linha que fecham em 6, alternados nessa ordem — sem
// alternar, N grande viraria um `full` seguido de fileiras iguais.
const LINHAS = [
  ["half", "half"],
  ["third", "third", "third"],
  ["wide", "third"],
];

/**
 * Larguras para N cards. Até 6 usa a tabela de arranjos; de 7 em
 * diante abre com um `full` e alterna os formatos de LINHAS, com
 * o resto (1, 2 ou 3 cards) fechando a última linha.
 */
export function autoSpans(n) {
  if (n <= 0) return [];
  if (ARRANJOS[n]) return ARRANJOS[n].slice();

  const spans = ["full"];
  let resto = n - 1;
  let i = 0;

  while (resto > 3) {
    const linha = LINHAS[i % LINHAS.length];
    spans.push(...linha);
    resto -= linha.length;
    i += 1;
  }

  if (resto === 1) spans.push("full");
  else if (resto === 2) spans.push("half", "half");
  else if (resto === 3) spans.push("third", "third", "third");

  return spans;
}

function temMidia(p) {
  return Boolean(p && p.media && p.media.kind);
}

function normalizar(layout, produto) {
  const l = layout || {};
  const span = SPANS.includes(l.span) ? l.span : "half";
  let flow = FLOWS.includes(l.flow) ? l.flow : "v";
  // `h` sem mídia deixaria a coluna da esquerda vazia.
  if (flow === "h" && !temMidia(produto)) flow = "v";
  return { span, flow, tall: Boolean(l.tall) };
}

// Modo manual: basta UM card declarar `layout` para o planejador sair
// de cena. É tudo-ou-nada — meio automático seria surpresa depois.
export function isManual(products) {
  return products.some((p) => p && p.layout);
}

export function planLayout(products) {
  if (!Array.isArray(products) || products.length === 0) return [];

  if (isManual(products)) {
    return products.map((p) => normalizar(p.layout, p));
  }

  const spans = autoSpans(products.length);
  return products.map((p, i) => ({
    span: spans[i],
    // `full` é largo o bastante para mídia à esquerda e corpo à direita.
    flow: spans[i] === "full" && temMidia(p) ? "h" : "v",
    tall: false,
  }));
}

/**
 * Simula o auto-placement esparso do CSS Grid (sem `dense`) para saber
 * que card cai em que linha. Usado pelo mapa do check.mjs.
 *
 * @param {{span: string, tall: boolean}[]} plan
 * @returns {(number|null)[][]} matriz linha × coluna com o índice do card
 */
export function rowsOf(plan) {
  const grid = [];
  const linha = (r) => (grid[r] || (grid[r] = new Array(COLS).fill(null)));

  const cabe = (r, c, w, h) => {
    if (c + w > COLS) return false;
    for (let i = 0; i < h; i++) {
      for (let j = 0; j < w; j++) {
        if (linha(r + i)[c + j] !== null) return false;
      }
    }
    return true;
  };

  let cr = 0;
  let cc = 0;

  plan.forEach((l, idx) => {
    const w = WIDTH[l.span] || WIDTH.half;
    const h = l.tall ? 2 : 1;

    // Regra esparsa: o cursor avança, nunca volta para tapar buraco.
    while (!cabe(cr, cc, w, h)) {
      cc += 1;
      if (cc >= COLS) {
        cc = 0;
        cr += 1;
      }
    }

    for (let i = 0; i < h; i++) {
      for (let j = 0; j < w; j++) linha(cr + i)[cc + j] = idx;
    }

    cc += w;
    if (cc >= COLS) {
      cc = 0;
      cr += 1;
    }
  });

  return grid;
}
