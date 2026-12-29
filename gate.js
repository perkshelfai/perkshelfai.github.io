/* Follow, post link and repost steps. The page can't see what someone does on X:
   it only knows the buttons were tapped and the link has the right format. */
(function (root) {
  "use strict";
  var HOSTS = ["x.com", "www.x.com", "mobile.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"];

  // Returns the post id if text is a link to a post by account, otherwise "".
  function postId(text, account) {
    text = String(text || "").trim();
    if (!text || /[\s\\]/.test(text)) return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) text = "https://" + text;
    var url;
    try { url = new URL(text); } catch (e) { return ""; }
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.port || HOSTS.indexOf(url.hostname) === -1) return "";
    var p = url.pathname.split("/");
    return p[1].toLowerCase() === account.toLowerCase() && /^status$/i.test(p[2] || "") && /^\d{5,25}$/.test(p[3] || "") ? p[3] : "";
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = postId; return; }

  var data = root.PERKS, KEY = "perkshelf_open_until_" + data.xAccount.toLowerCase(), LENGTH = data.unlockHours * 36e5;
  var $ = function (id) { return document.getElementById(id); };
  var followed = false, waitingFor = "", away = false, isOpen = false;

  function open(scroll) {
    isOpen = true;
    $("gate").hidden = true;
    $("openBox").hidden = false;
    document.body.classList.remove("locked");
    if (scroll) $("offers").scrollIntoView();
  }
  function until() {
    try { return Number(localStorage.getItem(KEY)) || 0; } catch (e) { return 0; }
  }
  function finish() {
    try { localStorage.setItem(KEY, Date.now() + LENGTH); } catch (e) {}
    open(true);
  }
  function id() { return postId($("post").value, data.xAccount); }
  function refresh() {
    var ok = Boolean(id());
    $("progress").textContent = (Number(followed) + Number(ok)) + " / 3";
    $("post").removeAttribute("aria-invalid");
    $("gateError").textContent = "";
  }
  function fail(text, field) {
    $("gateError").textContent = text;
    if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); }
  }

  if (!data.unlock || (until() > Date.now() && until() <= Date.now() + LENGTH)) { open(false); return; }

  $("gateFollow").href = "https://x.com/intent/follow?screen_name=" + data.xAccount;
  $("gateFollow").addEventListener("click", function () {
    followed = true;
    $("gateFollow").textContent = "Opened ✓";
    refresh();
  });
  $("post").placeholder = "https://x.com/" + data.xAccount + "/status/…";
  $("post").addEventListener("input", function () {
    waitingFor = "";
    $("repost").textContent = "3. Repost & unlock ↗";
    refresh();
  });
  $("post").addEventListener("keydown", function (e) { if (e.key === "Enter") $("repost").click(); });
  $("repost").addEventListener("click", function (e) {
    var post = id();
    if (!followed) { e.preventDefault(); return fail("Tap Follow first."); }
    if (!post) { e.preventDefault(); return fail("Paste a link to a post by @" + data.xAccount + ".", $("post")); }
    if (waitingFor === post) { e.preventDefault(); return finish(); }
    waitingFor = post; away = false;
    $("repost").href = "https://x.com/intent/retweet?tweet_id=" + post;
    // Change the label after the browser has followed the link.
    setTimeout(function () { $("repost").textContent = "I’ve reposted, show the offers"; }, 0);
    $("gateHint").textContent = "Confirm the repost on X, then come back here.";
  });

  function left() { if (waitingFor) away = true; }
  function back() { if (!isOpen && !document.hidden && waitingFor && away) finish(); }
  root.addEventListener("blur", left);
  root.addEventListener("focus", back);
  root.addEventListener("pageshow", back);
  document.addEventListener("visibilitychange", function () { document.hidden ? left() : back(); });
  refresh();
})(this);
