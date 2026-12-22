import fs from "node:fs";
const set = JSON.parse(fs.readFileSync("cache/matrix-set.json", "utf8"));
const short = m => m.split("/")[1].replace("-overview"," ov").replace("-flash-lite","").replace("-haiku-5.5","").replace("google-ai","gAI").replace("naver-ai","nAI");
const rows = [];
const pairAgree = {}; const pairN = {};
for (const { key, name, group, m } of set) {
  const surf = m.surfaces.map(s => s.model_id);
  const tops = surf.map((sid, i) => {
    let best = null;
    for (const r of m.rows) { const c = r.cells[i]; if (c.mentions > 0 && (!best || c.mentions > best.c.mentions)) best = { r, c }; }
    return best ? best.r.name : "-";
  });
  const distinct = new Set(tops.filter(t => t !== "-")).size;
  const overallTop = m.rows[0]?.name;
  const missingTop = surf.filter((s, i) => m.rows[0] && m.rows[0].cells[i].mentions === 0 && m.rows[0].cells[i].trials > 0).map(short);
  rows.push({ name, group, distinct, tops, overallTop, missingTop, trials: m.rows[0]?.cells.map(c => c.trials) });
  for (let a = 0; a < surf.length; a++) for (let b = a + 1; b < surf.length; b++) {
    const ka = short(surf[a]) + "~" + short(surf[b]);
    const sa = new Set(m.rows.filter(r => r.cells[a].mentions > 0).map(r => r.id));
    const sb = new Set(m.rows.filter(r => r.cells[b].mentions > 0).map(r => r.id));
    const inter = [...sa].filter(x => sb.has(x)).length, uni = new Set([...sa, ...sb]).size;
    if (uni) { pairAgree[ka] = (pairAgree[ka] || 0) + inter / uni; pairN[ka] = (pairN[ka] || 0) + 1; }
  }
}
console.log("surfaces:", set[0].m.surfaces.map(s => short(s.model_id)).join(" | "));
const hist = {}; for (const r of rows) hist[r.distinct] = (hist[r.distinct] || 0) + 1;
console.log("distinct #1 brands across 6 AIs, histogram (n=" + rows.length + "):", hist);
console.log("\nMOST split:"); for (const r of rows.sort((a, b) => b.distinct - a.distinct).slice(0, 12)) console.log(r.distinct, r.name, "|", r.tops.join(" / "));
console.log("\nMOST agreed:"); for (const r of rows.slice(-8)) console.log(r.distinct, r.name, "|", r.tops.join(" / "));
console.log("\noverall #1 never mentioned by some AI:"); for (const r of rows.filter(r => r.missingTop.length).slice(0, 15)) console.log(r.name, r.overallTop, "missing in", r.missingTop.join(","));
console.log("count", rows.filter(r => r.missingTop.length).length);
console.log("\nJaccard overlap of top-15 mentioned sets (avg):");
for (const [k, v] of Object.entries(pairAgree).sort((a, b) => b[1] - a[1])) console.log(k.padEnd(28), (v / pairN[k]).toFixed(2));
console.log("trials sample", rows[0].trials);
