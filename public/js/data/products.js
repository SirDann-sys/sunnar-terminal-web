// Dados dos projetos do #vault. Fonte única do conteúdo dos cards;
// renderizado por js/views/vault.js, geometria calculada por
// js/mosaico.js.
//
// Critério de entrada: um card precisa de destino que funcione. Todo
// projeto aqui tem `repo`; se roda no navegador, tem `demo` também.
// Projeto sem link não entra.

"use strict";

/**
 * @typedef {Object} Media
 * @property {"img"|"term"} kind
 * @property {string} path   Caminho no cabeçalho da moldura (decorativo)
 * @property {string} [src]  kind "img": arquivo sob public/ (versione o nome)
 * @property {string} [alt]  kind "img": texto alternativo
 * @property {number} [w]    kind "img": largura intrínseca
 * @property {number} [h]    kind "img": altura intrínseca
 * @property {{t: string, cls?: "run"|"ok"|"warn"|"sum"}[]} [lines]  kind "term"
 *
 * @typedef {Object} Product
 * @property {string} code      Código curto, estilo terminal (MAIÚSCULAS_NUM)
 * @property {string} name      Nome exibido
 * @property {"web"|"cli"|"infra"|"embarcado"} type  Vira a tag do card
 * @property {string} tagline   Uma linha: o que é
 * @property {string} [why]     Uma linha: por que existe
 * @property {string[]} chips   Até 3 tecnologias
 * @property {Media|null} media Prova de que existe
 * @property {string|null} demo URL que roda no navegador, ou null
 * @property {string} repo      URL do repositório — obrigatório
 * @property {string} meta      Metadado do rodapé (ano)
 * @property {{span?: string, flow?: string, tall?: boolean}} [layout]
 *           Opcional. Sem ele, js/mosaico.js calcula tudo a partir da
 *           quantidade de projetos. Declarar em UM card põe a lista
 *           inteira em modo manual.
 * @property {boolean} [placeholder]  Posição reservada, não é projeto
 */

function slotVazio(n) {
  const id = String(n).padStart(2, "0");
  return {
    code: `SLOT_${id}`,
    placeholder: true,
    name: "SLOT DISPONÍVEL",
    tagline: "posição reservada · sem conteúdo real",
    chips: [],
    media: {
      kind: "term",
      path: `./the_vault/slot_${id}`,
      lines: [
        { t: `$ cat ./the_vault/slot_${id}/README.md`, cls: "run" },
        { t: `cat: slot_${id}/README.md: sem conteúdo`, cls: "warn" },
        { t: "> posição reservada para projeto futuro", cls: "sum" },
      ],
    },
    demo: null,
    repo: null,
    meta: "—",
  };
}

// A ordem do array é a ordem na tela — o primeiro card ganha a linha
// inteira do mosaico.
/** @type {Product[]} */
export const PRODUCTS = [
  {
    code: "ORIGAMI_01",
    name: "Origami",
    type: "web",
    tagline: "Do texto ao episódio publicado: vozes, trilha, vídeo e capas com IA local.",
    why:
      "Escrever a história eu sei; narrar, ilustrar, musicar e montar cada episódio " +
      "à mão levava dias — queria uma linha de produção que só me chamasse para decidir.",
    chips: ["Python", "Claude API", "ComfyUI"],
    media: {
      kind: "img",
      path: "github.com/SirDann-sys/origami",
      src: "img/origami-v2.webp",
      alt: "Ilustração do Origami: um texto vira um tsuru de papel e sai como episódio em vídeo, passando por vozes, trilha, vídeo e capas",
      w: 1200,
      h: 675,
    },
    demo: "https://origami.sunnar.com.br/",
    repo: "https://github.com/SirDann-sys/origami",
    meta: "2026",
  },
  {
    code: "LUPA_01",
    name: "Lupa do Aluguel",
    type: "web",
    tagline: "Cola o contrato ou envia o PDF: aponta as cláusulas que violam a Lei do Inquilinato.",
    why:
      "Já vi gente assinando contrato de aluguel sem entender o que estava aceitando. " +
      "Aqui a IA só lê; quem aplica a lei é código testado, e cada achado cita o trecho.",
    chips: ["FastAPI", "LLM + JSON Schema", "PostgreSQL"],
    media: {
      kind: "img",
      path: "github.com/SirDann-sys/lupa-do-aluguel",
      src: "img/lupa-do-aluguel-v1.webp",
      alt: "Ilustração da Lupa do Aluguel: uma lupa sobre um contrato com cláusulas marcadas, destacando uma caução de 5 meses acima do limite de 3",
      w: 1200,
      h: 675,
    },
    demo: "https://sirdann-sys.github.io/lupa-do-aluguel/",
    repo: "https://github.com/SirDann-sys/lupa-do-aluguel",
    meta: "2026",
  },
  {
    code: "RPA_01",
    name: "Robô RPA Challenge",
    type: "cli",
    tagline: "Robô em Python com BotCity que preenche um formulário que embaralha os campos a cada rodada.",
    why:
      "Queria conhecer na prática o RPA em Python da BotCity e provar um robô " +
      "que acha cada campo pelo rótulo, não pela posição. Roda todo dia no GitHub Actions.",
    chips: ["Python", "BotCity", "GitHub Actions"],
    media: {
      kind: "img",
      path: "github.com/SirDann-sys/robo-rpa-challenge",
      src: "img/rpa-challenge-v2.webp",
      alt: "Ilustração do Robô RPA Challenge: formulário com campos embaralhados sendo preenchidos pelo rótulo, com 100% de acerto e execução diária",
      w: 1200,
      h: 675,
    },
    demo: "https://sirdann-sys.github.io/robo-rpa-challenge/",
    repo: "https://github.com/SirDann-sys/robo-rpa-challenge",
    meta: "2026",
  },
  {
    code: "KITSUNE_01",
    name: "Kitsune Badge",
    type: "embarcado",
    tagline: 'Crachá físico em ESP32: QR code, relógio com clima e pomodoro numa tela de 2.8".',
    why:
      "Queria mostrar meu trabalho em eventos sem pegar o celular, algo pequeno " +
      "e de pendurar no pescoço, que de quebra ainda ajudasse no foco.",
    chips: ["ESP32", "C++", "PlatformIO"],
    media: {
      kind: "img",
      path: "github.com/SirDann-sys/kitsune-badge",
      src: "img/kitsune-badge-v1.webp",
      alt: "As três telas do Kitsune Badge: QR code de acesso, relógio com clima e temporizador pomodoro",
      w: 1200,
      h: 675,
    },
    demo: null,
    repo: "https://github.com/SirDann-sys/kitsune-badge",
    meta: "2026",
  },
  {
    code: "SUNNAR_01",
    name: "Sunnar Terminal",
    type: "web",
    tagline: "Este site. SPA cyberpunk em HTML, CSS e JavaScript puro — sem framework, sem build.",
    why:
      "Queria uma vitrine que rodasse em qualquer navegador sem dependência nenhuma, " +
      "e que o próprio código fosse a prova de capacidade.",
    chips: ["JavaScript", "CSS", "Cloudflare Pages"],
    media: {
      kind: "img",
      path: "github.com/SirDann-sys/sunnar-terminal-web",
      src: "img/sunnar-terminal-v1.webp",
      alt: "Tela inicial do Sunnar Terminal: o nome SUNNAR em destaque sobre o terminal de navegação",
      w: 1200,
      h: 675,
    },
    demo: "https://sunnar.com.br/",
    repo: "https://github.com/SirDann-sys/sunnar-terminal-web",
    meta: "2026",
  },
  slotVazio(6),
];
