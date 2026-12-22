import fs from "node:fs";
const set = JSON.parse(fs.readFileSync("cache/qres-set.json", "utf8"));
const short = m => m.split("/")[1];
const cons = {}, gr = {}, len = {}, nEnt = {}, hedge = {}, cnt = {};
const hedgeRe = /(직접 확인|확인이 필요|달라질 수|다를 수|광고|협찬|홍보)/;
let flips = [];
for (const { name, r } of set) {
  for (const c of r.cells_4w.cells) {
    if (!c.mentions) continue;
    const k = short(c.model_id); (cons[k] ??= { all: 0, once: 0, n: 0 });
    cons[k].n++; if (c.mentions === c.trials) cons[k].all++; if (c.mentions === 1) cons[k].once++;
  }
  for (const x of r.responses) {
    const k = short(x.model_id); cnt[k] = (cnt[k] || 0) + 1;
    if (x.citations.some(c => c.domain === "genrank.com")) gr[k] = (gr[k] || 0) + 1;
    len[k] = (len[k] || 0) + (x.response_text || "").length;
    nEnt[k] = (nEnt[k] || 0) + x.entities.length;
    if (hedgeRe.test(x.response_text || "")) hedge[k] = (hedge[k] || 0) + 1;
  }
}
console.log("questions", set.length, "weeks", set[0].r.cells_4w.from_week, "~", set[0].r.cells_4w.to_week);
console.log("AI".padEnd(22), "mentioned 4/4", "only 1/4", "| cites genrank", "avg chars", "avg brands", "hedge");
for (const k of Object.keys(cnt)) {
  const c = cons[k];
  console.log(k.padEnd(22), (c.all / c.n * 100).toFixed(0).padStart(8) + "%", (c.once / c.n * 100).toFixed(0).padStart(8) + "%", "|", String(gr[k] || 0).padStart(5) + "/" + cnt[k], String(Math.round(len[k] / cnt[k])).padStart(8), (nEnt[k] / cnt[k]).toFixed(1).padStart(8), String(hedge[k] || 0).padStart(5));
}
