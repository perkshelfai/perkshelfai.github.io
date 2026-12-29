const test = require("node:test");
const assert = require("node:assert");
const postId = require("../gate.js");
const A = "imarun_chauhan", N = "1234567890123456789", P = "/status/" + N;
for (const s of ["https://x.com/" + A + P, "x.com/IMARUN_CHAUHAN" + P + "?s=20", "https://twitter.com/" + A + P + "/photo/1", " https://mobile.x.com/" + A + P + "/ "])
  test("accepts " + s, () => assert.equal(postId(s, A), N));
for (const s of ["", "hello", "https://x.com/" + A, "https://x.com/ZorabuildAi" + P, "https://x.com/" + A + "2" + P, "https://x.com.evil.com/" + A + P,
  "https://evil.com/x.com/" + A + P, "https://x.com@evil.com/" + A + P, "https://evil.com\\@x.com/" + A + P, "https://x.com:8443/" + A + P,
  "https://x.com/" + A + "/status/abc", "javascript:alert(1)", "https://t.co/abc"])
  test("rejects " + JSON.stringify(s), () => assert.equal(postId(s, A), ""));
