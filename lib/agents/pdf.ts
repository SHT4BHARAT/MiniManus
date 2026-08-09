import * as path from "node:path";
import * as fs from "node:fs/promises";

const REPORT_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>MiniManus Research Report</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 40px 20px; color: #1a1a1a; background: #fafafa; }
    h1 { font-size: 2.2rem; font-weight: 700; margin-bottom: 0.5rem; color: #0f172a; border-bottom: 2px solid #06b6d4; padding-bottom: 0.5rem; }
    h2 { font-size: 1.4rem; font-weight: 600; margin-top: 2rem; margin-bottom: 0.8rem; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.3rem; }
    h3 { font-size: 1.1rem; font-weight: 600; margin-top: 1.2rem; color: #334155; }
    p { margin-bottom: 1rem; font-size: 0.95rem; }
    a { color: #0284c7; text-decoration: none; font-weight: 500; }
    a:hover { text-decoration: underline; }
    ul, ol { margin: 1rem 0 1rem 1.5rem; }
    li { margin-bottom: 0.4rem; font-size: 0.95rem; }
    code { background: #f1f5f9; padding: 0.15rem 0.35rem; border-radius: 4px; font-family: 'SF Mono', monospace; font-size: 0.85em; }
    blockquote { border-left: 4px solid #06b6d4; padding-left: 1rem; margin: 1rem 0; color: #475569; font-style: italic; background: #f8fafc; padding-top: 0.5rem; padding-bottom: 0.5rem; }
    @page { margin: 2cm; }
    @media print { body { padding: 0; background: #fff; } }
  </style>
</head>
<body>
  <div id="content"></div>
</body>
</html>`;

function inline(md: string): string {
  return md
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
}

async function markdownToHtml(md: string): Promise<string> {
  const out: string[] = [];
  let list: string[] | null = null;
  const closeList = () => { if (list) { out.push("<ul>" + list.join("") + "</ul>"); list = null; } };
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd();
    if (line.startsWith("### ")) { closeList(); out.push(`<h3>${inline(line.slice(4))}</h3>`); }
    else if (line.startsWith("## ")) { closeList(); out.push(`<h2>${inline(line.slice(3))}</h2>`); }
    else if (line.startsWith("# ")) { closeList(); out.push(`<h1>${inline(line.slice(2))}</h1>`); }
    else if (line.startsWith("> ")) { closeList(); out.push(`<blockquote>${inline(line.slice(2))}</blockquote>`); }
    else if (line.match(/^[-*]\s/)) { (list ??= []).push(`<li>${inline(line.replace(/^[-*]\s/, ""))}</li>`); }
    else if (line.trim() === "") { closeList(); }
    else { closeList(); out.push(`<p>${inline(line)}</p>`); }
  }
  closeList();
  return out.join("\n");
}

export async function generatePdf(markdown: string, taskId: string): Promise<string> {
  const outDir = path.join(process.cwd(), "public", "reports");
  await fs.mkdir(outDir, { recursive: true });

  const htmlContent = REPORT_HTML.replace('<div id="content"></div>', `<div id="content">${await markdownToHtml(markdown)}</div>`);
  const htmlPath = path.join(outDir, `${taskId}.html`);
  await fs.writeFile(htmlPath, htmlContent, "utf-8");

  try {
    const pwPkg = 'playwright';
    const { chromium } = await import(/* webpackIgnore: true */ pwPkg);
    const outPdfPath = path.join(outDir, `${taskId}.pdf`);

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "networkidle" });
    await page.pdf({ path: outPdfPath, format: "A4", printBackground: true, margin: { top: "2cm", bottom: "2cm", left: "2cm", right: "2cm" } });
    await browser.close();

    return `/reports/${taskId}.pdf`;
  } catch {
    // Return HTML report fallback if Playwright Chromium binary is not installed
    return `/reports/${taskId}.html`;
  }
}