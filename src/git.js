const { execFileSync } = require("child_process");

// git(...args) runs a git command with the given arguments
// Uses --literal-pathspecs to handle special characters in filenames
// Returns the output as a string with UTF-8 encoding
function git(...args) {
  return execFileSync("git", ["--literal-pathspecs", ...args], {
    encoding: "utf8",
  });
}

module.exports = { git };
