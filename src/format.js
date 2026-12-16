const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { spin, yellow, red } = require("./ui");

// stop(msg) prints a message and exits with code 1
function stop(msg) {
  console.log(msg);
  process.exit(1);
}

// findClang() looks on PATH, then in the usual Windows install folder
function findClang() {
  const places = [
    "clang-format",
    "C:\\Program Files\\LLVM\\bin\\clang-format.exe",
  ];
  return places.find((p) => spawnSync(p, ["--version"]).status === 0);
}

// format(paths) formats the given file paths
// - Web files (.js, .ts, .json, .css, .html, .md) are formatted with Prettier
// - Python files (.py) are formatted with Black if installed
// - Prefers the project's local Prettier, falls back to the tool's Prettier
async function format(paths) {
  const existing = paths.filter((p) => fs.existsSync(p));
  const web = existing.filter((p) =>
    /\.(jsx?|tsx?|css|scss|html|json|md)$/.test(p),
  );
  const py = existing.filter((p) => p.endsWith(".py"));

  const c = existing.filter((p) => /\.(c|h|cpp|hpp|cc)$/i.test(p));
  const others = existing.length - web.length - py.length - c.length;
  if (others) {
    console.log(
      yellow(
        `${others} file(s) have no formatter in dev (hooks may still run).`,
      ),
    );
  }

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
    // In batches, because Windows limits the length of a command
    for (let i = 0; i < web.length; i += 50) {
      const batch = web.slice(i, i + 50);
      const label = `Prettier: ${i + batch.length} of ${web.length} files`;
      const args = [prettier, "--write", ...batch];
      if (!(await spin(label, process.execPath, args))) {
        stop(red("Prettier failed. Fix the error above."));
      }
    }
  }

  // C and C++ files: use clang-format if installed
  if (c.length) {
    const tool = findClang();
    if (!tool) {
      console.log(
        yellow(`Skipped ${c.length} C/C++ file(s): clang-format not found.`) +
          "\n  Windows:  winget install LLVM.LLVM" +
          "\n  macOS:    brew install clang-format" +
          "\n  Linux:    sudo apt install clang-format" +
          "\n  Then open a new terminal.",
      );
    } else {
      // Without a .clang-format file, leave the code as it is
      for (let i = 0; i < c.length; i += 50) {
        const batch = c.slice(i, i + 50);
        const label = `clang-format: ${i + batch.length} of ${c.length} files`;
        const args = ["-i", "--style=file", "--fallback-style=none", ...batch];
        if (!(await spin(label, tool, args))) {
          stop(red("clang-format failed. Fix the error above."));
        }
      }
    }
  }

  // Python files: use Black if installed
  if (py.length) {
    if (spawnSync("black", ["--version"]).status !== 0) {
      console.log("Skipped formatting: run  pip install black");
    } else if (!(await spin("Black", "black", py))) {
      stop(red("Black failed. Fix the error above."));
    }
  }
}

module.exports = { format };
