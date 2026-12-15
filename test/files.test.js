const { test } = require("node:test");
const assert = require("node:assert");
const { checkSecrets } = require("../src/files");

test("flags secret files only", () => {
  const found = checkSecrets([".env", ".env.local", "a.pem", "b.key", "app.js"]);
  assert.deepStrictEqual(found, [".env", ".env.local", "a.pem", "b.key"]);
});