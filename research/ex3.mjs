import { get } from "./explore-lib.mjs";
import fs from "node:fs";
const c = await get("/categories?language=ko&limit=1000");
const cats = c.categories;
const parents = new Set(cats.map(x => x.parent_key).filter(Boolean));
const top = k => { let x = cats.find(y => y.key === k); while (x?.parent_key) x = cats.find(y => y.key === x.parent_key); return x?.key; };
const leaves = cats.filter(x => !parents.has(x.key) && x.questions >= 6 && x.brands >= 60);
const groups = {};
for (const l of leaves) (groups[top(l.key)] ??= []).push(l);
const pick = [];
const quota = { products: 22, services: 20, software: 14, content: 10, places: 5, people: 3, organizations: 2, events: 2, animals: 1, "digital-assets": 1 };
for (const [g, n] of Object.entries(quota)) pick.push(...(groups[g] || []).sort((a, b) => b.brands - a.brands).slice(0, n));
const out = [];
for (const l of pick) {
  const m = await get(`/categories/${l.key}/matrix?language=ko&limit=15`);
  if (m) out.push({ key: l.key, name: l.name_ko, group: top(l.key), m });
}
fs.writeFileSync("cache/matrix-set.json", JSON.stringify(out));
console.log("saved", out.length);
