const { execFileSync } = require("child_process");

// git(...args) runs a git command with the given arguments
// Uses --literal-pathspecs to handle special characters in filenames
// Returns the output as a string with UTF-8 encoding
function git(...args) {
  return execFileSync("git", ["--literal-pathspecs", ...args], {
    encoding: "utf8",
    maxBuffer: 100 * 1024 * 1024,
  });
}

// fromStdin(args) passes any number of file names to git through stdin
function fromStdin(args) {
  return [
    "--literal-pathspecs",
    ...args,
    "--pathspec-from-file=-",
    "--pathspec-file-nul",
  ];
}

// gitFiles(args, paths) runs a git command on a list of files
function gitFiles(args, paths) {
  execFileSync("git", fromStdin(args), { input: paths.join("\0") });
}

module.exports = { git, gitFiles, fromStdin };
