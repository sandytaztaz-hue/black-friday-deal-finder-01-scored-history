// compare.js — one job: the "Same product, different stores" view.
// Groups deals by their cross key, keeps only products verified at 2+ stores,
// and renders the side-by-side price table with the best price highlighted.
import { money, discountPct } from "./scoring.js";
import { esc } from "./render.js";

export function crossGroups(deals) {
  const groups = new Map();
  for (const d of deals) {
    if (!d.cross) continue;
    if (!groups.has(d.cross)) groups.set(d.cross, []);
    groups.get(d.cross).push(d);
  }
  return [...groups.values()].filter((g) => new Set(g.map((d) => d.store)).size >= 2);
}

export function crossRowsHTML(key, allDeals, highlightId) {
  const rows = allDeals.filter((d) => d.cross === key);
  if (rows.length < 2) return "";
  const best = Math.min(...rows.map((d) => d.sale));
  const worst = Math.max(...rows.map((d) => d.sale));
  const trs = rows.map((d) => `<tr>
    <td>${esc(d.store)}</td>
    <td class="${d.sale === best ? "best" : ""}">${money(d.sale)}${d.sale === best ? " ★ best" : ""}</td>
    <td>${money(d.usual)}</td>
    <td>${discountPct(d)}% off</td>
    <td>${d.id === highlightId ? "This listing" : `<a href="#/deal/${d.id}">Details</a>`}</td>
  </tr>`).join("");
  const spread = worst - best;
  return `<h3>Same product, different stores</h3>
  <table class="cmp-table">
    <tr><th>Store</th><th>Sale price</th><th>Usual</th><th>Off</th><th></th></tr>
    ${trs}
  </table>
  <p class="cmp-note">Best price saves ${money(spread)} versus the highest store price.</p>`;
}

export function compareHTML(deals) {
  const groups = crossGroups(deals);
  if (!groups.length) return "";
  const blocks = groups.map((g) => {
    const name = g[0].name;
    const best = Math.min(...g.map((d) => d.sale));
    const worst = Math.max(...g.map((d) => d.sale));
    const trs = g.map((d) => `<tr>
      <td>${esc(d.store)}</td>
      <td class="${d.sale === best ? "best" : ""}">${money(d.sale)}${d.sale === best ? " ★ best" : ""}</td>
      <td>${money(d.usual)}</td>
      <td>${discountPct(d)}% off</td>
      <td><a href="#/deal/${d.id}">Details</a></td>
    </tr>`).join("");
    return `<div class="cmp-block">
      <h3>${esc(name)}</h3>
      <p class="cmp-note">${g.length} stores checked &middot; best price saves ${money(worst - best)} vs the highest.</p>
      <table class="cmp-table">
        <tr><th>Store</th><th>Sale price</th><th>Usual</th><th>Off</th><th></th></tr>
        ${trs}
      </table>
    </div>`;
  }).join("");
  return `<h2>Same product, different stores</h2>
  <p class="lede">${groups.length} products verified at two or more stores, prices side by side, best price highlighted.</p>
  ${blocks}`;
}
