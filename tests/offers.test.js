// Run with: node --test
const test = require("node:test");
const assert = require("node:assert");
global.window = {};
require("../offers.js");
const { offers } = window.PERKS;
const OFFICIAL = ["gemini.google", "one.google.com", "blog.google", "support.google.com", "support.claude.com",
  "claude.com", "www.anthropic.com", "openai.com", "chatgpt.com", "help.openai.com", "www.revolut.com"];

test("ids are unique", () => assert.equal(new Set(offers.map((o) => o.id)).size, offers.length));
for (const o of offers) test(o.id + " is complete and links to an official site", () => {
  for (const k of ["brand", "plan", "perk", "group", "who", "where", "detail", "after"]) assert.ok(o[k], k);
  assert.ok(["Claude", "ChatGPT", "Gemini"].includes(o.brand));
  for (const u of [o.url, o.more].filter(Boolean)) {
    assert.equal(new URL(u).protocol, "https:");
    assert.ok(OFFICIAL.includes(new URL(u).hostname), u);
  }
  assert.equal(Boolean(o.ends), Boolean(o.endsText));
  if (o.ends) assert.ok(Date.parse(o.ends) > 0);
});
