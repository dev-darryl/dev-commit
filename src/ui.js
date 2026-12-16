// Colours and a spinner for long steps
const { spawn } = require("child_process");

const tty = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (text) => (tty ? `\x1b[${code}m${text}\x1b[0m` : text);
const green = paint(32);
const red = paint(31);
const yellow = paint(33);
const cyan = paint("1;36");

// spin(label, cmd, args, input) runs a command with an animation.
// Output is held back and printed when the command ends.
function spin(label, cmd, args, input) {
  return new Promise((resolve) => {
    const frames = ["|", "/", "-", "\\"];
    let i = 0;
    const timer =
      tty &&
      setInterval(() => {
        process.stdout.write(`\r${cyan(frames[i++ % 4])} ${label}...`);
      }, 100);
    const child = spawn(cmd, args);
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.stdin.on("error", () => {});
    child.stdin.end(input);
    const end = (ok) => {
      if (timer) clearInterval(timer);
      const mark = ok ? green("OK") : red("FAILED");
      process.stdout.write(`${tty ? "\r\x1b[K" : ""}${mark} ${label}\n`);
      if (out.trim()) console.log(out.trimEnd());
      resolve(ok);
    };
    child.on("error", (e) => {
      out += e.message;
      end(false);
    });
    child.on("close", (code) => end(code === 0));
  });
}

// switchHelp(target) explains a failed branch switch
function switchHelp(target) {
  console.log(red(`\nCould not switch to ${target}. Nothing was lost.`));
  console.log(
    "Usually you have uncommitted changes that the other branch would overwrite.\n" +
      "Check what they are:  git status\n" +
      "Then pick one:\n" +
      "  Keep them as work:   dev commit\n" +
      `  Set them aside:      git stash -u   then  git switch ${target}\n` +
      "  Bring them back:     git stash pop",
  );
}

module.exports = { green, red, yellow, cyan, spin, switchHelp };
