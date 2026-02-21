"use strict";

const cipherTypeEl = document.getElementById("cipherType");
const caesarOptionsEl = document.getElementById("caesarOptions");
const shiftEl = document.getElementById("shift");
const alphabetEl = document.getElementById("alphabet");
const plainTextEl = document.getElementById("plainText");
const resultTextEl = document.getElementById("resultText");
const errorBoxEl = document.getElementById("errorBox");

const metaTypeEl = document.getElementById("metaType");
const metaModuloEl = document.getElementById("metaModulo");
const metaKEl = document.getElementById("metaK");
const metaKRowEl = document.getElementById("metaKRow");

const btnEncrypt = document.getElementById("btnEncrypt");
const btnDecrypt = document.getElementById("btnDecrypt");
const btnSwap = document.getElementById("btnSwap");

const DEFAULT_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" +
  "ÁÉÍÓÚÜÑáéíóúüñ" +
  "0123456789" +
  " .,;:¡!¿?()[]{}-_'\"@#/\\\n";

alphabetEl.value = DEFAULT_ALPHABET;

function mod(n, m) {
  return ((n % m) + m) % m;
}

function setError(message) {
  errorBoxEl.textContent = message || "";
}

function validateAlphabet(alphabet) {
  if (!alphabet || alphabet.length < 2) {
    return { ok: false, error: "El alfabeto debe tener al menos 2 caracteres." };
  }

  const seen = new Set();
  for (const ch of alphabet) {
    if (seen.has(ch)) {
      return { ok: false, error: `El alfabeto tiene un carácter duplicado: "${ch}".` };
    }
    seen.add(ch);
  }

  return { ok: true };
}

function buildIndexMap(alphabet) {
  const map = new Map();
  for (let i = 0; i < alphabet.length; i++) {
    map.set(alphabet[i], i);
  }
  return map;
}

function getCipherConfig() {
  const type = cipherTypeEl.value;
  const alphabet = alphabetEl.value;

  const validation = validateAlphabet(alphabet);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const n = alphabet.length;

  const shiftRaw = parseInt(shiftEl.value, 10);
  const shift = Number.isFinite(shiftRaw) ? shiftRaw : 0;

  return { ok: true, type, alphabet, n, shift };
}

function caesarTransform(text, alphabet, shift) {
  const n = alphabet.length;
  const indexMap = buildIndexMap(alphabet);

  let out = "";
  for (const ch of text) {
    const idx = indexMap.get(ch);
    if (idx === undefined) {
      out += ch;
      continue;
    }
    const newIdx = mod(idx + shift, n);
    out += alphabet[newIdx];
  }

  return out;
}

function atbashTransform(text, alphabet) {
  const n = alphabet.length;
  const indexMap = buildIndexMap(alphabet);

  let out = "";
  for (const ch of text) {
    const idx = indexMap.get(ch);
    if (idx === undefined) {
      out += ch;
      continue;
    }
    const newIdx = (n - 1) - idx;
    out += alphabet[newIdx];
  }

  return out;
}

function updateMeta() {
  const selectedType = cipherTypeEl.value;
  const isCaesarSelected = selectedType === "caesar";

  caesarOptionsEl.style.display = isCaesarSelected ? "flex" : "none";
  shiftEl.disabled = !isCaesarSelected;

  metaKRowEl.style.display = isCaesarSelected ? "block" : "none";

  const cfg = getCipherConfig();

  if (!cfg.ok) {
    metaTypeEl.textContent = isCaesarSelected ? "César" : "Atbash";
    metaModuloEl.textContent = "—";
    metaKEl.textContent = "—";
    setError(cfg.error);
    return;
  }

  setError("");

  metaTypeEl.textContent = cfg.type === "atbash" ? "Atbash" : "César";
  metaModuloEl.textContent = String(cfg.n);

  if (cfg.type === "caesar") {
    const kNorm = mod(cfg.shift, cfg.n);
    metaKEl.textContent = `${cfg.shift} (≡ ${kNorm} mod ${cfg.n})`;
  } else {
    metaKEl.textContent = "";
  }
}

function encrypt() {
  const cfg = getCipherConfig();
  if (!cfg.ok) {
    setError(cfg.error);
    return;
  }

  const input = plainTextEl.value;

  if (cfg.type === "caesar") {
    resultTextEl.value = caesarTransform(input, cfg.alphabet, cfg.shift);
    return;
  }

  resultTextEl.value = atbashTransform(input, cfg.alphabet);
}

function decrypt() {
  const cfg = getCipherConfig();
  if (!cfg.ok) {
    setError(cfg.error);
    return;
  }

  const input = plainTextEl.value;

  if (cfg.type === "caesar") {
    resultTextEl.value = caesarTransform(input, cfg.alphabet, -cfg.shift);
    return;
  }

  resultTextEl.value = atbashTransform(input, cfg.alphabet);
}

function swapTexts() {
  const a = plainTextEl.value;
  plainTextEl.value = resultTextEl.value;
  resultTextEl.value = a;
}

cipherTypeEl.addEventListener("change", updateMeta);
shiftEl.addEventListener("input", updateMeta);
alphabetEl.addEventListener("input", updateMeta);

btnEncrypt.addEventListener("click", encrypt);
btnDecrypt.addEventListener("click", decrypt);
btnSwap.addEventListener("click", swapTexts);

updateMeta();