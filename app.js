(function () {
  "use strict";
  var data = window.PERKS, KEY = "perkshelf_saved";
  // A personal page (made by build.js) has its number on <html data-page="...">.
  var page = document.documentElement.dataset.page;
  if (page) data.xAccount = data.people[page - 1];
  var $ = function (id) { return document.getElementById(id); };
  var state = { brand: "", savedOnly: false }, saved = [];
  try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(cls, text, onClick) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }
  function icon(name) {
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), use = document.createElementNS(ns, "use");
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#i-" + name);
    svg.append(use);
    return svg;
  }
  function line(name, text, cls) {
    var p = el("p", "line" + (cls ? " " + cls : ""));
    p.append(icon(name), el("span", "", text));
    return p;
  }
  function unique(key) {
    return live().map(function (o) { return o[key]; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
  }
  function endTime(o) { return o.ends ? Date.parse(o.ends) : Infinity; }
  function live() { return data.offers.filter(function (o) { return endTime(o) > Date.now(); }); }
  function endText(o) { return o.endsText ? "Ends " + o.endsText : "No end date given"; }
  function isSoon(o) { return endTime(o) - Date.now() < 7 * 864e5; }

  var sorters = {
    soon: function (a, b) { return endTime(a) === endTime(b) ? 0 : endTime(a) - endTime(b); },
    long: function (a, b) { return b.days - a.days; },
    brand: function (a, b) { return a.brand.localeCompare(b.brand); }
  };

  function toggleSave(id) {
    var i = saved.indexOf(id);
    if (i === -1) saved.push(id); else saved.splice(i, 1);
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    render();
    var again = document.querySelector('[data-save="' + id + '"]');
    if (again) again.focus({ preventScroll: true });
  }

  function card(o) {
    var c = el("article", "card " + o.brand), top = el("div", "top"), head = el("div", "card-head"), body = el("div", "card-body");
    var on = saved.indexOf(o.id) !== -1;
    var save = button("save", "", function () { toggleSave(o.id); });
    save.append(icon("save"));
    save.dataset.save = o.id;
    save.setAttribute("aria-pressed", on);
    save.setAttribute("aria-label", "Save " + o.plan + ", " + o.who);
    var tag = el("span", "brand-tag");
    tag.append(el("i", "", o.brand[0]), o.brand);
    top.append(tag, save);
    head.append(top, el("h3", "", o.perk), el("p", "plan", o.plan));
    var more = button("details", "See details", function () { showOffer(o); });
    more.setAttribute("aria-label", "See details: " + o.plan + ", " + o.who);
    body.append(line("who", o.who), line("place", o.where), line("time", endText(o), isSoon(o) ? "soon" : ""), more);
    c.append(head, body);
    return c;
  }

  function render() {
    var group = $("group").value, all = live();
    var rows = all.filter(function (o) {
      return (!state.brand || o.brand === state.brand) && (!group || o.group === group) && (!state.savedOnly || saved.indexOf(o.id) !== -1);
    });
    if (sorters[$("sort").value]) rows.sort(sorters[$("sort").value]);
    $("savedCount").textContent = all.filter(function (o) { return saved.indexOf(o.id) !== -1; }).length;
    $("savedBtn").setAttribute("aria-pressed", state.savedOnly);
    $("offersTitle").textContent = state.savedOnly ? "Saved offers" : "All offers";
    $("count").textContent = rows.length;
    $("clearBtn").hidden = !(state.brand || group || state.savedOnly);
    Array.prototype.forEach.call($("tabs").children, function (b) { b.setAttribute("aria-pressed", b.dataset.brand === state.brand); });
    $("grid").textContent = "";
    rows.forEach(function (o) { $("grid").append(card(o)); });
    if (!rows.length) $("grid").append(el("p", "empty", state.savedOnly ? "Nothing saved yet. Tap the bookmark on an offer to keep it here." : "No offers match. Try another provider or group."));
  }
  function setFilters(brand, group, savedOnly) {
    state.brand = brand; state.savedOnly = savedOnly; $("group").value = group;
    render();
  }

  function openDialog(title, nodes) {
    var h = el("h2", "", title);
    h.id = "dialogTitle";
    $("dialogBody").replaceChildren(h);
    nodes.forEach(function (n) { $("dialogBody").append(n); });
    $("dialog").showModal();
    $("dialog").scrollTop = 0;
  }
  function extLink(cls, text, url) {
    var a = el("a", cls, text + " ↗");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  }
  function showOffer(o) {
    var nodes = [line("who", o.who), line("place", o.where), line("time", endText(o), isSoon(o) ? "soon" : ""),
      el("h3", "", "What to know"), el("p", "", o.detail), el("h3", "", "Cost afterwards"), el("p", "", o.after),
      extLink("primary", "Go to " + new URL(o.url).hostname.replace(/^www\./, ""), o.url)];
    if (o.more) nodes.push(extLink("link", "Read the full terms", o.more));
    openDialog(o.plan + ": " + o.perk, nodes);
  }

  ["", "Claude", "ChatGPT", "Gemini"].forEach(function (brand) {
    var b = button("", brand || "All", function () { state.brand = brand; render(); });
    b.dataset.brand = brand;
    $("tabs").append(b);
  });
  unique("group").sort().forEach(function (g) { $("group").append(new Option(g, g)); });
  $("group").addEventListener("change", render);
  $("sort").addEventListener("change", render);
  $("clearBtn").addEventListener("click", function () { setFilters("", "", false); });
  $("savedBtn").addEventListener("click", function () {
    setFilters("", "", !state.savedOnly);
    $("offers").scrollIntoView();
  });
  $("findBtn").addEventListener("click", function () {
    openDialog("Which one fits you?", unique("group").sort().map(function (g) {
      return button("choice", g, function () {
        $("dialog").close();
        setFilters("", g, false);
        $("offers").scrollIntoView();
      });
    }));
  });
  $("aboutBtn").addEventListener("click", function () {
    openDialog("How it works", [
      el("p", "", "Pick a provider or a group, open an offer, and follow the link to the provider’s own page. You sign up there, not here."),
      el("h3", "", "We never ask for your details"),
      el("p", "", "There’s nothing to install and no account to make here. If a page that looks like ours asks for a password or card, close it."),
      el("h3", "", "Before you claim"),
      el("p", "", "Most free periods turn into a paid plan. Note the end date and cancel in time if you don’t want to pay."),
      el("h3", "", "Saved offers"),
      el("p", "", "Bookmarks stay in this browser and are gone if you clear its data.")
    ]);
  });
  $("closeBtn").addEventListener("click", function () { $("dialog").close(); });
  $("dialog").addEventListener("click", function (e) { if (e.target === $("dialog")) $("dialog").close(); });

  $("checked").textContent = data.checked;
  $("xLink").textContent = "@" + data.xAccount + " ↗";
  $("xLink").href = $("followLink").href = "https://x.com/" + data.xAccount;
  document.querySelectorAll("[data-account]").forEach(function (n) { n.textContent = "@" + data.xAccount; });
  document.querySelectorAll("[data-total]").forEach(function (n) { n.textContent = live().length; });
  $("gateHours").textContent = data.unlockHours;
  $("shareLink").href = "https://x.com/intent/post?" + new URLSearchParams({
    text: "Official Claude, ChatGPT and Gemini offers in one list:", url: location.origin + location.pathname });
  render();
})();
