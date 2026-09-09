// View #boot — sequência de boot simulada. Ao concluir, dispara o
// callback (que grava a sessão e redireciona ao #mainframe).

"use strict";

import { prefersReducedMotion } from "../motion.js";

const BOOT_LINES = [
  { text: "SUNNAR_TERMINAL // MAEDA_LAB BIOS v2.4.0" },
  { text: "Inicializando runtime bare-metal .............", tail: "[ OK ]", cls: "ok" },
  { text: "Verificando integridade do disco .............", tail: "[ OK ]", cls: "ok" },
  { text: "Montando volumes de persistência local .......", tail: "[ OK ]", cls: "ok" },
  { text: "Subindo containers da sandbox ................", tail: "[ UP ]", cls: "ok" },
  { text: "Carregando pipelines de IA local .............", tail: "[ OK ]", cls: "ok" },
  { text: "Checando dependências de nuvem externa .......", tail: "[ 0 ]", cls: "warn" },
  { text: "Indexando THE_VAULT ..........................", tail: "[ OK ]", cls: "ok" },
  { text: "" },
  { text: "> Sistema pronto. Instância sandbox em execução estável." },
  { text: "> Abrindo terminal ..." },
];

// Timings (ms)
const LINE_DELAY = 240;
const END_HOLD = 700;

export function startBoot(onComplete) {
  const root = document.getElementById("boot");
  if (!root) return;

  // Evita reexecução se a view for reativada durante o boot.
  if (root.dataset.running === "true") return;
  root.dataset.running = "true";

  let finished = false;
  const timers = [];

  const finish = () => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    document.removeEventListener("keydown", onKey);
    root.dataset.running = "false";
    onComplete();
  };

  root.innerHTML = `
    <div class="boot-terminal" role="log" aria-live="polite">
      <div class="boot-output"></div>
      <p class="boot-skip">
        <button type="button" id="boot-skip-btn">[ pressione qualquer tecla para pular ]</button>
      </p>
    </div>
  `;

  const output = root.querySelector(".boot-output");

  const renderLine = ({ text, tail, cls }) => {
    const line = document.createElement("div");
    line.className = "boot-line";
    line.textContent = text;
    if (tail) {
      const span = document.createElement("span");
      span.className = cls || "";
      span.textContent = " " + tail;
      line.appendChild(span);
    }
    output.appendChild(line);
  };

  // Skip via botão ou tecla. Teclas puramente modificadoras e o Tab
  // não contam: navegar por teclado não deve pular o boot.
  const IGNORED_KEYS = ["Shift", "Control", "Alt", "Meta", "Tab", "CapsLock"];
  const skipBtn = root.querySelector("#boot-skip-btn");
  const onKey = (e) => {
    if (IGNORED_KEYS.includes(e.key)) return;
    finish();
  };
  skipBtn.addEventListener("click", finish);
  document.addEventListener("keydown", onKey);

  if (prefersReducedMotion()) {
    BOOT_LINES.forEach(renderLine);
    const cursor = document.createElement("span");
    cursor.className = "boot-cursor";
    output.appendChild(cursor);
    timers.push(setTimeout(finish, 400));
    return;
  }

  BOOT_LINES.forEach((lineData, i) => {
    timers.push(
      setTimeout(() => {
        renderLine(lineData);
        if (i === BOOT_LINES.length - 1) {
          const cursor = document.createElement("span");
          cursor.className = "boot-cursor";
          output.appendChild(cursor);
        }
      }, i * LINE_DELAY)
    );
  });

  timers.push(setTimeout(finish, BOOT_LINES.length * LINE_DELAY + END_HOLD));
}
