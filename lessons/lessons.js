"use strict";

const byId = (id) => document.getElementById(id);

function showChips(container, values, classify = () => "") {
  container.replaceChildren();
  for (const value of values) {
    const chip = document.createElement("span");
    chip.className = `chip ${classify(value)}`.trim();
    chip.textContent = value;
    container.append(chip);
  }
}

function showSplit() {
  const text = byId("split-input").value;
  const pieces = text.trim() ? text.trim().split(/\s+/u) : [];
  showChips(byId("split-chips"), pieces);
  byId("split-output").textContent = JSON.stringify(pieces);
}

// Model the shared starter behavior for inputs containing ordinary spaces.
function checkEquation(text) {
  const parts = text.split("=");
  if (parts.length !== 2) {
    return { parts, error: "An equation must contain exactly one '='" };
  }
  const [left, right] = parts;
  if (!left) return { parts, error: "Missing left-hand expression" };
  if (!right) return { parts, error: "Missing right-hand expression" };
  const trimSpaces = (side) => side.replace(/^ +| +$/g, "");
  return { parts, left: trimSpaces(left), right: trimSpaces(right) };
}

function showEquation() {
  const result = checkEquation(byId("equation-input").value);
  byId("equation-parts").textContent = JSON.stringify(result.parts);
  const sides = byId("equation-sides");
  const feedback = byId("equation-feedback");
  sides.hidden = Boolean(result.error);
  if (result.error) {
    feedback.className = "feedback error";
    feedback.textContent = `Rejected: ${result.error}`;
    return;
  }
  byId("equation-left").textContent = result.left || "(empty string)";
  byId("equation-right").textContent = result.right || "(empty string)";
  const emptySide = !result.left || !result.right;
  feedback.className = `feedback ${emptySide ? "warning" : "success"}`;
  feedback.textContent = emptySide
    ? "The original parser accepted an empty side after stripping spaces. That's the bug."
    : "The parser identifies these two sides. It does not check or solve the expressions.";
}

function tokenClass(value) {
  if (/^[0-9]+$/.test(value)) return "chip-number";
  if (/^[A-Za-z]+$/.test(value)) return "chip-letter";
  return "chip-symbol";
}

function showTokens() {
  const text = byId("token-input").value;
  const characters = Array.from(text).filter((character) => !/\s/u.test(character));
  const tokens = text.match(/[0-9]+|[A-Za-z]+|[^\s]/gu) || [];
  showChips(byId("character-chips"), characters);
  showChips(byId("token-chips"), tokens, tokenClass);
}

const examples = ["=x", "x+2", "   = 10"];
const instructions = ["loop", "try", "call", "except", "continue", "assert"];
let currentExample = 0;
let currentInstruction = -1;
let finished = false;

function updateStep() {
  document.querySelectorAll("[data-step-item]").forEach((item, index) => {
    item.classList.toggle("active", !finished && index === currentExample);
    item.classList.toggle("done", index < currentExample);
  });
  document.querySelectorAll("[data-line]").forEach((line) => {
    line.classList.toggle("active", line.dataset.line === instructions[currentInstruction]);
  });
  byId("step-next").disabled = finished;
}

function resetSteps() {
  currentExample = 0;
  currentInstruction = -1;
  finished = false;
  byId("step-message").textContent = "Ready? Start with the first equation.";
  updateStep();
}

function nextStep() {
  const expression = examples[currentExample];
  const result = checkEquation(expression);
  let message;
  if (currentInstruction === -1) {
    currentInstruction = 0;
    message = `Take the next item: expression = ${JSON.stringify(expression)}.`;
  } else if (currentInstruction === 0) {
    currentInstruction = 1;
    message = "Ask the parser to check the equation.";
  } else if (currentInstruction === 1) {
    currentInstruction = 2;
    message = result.error
      ? `The parser rejects it: ${result.error}.`
      : `The parser accepts it and identifies ${JSON.stringify([result.left, result.right])}.`;
  } else if (currentInstruction === 2) {
    currentInstruction = result.error ? 3 : 5;
    message = result.error
      ? "The equation was rejected, as expected."
      : "The invalid equation was accepted, so the test fails.";
    if (!result.error) finished = true;
  } else if (currentInstruction === 3) {
    currentInstruction = 4;
    message = "Move on to the next example.";
  } else {
    currentExample += 1;
    if (currentExample === examples.length) {
      finished = true;
      currentInstruction = -1;
      message = "Every incomplete equation was rejected, so the test passes.";
    } else {
      currentInstruction = 0;
      message = `Take the next item: expression = ${JSON.stringify(examples[currentExample])}.`;
    }
  }
  byId("step-message").textContent = message;
  updateStep();
}

document.querySelectorAll("[data-example-for]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = byId(button.dataset.exampleFor);
    input.value = button.dataset.value;
    input.dispatchEvent(new Event("input"));
  });
});

byId("split-input").addEventListener("input", showSplit);
byId("equation-input").addEventListener("input", showEquation);
byId("token-input").addEventListener("input", showTokens);
byId("step-next").addEventListener("click", nextStep);
byId("step-reset").addEventListener("click", resetSteps);

showSplit();
showEquation();
showTokens();
resetSteps();
