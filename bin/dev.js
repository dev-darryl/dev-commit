#!/usr/bin/env node
// Main entry point for the dev tool
// Routes to format or commit commands

const { git } = require("../src/git");
const { changedFiles, chooseFiles, checkSecrets } = require("../src/files");
const { format } = require("../src/format");
const { close } = require("../src/prompt");
const { chooseBranch } = require("../src/branch");
const { chooseIssue } = require("../src/issue");
const {
  askType,
  askScope,
  askSummary,
  askLong,
  buildMessage,
  buildFooter,
  backToMain,
} = require("../src/commit");

// stop(msg) prints a message and exits with code 1
function stop(msg) {
  console.log(msg);
  process.exit(1);
}

// run(cmd, args) executes a command and returns true if successful (exit 0)
function run(cmd, args) {
  const { spawnSync } = require("child_process");
  return spawnSync(cmd, args, { stdio: "inherit", shell: false }).status === 0;
}

// ask(q) is imported from prompt module
const { ask } = require("../src/prompt");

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

  if (command === "format") {
    const files = changedFiles().map((f) => f.paths[0]);
    if (!files.length) {
      stop("Nothing to format.");
    }
    format(files);
    console.log("Format finished.");
    return;
  }

  // Phase 5: commit command
  if (command === "commit") {
    // Check there are changed files
    if (!changedFiles().length) stop("Nothing to commit.");

    // Phase 3: Choose branch (guard main/master)
    const branch = await chooseBranch();

    // Check again after branch switch
    const files = changedFiles();
    if (!files.length) stop("Nothing to commit on this branch.");

    // Phase 4: Choose files
    const chosen = await chooseFiles(files);
    const paths = chosen.flatMap((f) => f.paths);

    // Phase 4: Check for secrets
    const secrets = checkSecrets(paths);
    if (secrets.length)
      stop(`Stopped: these may hold secrets: ${secrets.join(", ")}`);

    // Phase 2: Format chosen files
    console.log("\nFormatting...");
    format(paths);

    // Phase 6: Choose issue (will be in next phase, but structure is here)
    const issue = await chooseIssue();

    // Build commit message
    const type = await askType();
    const scope = await askScope();
    const summary = await askSummary();
    const body = await askLong();

    let footer = "";
    if (issue) {
      const done = /^y/i.test(
        await ask(`Does this finish issue #${issue}? (y/n)`),
      );
      footer = buildFooter(issue, done);
    }

    const message = buildMessage(type, scope, summary, issue);

    // Show preview and confirm
    console.log(
      `\n----\n${[message, body, footer].filter(Boolean).join("\n\n")}\n----`,
    );
    if (!/^y/i.test(await ask(`Commit and push to ${branch}? (y/n)`))) {
      stop("Nothing committed.");
    }

    // Perform git operations
    git("add", "-A", "--", ...chosen.map((f) => f.paths[0]));
    const msgArgs = [
      "-m",
      message,
      ...(body ? ["-m", body] : []),
      ...(footer ? ["-m", footer] : []),
    ];

    if (
      !run("git", ["--literal-pathspecs", "commit", ...msgArgs, "--", ...paths])
    ) {
      stop("Commit failed.");
    }

    if (!run("git", ["push", "-u", "origin", branch])) {
      stop("Committed, but the push failed.");
    }

    console.log("Pushed. Next: open a pull request on GitHub.");

    // Offer to switch back to main and pull
    await backToMain(branch);

    return;
  }
}

main().finally(() => close());
