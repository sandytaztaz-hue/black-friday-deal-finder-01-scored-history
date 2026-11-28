// scoring.js — one job: turn a deal's raw prices and flags into its numbers.
// Formula (also stated on the page under "How scoring works"):
//   score = 0.9 x discount%  + 18 if new low  + up to 12 for dollars saved
//         + 8 if a named source states the price history  + 2 if cross-store verified.
// Capped at 100, rounded to a whole number.
export function discountPct(d) {
  return Math.round(((d.usual - d.sale) / d.usual) * 1000) / 10;
}

export function dollarsSaved(d) {
  return Math.round((d.usual - d.sale) * (d.term || 1) * 100) / 100;
}

export function dealScore(d) {
  const pct = discountPct(d);
  let s = pct * 0.9;
  if (d.newLow) s += 18;
  s += Math.min(dollarsSaved(d) / 10, 12);
  if (d.histSrc) s += 8;
  if (d.cross) s += 2;
  return Math.max(0, Math.min(100, Math.round(s)));
}

export function verdict(d) {
  if (d.newLow) return "NEW LOW";
  const p = discountPct(d);
  if (p >= 40) return "STRONG";
  if (p >= 20) return "SOLID";
  return "ROUTINE";
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  if (n >= 1000) return "$" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return money(n);
}
