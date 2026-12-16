const { git } = require("./git");
const { ask, choose } = require("./prompt");
const { switchHelp, cyan } = require("./ui");

// Main and master are protected branches - commits should not go there
const MAIN = ["main", "master"];

// slugify(t) converts text to a branch name format
// - Lowercase, hyphens between words, no leading/trailing hyphens
function slugify(t) {
  return t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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

// chooseBranch() handles branch selection and creation
// If on main/master, forces you to switch or create a new branch
// If on a feature branch, lets you stay or switch elsewhere
async function chooseBranch() {
  const current = git("branch", "--show-current").trim();
  if (!current) {
    stop("You are not on a branch. Run: git switch <branch>");
  }

  const onMain = MAIN.includes(current);
  console.log(cyan(`\nYou are on: ${current}`));
  console.log(
    onMain
      ? "Commits don't go on this branch. Where should this work go?"
      : "Commit here, or switch?",
  );

  // Get list of other branches (excluding current and main/master)
  const others = git("branch", "--format=%(refname:short)")
    .split("\n")
    .filter((b) => b && b !== current && !MAIN.includes(b));

  const options = [...others, "Create a new branch"];

  // Ask user to pick a branch
  // If on main: must pick something (no default)
  // If on feature branch: Enter stays on current (default is -1)
  const i = await choose(
    onMain ? "Number:" : "Number (Enter to stay):",
    options,
    onMain ? undefined : -1,
  );

  // Stay on current branch (only possible if not on main)
  if (i === -1) return current;

  // Switch to existing branch
  if (i < others.length) {
    if (!run("git", ["switch", others[i]])) {
      switchHelp(others[i]);
      process.exit(1);
    }
    return others[i];
  }

  // Create a new branch
  const slug = slugify(await ask("Name the new branch (e.g. login page):"));
  if (!slug) {
    stop("Branch name was empty.");
  }

  const kind = await choose("Number:", ["feature", "bug fix"]);
  const name = `${kind ? "fix" : "feat"}/${slug}`;

  if (!run("git", ["switch", "-c", name])) {
    stop("Could not create the branch.");
  }
  return name;
}

module.exports = { chooseBranch, slugify };
