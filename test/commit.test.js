const { test } = require("node:test");
const assert = require("node:assert");
const { buildMessage, buildFooter, TYPES } = require("../src/commit");

test("buildMessage: type and summary only", () => {
  const msg = buildMessage("feat", "", "add login form", "");
  assert.equal(msg, "feat: add login form");
});

test("buildMessage: type, scope, and summary", () => {
  const msg = buildMessage("fix", "auth", "handle expired tokens", "");
  assert.equal(msg, "fix(auth): handle expired tokens");
});

test("buildMessage: with issue reference", () => {
  const msg = buildMessage("feat", "api", "add pagination", "42");
  assert.equal(msg, "feat(api): add pagination (#42)");
});

test("buildMessage: type and summary with issue, no scope", () => {
  const msg = buildMessage("docs", "", "update README", "15");
  assert.equal(msg, "docs: update README (#15)");
});

test("buildFooter: Closes reference", () => {
  const footer = buildFooter("123", true);
  assert.equal(footer, "Closes #123");
});

test("buildFooter: Refs reference", () => {
  const footer = buildFooter("123", false);
  assert.equal(footer, "Refs #123");
});

test("buildFooter: no issue returns empty", () => {
  const footer = buildFooter("", false);
  assert.equal(footer, "");
});

test("TYPES list has 8 commit types", () => {
  assert.equal(TYPES.length, 8);
});

test("TYPES contains feat, fix, docs, style, refactor, test, ci, chore", () => {
  const types = TYPES.map(([t]) => t);
  assert.deepEqual(types, [
    "feat",
    "fix",
    "docs",
    "style",
    "refactor",
    "test",
    "ci",
    "chore",
  ]);
});

test("full commit message assembly", () => {
  const message = buildMessage("feat", "auth", "add social login", "45");
  const body =
    "Added OAuth2 integration with Google and GitHub.\nUsers can now sign up and log in using social accounts.";
  const footer = buildFooter("45", true);

  const full = [message, body, footer].filter(Boolean).join("\n\n");
  const expected =
    "feat(auth): add social login (#45)\n\nAdded OAuth2 integration with Google and GitHub.\nUsers can now sign up and log in using social accounts.\n\nCloses #45";

  assert.equal(full, expected);
});
