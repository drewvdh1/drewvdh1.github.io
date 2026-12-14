// Small dependency free SVG charts with hover tooltips.
// Encoding: nuclear is the accent blue, everything else neutral gray, every bar is directly labeled.
const NS = "http://www.w3.org/2000/svg";
const C = { nuclear: "#3d91ff", other: "#6b7683", grid: "#262b31", axis: "#8b949e", text: "#d7d7d7", muted: "#8b949e", range: "#9aa4ae" };

let tip;
function tooltip() {
  if (!tip) {
    tip = document.createElement("div");
    tip.className = "chart-tip";
    document.body.appendChild(tip);
  }
  return tip;
}
export function showTip(e, html) {
  const t = tooltip();
  t.innerHTML = html;
  t.style.opacity = 1;
  const r = t.getBoundingClientRect();
  let x = e.clientX + 14, y = e.clientY - r.height - 10;
  if (x + r.width > window.innerWidth - 8) x = e.clientX - r.width - 14;
  if (y < 8) y = e.clientY + 16;
  t.style.transform = `translate(${x}px, ${y}px)`;
}
export function hideTip() { if (tip) tip.style.opacity = 0; }

function el(tag, attrs = {}, parent) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}

function niceTicks(max, count = 5) {
  const raw = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(s => s * mag).find(s => raw <= s);
  const out = [];
  for (let v = 0; v <= max + 1e-9; v += step) out.push(+v.toFixed(6));
  return out;
}

const fmtNum = (v, d = 0) => v.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

