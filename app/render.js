// render.js — one job: turn deals into HTML (cards, stats strip, savings rail, not-a-deal).
import { discountPct, dollarsSaved, dealScore, verdict, money, moneyShort } from "./scoring.js";
import { historyLine } from "./history.js";

// Evidence sentences start with their source ("TechRadar: ..."). Strip that
// prefix when the source is already shown beside it, so it never doubles.
export function stripSourcePrefix(evidence, src) {
  const prefix = src + ": ";
  return evidence.startsWith(prefix) ? evidence.slice(prefix.length) : evidence;
}

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function cardHTML(d) {
  const v = verdict(d);
  const sc = dealScore(d);
  const pct = discountPct(d);
  const per = d.term > 1 ? "/mo" : "";
  return `<article class="card${d.newLow ? " newlow" : ""}">
    <div class="meta"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.cat)}</span><span class="badge ${v.replace(" ", "")}">${v}</span></div>
    <h3><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
    <div class="prices"><span class="now">${money(d.sale)}${per}</span><span class="was">${money(d.usual)}</span><span class="off">${pct}% off</span></div>
    <div class="score-line"><span>Deal Score</span><span class="score-num">${sc}</span><span class="score-bar"><i style="width:${sc}%"></i></span><span>save ${moneyShort(dollarsSaved(d))}</span></div>
    <p class="hist"><b>Price history:</b> ${esc(historyLine(d))}</p>
    <p class="ev"><b>Evidence:</b> ${esc(d.evidence)}</p>
    ${d.caveat ? `<p class="caveat">Heads up: ${esc(d.caveat)}</p>` : ""}
    <a class="go" href="${esc(d.link)}" target="_blank" rel="noopener">View at ${esc(d.store)} &rarr;</a>
    <a class="detail-link" href="#/deal/${d.id}">Full facts &amp; price history</a>
  </article>`;
}

export function statsHTML(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const newLows = deals.filter((d) => d.newLow).length;
  const total = deals.reduce((a, d) => a + dollarsSaved(d), 0);
  const avg = Math.round((deals.reduce((a, d) => a + dealScore(d), 0) / deals.length) * 10) / 10;
  const cells = [
    [deals.length, "Verified deals"],
    [stores, "Stores"],
    [newLows, "New lows"],
    [moneyShort(total), "Total savings"],
    [avg, "Avg deal score"],
    ["29 Nov 2026", "Checked (WIB)"],
  ];
  return cells.map(([b, s]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("");
}

export function railHTML(deals) {
  const top = [...deals].sort((a, b) => dollarsSaved(b) - dollarsSaved(a)).slice(0, 5);
  const items = top.map((d, i) => `<li>
    <span class="rank">#${i + 1} BIGGEST SAVE</span>
    <a href="#/deal/${d.id}" class="nm">${esc(d.name)}</a>
    <span class="sv">Save ${money(dollarsSaved(d))}</span><br>
    <span class="st">${esc(d.store)} &middot; ${money(d.sale)} (was ${money(d.usual)})</span>
  </li>`).join("");
  return `<h2>Top 5 biggest dollar savings</h2>
  <p class="lede">The five deals that put the most money back in your pocket.</p>
  <ol>${items}</ol>`;
}

export function notDealHTML(items) {
  const cards = items.map((d) => `<div class="na-card">
    <h3>${esc(d.name)}</h3>
    <div class="price">${esc(d.store)} &middot; ${money(d.price)} &middot; ${esc(d.cat)}</div>
    <p class="why">${esc(d.why)}</p>
    <p>${esc(d.evidence)}</p>
    <p>Source: ${esc(d.src)}</p>
  </div>`).join("");
  return `<h2>Routine sale, not worth chasing</h2>
  <p class="lede">These products wear a Black Friday badge but are NOT a deal — each one was cheaper before, or costs more than a better option. We list them so you do not waste money on them.</p>
  <div class="na-grid">${cards}</div>`;
}
