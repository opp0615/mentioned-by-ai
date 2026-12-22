import { get } from "./explore-lib.mjs";
import fs from "node:fs";
const set = JSON.parse(fs.readFileSync("cache/matrix-set.json", "utf8"));
const out = [];
for (const { key, name } of set.filter((_, i) => i % 2 === 0)) {
  const q = await get(`/categories/${key}/questions?language=ko&limit=3`);
  const list = q?.questions || [];
  const slug = list[0]?.slug;
  if (!slug) { console.error("noq", key, Object.keys(q || {})); continue; }
  const r = await get(`/questions/${encodeURIComponent(slug)}/results?language=ko`);
  if (r) out.push({ key, name, r });
}
fs.writeFileSync("cache/qres-set.json", JSON.stringify(out));
console.log("saved", out.length);
