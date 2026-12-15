const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

// run(cmd, args) executes a command and returns true if successful (exit 0)
// Inherits stdio so the user sees output directly
function run(cmd, args) {
  return spawnSync(cmd, args, { stdio: "inherit", shell: false }).status === 0;
}

// stop(msg) prints a message and exits with code 1
function stop(msg) {
  console.log(msg);
  process.exit(1);
}

// format(paths) formats the given file paths
// - Web files (.js, .ts, .json, .css, .html, .md) are formatted with Prettier
// - Python files (.py) are formatted with Black if installed
// - Prefers the project's local Prettier, falls back to the tool's Prettier
function format(paths) {
  const existing = paths.filter((p) => fs.existsSync(p));
  const web = existing.filter((p) =>
    /\.(jsx?|tsx?|css|scss|html|json|md)$/.test(p),
  );
  const py = existing.filter((p) => p.endsWith(".py"));

  // Web files: use Prettier
  if (web.length) {
    // Check for Prettier in the project first, then fall back to the global Prettier
    const local = "node_modules/prettier/bin/prettier.cjs";
    const prettier = fs.existsSync(local)
      ? local
      : path.join(
          path.dirname(require.resolve("prettier/package.json")),
          "bin/prettier.cjs",
        );
    if (!run(process.execPath, [prettier, "--write", ...web])) {
      stop("Prettier failed. Fix the error above.");
    }
  }

  // Python files: use Black if installed
  if (py.length) {
    if (spawnSync("black", ["--version"]).status !== 0) {
      console.log("Skipped formatting: run  pip install black");
    } else if (!run("black", py)) {
      stop("Black failed. Fix the error above.");
    }
  }
}

module.exports = { format };
