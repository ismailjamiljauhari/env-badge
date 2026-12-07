const test = require("node:test");
const assert = require("node:assert/strict");
const { matches, findRule, compile, DEFAULT_RULES } = require("../shared.js");

const rule = (pattern, extra = {}) => ({ enabled: true, pattern, ...extra });

const cases = [
  // [pattern, url, expected]
  ["localhost", "http://localhost:3000/x", true],
  ["localhost", "http://localhost.evil.com/", false],
  ["localhost:5173", "http://localhost:5173/", true],
  ["localhost:5173", "http://localhost:3000/", false],
  ["127.0.0.1", "http://127.0.0.1:8080/", true],
  ["*staging*", "https://app-staging.x.com/a", true],
  ["*staging*", "https://app.x.com/staging", false], // host only, by design
  ["*.prod.x.com", "https://api.prod.x.com/v1", true],
  ["*.prod.x.com", "https://prod.x.com/", false],
  ["admin.x.com", "https://admin.x.com/users?id=1", true],
  ["admin.x.com", "https://admin.x.com.evil.io/", false],
  ["x.com/admin/*", "https://x.com/admin/users", true],
  ["x.com/admin/*", "https://x.com/home", false],
  ["https://*.x.com/*", "http://a.x.com/", false],
  ["https://*.x.com/*", "https://a.x.com/", true],
  ["/^https:\\/\\/(api|app)\\.x\\.com/", "https://api.x.com/z", true],
  ["/^https:\\/\\/(api|app)\\.x\\.com/", "https://web.x.com/z", false],
  ["ADMIN.X.COM", "https://admin.x.com/", true], // case-insensitive
  ["admin.x.com", "chrome://extensions", false],
  ["admin.x.com", "not a url", false],
];

for (const [pattern, url, expected] of cases) {
  test(`${pattern}  ${expected ? "matches" : "does not match"}  ${url}`, () => {
    assert.equal(matches(rule(pattern), url), expected);
  });
}

test("disabled rules never match", () => {
  assert.equal(matches(rule("localhost", { enabled: false }), "http://localhost/"), false);
});

test("invalid or empty patterns compile to null", () => {
  assert.equal(compile(""), null);
  assert.equal(compile("/[unclosed/"), null);
});

test("first matching rule wins", () => {
  const rules = [rule("*staging*", { label: "STAGING" }), rule("*.x.com", { label: "PROD" })];
  assert.equal(findRule(rules, "https://staging.x.com/").label, "STAGING");
  assert.equal(findRule(rules, "https://app.x.com/").label, "PROD");
  assert.equal(findRule(rules, "https://other.io/"), null);
});

test("default rules mark localhost as LOCAL", () => {
  assert.equal(findRule(DEFAULT_RULES, "http://localhost:5173/").label, "LOCAL");
});
