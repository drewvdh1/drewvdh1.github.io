import { PlantViewer } from "./plant.js";
import { PWR_PARTS, SMR_PARTS } from "./parts.js";
import { FAILURES, SEVERITY, SCENARIOS } from "./failures.js";
import * as D from "./data.js";
import { HBar, Line, Squares } from "./charts.js";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const wide = () => window.innerWidth > 900;

// ---------- citations ----------
const SRC_IDS = Object.keys(D.SOURCES);
const srcNum = id => SRC_IDS.indexOf(id) + 1;
const cite = ids => ids.map(id => D.SOURCES[id]
  ? `<a class="cite" href="#/sources?s=${id}" title="${esc(D.SOURCES[id].org)}">[${srcNum(id)}]</a>` : "").join("");
function fillCites(root = document) {
  root.querySelectorAll("[data-cite]").forEach(s => { s.innerHTML = cite(s.dataset.cite.split(",")); });
}
fillCites();

$("#source-list").innerHTML = SRC_IDS.map(id => {
  const s = D.SOURCES[id];
  return `<li id="src-${id}"><div><div class="t">${esc(s.title)}</div><div class="org">${esc(s.org)}</div><a href="${s.url}" target="_blank" rel="noopener">${esc(s.url)}</a></div></li>`;
}).join("");

// ---------- 3D viewer ----------
const PARTS = Object.fromEntries([...PWR_PARTS, ...SMR_PARTS].map(p => [p.id, p]));
const MODE_INFO = {
  pwr: {
    blurb: "A two loop PWR in the style of the Westinghouse AP1000: two steam generators and four reactor coolant pumps. The reactor vessel and steam generators are my own SolidWorks models. Simplified and not to scale.",
    chip: "Two loop PWR, AP1000 style"
  },
  smr: {
    blurb: "Six integral PWR modules sharing one cooling pool, laid out like NuScale's NRC approved US460 plant (6 × 77 MWe). Each module holds its own core, steam generator and pressurizer. Simplified and not to scale.",
    chip: "Six module integral PWR, NuScale US460 style"
  }
};
const TAB_HINT = {
  overview: "Hover any part. Click to inspect it.",
  parts: "Hover a part, click to pull it out.",
  fail: "Click a part to see what happens if it fails.",
  game: "Find the broken part."
};

const heroHost = $("#hero-canvas"), plantHost = $("#plant-canvas");
const hoverLabel = $("#hover-label");
let lastPointer = { x: 0, y: 0 };
let selected = null;   // isolated part (Parts tab)
let failSel = null;    // pinned part (Failures tab)
let tab = "overview";

const viewer = new PlantViewer(heroHost, {
  onHover(id) {
    if (id && (currentRoute === "plant" || currentRoute === "game")) {
      const p = PARTS[id];
      const sub = tab === "fail" ? "Click to see failure" : tab === "game" ? "Click to choose this part" : "Click to inspect";
      hoverLabel.innerHTML = `${esc(p.name)}<span>${sub}</span>`;
      hoverLabel.classList.toggle("red", tab === "fail");
      hoverLabel.hidden = false;
      placeLabel();
    } else hoverLabel.hidden = true;
  },
  onSelect(id) {
    if (tab === "fail") selectFailure(id);
    else if (tab === "game") gameGuess(id);
    else selectPart(id);
  },
  onLoaded() { $("#loading").style.opacity = 0; setTimeout(() => ($("#loading").hidden = true), 400); }
});
window.__viewer = viewer;
window.addEventListener("pointermove", e => { lastPointer = { x: e.clientX, y: e.clientY }; if (!hoverLabel.hidden) placeLabel(); });
function placeLabel() { hoverLabel.style.left = lastPointer.x + 16 + "px"; hoverLabel.style.top = lastPointer.y + 14 + "px"; }
window.addEventListener("resize", () => { viewer.setShift(viewerShift()); });

