import { PlantViewer } from "./plant.js";
import { PWR_PARTS, SMR_PARTS } from "./parts.js";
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
    title: "Large pressurized water reactor",
    blurb: "A two loop PWR in the style of the Westinghouse AP1000: two steam generators and four reactor coolant pumps. The reactor vessel and steam generators are my own SolidWorks models.",
    chip: "Two loop PWR, AP1000 style"
  },
  smr: {
    title: "Small modular reactor plant",
    blurb: "Six integral PWR modules sharing one cooling pool, laid out like NuScale's NRC approved US460 plant (6 × 77 MWe). Each module holds its own core, steam generator and pressurizer.",
    chip: "Six module integral PWR, NuScale US460 style"
  }
};

const heroHost = $("#hero-canvas"), plantHost = $("#plant-canvas");
const hoverLabel = $("#hover-label");
let lastPointer = { x: 0, y: 0 };
let selected = null;
let tab = "overview";

const viewer = new PlantViewer(heroHost, {
  onHover(id) {
    if (id && currentRoute === "plant") {
      const p = PARTS[id];
      hoverLabel.innerHTML = `${esc(p.name)}<span>Click to inspect</span>`;
      hoverLabel.hidden = false;
      placeLabel();
    } else hoverLabel.hidden = true;
    $$(".pbtn").forEach(b => b.classList.toggle("hov", b.dataset.id === id));
  },
  onSelect(id) { selectPart(id); },
  onLoaded() { $("#loading").style.opacity = 0; setTimeout(() => ($("#loading").hidden = true), 400); }
});
window.__viewer = viewer;
window.addEventListener("pointermove", e => { lastPointer = { x: e.clientX, y: e.clientY }; if (!hoverLabel.hidden) placeLabel(); });
function placeLabel() { hoverLabel.style.left = lastPointer.x + 16 + "px"; hoverLabel.style.top = lastPointer.y + 14 + "px"; }
window.addEventListener("resize", () => { viewer.setShift(viewerShift()); });

function viewerShift() {
  if (!wide()) return 0;
  if (currentRoute === "home") return 0.2;
  if (currentRoute === "plant" && selected) return 0.13;
  return 0;
}

function buildPartList() {
  const list = viewer.mode === "pwr" ? PWR_PARTS : SMR_PARTS;
  const groups = [...new Set(list.map(p => p.group))];
  $("#part-list").innerHTML = groups.map(g => `<div class="pgroup">${g}</div>` +
    list.filter(p => p.group === g).map(p => `<button class="pbtn${p.id === selected ? " on" : ""}" data-id="${p.id}">${esc(p.name)}</button>`).join("")).join("");
  $$(".pbtn").forEach(b => {
    b.addEventListener("mouseenter", () => { if (!selected) viewer.highlight(b.dataset.id); });
    b.addEventListener("mouseleave", () => viewer.highlight(null));
    b.addEventListener("click", () => selectPart(b.dataset.id === selected ? null : b.dataset.id));
  });
}

function setMode(mode) {
  if (viewer.mode === mode) return;
  selectPart(null, true);
  viewer.setMode(mode);
  $$("#mode-seg button").forEach(b => b.classList.toggle("on", b.dataset.mode === mode));
  $("#mode-blurb").textContent = MODE_INFO[mode].blurb;
  updateChip();
  buildPartList();
}

function updateChip() {
  const m = MODE_INFO[viewer.mode];
  const xr = $("#xray-toggle").checked;
  $("#mode-chip").innerHTML = `<b>${m.chip}</b><span>${xr ? "X-ray on. Hover a part, click to pull it out." : "Hover any part. Click to inspect it."}</span>`;
}

function setTab(t) {
  tab = t;
  $$("#view-tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === t));
  $("#overview-panel").hidden = t !== "overview";
  $("#parts-panel").hidden = t !== "parts";
  if (t === "parts") { $("#xray-toggle").checked = true; viewer.setAutoSpin(false); }
  viewer.setXray($("#xray-toggle").checked);
  updateChip();
}

function selectPart(id, silent = false) {
  selected = id;
  viewer.highlight(null);
  $$(".pbtn").forEach(b => b.classList.toggle("on", b.dataset.id === id));
  if (!id) {
    $("#desc-card").hidden = true;
    if (!silent) viewer.isolate(null);
    else viewer.isolate(null, true);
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
  const card = $("#desc-card");
  card.hidden = true; void card.offsetWidth; card.hidden = false;
  hoverLabel.hidden = true;
  $("#mode-chip").style.opacity = 0;
  viewer.setShift(viewerShift());
  viewer.isolate(id);
  $$(".pbtn").forEach(b => b.classList.toggle("on", b.dataset.id === id));
  const btn = $(`.pbtn[data-id="${id}"]`);
  if (btn) btn.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function stepPart(dir) {
  const list = (viewer.mode === "pwr" ? PWR_PARTS : SMR_PARTS).map(p => p.id);
  const i = list.indexOf(selected);
  selectPart(list[(i + dir + list.length) % list.length]);
}

$$("#mode-seg button").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));
$$("#view-tabs button").forEach(b => b.addEventListener("click", () => { if (b.dataset.tab === "overview") selectPart(null); setTab(b.dataset.tab); }));
$("#flow-toggle").addEventListener("change", e => viewer.setFlow(e.target.checked));
$("#spin-toggle").addEventListener("change", e => viewer.setAutoSpin(e.target.checked));
$("#xray-toggle").addEventListener("change", e => { viewer.setXray(e.target.checked); updateChip(); });
$("#desc-back").addEventListener("click", () => selectPart(null));
$("#desc-prev").addEventListener("click", () => stepPart(-1));
$("#desc-next").addEventListener("click", () => stepPart(1));
window.addEventListener("keydown", e => {
  if (currentRoute !== "plant") return;
  if (e.key === "Escape" && selected) selectPart(null);
  if (selected && e.key === "ArrowRight") stepPart(1);
  if (selected && e.key === "ArrowLeft") stepPart(-1);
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
const ROUTES = ["home", "plant", "data", "smr", "sources"];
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
  ROUTES.forEach(id => ($(`#view-${id}`).hidden = id !== r));
  $$("#nav a").forEach(a => a.classList.toggle("on", a.dataset.route === r));
  $("#plant-controls").hidden = r !== "plant";
  hoverLabel.hidden = true;

  if (r === "home") {
    if (selected) selectPart(null, true);
    setTab("overview");
    viewer.setXray(false);
    viewer.moveTo(heroHost);
    viewer.setInteractive(false);
    viewer.setAutoSpin(true);
    viewer.setShift(viewerShift());
    if (prev !== "home") viewer.resetView(1.3);
    viewer.resume();
    if (prev === null) countUp();
  } else if (r === "plant") {
    viewer.moveTo(plantHost);
    viewer.setXray($("#xray-toggle").checked);
    viewer.setInteractive(true);
    viewer.setShift(viewerShift());
    viewer.resume();
    const mode = params.get("mode"), part = params.get("part");
    if (mode && (mode === "pwr" || mode === "smr")) setMode(mode);
    if (part && PARTS[part]) setTimeout(() => selectPart(part), prev === "plant" ? 0 : 350);
    else if (prev !== "plant" && !selected) viewer.resetView();
  } else {
    viewer.pause();
  }

  const view = $(`#view-${r}`);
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
  } else if (r !== "plant" && prev !== r) view.scrollTop = 0;
}
window.addEventListener("hashchange", route);
route();
