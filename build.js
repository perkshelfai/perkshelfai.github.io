// Writes a page per person (1/index.html, ...) from index.html.
// Run it after any change, before committing: node build.js
const fs = require("node:fs");
const path = require("node:path");
global.window = {};
require("./offers.js");

const FILES = "style.css|icon.svg|offers.js|app.js|gate.js";
const read = (f) => fs.readFileSync(path.join(__dirname, f), "utf8").replace(/\r/g, "");
const version = (f) => require("node:crypto").createHash("sha256").update(read(f)).digest("hex").slice(0, 8);
for (const f of ["index.html", "404.html"]) {
  fs.writeFileSync(path.join(__dirname, f), read(f).replace(
    new RegExp(`"(\\.?/)(${FILES})(\\?v=\\w+)?"`, "g"), (_, dir, file) => `"${dir}${file}?v=${version(file)}"`));
}

const source = read("index.html");
window.PERKS.people.forEach((name, i) => {
  if (!/^\w{1,15}$/.test(name)) throw new Error("Bad X username: " + name);
  const page = String(i + 1);
  const html = source
    .replace("<!doctype html>", "<!doctype html>\n<!-- Made by build.js. Edit ../index.html instead. -->")
    .replace('<html lang="en">', `<html lang="en" data-page="${page}">`)
    .replace(new RegExp(`"\\./(${FILES})`, "g"), '"../$1');
  fs.mkdirSync(path.join(__dirname, page), { recursive: true });
  fs.writeFileSync(path.join(__dirname, page, "index.html"), html);
});
console.log("Wrote " + window.PERKS.people.length + " pages");