function viewerShift() {
  if (!wide()) return 0;
  if (currentRoute === "home") return 0.2;
  if ((currentRoute === "plant" || currentRoute === "game") && (selected || failSel)) return 0.13;
  return 0;
}
const modeParts = () => (viewer.mode === "pwr" ? PWR_PARTS : SMR_PARTS);

function buildPartList() {
  const list = modeParts();
  const groups = [...new Set(list.map(p => p.group))];
  const active = tab === "fail" ? failSel : selected;
  $("#part-list").innerHTML = groups.map(g => `<div class="pgroup">${g}</div>` +
    list.filter(p => p.group === g).map(p => {
      const sev = tab === "fail" && FAILURES[p.id] ? `<i class="sev s${FAILURES[p.id].sev}" title="Severity ${FAILURES[p.id].sev} of 5"></i>` : "";
      return `<button class="pbtn${tab === "fail" ? " fail" : ""}${p.id === active ? " on" : ""}" data-id="${p.id}"><span>${esc(p.name)}</span>${sev}</button>`;
    }).join("")).join("");
  $$(".pbtn").forEach(b => {
    b.addEventListener("mouseenter", () => { if (!selected) viewer.highlight(b.dataset.id); });
    b.addEventListener("mouseleave", () => viewer.highlight(null));
    b.addEventListener("click", () => {
      const id = b.dataset.id;
      if (tab === "fail") selectFailure(id === failSel ? null : id);
      else selectPart(id === selected ? null : id);
    });
  });
}

function setMode(mode) {
  if (viewer.mode === mode) return;
  selectPart(null, true);
  selectFailure(null, true);
  viewer.setMode(mode);
  $$("#mode-seg button").forEach(b => b.classList.toggle("on", b.dataset.mode === mode));
  $("#mode-blurb").textContent = MODE_INFO[mode].blurb;
  updateChip();
  buildPartList();
  if (tab === "game") newGame();
}

function updateChip() {
  const m = MODE_INFO[viewer.mode];
  const xr = viewer.xray;
  const hint = tab === "overview" && xr ? "X-ray on. " + TAB_HINT.parts : TAB_HINT[tab];
  $("#mode-chip").innerHTML = `<b>${m.chip}</b><span>${hint}</span>`;
  $("#mode-chip").hidden = tab === "game";
}

