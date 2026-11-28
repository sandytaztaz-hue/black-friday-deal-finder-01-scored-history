// filters.js — one job: hold the finder's state and apply search / filters / sorts.
import { discountPct, dollarsSaved, dealScore, verdict } from "./scoring.js";

export const state = {
  q: "",
  cat: "",
  store: "",
  minPct: 0,
  verdict: "",
  newLowsOnly: false,
  sort: "verdict",
};

const VERDICT_RANK = { "NEW LOW": 0, "STRONG": 1, "SOLID": 2, "ROUTINE": 3 };

export function applyFilters(deals) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !(d.name.toLowerCase().includes(q) || d.store.toLowerCase().includes(q))) return false;
    if (state.cat && d.cat !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.minPct) return false;
    if (state.verdict && verdict(d) !== state.verdict) return false;
    if (state.newLowsOnly && !d.newLow) return false;
    return true;
  });
  const by = {
    verdict: (a, b) => VERDICT_RANK[verdict(a)] - VERDICT_RANK[verdict(b)] || dealScore(b) - dealScore(a),
    score: (a, b) => dealScore(b) - dealScore(a),
    saved: (a, b) => dollarsSaved(b) - dollarsSaved(a),
    pct: (a, b) => discountPct(b) - discountPct(a),
    newlow: (a, b) => (a.newLow === b.newLow ? dealScore(b) - dealScore(a) : a.newLow ? -1 : 1),
  }[state.sort];
  return out.sort(by);
}
