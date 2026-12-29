const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs"), path = require("node:path");
global.window = {};
require("../offers.js");
const { people } = window.PERKS;
const read = (...p) => fs.readFileSync(path.join(__dirname, "..", ...p), "utf8").replace(/\r/g, "");
test("people are unique", () => assert.equal(new Set(people.map((p) => p.toLowerCase())).size, people.length));
test("every personal page is up to date with index.html", () => {
  const body = (s) => s.slice(s.indexOf("<body")).replace(/"\.\.\/(\w+\.)/g, '"./$1');
  people.forEach((_, i) => {
    const html = read(String(i + 1), "index.html");
    assert.ok(html.includes(`data-page="${i + 1}"`));
    assert.equal(body(html), body(read("index.html")));
  });
});