function setTab(t) {
  if (t === tab && t !== "overview") return;
  // leave the old tab cleanly
  if (tab === "parts" && t !== "parts") selectPart(null);
  if (tab === "fail" && t !== "fail") selectFailure(null);
  if (tab === "game" && t !== "game") endGameUI();
  tab = t;
  $$("#view-tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === t));
  $("#overview-panel").hidden = t !== "overview";
  $("#list-panel").hidden = !(t === "parts" || t === "fail");
  $("#game-panel").hidden = t !== "game";
  $("#xray-row").hidden = t === "fail" || t === "game";
  $("#view-tabs").hidden = t === "game";
  $("#list-hint").textContent = t === "fail"
    ? "Click a part to turn it red and see what happens if it fails. Dots show how serious it would be."
    : "Hover a part to find it inside the plant. Click to pull it out.";
  if (t === "parts") $("#xray-toggle").checked = true;
  if (t !== "overview") viewer.setAutoSpin(false);
  viewer.setXray(t === "fail" || t === "game" ? true : $("#xray-toggle").checked);
  viewer.setHoverColor(t === "fail" ? "red" : "blue");
  buildPartList();
  updateChip();
  if (t === "game") newGame();
}

// ----- Parts tab: isolate -----
function selectPart(id, silent = false) {
  selected = id;
  viewer.highlight(null);
  $$(".pbtn").forEach(b => b.classList.toggle("on", b.dataset.id === id));
  if (!id) {
    $("#desc-card").hidden = true;
    viewer.isolate(null, silent);
    viewer.setShift(viewerShift());
    $("#mode-chip").style.opacity = 1;
    return;
  }
  const mode = id.startsWith("smr") ? "smr" : "pwr";
  if (mode !== viewer.mode) { setMode(mode); selected = id; }
  if (tab !== "parts") setTab("parts");
  const p = PARTS[id];
  $("#desc-group").textContent = p.group;
  $("#desc-title").textContent = p.name;
  $("#desc-what").textContent = p.what;
  $("#desc-why").textContent = p.why;
  $("#desc-fact").innerHTML = `${esc(p.fact)}<sup>${cite([p.src])}</sup>`;
  showCard("#desc-card");
  hoverLabel.hidden = true;
  $("#mode-chip").style.opacity = 0;
  viewer.setShift(viewerShift());
  viewer.isolate(id);
  markList(id);
}

// ----- Failures tab: pin red in place -----
function selectFailure(id, silent = false) {
  if (failSel) viewer.setMark(failSel, null);
  failSel = id;
  if (!id) {
    $("#fail-card").hidden = true;
    viewer.setFlowHidden(false);
    viewer.setShift(viewerShift());
    $("#mode-chip").style.opacity = 1;
    markList(null);
    if (!silent && tab === "fail") viewer.resetView();
    return;
  }
  const p = PARTS[id], f = FAILURES[id];
  viewer.setMark(id, "red");
  $("#fail-title").textContent = `If the ${p.name.toLowerCase().replace(/^the /, "")} fail${/s$/.test(p.name) && !/ss$/.test(p.name) ? "" : "s"}`;
  const sv = SEVERITY[f.sev];
  $("#fail-meter").innerHTML = [1, 2, 3, 4, 5].map(i => `<i class="${i <= f.sev ? "on s" + f.sev : ""}"></i>`).join("");
  $("#fail-level").innerHTML = `<b class="s${f.sev}">${f.sev}/5 ${sv.label}</b><span>${sv.desc}</span>`;
  $("#fail-happens").textContent = f.happens;
  $("#fail-worst").textContent = f.worst;
  $("#fail-guard").textContent = f.guard;
  $("#fail-event").innerHTML = `${esc(f.event)}<sup>${cite([f.src])}</sup>`;
  showCard("#fail-card");
  hoverLabel.hidden = true;
  $("#mode-chip").style.opacity = 0;
  viewer.setShift(viewerShift());
  viewer.setFlowHidden(true);
  viewer.focusPart(id, 2.4);
  markList(id);
}

function markList(id) {
  $$(".pbtn").forEach(b => b.classList.toggle("on", b.dataset.id === id));
  const btn = id && $(`.pbtn[data-id="${id}"]`);
  if (btn) btn.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function showCard(sel) { const c = $(sel); c.hidden = true; void c.offsetWidth; c.hidden = false; }

function stepPart(dir) {
  const list = modeParts().map(p => p.id);
  const cur = tab === "fail" ? failSel : selected;
  const next = list[(list.indexOf(cur) + dir + list.length) % list.length];
  if (tab === "fail") selectFailure(next); else selectPart(next);
}

// ----- Game tab -----
const ROUNDS = 6;
const game = { queue: [], round: 0, score: 0, tries: 0, done: false, current: null, best: 0 };
try { game.best = +localStorage.getItem("npe-best") || 0; } catch (e) { /* storage unavailable */ }

function newGame() {
  const pool = [...SCENARIOS[viewer.mode]];
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  Object.assign(game, { queue: pool.slice(0, Math.min(ROUNDS, pool.length)), round: 0, score: 0, finished: false });
  viewer.resetView();
  nextRound();
}
function nextRound() {
  viewer.clearMarks();
  if (game.round >= game.queue.length) return finishGame();
  game.current = game.queue[game.round];
  game.round++;
  game.tries = 0;
  game.done = false;
  renderGame();
  showCard("#game-card");
}
function renderGame(feedback = "") {
  const g = game, total = g.queue.length;
  $("#game-card").innerHTML = `
    <div class="desc-top"><span class="tag">Control room · Round ${g.round} of ${total}</span><span class="g-score">${g.score} pts</span></div>
    <p class="g-prompt">“${esc(g.current.prompt)}”</p>
    <p class="g-ask">Which part do we need to fix? Click it in the plant.</p>
    <div class="g-tries">${[0, 1, 2].map(i => `<i class="${i < g.tries ? "used" : ""}"></i>`).join("")}<span>${3 - g.tries} ${3 - g.tries === 1 ? "try" : "tries"} left</span></div>
    ${feedback}
    ${g.done ? `<button class="btn primary g-next" id="g-next">${g.round >= total ? "See results" : "Next problem"}</button>` : ""}`;
  const nb = $("#g-next");
  if (nb) nb.addEventListener("click", nextRound);
  $("#game-best").textContent = game.best ? `Best score: ${game.best} / ${ROUNDS * 100}` : "";
}
function gameGuess(id) {
  if (!game.current || game.done) return;
  const ans = game.current.answer;
  if (id === ans) {
    const pts = [100, 50, 25][game.tries] || 0;
    game.score += pts;
    game.done = true;
    viewer.setMark(ans, "green");
    renderGame(`<div class="g-fb ok"><b>Correct, it's the ${esc(PARTS[ans].name.toLowerCase())}. +${pts}</b><p>${esc(game.current.why)}<sup>${cite([game.current.src])}</sup></p></div>`);
  } else {
    game.tries++;
    viewer.setMark(id, "red");
    setTimeout(() => { if (viewer.marks[id] === "red") viewer.setMark(id, null); }, 1300);
    if (game.tries >= 3) {
      game.done = true;
      viewer.setMark(ans, "green");
      renderGame(`<div class="g-fb bad"><b>Out of tries. It was the ${esc(PARTS[ans].name.toLowerCase())}.</b><p>${esc(game.current.why)}<sup>${cite([game.current.src])}</sup></p></div>`);
      viewer.focusPart(ans, 2.2);
    } else {
      renderGame(`<div class="g-fb bad"><b>Not the ${esc(PARTS[id].name.toLowerCase())}.</b><p>${esc(FAILURES[id] ? "If it failed: " + FAILURES[id].happens : "")} Try again.</p></div>`);
    }
  }
}
function finishGame() {
  const max = game.queue.length * 100, s = game.score;
  if (s > game.best) { game.best = s; try { localStorage.setItem("npe-best", String(s)); } catch (e) { /* ignore */ } }
  const rank = s >= max * 0.85 ? "Senior Reactor Operator" : s >= max * 0.6 ? "Reactor Operator" : s >= max * 0.35 ? "Plant Technician" : "Trainee";
  $("#game-card").innerHTML = `
    <div class="desc-top"><span class="tag">Shift complete</span></div>
    <h3>${s} / ${max} points</h3>
    <p class="g-rank">Rank: <b>${rank}</b></p>
    <p class="g-ask">Try the ${viewer.mode === "pwr" ? "SMR" : "large PWR"} next, or play again for new problems.</p>
    <button class="btn primary g-next" id="g-again">Play again</button>`;
  $("#g-again").addEventListener("click", newGame);
  $("#game-best").textContent = `Best score: ${game.best} / ${ROUNDS * 100}`;
}
function endGameUI() { viewer.clearMarks(); $("#game-card").hidden = true; game.current = null; }

$$("#mode-seg button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
$$("#view-tabs button").forEach(b => b.addEventListener("click", () => setTab(b.dataset.tab)));
$("#flow-toggle").addEventListener("change", e => viewer.setFlow(e.target.checked));
$("#spin-toggle").addEventListener("change", e => viewer.setAutoSpin(e.target.checked));
$("#xray-toggle").addEventListener("change", e => { viewer.setXray(e.target.checked); updateChip(); });
$("#desc-back").addEventListener("click", () => selectPart(null));
$("#fail-back").addEventListener("click", () => selectFailure(null));
$$(".js-prev").forEach(b => b.addEventListener("click", () => stepPart(-1)));
$$(".js-next").forEach(b => b.addEventListener("click", () => stepPart(1)));
$("#game-new").addEventListener("click", newGame);
window.addEventListener("keydown", e => {
  if (currentRoute !== "plant" && currentRoute !== "game") return;
  const cur = tab === "fail" ? failSel : selected;
  if (e.key === "Escape" && cur) tab === "fail" ? selectFailure(null) : selectPart(null);
  if (cur && e.key === "ArrowRight") stepPart(1);
  if (cur && e.key === "ArrowLeft") stepPart(-1);
});
$("#mode-blurb").textContent = MODE_INFO.pwr.blurb;
buildPartList();
updateChip();

// ---------- charts (built on first visit to The Data) ----------
let chartsBuilt = false;
const playOnView = [];
function buildCharts() {
  chartsBuilt = true;
  const pct = d => `${d.value.toFixed(1)}%`;
  const cf = new HBar($("#chart-cf"), {
    data: D.CAPACITY_FACTORS[2024], max: 100, fmt: pct, axisLabel: "% of the year at full output",
    tip: d => `<b>${d.name}</b><br>${d.value.toFixed(1)}% capacity factor<br>${Math.round(d.value / 100 * 8760).toLocaleString()} full output hours`,
    aria: "Capacity factor by energy source"
  });
  $$("#cf-year button").forEach(b => b.addEventListener("click", () => {
    $$("#cf-year button").forEach(x => x.classList.toggle("on", x === b));
    cf.set({ data: D.CAPACITY_FACTORS[b.dataset.y] });
  }));
  playOnView.push([$("#chart-cf"), () => cf.play()]);

  // hours strip
  const hrs = $("#chart-hours");
  hrs.innerHTML = D.CAPACITY_FACTORS[2024].map(d => `<div class="hrow${d.nuclear ? " nuc" : ""}"><div class="hn">${d.name}</div><div class="htrack"><div class="hfill" data-w="${d.value}"></div></div><div class="hv">${Math.round(d.value / 100 * 8760).toLocaleString()} h</div></div>`).join("");
  playOnView.push([hrs, () => hrs.querySelectorAll(".hfill").forEach(f => (f.style.width = f.dataset.w + "%"))]);

  const outage = new Line($("#chart-outage"), {
    data: D.REFUEL_OUTAGE_DAYS, max: 50, yLabel: "Average outage, days",
    tip: p => `<b>${p.year}</b><br>Average refueling outage: ${p.value} days`, aria: "Average refueling outage length by year"
  });
  playOnView.push([$("#chart-outage"), () => outage.play()]);

  const co2Opts = log => log
    ? { log: true, logMin: 1, logMax: 3000, tickFmt: v => v.toLocaleString() }
    : { log: false, max: 1000 };
  const co2 = new HBar($("#chart-co2"), {
    data: D.LIFECYCLE_CO2, whiskers: true, ...co2Opts(false), axisLabel: "g CO₂e per kWh",
    fmt: d => `${d.value} g`, valueW: 70,
    tip: d => `<b>${d.name}</b><br>Median: ${d.value} g CO₂e/kWh<br>Range in studies: ${d.lo.toLocaleString()} to ${d.hi.toLocaleString()} g`,
    aria: "Lifecycle greenhouse gas emissions by source"
  });
  $$("#co2-scale button").forEach(b => b.addEventListener("click", () => {
    $$("#co2-scale button").forEach(x => x.classList.toggle("on", x === b));
    co2.set(co2Opts(b.dataset.s === "log"));
  }));
  playOnView.push([$("#chart-co2"), () => co2.play()]);

  const dOpts = log => log ? { log: true, logMin: 0.01, logMax: 100, tickFmt: v => String(v) } : { log: false, max: 35 };
  const deaths = new HBar($("#chart-deaths"), {
    data: D.DEATHS_PER_TWH, ...dOpts(true), fmt: d => d.value < 1 ? d.value.toFixed(2) : d.value.toFixed(1), axisLabel: "deaths per TWh",
    tip: d => `<b>${d.name}</b><br>${d.value} deaths per TWh${d.name !== "Nuclear" ? `<br>${(d.value / 0.03).toFixed(d.value / 0.03 < 10 ? 1 : 0)}× nuclear` : ""}`,
    aria: "Deaths per terawatt hour by energy source"
  });
  $$("#death-scale button").forEach(b => b.addEventListener("click", () => {
    $$("#death-scale button").forEach(x => x.classList.toggle("on", x === b));
    deaths.set(dOpts(b.dataset.s === "log"));
  }));
  playOnView.push([$("#chart-deaths"), () => deaths.play()]);

  const land = new Squares($("#chart-land"), {
    data: D.LAND_SQMI,
    tip: d => d.nuclear ? `<b>Nuclear (1,000 MW)</b><br>Just over 1 square mile` : `<b>${d.name}</b><br>${d.lo} to ${d.hi} square miles<br>${d.lo} to ${d.hi}× nuclear`,
    aria: "Land area needed to match a 1,000 MW nuclear plant"
  });
  playOnView.push([$("#chart-land"), () => land.play()]);

  const lcoe = new HBar($("#chart-lcoe"), {
    data: D.LCOE_2026, max: 300, fmt: d => `$${d.lo} to $${d.hi}`, valueW: 110, axisLabel: "$ per MWh, unsubsidized",
    tick: 6, tickFmt: v => `$${v}`,
    tip: d => `<b>${d.name}</b><br>$${d.lo} to $${d.hi} per MWh`, aria: "Levelized cost of energy ranges"
  });
  playOnView.push([$("#chart-lcoe"), () => lcoe.play()]);

  const equivData = gw => D.CAPACITY_FACTORS[2024].filter(d => d.name !== "Hydroelectric").map(d => ({ name: d.name, nuclear: d.nuclear, value: d.nuclear ? gw : gw * 90.8 / d.value, cf: d.value }));
  const equiv = new HBar($("#chart-equiv"), {
    data: equivData(1), fmt: d => `${d.value.toFixed(d.value < 10 ? 1 : 0)} GW`, axisLabel: "GW of nameplate capacity",
    tip: d => `<b>${d.name}</b><br>${d.value.toFixed(1)} GW at a ${d.cf}% capacity factor`, aria: "Capacity needed to match nuclear output"
  });
  $("#gw-slider").addEventListener("input", e => {
    $("#gw-out").textContent = `${e.target.value} GW`;
    equiv.set({ data: equivData(+e.target.value) });
  });
  playOnView.push([$("#chart-equiv"), () => equiv.play()]);

  initCalc();

  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const hit = playOnView.find(([el]) => el === en.target);
    if (hit) { hit[1](); io.unobserve(en.target); }
  }), { threshold: 0.25 });
  playOnView.forEach(([el]) => io.observe(el));
}

