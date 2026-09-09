# Sunnar Terminal

**No ar:** https://sunnar.com.br

Portfólio web de Danilo Mendes Bomfim, com estética *cyberpunk terminal*: fundo grafite, neons ciano/magenta, glassmorphism e scanlines de CRT.

SPA estática, **sem framework e sem build step** — apenas HTML, CSS e ES Modules nativos.

## Como rodar

ES Modules exigem um servidor HTTP (não funcionam via `file://`):

```bash
npx serve public
```

Abra a URL indicada (ex.: `http://localhost:3000`).

## Verificação

```bash
node scripts/check.mjs
```

Sem dependências, roda em ~1 segundo. Confere sintaxe dos módulos, se os imports resolvem e estão rastreados pelo git, se as rotas de `routes.js` casam com as `<section>` do `index.html`, se os assets referenciados existem, ausência de código inline (guarda de CSP) e o schema dos projetos do `#vault`.

## Navegação — terminal híbrido

A navegação vive num terminal fixo na base da tela. O prompt `sunnar@root:~$` pisca e os botões-comando simulam a digitação de um comando real antes de rotear (`ls -la ./the_vault`, `whoami`, `cd ~`). No mobile, o terminal colapsa numa barra fina que expande em slide-up ao toque.

O `#whoami` leva a metáfora ao pé da letra: a rota é a **saída** do comando, não uma página "sobre".

## Estrutura

```
public/                  ← raiz publicável (Cloudflare Pages: output directory)
├── index.html           # Shell: views + terminal + overlay de CRT
├── _headers             # Cabeçalhos de segurança (CSP, HSTS, etc.)
├── _redirects           # /favicon.ico → /icons/favicon.ico
├── site.webmanifest
├── icons/
├── css/
│   ├── variables.css    # Design tokens
│   ├── main.css         # Reset, views, glass, CRT, cards, terminal
│   ├── fonts.css        # @font-face das fontes self-hosted
│   └── fonts/           # Orbitron + Share Tech Mono (.woff2, OFL — ver NOTICE)
└── js/
    ├── app.js           # Entry point: sessão, bootstrap, orquestração
    ├── routes.js        # Fonte única das rotas
    ├── router.js        # Roteamento por hash + render lazy
    ├── terminal.js       # Motor da navegação híbrida
    ├── esc.js            # Escape de HTML
    ├── mosaico.js        # Planejador do mosaico do #vault (função pura)
    ├── motion.js         # prefers-reduced-motion
    ├── data/products.js  # Conteúdo dos cards do vault
    └── views/            # boot, mainframe, vault, whoami

scripts/check.mjs        # Verificação pré-flight
```

## Deploy (Cloudflare Pages)

- **Framework preset:** `None`
- **Build command:** *(vazio)*
- **Build output directory:** `public`

## Rotas

- `#boot` — sequência de inicialização (uma vez por sessão de aba)
- `#mainframe` — home: hero SUNNAR + terminal
- `#vault` — vitrine de projetos. Mosaico de 6 colunas com geometria calculada a partir da quantidade de itens (`js/mosaico.js`)
- `#whoami` — saída do comando `whoami`: perfil, trajetória, stack e contato

## Acessibilidade

- Respeita `prefers-reduced-motion` (desliga scanlines/flicker e a digitação char-a-char do prompt)
- Botões-comando são `<button>` reais, com `:focus-visible`
- Regiões rotuladas e anúncio único por navegação; funciona mesmo sem a animação

## Licença

Ver [`LICENSE`](./LICENSE) — código proprietário, publicado para avaliação de portfólio. SUNNAR é marca registrada. As fontes em `public/css/fonts/` seguem SIL OFL 1.1 — ver [`NOTICE`](./NOTICE).
