import fs from "node:fs";
const k = fs.readFileSync(".env.local","utf8").match(/GENRANK_API_KEY=(\S+)/)[1];
const path = process.argv[2]; const out = process.argv[3];
const r = await fetch("https://www.genrank.com/api/v2" + path, { headers: { Authorization: "Bearer " + k } });
const t = await r.text(); fs.writeFileSync("cache/probe/" + out + ".json", t);
console.log(out, r.status, t.length, "remain", r.headers.get("x-quota-remaining"));
