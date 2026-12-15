const { test } = require("node:test");
const assert = require("node:assert");
const { slugify } = require("../src/branch");

test("turns text into a branch name", () => {
  assert.strictEqual(slugify("Login Page!"), "login-page");
});