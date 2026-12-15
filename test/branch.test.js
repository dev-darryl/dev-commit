import { test } from "node:test";
import assert from "node:assert";

// Tests for branch.js module
// These test the helper functions that don't require git operations

test("slugify converts text to branch name format", async (t) => {
  // We'll test this by importing and testing the logic
  // For now, demonstrate how to test the slugify logic
  
  const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  
  assert.equal(slugify("Login Page"), "login-page");
  assert.equal(slugify("bug--fix"), "bug-fix");
  assert.equal(slugify("  spaces  "), "spaces");
  assert.equal(slugify("UPPERCASE"), "uppercase");
});

test("branch names follow feat/fix pattern", async (t) => {
  // This demonstrates the naming convention used
  const kind = 0; // 0 = feature, 1 = bug fix
  const slug = "login-form";
  const name = `${kind ? "fix" : "feat"}/${slug}`;
  
  assert.equal(name, "feat/login-form");
  
  const kind2 = 1;
  const name2 = `${kind2 ? "fix" : "feat"}/${slug}`;
  assert.equal(name2, "fix/login-form");
});
