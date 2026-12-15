const { git } = require("./git");
const { ask } = require("./prompt");

// TYPES list - commit message types with descriptions
const TYPES = [
  ["feat", "a new feature"],
  ["fix", "a bug fix"],
  ["docs", "documentation"],
  ["style", "formatting only"],
  ["refactor", "tidying, same behaviour"],
  ["test", "tests"],
  ["ci", "automated checks and deployment"],
  ["chore", "setup or upkeep"],
];

// MAIN - protected branch names
const MAIN = ["main", "master"];

// run(cmd, args) executes a command and returns true if successful (exit 0)
function run(cmd, args) {
  const { spawnSync } = require("child_process");
  return spawnSync(cmd, args, { stdio: "inherit", shell: false }).status === 0;
}

// stop(msg) prints a message and exits with code 1
function stop(msg) {
  console.log(msg);
  process.exit(1);
}

// askType() shows commit types menu and returns the type string
async function askType() {
  const { choose } = require("./prompt");
  console.log("\nWhat kind of change?");
  const index = await choose(
    "Number:",
    TYPES.map(([t, d]) => `${t.padEnd(9)} ${d}`),
  );
  return TYPES[index][0];
}

// askScope() prompts for optional scope and returns slugified text
async function askScope() {
  const text = await ask(
    "Scope: which part of the app? (e.g. auth, Enter to skip):",
  );
  if (!text) return "";
  // slugify: lowercase, only alphanumeric and hyphens, no leading/trailing
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// askSummary() prompts for short description and validates it's not empty
async function askSummary() {
  const summary = await ask("Short description (e.g. add login form):");
  if (!summary) stop("Description was empty.");
  return summary;
}

// askLong() reads multi-line body until empty line
async function askLong() {
  console.log(
    "Long description: what changed and why. Empty line to finish (Enter to skip).",
  );
  const out = [];
  for (;;) {
    const line = await ask(">");
    if (!line) return out.join("\n");
    out.push(line);
  }
}

// buildMessage(type, scope, summary, issue) builds the first line of commit message
function buildMessage(type, scope, summary, issue) {
  return `${type}${scope ? `(${scope})` : ""}: ${summary}${issue ? ` (#${issue})` : ""}`;
}

// buildFooter(issue, closes) builds the footer line (Closes or Refs)
function buildFooter(issue, closes) {
  return issue ? `${closes ? "Closes" : "Refs"} #${issue}` : "";
}

// backToMain(branch) offers to switch to main/master and pull after successful push
async function backToMain(branch) {
  const base = git("branch", "--format=%(refname:short)")
    .split("\n")
    .find((b) => MAIN.includes(b));

  if (!base) return;

  console.log(
    `\n${base} won't include this work until the pull request is merged.`,
  );
  if (!/^y/i.test(await ask(`Switch to ${base} and pull now? (y/n)`))) return;

  if (!run("git", ["switch", base])) {
    return console.log("Could not switch. You are still on your branch.");
  }

  if (!run("git", ["pull", "--ff-only"])) {
    console.log(`Switched to ${base}, but the pull failed.`);
  }
}

module.exports = {
  TYPES,
  askType,
  askScope,
  askSummary,
  askLong,
  buildMessage,
  buildFooter,
  backToMain,
};
