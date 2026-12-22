// Pure maths and CSV reading for compare.mjs

export const parseCsv = (text) => {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x !== "")) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ""])));
};

export const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export const stdev = (a) => Math.sqrt(mean(a.map((x) => (x - mean(a)) ** 2)));

export const pearson = (x, y) => {
  if (x.length < 3) return null;
  const mx = mean(x), my = mean(y);
  const num = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0);
  const den = Math.sqrt(x.reduce((s, v) => s + (v - mx) ** 2, 0) * y.reduce((s, v) => s + (v - my) ** 2, 0));
  return den === 0 ? null : num / den;
};

const ranks = (a) => {
  const order = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]);
  const r = Array(a.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    for (let k = i; k <= j; k++) r[order[k][1]] = (i + j) / 2 + 1; // ties share the average rank
    i = j + 1;
  }
  return r;
};
export const spearman = (x, y) => pearson(ranks(x), ranks(y));

// How far the model is from the human scores. pairs = [[human, modelMean], ...]
export const agreement = (pairs) => {
  if (!pairs.length) return null;
  const h = pairs.map((p) => p[0]), m = pairs.map((p) => p[1]);
  return {
    n: pairs.length,
    mae: mean(pairs.map(([a, b]) => Math.abs(a - b))),
    bias: mean(pairs.map(([a, b]) => b - a)), // positive = model is more generous than you
    within10: pairs.filter(([a, b]) => Math.abs(a - b) <= 10).length / pairs.length,
    pearson: pearson(h, m),
    spearman: spearman(h, m),
  };
};

// runs = per-row arrays of scores from repeated gradings of the same answer
export const stability = (runs) => {
  const spreads = runs.map((r) => Math.max(...r) - Math.min(...r));
  return {
    rows: runs.length,
    meanSpread: mean(spreads),
    maxSpread: Math.max(...spreads),
    meanStdev: mean(runs.map(stdev)),
    rowsSpreadOver10: spreads.filter((s) => s > 10).length,
  };
};
