import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export const AI_BOTS: { agent: string; owner: string }[] = [
  { agent: "GPTBot", owner: "ChatGPT 학습" },
  { agent: "OAI-SearchBot", owner: "ChatGPT 검색" },
  { agent: "ChatGPT-User", owner: "ChatGPT 답변 중 열람" },
  { agent: "ClaudeBot", owner: "Claude 학습" },
  { agent: "Claude-SearchBot", owner: "Claude 검색" },
  { agent: "Google-Extended", owner: "Gemini" },
  { agent: "Googlebot", owner: "구글 검색과 AI 개요" },
  { agent: "Yeti", owner: "네이버 검색과 AI" },
  { agent: "PerplexityBot", owner: "Perplexity" },
];

export type SiteCheck = {
  host: string;
  reachable: boolean;
  https: boolean;
  robotsFound: boolean;
  blocked: string[];
  sitemap: boolean;
  llmsTxt: boolean;
  error?: string;
};

function isPrivate(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
  }
  const v = ip.toLowerCase();
  return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("::ffff:");
}

export function normalizeHost(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (u.port && u.port !== "443" && u.port !== "80") return null;
    const host = u.hostname.toLowerCase();
    if (!host.includes(".") || isIP(host)) return null;
    return host;
  } catch {
    return null;
  }
}

async function assertPublic(host: string) {
  const addrs = await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => isPrivate(a.address))) throw new Error("PRIVATE_ADDRESS");
}

async function safeGet(url: string, hops = 0): Promise<{ status: number; text: string; finalUrl: string }> {
  const u = new URL(url);
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("BAD_PROTOCOL");
  await assertPublic(u.hostname);
  const res = await fetch(u, {
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
    headers: { "User-Agent": "ai-chuchun-jindan/1.0 (site readiness check)" },
    cache: "no-store",
  });
  if (res.status >= 300 && res.status < 400 && res.headers.get("location") && hops < 3) {
    return safeGet(new URL(res.headers.get("location")!, u).toString(), hops + 1);
  }
  const text = res.status === 200 ? (await res.text()).slice(0, 200_000) : "";
  return { status: res.status, text, finalUrl: u.toString() };
}

type Group = { agents: string[]; disallowAll: boolean; allowAll: boolean };

function parseRobots(text: string): { groups: Group[]; sitemaps: string[] } {
  const groups: Group[] = [];
  const sitemaps: string[] = [];
  let current: Group | null = null;
  let lastWasAgent = false;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*/, "").trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const field = m[1].toLowerCase();
    const value = m[2].trim();
    if (field === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], disallowAll: false, allowAll: false };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (field === "sitemap") sitemaps.push(value);
    else if (current && field === "disallow" && value === "/") current.disallowAll = true;
    else if (current && field === "allow" && value === "/") current.allowAll = true;
  }
  return { groups, sitemaps };
}

function blockedFor(agent: string, groups: Group[]): boolean {
  const name = agent.toLowerCase();
  const own = groups.filter((g) => g.agents.some((a) => a === name || (a !== "*" && name.startsWith(a))));
  const pick = own.length ? own : groups.filter((g) => g.agents.includes("*"));
  return pick.some((g) => g.disallowAll && !g.allowAll);
}

export async function checkSite(host: string): Promise<SiteCheck> {
  const base: SiteCheck = { host, reachable: false, https: false, robotsFound: false, blocked: [], sitemap: false, llmsTxt: false };
  try {
    const home = await safeGet(`https://${host}/`);
    base.reachable = home.status < 500;
    base.https = home.finalUrl.startsWith("https:");
    const robots = await safeGet(`https://${host}/robots.txt`);
    if (robots.status === 200 && !/<html/i.test(robots.text.slice(0, 500))) {
      base.robotsFound = true;
      const parsed = parseRobots(robots.text);
      base.blocked = AI_BOTS.filter((b) => blockedFor(b.agent, parsed.groups)).map((b) => b.agent);
      base.sitemap = parsed.sitemaps.length > 0;
    }
    if (!base.sitemap) {
      const sm = await safeGet(`https://${host}/sitemap.xml`);
      base.sitemap = sm.status === 200 && /<(urlset|sitemapindex)/i.test(sm.text.slice(0, 2000));
    }
    const llms = await safeGet(`https://${host}/llms.txt`);
    base.llmsTxt = llms.status === 200 && llms.text.trim().length > 0 && !/<html/i.test(llms.text.slice(0, 500));
    return base;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ...base, error: msg === "PRIVATE_ADDRESS" ? "공개 인터넷 주소가 아니라서 확인하지 않았어요." : "사이트에 연결하지 못했어요. 주소를 다시 확인해 주세요." };
  }
}
