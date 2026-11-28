// detail.js — one job: the hash-routed deal detail view (facts table, full price
// history, cross-store comparison block). Opened at #/deal/<id>.
import { discountPct, dollarsSaved, dealScore, verdict, money } from "./scoring.js";
import { historyRows } from "./history.js";
import { esc, stripSourcePrefix } from "./render.js";
import { crossRowsHTML } from "./compare.js";

export function detailHTML(d, allDeals) {
  const v = verdict(d);
  const sc = dealScore(d);
  const per = d.term > 1 ? " / month" : "";
  const facts = [
    ["Product", d.name],
    ["Store", d.store],
    ["Category", d.cat],
    ["Sale price", money(d.sale) + per + " (was " + money(d.usual) + ", " + discountPct(d) + "% off)"],
    ["You save", money(dollarsSaved(d)) + (d.term > 1 ? " over " + d.term + " months" : "")],
    ["Deal Score", sc + " / 100 — " + v],
    ["Source", d.src],
    ["Evidence", stripSourcePrefix(d.evidence, d.src)],
    ["Checked", "29 Nov 2026"],
  ];
  if (d.caveat) facts.push(["Heads up", d.caveat]);
  const factRows = facts.map(([k, val]) => `<tr><th>${esc(k)}</th><td>${esc(val)}</td></tr>`).join("");
  const histRows = historyRows(d).map(([k, val]) => `<tr><th>${esc(k)}</th><td>${esc(val)}</td></tr>`).join("");
  const cross = d.cross ? crossRowsHTML(d.cross, allDeals, d.id) : "";
  return `<div class="detail-card">
    <button class="close" type="button" id="detail-close">Close &times;</button>
    <div class="meta"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.cat)}</span><span class="badge ${v.replace(" ", "")}">${v}</span></div>
    <h2>${esc(d.name)}</h2>
    <div class="prices"><span class="now">${money(d.sale)}${per}</span><span class="was">${money(d.usual)}</span><span class="off">${discountPct(d)}% off</span></div>
    <div class="score-line"><span>Deal Score</span><span class="score-num">${sc}</span><span class="score-bar"><i style="width:${sc}%"></i></span><span>save ${money(dollarsSaved(d))}</span></div>
    <h3>Full facts</h3>
    <table class="facts">${factRows}</table>
    <h3>Price history</h3>
    <table class="facts">${histRows}</table>
    ${cross}
    <a class="go" href="${esc(d.link)}" target="_blank" rel="noopener">View at ${esc(d.store)} &rarr;</a>
  </div>`;
}
