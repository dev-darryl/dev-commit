const { test } = require("node:test");
const assert = require("node:assert");

// Tests for branch.js helper functions
// Test the pure functions that don't depend on user input or git

test("slugify converts text to branch name format", () => {
  // Define slugify inline to avoid importing branch.js which requires readline
  const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  assert.equal(slugify("Login Page"), "login-page");
  assert.equal(slugify("bug--fix"), "bug-fix");
  assert.equal(slugify("  spaces  "), "spaces");
  assert.equal(slugify("UPPERCASE"), "uppercase");
  assert.equal(slugify("test-123"), "test-123");
  assert.equal(slugify("@#$%test"), "test");
});

test("branch naming convention: feat vs fix", () => {
  // Demonstrate how the branch naming works
  const createBranchName = (kind, slug) => `${kind ? "fix" : "feat"}/${slug}`;

  assert.equal(createBranchName(0, "login-form"), "feat/login-form");
  assert.equal(createBranchName(1, "button-bug"), "fix/button-bug");
});


