#!/usr/bin/env node
/* =========================================================
   SUNNAR_TERMINAL — Verificação pré-flight
   Roda: node scripts/check.mjs

   Zero dependências, zero build step — só módulos nativos do
   Node. Vive FORA de public/, portanto não é publicado.

   Seis checagens, todas motivadas por uma falha real e
   silenciosa (o site não avisa: fica em branco ou fica torto):
     1. Sintaxe dos módulos
     2. Imports resolvem E estão rastreados pelo git
     3. Rotas do routes.js casam com as <section> do index.html
     4. Assets referenciados existem em disco
     5. Nada de código inline (a CSP não tem 'unsafe-inline')
     6. Schema dos projetos + prova de que o mosaico fecha em 6
   ========================================================= */

import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = join(ROOT, "public");
const INDEX = join(PUBLIC, "index.html");

const failures = [];
const fail = (check, msg) => failures.push(`${check}: ${msg}`);

// `mark()` fixa o placar antes de uma checagem; `ok()` só imprime o
// visto se nada foi somado desde então — senão o relatório mostraria
// um visto ao lado de uma checagem que na verdade falhou.
let marker = 0;
const mark = () => (marker = failures.length);
const ok = (msg) => {
  if (failures.length === marker) console.log(`  ✓ ${msg}`);
};

/** Caminho relativo à raiz do repo, com barras normais (formato do git). */
const rel = (p) => relative(ROOT, p).split("\\").join("/");

/** Lista recursiva de arquivos com uma extensão. */
function walk(dir, ext, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, ext, out);
    else if (entry.endsWith(ext)) out.push(full);
  }
  return out;
}

const jsFiles = walk(join(PUBLIC, "js"), ".js");
const html = readFileSync(INDEX, "utf8");

/* ---------------------------------------------------------
   1. Sintaxe — um erro aqui deixa a página INTEIRA em branco,
   porque o navegador aborta o grafo de módulos todo.
   --------------------------------------------------------- */
console.log("\n[1/6] Sintaxe dos módulos");
mark();
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
  } catch (e) {
    fail("sintaxe", `${rel(file)}\n${String(e.stderr || e.message).trim()}`);
  }
}
ok(`${jsFiles.length} módulos sem erro de sintaxe`);

/* ---------------------------------------------------------
   2. Grafo de imports — um import que resolve em disco mas não
   está rastreado pelo git some no deploy (Cloudflare publica a
   partir do repo). Foi exatamente assim que o esc.js quase
   derrubou o site: existia local, invisível para o git.
   --------------------------------------------------------- */
console.log("[2/6] Imports resolvem e estão rastreados pelo git");
mark();
let tracked = null;
try {
  tracked = new Set(
    execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" })
      .split("\n")
      .filter(Boolean)
  );
} catch {
  console.log("  ! git indisponível — checagem de rastreamento pulada");
}

const IMPORT_RE = /(?:^|\n)\s*(?:import|export)[^"';]*?from\s*["']([^"']+)["']/g;
let importCount = 0;
for (const file of jsFiles) {
  const src = readFileSync(file, "utf8");
  for (const [, spec] of src.matchAll(IMPORT_RE)) {
    if (!spec.startsWith(".")) continue; // bare specifier: não se aplica
    importCount++;
    const target = resolve(dirname(file), spec);
    if (!existsSync(target)) {
      fail("import", `${rel(file)} importa "${spec}" — arquivo não existe`);
    } else if (tracked && !tracked.has(rel(target))) {
      fail(
        "import",
        `${rel(file)} importa "${spec}" — ${rel(target)} NÃO está rastreado ` +
          `pelo git. Rode: git add ${rel(target)}`
      );
    }
  }
}
ok(`${importCount} imports resolvidos${tracked ? " e rastreados" : ""}`);

/* ---------------------------------------------------------
   3. Rotas — routes.js é a fonte da verdade; toda rota precisa
   da <section class="view"> correspondente, senão a página
   abre vazia sem nenhum erro no console.
   --------------------------------------------------------- */
console.log("[3/6] Rotas casam com as <section> do index.html");
mark();
const sectionIds = new Set();
for (const [, tag] of html.matchAll(/<section\b([^>]*)>/g)) {
  const id = tag.match(/\bid="([^"]+)"/);
  const cls = tag.match(/\bclass="([^"]*)"/);
  if (id && cls && cls[1].split(/\s+/).includes("view")) sectionIds.add(id[1]);
}

