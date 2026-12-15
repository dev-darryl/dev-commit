const { git } = require("./git");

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

module.exports = { changedFiles };
