const readline = require("readline");

let rl;
let lines;

// Start listening only when a question is actually asked
function open() {
  if (rl) return;
  rl = readline.createInterface({ input: process.stdin });
  lines = rl[Symbol.asyncIterator]();
}

// ask(q) prints a question and waits for one line of input
async function ask(q) {
  open();
  process.stdout.write(q + " ");
  const { value, done } = await lines.next();
  if (done) {
    console.log("\nCancelled.");
    process.exit(1);
  }
  return value.trim();
}

// choose() shows a numbered menu and returns the chosen index (0-based)
async function choose(question, options, enter) {
  options.forEach((o, i) => console.log(`  ${i + 1}. ${o}`));
  for (;;) {
    const answer = await ask(question);
    if (!answer && enter !== undefined) return enter;
    const n = Number(answer);
    if (Number.isInteger(n) && n >= 1 && n <= options.length) return n - 1;
    console.log(`Type a number from 1 to ${options.length}.`);
  }
}

function close() {
  if (rl) rl.close();
}

module.exports = { ask, choose, close };