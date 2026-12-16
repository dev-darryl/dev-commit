const { git } = require("./git");
const { ask } = require("./prompt");
const { red, yellow, cyan } = require("./ui");

// changedFiles() returns an array of changed files from git status
// Each file object has { state, paths }
// - state is the two-character git status code (e.g., "M " for modified)
// - paths is an array of file paths (usually length 1, except for renames)
function changedFiles(...extra) {
  const parts = git("status", "--porcelain", "-z", "-uall", ...extra).split(
    "\0",
  );
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    if (!parts[i]) continue;
    const state = parts[i].slice(0, 2);
    const paths = [parts[i].slice(3)];
    if (/[RC]/.test(state)) paths.push(parts[++i]); // old name of a rename or copy
    files.push({ state, paths });
  }
  return files;
}

// committable() leaves out submodules whose only changes are inside them
function committable() {
  const files = changedFiles("--ignore-submodules=dirty");
  const kept = new Set(files.map((f) => f.paths[0]));
  for (const f of changedFiles()) {
    const p = f.paths[0];
    if (!kept.has(p)) {
      console.log(
        yellow(`Note: ${p} is a submodule with its own uncommitted changes.`) +
          `\n  Commit them inside it:  cd ${p}   then  dev commit`,
      );
    }
  }
  return files;
}

// stop(msg) prints a message and exits with code 1
function stop(msg) {
  console.log(msg);
  process.exit(1);
}

// chooseFiles(files) shows a numbered menu of changed files
// User can pick individual numbers (e.g., "1 3") or type "all"
// Returns the array of chosen file objects
async function chooseFiles(files) {
  console.log(cyan("\nWhich files are you adding?"));
  files.forEach((f, i) => console.log(`  ${i + 1}. ${f.paths[0]}`));

  for (;;) {
    const pick = await ask("Numbers (e.g. 1 3), or 'all':");
    if (pick.toLowerCase() === "all") return files;

    const numbers = [...new Set(pick.split(/[\s,]+/).filter(Boolean))];
    const chosen = numbers.map((n) => files[Number(n) - 1]);
    if (chosen.length && chosen.every(Boolean)) return chosen;

    console.log(red(`Use numbers from 1 to ${files.length}, or 'all'.`));
  }
}

// checkSecrets(paths) checks if any path looks like a secret file
// Returns array of secret file paths, or empty array if none found
function checkSecrets(paths) {
  return paths.filter((p) => /(^|\/)\.env|\.pem$|\.key$/.test(p));
}

module.exports = { changedFiles, committable, chooseFiles, checkSecrets };