// ---------- calculator ----------
function initCalc() {
  const EF = { coal: 820, gas: 490 }, DR = { coal: 24.62, gas: 2.82 }, TWH = { coal: D.US_2025.coalTWh, gas: D.US_2025.gasTWh };
  const NUC_EF = 12, NUC_DR = 0.03;
  const perGW = 8760 * D.CONSTANTS.nuclearCF / 1000; // TWh per GW-year
  let fuel = "coal";
  const shown = {};
  const animateNum = (id, v, fmt) => {
    const el = document.getElementById(id);
    const from = shown[id] ?? 0;
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - t, 3);
      el.textContent = fmt(from + (v - from) * e);
      if (t < 1) requestAnimationFrame(step); else shown[id] = v;
    };
    requestAnimationFrame(step);
  };
  const n0 = v => Math.round(v).toLocaleString();
  const update = () => {
    const pct = +$("#calc-pct").value / 100;
    $("#calc-pct-out").textContent = `${Math.round(pct * 100)}%`;
    const twh = TWH[fuel] * pct;
    const before = TWH[fuel] * EF[fuel] / 1000;
    const avoided = twh * (EF[fuel] - NUC_EF) / 1000;
    animateNum("o-twh", twh, n0);
    animateNum("o-co2", avoided, v => v.toFixed(0));
    animateNum("o-cars", avoided * 1e6 / D.CONSTANTS.carTonsCO2, v => v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : n0(v));
    animateNum("o-lives", twh * (DR[fuel] - NUC_DR), n0);
    animateNum("o-large", twh / perGW, n0);
    animateNum("o-smr", twh / (perGW * D.CONSTANTS.smrModuleMWe / 1000), n0);
    const max = D.US_2025.coalTWh * 820 / 1000 > D.US_2025.gasTWh * 490 / 1000 ? D.US_2025.coalTWh * 820 / 1000 : D.US_2025.gasTWh * 490 / 1000;
    $("#cb-before").style.width = (before / max * 100) + "%";
    $("#cb-after").style.width = ((before - avoided) / max * 100) + "%";
    $("#cb-before-v").textContent = `${Math.round(before)} Mt CO₂e`;
    $("#cb-after-v").textContent = `${Math.round(before - avoided)} Mt CO₂e`;
  };
  $$("#calc-fuel button").forEach(b => b.addEventListener("click", () => {
    fuel = b.dataset.f;
    $$("#calc-fuel button").forEach(x => x.classList.toggle("on", x === b));
    update();
  }));
  $("#calc-pct").addEventListener("input", update);
  update();
}

