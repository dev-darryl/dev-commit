const { ask, choose } = require("./prompt");
const { spawnSync } = require("child_process");

// stop(msg) prints a message and exits with code 1
function stop(msg) {
  console.log(msg);
  process.exit(1);
}

// run(cmd, args) executes a command and returns true if successful (exit 0)
function run(cmd, args) {
  return spawnSync(cmd, args, { stdio: "inherit", shell: false }).status === 0;
}

// gh(args) runs the GitHub CLI and returns { status, stdout, stderr }
function gh(args) {
  return spawnSync("gh", args, { encoding: "utf8" });
}

// chooseIssue() lists GitHub issues and returns issue number or empty string
async function chooseIssue() {
  console.log("\nWhich issue is this for?");

  // Try to fetch issues from GitHub
  const listed = gh([
    "issue",
    "list",
    "--limit",
    "15",
    "--json",
    "number,title",
  ]);

  if (listed.error || listed.status !== 0) {
    console.log(
      "Could not reach GitHub issues (is gh installed and signed in?).",
    );
    const n = (await ask("Type an issue number, or Enter to skip:")).replace(
      /^#/,
      "",
    );
    return /^\d+$/.test(n) ? n : "";
  }

  // Parse the GitHub issues
  const issues = JSON.parse(listed.stdout);
  const options = [
    ...issues.map((x) => `#${x.number} ${x.title}`),
    "Create a new issue",
    "No issue",
  ];

  const i = await choose("Number:", options);

  // Existing issue was chosen
  if (i < issues.length) return String(issues[i].number);

  // No issue was chosen
  if (i > issues.length) return "";

  // Create a new issue
  const title = await ask("Issue title (what is the problem?):");
  if (!title) stop("An issue needs a title.");

  const details = await ask("Details (Enter to skip):");
  const made = gh(["issue", "create", "--title", title, "--body", details]);

  const n =
    made.status === 0 && (made.stdout.match(/\/issues\/(\d+)/) || [])[1];
  if (!n) stop(`Could not create the issue:\n${made.stderr}`);

  console.log(`Created issue #${n}`);
  return n;
}

module.exports = { chooseIssue };
