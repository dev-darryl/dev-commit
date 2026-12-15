const readline = require("readline");

// Set up the readline interface for reading user input
const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();

// ask(q) prints a question and waits for user input
// Returns the trimmed answer, or exits if the user cancels (Ctrl+C)
async function ask(q) {
  process.stdout.write(q + " ");
  const { value, done } = await lines.next();
  if (done) {
    console.log("\nCancelled.");
    process.exit(1);
  }
  return value.trim();
}

// choose(question, options, enter) shows a numbered menu and repeats
// until the user picks a valid option or presses Enter (if enter is defined)
// Returns the index (0-based) of the chosen option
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

// Closes the readline interface when done
function close() {
  rl.close();
}

module.exports = { ask, choose, close };