// ---------- home stat count up ----------
function countUp() {
  $$(".stat b[data-count]").forEach(b => {
    const target = +b.dataset.count, dec = +(b.dataset.dec || 0), t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / 1300), e = 1 - Math.pow(1 - t, 3);
      b.textContent = (target * e).toFixed(dec);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// ---------- router ----------
const ROUTES = ["home", "plant", "game", "data", "smr", "sources"];
let currentRoute = null;
function parseHash() {
  const h = location.hash.replace(/^#\/?/, "");
  const [path, q] = h.split("?");
  return { route: ROUTES.includes(path) ? path : "home", params: new URLSearchParams(q || "") };
}

function route() {
  const { route: r, params } = parseHash();
  const prev = currentRoute;
  currentRoute = r;
  const viewId = r === "game" ? "plant" : r;
  ROUTES.filter(id => id !== "game").forEach(id => ($(`#view-${id}`).hidden = id !== viewId));
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.route === r));
  $("#plant-controls").hidden = viewId !== "plant";
  hoverLabel.hidden = true;

  if (r === "home") {
    if (selected) selectPart(null, true);
    setTab("overview");
    viewer.clearMarks();
    viewer.setXray(false);
    viewer.moveTo(heroHost);
    viewer.setInteractive(false);
    viewer.setAutoSpin(true);
    viewer.setShift(viewerShift());
    if (prev !== "home") viewer.resetView(1.3);
    viewer.resume();
    if (prev === null) countUp();
  } else if (r === "plant" || r === "game") {
    if (r === "game" && tab !== "game") setTab("game");
    if (r === "plant" && tab === "game") setTab("overview");
    viewer.moveTo(plantHost);
    viewer.setXray(tab === "fail" || tab === "game" ? true : $("#xray-toggle").checked);
    viewer.setInteractive(true);
    viewer.setShift(viewerShift());
    viewer.resume();
    const mode = params.get("mode"), part = params.get("part");
    if (mode && (mode === "pwr" || mode === "smr")) setMode(mode);
    if (r === "plant" && part && PARTS[part]) setTimeout(() => selectPart(part), prev === "plant" ? 0 : 350);
    else if (r === "plant" && prev !== "plant" && !selected) viewer.resetView();
  } else {
    viewer.pause();
  }

  const view = $(`#view-${viewId}`);
  if (r === "data") {
    if (!chartsBuilt) buildCharts();
    const s = params.get("s");
    const target = s && document.getElementById(`s-${s}`);
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    else if (prev !== "data") view.scrollTop = 0;
  } else if (r === "sources") {
    const s = params.get("s");
    const li = s && document.getElementById(`src-${s}`);
    if (li) {
      setTimeout(() => { li.scrollIntoView({ behavior: "smooth", block: "center" }); li.classList.add("flash"); setTimeout(() => li.classList.remove("flash"), 1800); }, 60);
    } else view.scrollTop = 0;
  } else if (viewId !== "plant" && prev !== r) view.scrollTop = 0;
}
window.addEventListener("hashchange", route);
route();
