// history.js — one job: build the price-history line for a deal from its raw fields.
// Never invents a previous low: when the source did not publish one, the line says so.
export function historyLine(d) {
  const parts = [];
  if (d.newLow) {
    if (d.prevLow != null) {
      parts.push(
        "Previous low " + fmt(d.prevLow) +
        (d.prevWhen ? " (" + d.prevWhen + ")" : "") +
        " — beaten now"
      );
    } else {
      parts.push("Lowest price the source has tracked — previous low not published");
    }
  } else if (d.prevLow != null) {
    parts.push(
      "Previous low " + fmt(d.prevLow) +
      (d.prevWhen ? " (" + d.prevWhen + ")" : "") +
      " — current price is above it"
    );
  }
  if (d.typical != null) parts.push("Typical price " + fmt(d.typical));
  if (d.histSrc) parts.push("History: " + d.histSrc);
  if (!parts.length) return "No published price history for this item — no new-low claim.";
  return parts.join("; ") + ".";
}

export function historyRows(d) {
  const rows = [];
  rows.push(["Current price", fmt(d.sale) + (d.term > 1 ? " / month for " + d.term + " months" : "")]);
  rows.push(["Usual price", fmt(d.usual)]);
  rows.push(["Discount", ((d.usual - d.sale) / d.usual * 100).toFixed(1) + "% — save " + fmt((d.usual - d.sale) * (d.term || 1)) + (d.term > 1 ? " over " + d.term + " months" : "")]);
  if (d.newLow) {
    rows.push(["Lowest ever?", "Yes — beats every previous low the source tracked"]);
    if (d.prevLow != null) rows.push(["Previous lowest", fmt(d.prevLow) + (d.prevWhen ? " (" + d.prevWhen + ")" : "")]);
  } else {
    rows.push(["Lowest ever?", "No"]);
    if (d.prevLow != null) rows.push(["Previous lowest", fmt(d.prevLow) + (d.prevWhen ? " (" + d.prevWhen + ")" : "") + " — lower than today"]);
  }
  if (d.typical != null) rows.push(["Typical price", fmt(d.typical)]);
  rows.push(["History source", d.histSrc || "None published — no new-low claim"]);
  return rows;
}

function fmt(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
