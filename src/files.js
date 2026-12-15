const { git } = require("./git");
const { ask } = require("./prompt");

// changedFiles() returns an array of changed files from git status
// Each file object has { state, paths }
// - state is the two-character git status code (e.g., "M " for modified)
// - paths is an array of file paths (usually length 1, except for renames)
function changedFiles() {
  const parts = git("status", "--porcelain", "-z", "-uall").split("\0");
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

// stop(msg) prints a message and exits with code 1
function stop(msg) {
  console.log(msg);
  process.exit(1);
}

// chooseFiles(files) shows a numbered menu of changed files
// User can pick individual numbers (e.g., "1 3") or type "all"
// Returns the array of chosen file objects
async function chooseFiles(files) {
  console.log("\nWhich files are you adding?");
  files.forEach((f, i) => console.log(`  ${i + 1}. ${f.paths[0]}`));
  
  const pick = await ask("Numbers (e.g. 1 3), or 'all':");
  
  // If user types "all", return all files
  if (pick.toLowerCase() === "all") {
    return files;
  }

  // Parse the input: "1 3 5" or "1,3,5" or "1, 3, 5"
  // Split on whitespace or comma, convert to numbers, deduplicate with Set
  const chosen = [...new Set(pick.split(/[\s,]+/))]
    .map((n) => files[Number(n) - 1])
    .filter(Boolean); // filter out undefined (bad indices)

  if (!chosen.length) {
    stop("No files chosen.");
  }

  return chosen;
}

// checkSecrets(paths) checks if any path looks like a secret file
// Returns array of secret file paths, or empty array if none found
function checkSecrets(paths) {
  return paths.filter((p) => /(^|\/)\.env|\.pem$|\.key$/.test(p));
}

module.exports = { changedFiles, chooseFiles, checkSecrets };
