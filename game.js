/* POWER LAW — game engine. Content lives in edition.js, art in sprites.js.
 *
 * You're a founder. Each prompt is a funding round. A correct answer marks your
 * valuation up; the rarer the answer, the bigger the step-up. Step-ups compound.
 * Start at $10M and climb: Pony → Centaur → Pegasus → Unicorn → Decacorn.
 */
(function () {
  "use strict";

  const CFG = window.POWER_LAW_CONFIG;
  const ED = window.POWER_LAW_EDITION;
  const QS = ED.questions;
  const SPR = window.POWER_LAW_SPRITES;
  const STORE_KEY = "powerlaw:v2:edition:" + ED.number;
  const FLAG_KEY = "powerlaw:flags";

  // Popularity tier -> relative weight. Pick rate = weight / sum of weights.
  const TIER_WEIGHT = { 5: 100, 4: 35, 3: 12, 2: 4, 1: 1.5 };

  const ROUNDS = ["Seed", "Series A", "Series B", "Series C", "Series D", "Series E", "Pre-IPO"];
  const START = 10;        // $M
  const BAR_MAX = 30000;   // $M, right-hand end of the log-scale bar

  const MILESTONES = [
    { id: "pony",     name: "Pony",     at: 25,    emoji: "🐴", blurb: "A real company. The acqui-hire offers have started." },
    { id: "centaur",  name: "Centaur",  at: 100,   emoji: "🏹", blurb: "Into the $100M club. Half founder, half fundraising machine." },
    { id: "pegasus",  name: "Pegasus",  at: 300,   emoji: "🪽", blurb: "Taking off. Tier-one firms are returning your calls." },
    { id: "unicorn",  name: "Unicorn",  at: 1000,  emoji: "🦄", blurb: "Welcome to the club. Time to hire a chief of staff." },
    { id: "decacorn", name: "Decacorn", at: 10000, emoji: "🦄✨", blurb: "The IPO bankers are circling. Ring the bell." }
  ];

  const TIERS = {
    flat:       { label: "Flat round",    sq: "⬛", range: "1x" },
    consensus:  { label: "Consensus",     sq: "⬜", range: "1.4–1.8x" },
    contrarian: { label: "Contrarian",    sq: "🟦", range: "1.9–2.4x" },
    noncon:     { label: "Non-consensus", sq: "🟪", range: "2.5–2.9x" },
    outlier:    { label: "Outlier",       sq: "🟨", range: "3x+" }
  };

  /* ---------------------------------------------------------------- *
   * Text matching
   * ---------------------------------------------------------------- */
  const SPACED_SUFFIXES = [" incorporated", " inc", " ltd", " llc", " corporation", " corp", " company", " co",
    " venture partners", " capital", " ventures", " partners", " vc", " labs", " lab", " ai",
    " technologies", " technology", " computing", " hq", " app"];
  const GLUED_SUFFIXES = ["labs", "capital", "ventures", "partners", "technologies"];

  function norm(s) {
    return String(s)
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/&/g, " and ")
      .replace(/['’`]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .replace(/^the /, "");
  }

  function core(s) {
    let n = norm(s);
    let changed = true;
    while (changed) {
      changed = false;
      for (const suf of SPACED_SUFFIXES) {
        if (n.endsWith(suf) && n.length - suf.length >= 3) {
          n = n.slice(0, -suf.length).trim();
          changed = true;
        }
      }
    }
    for (const suf of GLUED_SUFFIXES) {
      if (!n.includes(" ") && n.endsWith(suf) && n.length - suf.length >= 3) {
        n = n.slice(0, -suf.length);
        break;
      }
    }
    return n;
  }

  const compact = (s) => s.replace(/ /g, "");

  function keysFor(str) {
    const out = new Set();
    out.add(compact(norm(str)));
    out.add(compact(core(str)));
    return out;
  }

  // Optimal-string-alignment distance (Levenshtein + transpositions).
  function distance(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 3) return 99;
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) { d[0][j] = j; }
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }

  function tolerance(len) {
    if (len <= 4) return 0;
    if (len <= 7) return 1;
    if (len <= 12) return 2;
    return 3;
  }

  function buildIndex(q) {
    const entries = []; // { key, kind: "answer" | "near", ref, priority }
    const total = q.answers.reduce((s, a) => s + TIER_WEIGHT[a.w], 0);
    q.answers.forEach((a) => {
      a.p = TIER_WEIGHT[a.w] / total;
      [a.name].concat(a.aliases || []).forEach((al) => {
        keysFor(al).forEach((k) => entries.push({ key: k, kind: "answer", ref: a, priority: 0 }));
      });
    });
    (q.nearMisses || []).forEach((n) => {
      n.aliases.forEach((al) => {
        keysFor(al).forEach((k) => entries.push({ key: k, kind: "near", ref: n, priority: 1 }));
      });
    });
    // People: a surname on its own counts, if it is unique and not tiny.
    if (q.type === "person") {
      const surnameCount = {};
      const surnameOf = (name) => { const t = norm(name).split(" "); return t[t.length - 1]; };
      q.answers.forEach((a) => { const s = surnameOf(a.name); surnameCount[s] = (surnameCount[s] || 0) + 1; });
      q.answers.forEach((a) => {
        const s = surnameOf(a.name);
        if (s.length >= 4 && surnameCount[s] === 1) entries.push({ key: s, kind: "answer", ref: a, priority: 2 });
      });
      (q.nearMisses || []).forEach((n) => n.aliases.forEach((al) => {
        const s = surnameOf(al);
        if (s.length >= 4 && !surnameCount[s]) entries.push({ key: s, kind: "near", ref: n, priority: 3 });
      }));
    }
    return entries.filter((e) => e.key.length > 0);
  }

  function match(index, input) {
    const keys = keysFor(input);
    const exact = index.filter((e) => keys.has(e.key)).sort((x, y) => x.priority - y.priority);
    if (exact.length) return exact[0];
    const probe = compact(core(input));
    const tol = tolerance(probe.length);
    if (tol === 0) return null;
    let best = null, bestD = Infinity;
    index.forEach((e) => {
      const d = distance(probe, e.key);
      if (d <= tol && (d < bestD || (d === bestD && e.priority < best.priority))) { best = e; bestD = d; }
    });
    return best;
  }

  /* ---------------------------------------------------------------- *
   * Scoring: pick rate -> step-up -> compounding valuation
   * ---------------------------------------------------------------- */
  // Rarity, 1 (everyone says it) to 20 (almost nobody does).
  function rarity(p) { return Math.min(20, Math.max(1, Math.pow(0.25 / p, 0.55))); }

  // Valuation step-up for the round: ~1.4x for the obvious answer, ~3x+ for a deep cut,
  // 1x (flat round) for a miss. Rounded to one decimal so the ledger adds up.
  function stepFor(p) {
    if (!p) return 1;
    return Math.round((1.35 + 0.7 * Math.log(rarity(p))) * 10) / 10;
  }

  function tierFor(s) {
    if (s <= 1) return "flat";
    if (s < 1.85) return "consensus";
    if (s < 2.45) return "contrarian";
    if (s < 2.95) return "noncon";
    return "outlier";
  }

  function valuations() {
    const out = [];
    let v = START;
    state.results.forEach((r) => { v = v * stepFor(r.p); out.push(v); });
    return out;
  }
  function currentValuation() { const vs = valuations(); return vs.length ? vs[vs.length - 1] : START; }

  const fmtX = (s) => (s <= 1 ? "1x" : s.toFixed(1) + "x");
  function fmtVal(v) {
    if (v >= 1000) { const b = v / 1000; return "$" + (b >= 100 ? Math.round(b) : b.toFixed(1).replace(/\.0$/, "")) + "B"; }
    if (v >= 10) return "$" + Math.round(v) + "M";
    return "$" + v.toFixed(1).replace(/\.0$/, "") + "M";
  }
  function pct(p) {
    const v = p * 100;
    if (v >= 10) return Math.round(v) + "%";
    if (v >= 1) return v.toFixed(1).replace(/\.0$/, "") + "%";
    return v.toFixed(1) + "%";
  }

  const highest = (v) => MILESTONES.filter((m) => v >= m.at).pop() || null;
  const nextUp = (v) => MILESTONES.find((m) => v < m.at) || null;
  function nextText(v) {
    const n = nextUp(v);
    return n ? fmtVal(n.at - v) + " to a " + n.name.toLowerCase() : "Off the charts";
  }

  /* ---------------------------------------------------------------- *
   * State + persistence
   * ---------------------------------------------------------------- */
  const indexes = QS.map(buildIndex);
  const fresh = () => ({ results: [], pending: null, flags: [] });
  let state = load() || fresh();
  let timer = null;

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { return null; }
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }
  function saveFlag(f) {
    try {
      const all = JSON.parse(localStorage.getItem(FLAG_KEY) || "[]");
      all.push(f);
      localStorage.setItem(FLAG_KEY, JSON.stringify(all));
    } catch (e) { /* ignore */ }
  }

  // Leaving mid-question counts as a flat round. Stops refresh-to-retry.
  if (state.pending !== null && state.pending === state.results.length) {
    state.results.push({ qid: QS[state.pending].id, answer: null, p: null, reason: "left" });
    state.pending = null;
    save();
  }

  // Demo only: ?reset wipes this browser's progress (handy before showing it to someone).
  if (CFG.demoMode && /[?&]reset\b/.test(location.search)) {
    state = fresh();
    save();
    history.replaceState(null, "", location.pathname);
  }

  /* ---------------------------------------------------------------- *
   * The creature bar
   * ---------------------------------------------------------------- */
  const pos = (v) => Math.min(1, Math.max(0, Math.log(v / START) / Math.log(BAR_MAX / START)));
  const pc = (v) => (pos(v) * 100).toFixed(2) + "%";
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function barHTML(v, opts) {
    opts = opts || {};
    const creatures = MILESTONES.map((m) =>
      '<div class="ms' + (v >= m.at ? " reached" : "") + '" data-at="' + m.at + '" style="left:' + pc(m.at) + '" title="' + m.name + " · " + fmtVal(m.at) + '">' + SPR.svg(m.id) + "</div>").join("");
    const lines = MILESTONES.map((m) => '<span class="ms-line" style="left:' + pc(m.at) + '"></span>').join("");
    const labels = opts.labels
      ? '<div class="vbar-labels">' + MILESTONES.map((m) => '<span style="left:' + pc(m.at) + '"><b>' + m.name + "</b>" + fmtVal(m.at) + "</span>").join("") + "</div>"
      : "";
    return '<div class="vbar' + (opts.labels ? " lg" : "") + '">' +
      '<div class="vbar-stage">' + creatures + "</div>" +
      '<div class="vbar-track"><div class="vbar-fill" style="width:' + pc(v) + '"></div>' + lines + "</div>" +
      labels +
      '<div class="vbar-foot"><span><span class="vbar-val">' + fmtVal(v) + '</span><span class="vbar-unit"> valuation</span></span><span class="vbar-next">' + nextText(v) + "</span></div>" +
    "</div>";
  }

  function animateBar(root, from, to) {
    const fill = root.querySelector(".vbar-fill");
    const val = root.querySelector(".vbar-val");
    const nxt = root.querySelector(".vbar-next");
    const ms = root.querySelectorAll(".ms");
    function set(v) {
      fill.style.width = pc(v);
      val.textContent = fmtVal(v);
      nxt.textContent = nextText(v);
      ms.forEach((el) => {
        if (v >= +el.dataset.at && !el.classList.contains("reached")) el.classList.add("reached", "pop");
      });
    }
    if (reduceMotion || from === to) { set(to); return; }
    const a = Math.log(from), b = Math.log(to), dur = 1100, t0 = performance.now();
    let done = false;
    function frame(now) {
      if (done) return;
      const k = Math.min(1, (now - t0) / dur);
      if (k >= 1) { done = true; set(to); return; }
      set(Math.exp(a + (b - a) * (1 - Math.pow(1 - k, 3))));
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    setTimeout(() => { if (!done) { done = true; set(to); } }, dur + 150); // in case frames are throttled
  }

  /* ---------------------------------------------------------------- *
   * Rendering helpers
   * ---------------------------------------------------------------- */
  const app = document.getElementById("app");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function pips(current) {
    return '<div class="pips" aria-hidden="true">' + QS.map((q, i) => {
      const r = state.results[i];
      const cls = r ? "pip t-" + tierFor(stepFor(r.p)) : (i === current ? "pip now" : "pip");
      return '<span class="' + cls + '"></span>';
    }).join("") + "</div>";
  }

  function topBar(i) {
    return '<div class="q-top"><span class="deal-no">' + ROUNDS[i] + ' <span class="of">· Round ' + (i + 1) + " of " + QS.length + "</span></span>" + pips(i) + "</div>";
  }

  function legend() {
    return '<div class="legend">' + ["consensus", "contrarian", "noncon", "outlier", "flat"].map((t) =>
      '<div class="chip t-' + t + '"><span class="chip-sw"></span><span class="chip-l">' + TIERS[t].label +
      '</span><span class="chip-r">' + TIERS[t].range + "</span></div>").join("") + "</div>";
  }

  function setPlaying(on) { document.body.classList.toggle("playing", on); }
  function scrollTop() { window.scrollTo(0, 0); }

  /* ---------------------------------------------------------------- *
   * Screens
   * ---------------------------------------------------------------- */
  function showIntro() {
    setPlaying(false);
    const resuming = state.results.length > 0;
    app.innerHTML =
      '<section class="screen intro">' +
        '<p class="kicker">This week\'s raise</p>' +
        '<h2 class="headline">Seven rounds. Thirty seconds each. Consensus won\'t make you a unicorn.</h2>' +
        barHTML(currentValuation(), { labels: true }) +
        '<ol class="rules">' +
          "<li><b>Every prompt is a funding round.</b> Type any answer that fits. There's no multiple choice.</li>" +
          "<li><b>The rarer your correct answer, the bigger the step-up.</b> The answer everyone gives gets you a modest up-round. The one nobody thought of can triple your valuation.</li>" +
          "<li><b>Wrong guesses only cost time.</b> If the term sheet expires, it's a flat round.</li>" +
        "</ol>" +
        legend() +
        '<button class="btn primary big" id="start">' + (resuming ? "Resume your raise →" : "Start raising →") + "</button>" +
        (resuming ? '<p class="fine">You\'ve played ' + state.results.length + " of " + QS.length + " rounds. Leaving mid-round counts as a flat round.</p>" : "") +
        '<p class="tagline">' + esc(CFG.tagline) + "</p>" +
      "</section>";
    document.getElementById("start").addEventListener("click", () => showQuestion(state.results.length));
    scrollTop();
  }

  function showQuestion(i) {
    setPlaying(true);
    const q = QS[i];
    state.pending = i;
    save();
    const tried = new Set();
    const total = CFG.secondsPerQuestion * 1000;
    const startedAt = Date.now();

    app.innerHTML =
      '<section class="screen question">' +
        barHTML(currentValuation()) +
        topBar(i) +
        '<div class="timer" id="timer"><div class="timer-track"><span id="timer-fill"></span></div><span class="timer-text" id="timer-text">0:' + String(CFG.secondsPerQuestion).padStart(2, "0") + "</span></div>" +
        '<p class="q-cat">' + esc(q.short) + (q.editorsCall ? ' <span class="ec">Editors\' call</span>' : "") + "</p>" +
        '<h2 class="prompt">' + esc(q.prompt) + "</h2>" +
        '<form id="answer-form" class="answer-form" autocomplete="off">' +
          '<input id="answer" type="text" placeholder="Type an answer…" aria-label="Your answer" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go">' +
          '<button type="submit" class="btn primary">Pitch</button>' +
        "</form>" +
        '<div id="feedback" class="feedback" role="status" aria-live="polite"></div>' +
        '<div class="q-actions"><button class="linkbtn" id="pass" type="button">Pass on this round</button></div>' +
      "</section>";

    const input = document.getElementById("answer");
    const fb = document.getElementById("feedback");
    const fill = document.getElementById("timer-fill");
    const ttext = document.getElementById("timer-text");
    const timerEl = document.getElementById("timer");
    input.focus({ preventScroll: true });
    scrollTop();

    function tick() {
      const left = Math.max(0, total - (Date.now() - startedAt));
      fill.style.width = (left / total) * 100 + "%";
      const s = Math.ceil(left / 1000);
      ttext.textContent = "0:" + String(s).padStart(2, "0");
      timerEl.classList.toggle("warn", s <= 10 && s > 5);
      timerEl.classList.toggle("urgent", s <= 5);
      if (left <= 0) finish(null, "expired");
    }
    clearInterval(timer);
    timer = setInterval(tick, 100);
    tick();

    function finish(answer, reason) {
      clearInterval(timer);
      const before = currentValuation();
      state.results.push({ qid: q.id, answer: answer ? answer.name : null, p: answer ? answer.p : null, reason: reason || null });
      state.pending = null;
      save();
      showReveal(i, before);
    }

    function say(html, cls) {
      fb.className = "feedback show " + cls;
      fb.innerHTML = html;
      input.classList.remove("shake");
      void input.offsetWidth; // restart animation
      input.classList.add("shake");
    }

    document.getElementById("answer-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      if (compact(norm(raw)).length < 2) return;
      const hit = match(indexes[i], raw);
      if (hit && hit.kind === "answer") { finish(hit.ref); return; }
      input.value = "";
      if (hit && hit.kind === "near") {
        say("<b>Close, but no.</b> " + esc(hit.ref.msg), "near");
        return;
      }
      const key = compact(norm(raw));
      const already = tried.has(key);
      tried.add(key);
      say("<b>Not in our ledger:</b> “" + esc(raw) + "”. Try another." +
        (already ? "" : ' <button type="button" class="linkbtn flag" data-raw="' + esc(raw) + '">Think we\'re wrong? Flag it</button>'), "miss");
      const btn = fb.querySelector(".flag");
      if (btn) btn.addEventListener("click", () => {
        const f = { edition: ED.number, qid: q.id, text: btn.getAttribute("data-raw"), at: new Date().toISOString() };
        state.flags.push(f); save(); saveFlag(f);
        btn.outerHTML = '<span class="flagged">Flagged for the editors ✓</span>';
        input.focus({ preventScroll: true });
      });
    });

    document.getElementById("pass").addEventListener("click", () => finish(null, "passed"));
  }

  function showReveal(i, before) {
    setPlaying(true);
    const q = QS[i];
    const r = state.results[i];
    const s = stepFor(r.p);
    const t = tierFor(s);
    const after = before * s;
    const picked = r.answer ? q.answers.find((a) => a.name === r.answer) : null;
    const crossed = MILESTONES.filter((m) => before < m.at && after >= m.at).pop();

    const byPop = q.answers.slice().sort((a, b) => b.p - a.p);
    const consensus = byPop.slice(0, 3);
    const deep = shuffle(q.answers.filter((a) => a.w <= 2 && !a.hideInReveal && a !== picked && consensus.indexOf(a) < 0)).slice(0, 3)
      .sort((a, b) => b.p - a.p);

    const pickRow = (a) => {
      const st = stepFor(a.p);
      return '<li><span class="pk-n">' + esc(a.name) + '</span><span class="pk-m t-' + tierFor(st) + '">' + fmtX(st) + '</span><span class="pk-p">' + pct(a.p) + " of players</span></li>";
    };

    const milestone = crossed
      ? '<div class="rc-milestone"><div class="rc-ms-sprite">' + SPR.svg(crossed.id) + '</div><div><span class="rc-ms-k">New milestone</span><span class="rc-ms-n">You\'re a ' + crossed.name.toLowerCase() + "</span></div></div>"
      : "";

    let card;
    if (picked) {
      card =
        '<div class="result-card t-' + t + '">' +
          '<div class="rc-top"><span class="tier-badge">' + TIERS[t].label + '</span><span class="rc-mult">' + fmtX(s) + "</span></div>" +
          '<div class="rc-answer">' + esc(picked.name) + "</div>" +
          '<div class="rc-stat">est. ' + pct(picked.p) + " of players gave this answer · " + fmtVal(after) + " post-money</div>" +
          (picked.note ? '<p class="rc-note">' + esc(picked.note) + "</p>" : "") +
          milestone +
        "</div>";
    } else {
      const why = { expired: "The term sheet expired.", passed: "You passed on the round.", left: "You walked out of the pitch." }[r.reason] || "No deal.";
      card =
        '<div class="result-card t-flat">' +
          '<div class="rc-top"><span class="tier-badge">Flat round</span><span class="rc-mult">1x</span></div>' +
          '<div class="rc-answer">' + why + "</div>" +
          '<div class="rc-stat">Valuation holds at ' + fmtVal(after) + ". Here's what you could have said.</div>" +
        "</div>";
    }

    const last = i === QS.length - 1;
    app.innerHTML =
      '<section class="screen reveal">' +
        barHTML(before) +
        topBar(i) +
        '<p class="q-cat">' + esc(q.short) + (q.editorsCall ? ' <span class="ec">Editors\' call</span>' : "") + "</p>" +
        '<h2 class="prompt small">' + esc(q.prompt) + "</h2>" +
        card +
        '<div class="cols">' +
          '<div class="col"><h3>Consensus picks</h3><ul class="picks">' + consensus.map(pickRow).join("") + "</ul></div>" +
          '<div class="col"><h3>Deep cuts</h3><ul class="picks">' + deep.map(pickRow).join("") + "</ul></div>" +
        "</div>" +
        '<p class="rule"><b>The ruling.</b> ' + esc(q.rule) + " " + q.answers.length + " answers accepted.</p>" +
        '<button class="btn primary big" id="next" disabled>' + (last ? "See your valuation →" : "Next round →") + "</button>" +
      "</section>";

    animateBar(app.querySelector(".vbar"), before, after);
    const next = document.getElementById("next");
    setTimeout(() => { next.disabled = false; next.focus({ preventScroll: true }); }, 400);
    next.addEventListener("click", () => (last ? showResults() : showQuestion(i + 1)));
    scrollTop();
  }

  function showResults() {
    setPlaying(false);
    const rs = state.results;
    const vs = valuations();
    const v = vs[vs.length - 1];
    const top = highest(v);
    const n = nextUp(v);
    const steps = rs.map((r) => stepFor(r.p));
    const bestIdx = steps.indexOf(Math.max.apply(null, steps));

    const blurb = top ? top.blurb : "Still raising. Bridge round, anyone?";
    const gap = n ? " " + fmtVal(n.at - v) + " short of a " + n.name.toLowerCase() + "." : "";

    const rows = rs.map((r, i) => {
      const st = steps[i];
      return '<tr><td class="lg-r">' + ROUNDS[i] + '</td><td><span class="lg-q">' + esc(QS[i].short) + '</span><span class="lg-a">' +
        (r.answer ? esc(r.answer) : "<i>" + ({ expired: "Term sheet expired", passed: "Passed", left: "Walked out" }[r.reason] || "—") + "</i>") +
        '</span></td><td class="lg-m"><span class="pk-m t-' + tierFor(st) + '">' + fmtX(st) + '</span></td><td class="lg-v">' + fmtVal(vs[i]) + "</td></tr>";
    }).join("");

    const flags = state.flags.length
      ? '<div class="flags"><h3>Flagged for the editors</h3><ul>' + state.flags.map((f) => {
          const q = QS.find((x) => x.id === f.qid);
          return "<li>“" + esc(f.text) + "” <span>" + esc(q ? q.short : f.qid) + "</span></li>";
        }).join("") + "</ul>" + (CFG.demoMode ? '<p class="fine">In the live version, flags go to a shared sheet for the editors to rule on.</p>' : "") + "</div>"
      : "";

    app.innerHTML =
      '<section class="screen results">' +
        '<p class="kicker">Edition No. ' + ED.number + " · Final valuation</p>" +
        '<div class="hero' + (top ? " t-" + top.id : "") + '">' +
          '<div class="hero-sprite">' + SPR.svg(top ? top.id : "seed") + "</div>" +
          '<span class="hero-l">' + (top ? "You built a" : "You're still") + "</span>" +
          '<span class="hero-name">' + (top ? top.name : "Seed-stage") + "</span>" +
          '<span class="hero-val">' + fmtVal(v) + " valuation</span>" +
        "</div>" +
        '<p class="blurb">' + blurb + gap + "</p>" +
        barHTML(v, { labels: true }) +
        (steps[bestIdx] > 1
          ? '<p class="powerlaw-note">Your biggest round: <b>' + ROUNDS[bestIdx] + "</b> on <b>" + esc(rs[bestIdx].answer) + "</b>, a " + fmtX(steps[bestIdx]) + " step-up.</p>"
          : '<p class="powerlaw-note">Seven flat rounds. Even the best founders have bad years.</p>') +
        '<table class="ledger"><thead><tr><th>Round</th><th>Answer</th><th>Step-up</th><th>Post</th></tr></thead><tbody>' + rows + "</tbody></table>" +
        '<div class="share-row"><button class="btn primary big" id="share">Share your startup</button><span class="copied" id="copied" role="status"></span></div>' +
        '<pre class="share-preview" id="share-preview">' + esc(shareText()) + "</pre>" +
        flags +
        '<p class="next-ed">New prompts every Monday.</p>' +
        (CFG.demoMode ? '<button class="linkbtn reset" id="reset">Reset and play again (demo only)</button>' : "") +
      "</section>";

    document.getElementById("share").addEventListener("click", doShare);
    const reset = document.getElementById("reset");
    if (reset) reset.addEventListener("click", () => { state = fresh(); save(); showIntro(); });
    scrollTop();
  }

  function shareText() {
    const v = currentValuation();
    const top = highest(v);
    const sq = state.results.map((r) => TIERS[tierFor(stepFor(r.p))].sq).join("");
    const url = CFG.shareUrl || (/^https?:/.test(location.protocol) ? location.origin + location.pathname : "");
    const who = top ? top.emoji + " " + top.name : "🌱 Seed-stage";
    return CFG.gameName + " No. " + ED.number + " · " + who + " · " + fmtVal(v) + "\n" + sq + (url ? "\n" + url : "");
  }

  function doShare() {
    const text = shareText();
    const done = (msg) => { const c = document.getElementById("copied"); c.textContent = msg; setTimeout(() => (c.textContent = ""), 2500); };
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done("Copied to clipboard"); } catch (e) { done("Copy the text below"); }
      ta.remove();
    };
    if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      navigator.share({ text }).catch(() => {});
    } else if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => done("Copied to clipboard"), fallback);
    } else {
      fallback();
    }
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* ---------------------------------------------------------------- *
   * Boot
   * ---------------------------------------------------------------- */
  document.getElementById("edition-label").textContent = "No. " + ED.number;
  document.getElementById("week-label").textContent = ED.weekOf;
  if (CFG.publicationUrl) document.getElementById("brand").href = CFG.publicationUrl;
  document.getElementById("demo-note").hidden = !CFG.demoMode;

  if (state.results.length >= QS.length) showResults();
  else showIntro();

  // For testing in the console: PowerLaw.match(0, "moritz")
  window.PowerLaw = {
    match: (qi, s) => { const h = match(indexes[qi], s); return h ? { kind: h.kind, answer: h.ref.name || h.ref.msg } : null; },
    stepFor: stepFor
  };
})();
