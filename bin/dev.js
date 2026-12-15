#!/usr/bin/env node
// Main entry point for the dev tool
// Routes to format or commit commands

const { git } = require("../src/git");
const { changedFiles } = require("../src/files");
const { format } = require("../src/format");
const { close } = require("../src/prompt");

// stop(msg) prints a message and exits with code 1
function stop(msg) {
  console.log(msg);
  process.exit(1);
}

async function main() {
  const command = process.argv[2];
  if (!["format", "commit"].includes(command)) {
    stop(
      "Usage:\n  dev format   format your changed files\n  dev commit   branch check, commit and push",
    );
  }

  // Make sure we're in a git repository
  try {
    process.chdir(git("rev-parse", "--show-toplevel").trim());
  } catch {
    stop("This folder is not a git repository.");
  }

  // Phase 2: format command only
  if (command === "format") {
    const files = changedFiles().map((f) => f.paths[0]);
    if (!files.length) {
      stop("Nothing to format.");
    }
    format(files);
    console.log("Format finished.");
    return;
  }

  // Other commands will be added in later phases
  stop("The '" + command + "' command is not yet implemented.");
}

main().finally(() => close());