// Horizontal bar chart. Supports values, ranges (lo/hi), whiskers, linear or log axis.
export class HBar {
  constructor(host, opts) {
    this.host = host;
    this.o = opts;
    this.p = 0;
    this.svg = el("svg", { class: "chart-svg", role: "img", "aria-label": opts.aria || "" });
    host.appendChild(this.svg);
    new ResizeObserver(() => this.render()).observe(host);
    this.render();
  }
  set(opts) { Object.assign(this.o, opts); this.animate(0.25); }
  play() { if (!this.played) { this.played = true; this.animate(0); } }
  animate(from) {
    const t0 = performance.now(), dur = 900;
    const step = now => {
      const t = Math.min(1, (now - t0) / dur);
      this.p = from + (1 - from) * (1 - Math.pow(1 - t, 3));
      this.render();
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  render() {
    const o = this.o, svg = this.svg;
    const W = this.host.clientWidth || 600;
    const rowH = o.rowH || 34, top = 8, bottom = o.axisLabel ? 46 : 30;
    const labelW = Math.min(o.labelW || 190, W * 0.38);
    const valueW = o.valueW || 86;
    const plotW = Math.max(60, W - labelW - valueW - 8);
    const H = top + bottom + o.data.length * rowH;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("height", H);
    svg.innerHTML = "";
    const isRange = o.data[0].lo !== undefined && o.data[0].value === undefined;
    const maxData = Math.max(...o.data.map(d => (isRange ? d.hi : d.value)));
    const max = o.max || maxData * 1.05;
    let x;
    let ticks;
    if (o.log) {
      const lmin = Math.log10(o.logMin), lmax = Math.log10(o.logMax);
      x = v => labelW + plotW * (Math.log10(Math.max(v, o.logMin)) - lmin) / (lmax - lmin);
      ticks = [];
      for (let e = Math.ceil(lmin); e <= lmax; e++) ticks.push(Math.pow(10, e));
    } else {
      x = v => labelW + plotW * Math.min(v, max) / max;
      ticks = niceTicks(max, o.tickCount || 5).filter(t => t <= max);
    }
    // grid
    for (const t of ticks) {
      const gx = x(t);
      el("line", { x1: gx, x2: gx, y1: top, y2: H - bottom + 4, stroke: C.grid, "stroke-width": 1 }, svg);
      const lab = el("text", { x: gx, y: H - bottom + 20, fill: C.axis, "font-size": 11, "text-anchor": "middle" }, svg);
      lab.textContent = (o.tickFmt || (v => (v >= 1 || v === 0 ? fmtNum(v) : String(v))))(t);
    }
    if (o.axisLabel) {
      const al = el("text", { x: labelW + plotW / 2, y: H - 4, fill: C.muted, "font-size": 11.5, "text-anchor": "middle" }, svg);
      al.textContent = o.axisLabel;
    }
    const base = o.log ? x(o.logMin) : x(0);
    o.data.forEach((d, i) => {
      const y = top + i * rowH;
      const cy = y + rowH / 2;
      const col = d.nuclear ? C.nuclear : C.other;
      const g = el("g", { class: "bar-row" }, svg);
      const name = el("text", { x: labelW - 10, y: cy + 4, fill: d.nuclear ? "#fff" : C.text, "font-size": 12.5, "text-anchor": "end", "font-weight": d.nuclear ? 600 : 400 }, g);
      name.textContent = d.name;
      const bh = Math.min(18, rowH - 12);
      let x0, x1, valText;
      if (isRange) {
        x0 = x(d.lo); x1 = x0 + (x(d.hi) - x0) * this.p;
        valText = o.fmt ? o.fmt(d) : `${d.lo} to ${d.hi}`;
      } else {
        x0 = base; x1 = base + (x(d.value) - base) * this.p;
        valText = o.fmt ? o.fmt(d) : fmtNum(d.value, o.decimals || 0);
      }
      const w = Math.max(x1 - x0, d.nuclear || isRange ? 3 : 1.5);
      el("rect", { x: x0, y: cy - bh / 2, width: w, height: bh, rx: 4, fill: col }, g);
      if (o.whiskers && d.lo !== undefined && d.value !== undefined && this.p > 0.98) {
        const wl = x(d.lo), wh = x(d.hi);
        el("line", { x1: wl, x2: wh, y1: cy, y2: cy, stroke: C.range, "stroke-width": 1.5, opacity: 0.85 }, g);
        el("line", { x1: wl, x2: wl, y1: cy - 5, y2: cy + 5, stroke: C.range, "stroke-width": 1.5 }, g);
        if (!o.log && d.hi > max) el("path", { d: `M${wh - 6},${cy - 5} L${wh},${cy} L${wh - 6},${cy + 5}`, stroke: C.range, fill: "none", "stroke-width": 1.5 }, g);
        else el("line", { x1: wh, x2: wh, y1: cy - 5, y2: cy + 5, stroke: C.range, "stroke-width": 1.5 }, g);
      }
      const vt = el("text", { x: Math.min(x1 + 8, labelW + plotW + 8), y: cy + 4, fill: d.nuclear ? "#fff" : C.text, "font-size": 12.5, "font-weight": d.nuclear ? 600 : 400 }, g);
      if (o.whiskers && !isRange && d.hi !== undefined && this.p > 0.98) vt.setAttribute("x", Math.min(Math.max(x1, x(d.hi)) + 8, labelW + plotW + 8));
      vt.textContent = valText;
      const hit = el("rect", { x: 0, y, width: W, height: rowH, fill: "transparent" }, g);
      hit.addEventListener("pointermove", e => showTip(e, o.tip ? o.tip(d) : `<b>${d.name}</b><br>${valText}`));
      hit.addEventListener("pointerleave", hideTip);
    });
  }
}

// Line chart with points, crosshair and nearest point tooltip.
export class Line {
  constructor(host, opts) {
    this.host = host; this.o = opts; this.p = 0;
    this.svg = el("svg", { class: "chart-svg", role: "img", "aria-label": opts.aria || "" });
    host.appendChild(this.svg);
    new ResizeObserver(() => this.render()).observe(host);
    this.render();
  }
  play() {
    if (this.played) return; this.played = true;
    const t0 = performance.now();
    const step = now => { const t = Math.min(1, (now - t0) / 1100); this.p = 1 - Math.pow(1 - t, 3); this.render(); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  render() {
    const o = this.o, svg = this.svg, d = o.data;
    const W = this.host.clientWidth || 600, H = o.height || 240;
    const L = 40, R = 28, T = 34, B = 30;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("height", H);
    svg.innerHTML = "";
    const xmin = d[0].year, xmax = d[d.length - 1].year;
    const x = v => L + (W - L - R) * (v - xmin) / (xmax - xmin);
    const y = v => T + (H - T - B) * (1 - v / o.max);
    for (const t of niceTicks(o.max, 5)) {
      el("line", { x1: L, x2: W - R, y1: y(t), y2: y(t), stroke: C.grid }, svg);
      const tl = el("text", { x: L - 8, y: y(t) + 4, fill: C.axis, "font-size": 11, "text-anchor": "end" }, svg); tl.textContent = t;
    }
    for (const p of d) { const tl = el("text", { x: x(p.year), y: H - 8, fill: C.axis, "font-size": 11, "text-anchor": "middle" }, svg); tl.textContent = p.year; }
    if (o.yLabel) { const yl = el("text", { x: 4, y: 12, fill: C.muted, "font-size": 11.5 }, svg); yl.textContent = o.yLabel; }
    const n = Math.max(1, Math.ceil(d.length * this.p));
    const pts = d.slice(0, n).map(p => `${x(p.year)},${y(p.value)}`).join(" ");
    el("polyline", { points: pts, fill: "none", stroke: C.nuclear, "stroke-width": 2, "stroke-linejoin": "round" }, svg);
    const cross = el("line", { y1: T, y2: H - B, stroke: C.axis, "stroke-dasharray": "3 3", opacity: 0 }, svg);
    d.slice(0, n).forEach((p, i) => {
      el("circle", { cx: x(p.year), cy: y(p.value), r: 4.5, fill: C.nuclear, stroke: "#14171b", "stroke-width": 2 }, svg);
      const isMax = p.value === Math.max(...d.map(q => q.value));
      if (i === 0 || i === d.length - 1 || isMax) {
        const t = el("text", { x: x(p.year), y: y(p.value) - 11, fill: C.text, "font-size": 12, "text-anchor": "middle" }, svg);
        t.textContent = `${p.value} days`;
      }
    });
    const hit = el("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "transparent" }, svg);
    hit.addEventListener("pointermove", e => {
      const r = svg.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (W / r.width);
      let best = d[0];
      for (const p of d) if (Math.abs(x(p.year) - mx) < Math.abs(x(best.year) - mx)) best = p;
      cross.setAttribute("x1", x(best.year)); cross.setAttribute("x2", x(best.year)); cross.setAttribute("opacity", 0.7);
      showTip(e, o.tip(best));
    });
    hit.addEventListener("pointerleave", () => { cross.setAttribute("opacity", 0); hideTip(); });
  }
}

// Area proportional squares (land use).
export class Squares {
  constructor(host, opts) {
    this.host = host; this.o = opts; this.p = 0;
    this.svg = el("svg", { class: "chart-svg", role: "img", "aria-label": opts.aria || "" });
    host.appendChild(this.svg);
    new ResizeObserver(() => this.render()).observe(host);
    this.render();
  }
  play() {
    if (this.played) return; this.played = true;
    const t0 = performance.now();
    const step = now => { const t = Math.min(1, (now - t0) / 1200); this.p = 1 - Math.pow(1 - t, 3); this.render(); if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  render() {
    const o = this.o, svg = this.svg;
    const W = this.host.clientWidth || 600, H = Math.min(300, W * 0.55);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("height", H);
    svg.innerHTML = "";
    const maxV = Math.max(...o.data.map(d => d.hi));
    const unit = (H - 50) / Math.sqrt(maxV);
    let cx = 10;
    o.data.forEach(d => {
      const sHi = Math.sqrt(d.hi) * unit * Math.max(this.p, 0.02);
      const sLo = Math.sqrt(d.lo) * unit * Math.max(this.p, 0.02);
      const yb = H - 34;
      const g = el("g", {}, svg);
      const s = Math.max(sHi, 6);
      el("rect", { x: cx, y: yb - s, width: s, height: s, rx: 3, fill: d.nuclear ? C.nuclear : C.other, opacity: d.nuclear ? 1 : 0.55 }, g);
      if (!d.nuclear) el("rect", { x: cx, y: yb - sLo, width: sLo, height: sLo, rx: 3, fill: C.other }, g);
      const lab = el("text", { x: cx, y: H - 16, fill: d.nuclear ? "#fff" : C.text, "font-size": 12.5, "font-weight": d.nuclear ? 600 : 400 }, g);
      lab.textContent = d.name;
      const val = el("text", { x: cx, y: H - 2, fill: C.muted, "font-size": 11.5 }, g);
      val.textContent = d.nuclear ? d.note : `${d.lo} to ${d.hi} sq mi`;
      const hit = el("rect", { x: cx, y: 0, width: Math.max(s, 90), height: H, fill: "transparent" }, g);
      hit.addEventListener("pointermove", e => showTip(e, o.tip(d)));
      hit.addEventListener("pointerleave", hideTip);
      cx += Math.max(s, 96) + 28;
    });
  }
}
