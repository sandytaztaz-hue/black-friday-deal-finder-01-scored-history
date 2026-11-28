// main.js — entrypoint: wires the finder together and routes #/deal/<id>.
import { DEALS, NOTADEAL } from "./deals.js";
import { cardHTML, statsHTML, railHTML, notDealHTML, esc } from "./render.js";
import { state, applyFilters } from "./filters.js";
import { detailHTML } from "./detail.js";
import { compareHTML } from "./compare.js";

const $ = (id) => document.getElementById(id);
const grid = $("grid"), count = $("count"), catsEl = $("cats"), storeEl = $("store");
const detailEl = $("detail");

$("stats").innerHTML = statsHTML(DEALS);
$("rail").innerHTML = railHTML(DEALS);
$("compare").innerHTML = compareHTML(DEALS);
$("notdeal").innerHTML = notDealHTML(NOTADEAL);

// Category chips
const cats = [...new Set(DEALS.map((d) => d.cat))].sort();
catsEl.innerHTML = `<button class="chip on" type="button" data-cat="">All categories</button>` +
  cats.map((c) => `<button class="chip" type="button" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
catsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-cat]");
  if (!btn) return;
  state.cat = btn.dataset.cat;
  catsEl.querySelectorAll(".chip").forEach((b) => b.classList.toggle("on", b === btn));
  render();
});

// Store options
[...new Set(DEALS.map((d) => d.store))].sort().forEach((s) => {
  const o = document.createElement("option");
  o.value = s; o.textContent = s;
  storeEl.appendChild(o);
});

function render() {
  const list = applyFilters(DEALS);
  grid.innerHTML = list.map(cardHTML).join("");
  $("empty").hidden = list.length > 0;
  count.textContent = list.length + " of " + DEALS.length + " deals shown";
}

$("q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
storeEl.addEventListener("change", (e) => { state.store = e.target.value; render(); });
$("discount").addEventListener("change", (e) => { state.minPct = Number(e.target.value); render(); });
$("verdict").addEventListener("change", (e) => { state.verdict = e.target.value; render(); });
$("sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
$("newlows").addEventListener("click", (e) => {
  state.newLowsOnly = !state.newLowsOnly;
  e.currentTarget.setAttribute("aria-pressed", String(state.newLowsOnly));
  render();
});

// Hash routing: #/deal/<id>
function route() {
  const m = location.hash.match(/^#\/deal\/(d\d{3})$/);
  if (!m) { detailEl.hidden = true; detailEl.innerHTML = ""; return; }
  const d = DEALS.find((x) => x.id === m[1]);
  if (!d) { detailEl.hidden = true; detailEl.innerHTML = ""; return; }
  detailEl.innerHTML = detailHTML(d, DEALS);
  detailEl.hidden = false;
  detailEl.scrollTop = 0;
  $("detail-close").addEventListener("click", () => { location.hash = ""; });
}
detailEl.addEventListener("click", (e) => { if (e.target === detailEl) location.hash = ""; });
window.addEventListener("hashchange", route);

render();
route();
