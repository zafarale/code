"use strict";

const input = document.getElementById("scanner-input");
const characters = document.getElementById("scanner-characters");
const current = document.getElementById("scanner-current");
const output = document.getElementById("scanner-output");
const next = document.getElementById("scanner-next");
let position = 0;

function classify(character) {
  if (/^[0-9]$/.test(character)) return "DIGIT";
  if (/^[A-Za-z]$/.test(character)) return "VARIABLE";
  if (character === "+" || character === "-") return "OPERATOR";
  if (" \t\n\r\f\v".includes(character)) return "WHITESPACE";
  return "UNKNOWN";
}

function render() {
  const items = Array.from(input.value);
  characters.replaceChildren();
  items.forEach((character, index) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    if (index === position && position < items.length) chip.classList.add("scanner-active");
    chip.textContent = character === " " ? "␠" : character;
    chip.setAttribute("aria-label", `Character ${index + 1}: ${character === " " ? "space" : character}`);
    characters.append(chip);
  });
  current.textContent = position < items.length
    ? `Next: ${JSON.stringify(items[position])} at position ${position}.`
    : "Finished scanning.";
  output.replaceChildren();
  items.slice(0, position).forEach((character) => {
    const line = document.createElement("div");
    line.textContent = `${JSON.stringify(character)} → ${classify(character)}`;
    output.append(line);
  });
  next.disabled = position >= items.length;
}

function reset() {
  position = 0;
  render();
}

input.addEventListener("input", reset);
document.getElementById("scanner-reset").addEventListener("click", reset);
next.addEventListener("click", () => {
  position++;
  render();
});
reset();
