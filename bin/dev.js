#!/usr/bin/env node
// Main entry point for the dev tool
// Routes to format or commit commands

const { git, gitFiles, fromStdin } = require("../src/git");
const { green, red, cyan, spin } = require("../src/ui");
const {
  changedFiles,
  committable,
  chooseFiles,
  checkSecrets,
} = require("../src/files");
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
    await format(files);
    console.log("Format finished.");
    return;
  }

  // Phase 5: commit command
  if (command === "commit") {
    // Check there are changed files
    if (!committable().length) stop("Nothing to commit.");

    // Phase 3: Choose branch (guard main/master)
    const branch = await chooseBranch();

    // Check again after branch switch
    const files = committable();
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
    await format(paths);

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

    // "D " is a deletion that is already staged, so there is nothing to add
    const toAdd = chosen.filter((f) => f.state !== "D ").map((f) => f.paths[0]);
    if (toAdd.length) gitFiles(["add", "-A"], toAdd);

    const msgArgs = [
      "-m",
      message,
      ...(body ? ["-m", body] : []),
      ...(footer ? ["-m", footer] : []),
    ];
    const committed = await spin(
      "Committing",
      "git",
      fromStdin(["commit", ...msgArgs]),
      paths.join("\0"),
    );
    if (!committed) stop(red("Commit failed. Read the message above."));

    // A hook may reformat files during the commit, which leaves the old
    // versions staged and blocks branch switching. Match them to the commit.
    gitFiles(["reset", "-q"], paths);

    console.log(cyan("\nPushing..."));
    if (!run("git", ["push", "--progress", "-u", "origin", branch])) {
      stop(
        red("Committed, but the push failed. Your commit is safe.") +
          `\nRetry with:  git push -u origin ${branch}`,
      );
    }

    console.log(green("Pushed.") + " Next: open a pull request on GitHub.");

    // Offer to switch back to main and pull
    await backToMain(branch);

    return;
  }
}

main().finally(() => close());