let routeIds = null;
try {
  const mod = await import(pathToFileURL(join(PUBLIC, "js", "routes.js")).href);
  routeIds = mod.ROUTES.map((r) => r.id);
} catch (e) {
  fail("rotas", `não foi possível importar routes.js — ${e.message}`);
}

if (routeIds) {
  for (const id of routeIds) {
    if (!sectionIds.has(id)) {
      fail(
        "rotas",
        `rota "${id}" existe em routes.js mas não há ` +
          `<section id="${id}" class="view"> no index.html`
      );
    }
  }
  for (const id of sectionIds) {
    if (!routeIds.includes(id)) {
      fail("rotas", `<section id="${id}" class="view"> não tem rota em routes.js`);
    }
  }
  ok(`${routeIds.length} rotas: ${routeIds.join(", ")}`);
}

/* ---------------------------------------------------------
   4. Assets — href/src do HTML e url() dos CSS.
   --------------------------------------------------------- */
console.log("[4/6] Assets referenciados existem");
mark();
const isExternal = (u) =>
  /^(https?:|mailto:|data:|#|\/\/)/.test(u) || u.trim() === "";

let assetCount = 0;
const checkAsset = (url, fromFile) => {
  if (isExternal(url)) return;
  assetCount++;
  const clean = url.split(/[?#]/)[0];
  const target = clean.startsWith("/")
    ? join(PUBLIC, clean)
    : resolve(dirname(fromFile), clean);
  if (!existsSync(target)) {
    fail("asset", `${rel(fromFile)} referencia "${url}" — não existe`);
  }
};

for (const [, url] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
  checkAsset(url, INDEX);
}
for (const css of walk(join(PUBLIC, "css"), ".css")) {
  const src = readFileSync(css, "utf8");
  for (const [, url] of src.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
    checkAsset(url, css);
  }
}
ok(`${assetCount} assets locais encontrados`);

/* ---------------------------------------------------------
   5. Guarda de CSP — _headers não tem 'unsafe-inline'. Código
   inline é bloqueado silenciosamente em produção: funciona no
   `npx serve` local e some no ar.
   --------------------------------------------------------- */
console.log("[5/6] Nenhum código inline (guarda de CSP)");
mark();
for (const [tag] of html.matchAll(/<script\b[^>]*>/g)) {
  if (!/\bsrc=/.test(tag)) fail("csp", `<script> inline no index.html: ${tag}`);
}
if (/<style\b/.test(html)) fail("csp", "<style> inline no index.html");
for (const [, attr] of html.matchAll(/\s(on[a-z]{2,})\s*=/g)) {
  fail("csp", `handler inline "${attr}=" no index.html`);
}
for (const [m] of html.matchAll(/\sstyle="/g)) {
  fail("csp", `atributo style inline no index.html (${m.trim()}...)`);
}
ok("HTML livre de inline");

/* ---------------------------------------------------------
   6. Schema dos projetos + mosaico.

   O schema tem quatro allowlists (span, flow, type, cls) cujo
   valor errado FALHA EM SILÊNCIO: um span inválido cai no padrão
   e o card fica com a largura errada sem nenhum aviso; uma cls
   inválida é descartada e a linha do terminal perde a cor.
   --------------------------------------------------------- */
console.log("[6/6] Schema dos projetos e mosaico");
mark();

const SPAN_OK = ["full", "wide", "half", "third"];
const FLOW_OK = ["h", "v"];
const TYPE_OK = ["web", "cli", "infra", "embarcado"];
const CLS_OK = ["run", "ok", "warn", "sum"];
const KIND_OK = ["img", "term"];

let PRODUCTS = null;
let mosaico = null;
try {
  ({ PRODUCTS } = await import(
    pathToFileURL(join(PUBLIC, "js", "data", "products.js")).href
  ));
  mosaico = await import(pathToFileURL(join(PUBLIC, "js", "mosaico.js")).href);
} catch (e) {
  fail("schema", `não foi possível importar products.js/mosaico.js — ${e.message}`);
}

if (PRODUCTS && mosaico) {
  PRODUCTS.forEach((p, i) => {
    const onde = `products[${i}] (${p.code || "sem code"})`;

    if (!p.code) fail("schema", `${onde}: falta "code"`);
    if (!p.name) fail("schema", `${onde}: falta "name"`);
    if (!p.tagline) fail("schema", `${onde}: falta "tagline"`);

    if (p.layout) {
      const { span, flow } = p.layout;
      if (span !== undefined && !SPAN_OK.includes(span)) {
        fail("schema", `${onde}: span "${span}" — use ${SPAN_OK.join(" | ")}`);
      }
      if (flow !== undefined && !FLOW_OK.includes(flow)) {
        fail("schema", `${onde}: flow "${flow}" — use ${FLOW_OK.join(" | ")}`);
      }
    }

    if (!p.placeholder) {
      // O critério de entrada do Vault virando código: sem destino
      // que funcione, não é card, é promessa.
      if (!p.repo) fail("schema", `${onde}: sem "repo" — o critério de entrada exige repositório público`);
      if (!TYPE_OK.includes(p.type)) {
        fail("schema", `${onde}: type "${p.type}" — use ${TYPE_OK.join(" | ")}`);
      }
      if (Array.isArray(p.chips) && p.chips.length > 3) {
        fail("schema", `${onde}: ${p.chips.length} chips — o máximo é 3`);
      }
    }

    const m = p.media;
    if (m) {
      if (!KIND_OK.includes(m.kind)) {
        fail("schema", `${onde}: media.kind "${m.kind}" — use ${KIND_OK.join(" | ")}`);
      } else if (m.kind === "term") {
        (m.lines || []).forEach((l, j) => {
          if (l.cls !== undefined && !CLS_OK.includes(l.cls)) {
            fail("schema", `${onde}: media.lines[${j}].cls "${l.cls}" — use ${CLS_OK.join(" | ")}`);
          }
          if (typeof l.t !== "string") {
            fail("schema", `${onde}: media.lines[${j}] sem texto "t"`);
          }
        });
      } else if (m.kind === "img") {
        if (!m.src) fail("schema", `${onde}: media.kind "img" sem "src"`);
        else if (!existsSync(join(PUBLIC, m.src.replace(/^\//, "")))) {
          fail("schema", `${onde}: media.src "${m.src}" não existe em public/`);
        }
        if (!m.w || !m.h) {
          fail("schema", `${onde}: media img sem "w"/"h" (evita salto de layout no carregamento)`);
        }
      }
    }
  });

  // O planejador é função pura, então dá para PROVAR que ele fecha.
  const { planLayout, rowsOf, WIDTH, COLS } = mosaico;
  for (let n = 1; n <= 12; n++) {
    const falsos = Array.from({ length: n }, () => ({ media: { kind: "term" } }));
    const plano = planLayout(falsos);
    if (plano.length !== n) {
      fail("mosaico", `planLayout(${n}) devolveu ${plano.length} itens`);
      continue;
    }
    const somas = rowsOf(plano).map((l) => l.filter((c) => c !== null).length);
    const aberta = somas.findIndex((s) => s !== COLS);
    if (aberta !== -1) {
      fail("mosaico", `planLayout(${n}): linha ${aberta + 1} soma ${somas[aberta]}, não ${COLS}`);
    }
  }

  ok(`${PRODUCTS.length} entradas válidas · planejador fecha em 6 para N=1..12`);

  // ---- Mapa do arranjo atual ----
  const plano = planLayout(PRODUCTS);
  const modo = mosaico.isManual(PRODUCTS) ? "manual" : "automático";
  console.log(`\n  Mosaico · modo ${modo} · ${PRODUCTS.length} cards`);

  rowsOf(plano).forEach((linha, r) => {
    const vistos = [];
    linha.forEach((c) => {
      if (c !== null && vistos[vistos.length - 1] !== c) vistos.push(c);
    });
    const desc = vistos
      .map((c) => {
        const l = plano[c];
        const alto = l.tall ? "⇕" : "";
        return `${PRODUCTS[c].code} ${l.span}(${WIDTH[l.span]})${alto}`;
      })
      .join("  ");
    const soma = linha.filter((c) => c !== null).length;
    const nota = soma === COLS ? "ok" : `sobra ${COLS - soma}`;
    console.log(`    linha ${r + 1}  ${desc.padEnd(58)} = ${soma}  ${nota}`);
  });
  console.log("");
}

/* --------------------------------------------------------- */
if (failures.length) {
  console.error(`\n\u2717 ${failures.length} problema(s):\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error("");
  process.exit(1);
}
console.log("\n\u2713 TUDO OK — pronto para subir.\n");
