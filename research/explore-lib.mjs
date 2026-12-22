import fs from "node:fs";
import { createHash } from "node:crypto";
const k = fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").match(/GENRANK_API_KEY=(\S+)/)[1];
const dir = new URL("../cache/explore/", import.meta.url);
fs.mkdirSync(dir, { recursive: true });
let last = 0;
export async function get(path) {
  const f = new URL(createHash("sha1").update(path).digest("hex") + ".json", dir);
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
  const wait = 2100 - (Date.now() - last); if (wait > 0) await new Promise(r => setTimeout(r, wait));
  last = Date.now();
  const r = await fetch("https://www.genrank.com/api/v2" + path, { headers: { Authorization: "Bearer " + k } });
  const t = await r.text();
  if (r.status !== 200) { console.error("ERR", r.status, path, t.slice(0, 200)); return null; }
  fs.writeFileSync(f, t);
  process.stderr.write(`· ${path} remain ${r.headers.get("x-quota-remaining")}\n`);
  return JSON.parse(t);
}
