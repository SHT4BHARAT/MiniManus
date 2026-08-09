function stripTags(html: string): string {
  return html
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function sanitizeScrapedBody(body: string): string {
  return body
    // Remove wikitext/JSON artifacts
    .replace(/\{"wt":"[^"]*"\}/g, " ")
    .replace(/\{\{[^}]+\}\}/g, " ")
    .replace(/\{"[^"]+":[\s\S]*?\}/g, " ")
    // Remove common nav noise & repetitive menu items
    .replace(/Sign in Sign up|Skip to content|Toggle navigation|Privacy Policy|Terms of Service|Cookie Settings/gi, " ")
    .replace(/\b(sitemap|email\s*:|back to\s*\w+|read more|about us|careers|contact us|all rights reserved)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function tavilySearch(query: string): Promise<string> {
  const r = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      api_key: process.env.TAVILY_API_KEY,
      query,
      max_results: 6,
      search_depth: "advanced",
    }),
  });
  if (!r.ok) throw new Error(`Tavily HTTP ${r.status}`);
  const data = (await r.json()) as { results?: { title: string; url: string; content: string }[] };
  return (data.results ?? [])
    .map((x) => `TITLE: ${stripTags(x.title)}\nURL: ${x.url}\nSNIPPET: ${stripTags(x.content)}`)
    .join("\n\n") || "No results.";
}

async function duckDuckGoSearch(query: string): Promise<string> {
  const res = await fetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(query), {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      "Accept-Language": "en-US,en;q=0.9",
    },
  });
  if (!res.ok) return `DuckDuckGo search failed: HTTP ${res.status}`;
  const html = await res.text();
  if (html.length < 200 || /anomaly|CAPTCHA|captcha|unusual traffic/i.test(html)) {
    return "No results (DuckDuckGo rate-limiting).";
  }
  const out: string[] = [];
  const re = /<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>[\s\S]*?class="result__snippet"[^>]*>(.*?)<\/a>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null && out.length < 6) {
    const rawUrl = m[1];
    const url = rawUrl.includes("uddg=")
      ? (decodeURIComponent(rawUrl.match(/[?&]uddg=([^&]+)/)?.[1] ?? "") || rawUrl)
      : rawUrl;
    out.push(`TITLE: ${stripTags(m[2])}\nURL: ${url}\nSNIPPET: ${stripTags(m[3])}`);
  }
  return out.join("\n\n") || "No results.";
}

export async function webSearch(query: string): Promise<string> {
  if (process.env.TAVILY_API_KEY) return tavilySearch(query);
  return duckDuckGoSearch(query);
}

const BLOCK_TAGS = /<(p|h[1-6]|li|blockquote|pre|figcaption)\b[^>]*>([\s\S]*?)<\/\1>/gi;
const MENU_JUNK_RE =
  /\b(sign in|sign up|log in|log out|subscribe|newsletter|cookie settings|cookies are|privacy policy|terms of service|terms of use|all rights reserved|©|try it free|try free|get started|read more|skip to content|back to top)\b/gi;
const BLOCK_MIN_LENGTH = 40;

function decodeInnerTags(html: string): string {
  return stripTags(html)
    .replace(/&#\d+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

interface TextWindow { start: number; end: number }

/** Locate the main content region (Wikipedia content block, <article>, <main>, role=main). */
function contentWindow(html: string, url: string): TextWindow {
  const full: TextWindow = { start: 0, end: html.length };

  if (url.includes("/wiki/")) {
    const marker = html.search(/id=["' ]?mw-content-text/i);
    if (marker >= 0) {
      const close = html.indexOf("id=\"catlinks\"", marker);
      return { start: marker, end: close >= 0 ? close : html.length };
    }
  }

  for (const tag of ["article", "main"]) {
    const openIdx = html.search(new RegExp(`<${tag}\\b`, "i"));
    if (openIdx >= 0) {
      const closeIdx = html.toLowerCase().indexOf(`</${tag}>`, openIdx);
      if (closeIdx >= 0) return { start: openIdx, end: closeIdx };
    }
  }

  const role = html.match(/role\s*=\s*["']main["']/i);
  if (role && role.index != null && role.index >= 0) {
    const open = html.lastIndexOf("<", role.index);
    const close = html.indexOf("</div>", role.index);
    if (open >= 0 && close >= open) return { start: open, end: close };
  }

  return full;
}

/** Extract meaningful article blocks (paragraphs/headings/list items). */
function extractContentBlocks(html: string, window: TextWindow): string[] {
  // Remove interactive/structural noise before block collection.
  const region = html
    .slice(window.start, window.end)
    .replace(/<(script|style|svg|noscript|form|header|footer|nav|aside|button)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<([a-z0-9-]+)[^>]*(hidden|aria-hidden="true"|display\s*:\s*none)[^>]*[\s\S]*?<\/\1>/gi, " ");

  const blocks: string[] = [];
  const seen = new Set<string>();
  let m: RegExpExecArray | null;

  BLOCK_TAGS.lastIndex = 0;
  while ((m = BLOCK_TAGS.exec(region)) !== null) {
    const raw = m[2];
    // Drop link-lists: fetch a menu or breadcrumb cluster.
    const links = (raw.match(/<a\b/gi) || []).length;
    const text = decodeInnerTags(raw).replace(/[.，。]+$/, "");
    if (!text || text.length < 20) continue;

    const isMenu = links >= 3 && text.split(" ").length <= 12;
    if (isMenu) continue;

    const words = text.split(" ").filter(Boolean).length;
    if (words < 4 || text.length < BLOCK_MIN_LENGTH) continue;
    if (MENU_JUNK_RE.test(text)) continue;

    // Skip article headings/fragments that repeat body prose or site identity.
    const key = text.slice(0, 60);
    if (seen.has(key)) continue;
    seen.add(key);

    blocks.push(text);
    if (blocks.length >= 24) break;
  }
  return blocks;
}

export async function fetchPage(url: string, maxChars = 5000): Promise<string> {
  let u = url;
  if (u.startsWith("//")) u = "https:" + u;
  try {
    const res = await fetch(u, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return `Error fetching ${url}: HTTP ${res.status}`;
    const text = await res.text();
    const title = text.match(/<title[^>]*>([^<]+)/i)?.[1] ?? "";
    const win = contentWindow(text, u);
    const blocks = extractContentBlocks(text, win);

    if (blocks.length > 0) {
      const content = sanitizeScrapedBody(blocks.join("\n")).slice(0, maxChars);
      return `TITLE: ${stripTags(title)}\nURL: ${u}\nCONTENT:\n${content}`;
    }

    // Fallback: plain body extraction when no clean blocks survive.
    const bodyRaw = text
      .replace(/<(script|style|svg|noscript|header|footer|nav|form)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const cleanBody = sanitizeScrapedBody(bodyRaw);
    return `TITLE: ${stripTags(title)}\nURL: ${u}\nCONTENT:\n${cleanBody.slice(0, maxChars)}`;
  } catch (e) {
    return `Fetch error for ${u}: ${(e as Error).message}`;
  }
}
