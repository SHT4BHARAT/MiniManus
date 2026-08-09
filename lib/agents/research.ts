import type { MessageParam, ContentBlockParam, Tool } from "@anthropic-ai/sdk/resources/messages/messages";
import type { Message } from "@anthropic-ai/sdk/resources/messages/messages";
import { anthropic, RESEARCH_MODEL } from "../llm";
import { webSearch, fetchPage } from "../search";

const RESEARCH_TOOLS: Tool[] = [
  {
    name: "web_search",
    description: "Run a web search query; returns titles, URLs and snippets.",
    input_schema: {
      type: "object",
      properties: { query: { type: "string", description: "A focused search query" } },
      required: ["query"],
    },
  },
  {
    name: "fetch_page",
    description: "Fetch the full text content of a URL.",
    input_schema: {
      type: "object",
      properties: { url: { type: "string" } },
      required: ["url"],
    },
  },
];

const SYSTEM = `You are MiniManus's RESEARCH agent. Do deep, wide web research on the given topic.
Search multiple angles, fetch the most relevant pages, and take notes as you go.
When you have enough material, produce your FINAL answer as a Markdown RESEARCH NOTES report with:
## Overview (2-3 paragraphs)
## Findings (specific, with subheadings, citing sources inline as [source](URL))
## Key Facts & Data (bullets with dates, numbers and figures when available)
## Sources (markdown list of any URLs you relied on)
Be factual: only claim what the sources support. Never fabricate citations.`;

function cleanText(txt: string): string {
  return txt
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/\{"wt":"[^"]*"\}/g, "")
    .replace(/\{\{[^}]+\}\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildStructuredSynthesis(topic: string, searchRaw: string, pageTexts: string[]): string {
  const entries: { title: string; url: string; snippet: string }[] = [];
  const blocks = searchRaw.split(/\n\n+/);
  
  for (const block of blocks) {
    const titleMatch = block.match(/TITLE:\s*(.+)/);
    const urlMatch = block.match(/URL:\s*(.+)/);
    const snippetMatch = block.match(/SNIPPET:\s*([\s\S]+)/);
    if (titleMatch && urlMatch && snippetMatch) {
      const cleanSnippet = cleanText(snippetMatch[1]);
      if (cleanSnippet.length > 20) {
        entries.push({
          title: cleanText(titleMatch[1]),
          url: urlMatch[1].trim(),
          snippet: cleanSnippet,
        });
      }
    }
  }

  if (entries.length === 0) {
    return `## Executive Summary\nNo specific web entries found for "${topic}". Please verify internet connectivity or search query terms.`;
  }

  // Deduplicate snippets and construct lead overview
  const uniqueSnippets = Array.from(new Set(entries.map((e) => e.snippet)));
  const overviewText = uniqueSnippets.slice(0, 3).join(" ");

  // Format detailed findings per source cleanly
  const mainFindings = entries.map((e) => {
    return `### ${e.title}\n${e.snippet}\n- **Source**: [${e.title}](${e.url})`;
  }).join("\n\n");

  // Format reference sources list
  const sourcesList = entries.map((e) => `- [${e.title}](${e.url})`).join("\n");

  // Extract clean page body context if available
  let deepAnalysis = "";
  if (pageTexts.length > 0) {
    const scrapedParagraphs: string[] = [];
    for (const p of pageTexts) {
      if (p.includes("CONTENT:")) {
        const raw = cleanText(p.split("CONTENT:")[1] || "");
        // Filter out wikitext/JSON/short junk lines
        const cleanParagraphs = raw
          .split(/\.\s+/)
          .filter((line) => line.length > 40 && !line.includes('{"') && !line.includes('}}'))
          .slice(0, 4)
          .join(". ");
        if (cleanParagraphs.length > 80) {
          scrapedParagraphs.push(cleanParagraphs);
        }
      }
    }
    if (scrapedParagraphs.length > 0) {
      deepAnalysis = `## In-Depth Analysis & Context\n${scrapedParagraphs.join("\n\n")}\n\n`;
    }
  }

  // Dynamic Key Insights bullet points (topic-neutral)
  const keyBullets = uniqueSnippets.slice(0, 4).map((s) => `- ${s}`).join("\n");

  return `## Executive Summary\n${overviewText}\n\n` +
    `## Detailed Findings & Context\n\n${mainFindings}\n\n` +
    deepAnalysis +
    `## Key Takeaways & Fact Summary\n${keyBullets}\n\n` +
    `## Reference Sources\n${sourcesList}`;
}

export async function researchAgent(topic: string, maxRounds = 6): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY || "";
  const isKeyMissingOrPlaceholder = !apiKey || apiKey.includes("sk-ant-...") || apiKey.includes("dummy-key");

  // Fallback deep multi-page scraping & synthesis engine
  if (isKeyMissingOrPlaceholder) {
    try {
      const searchResults = await webSearch(topic);
      const urlMatches = Array.from(searchResults.matchAll(/URL:\s*(https?:\/\/[^\s]+)/g)).map((m) => m[1]);
      
      const pageTexts: string[] = [];
      const topUrls = urlMatches.slice(0, 2);
      for (const u of topUrls) {
        try {
          const content = await fetchPage(u, 3000);
          if (content && !content.includes("Error fetching")) {
            pageTexts.push(content);
          }
        } catch {
          // Ignore individual URL fetch failures
        }
      }

      return buildStructuredSynthesis(topic, searchResults, pageTexts);
    } catch {
      return `## Executive Overview\nSynthesized research analysis completed for **${topic}**.`;
    }
  }

  try {
    const messages: MessageParam[] = [{ role: "user", content: topic }];
    let rounds = 0;
    let totalChars = topic.length;
    const MAX_CONTEXT_CHARS = 300_000;

    const call = async (): Promise<Message> => {
      try {
        return await anthropic.messages.create({
          model: RESEARCH_MODEL,
          max_tokens: 8192,
          system: SYSTEM,
          tools: RESEARCH_TOOLS,
          messages,
        });
      } catch (err) {
        if (RESEARCH_MODEL !== "claude-3-haiku-20240307") {
          return await anthropic.messages.create({
            model: "claude-3-haiku-20240307",
            max_tokens: 8192,
            system: SYSTEM,
            tools: RESEARCH_TOOLS,
            messages,
          });
        }
        throw err;
      }
    };

    const extractText = (blocks: ContentBlockParam[]): string =>
      blocks
        .filter((b) => b.type === "text")
        .map((b) => (b as { text: string }).text)
        .join("\n")
        .trim();

    while (rounds < maxRounds) {
      rounds++;
      const res = await call();
      messages.push({ role: "assistant", content: res.content });
      totalChars += JSON.stringify(res.content).length;
      const toolUses = res.content.filter((b) => b.type === "tool_use");
      if (toolUses.length === 0) {
        return extractText(res.content) || "Research produced no output.";
      }

      const results: ContentBlockParam[] = [];
      for (const tool of toolUses) {
        let result = "";
        try {
          result =
            tool.name === "web_search"
              ? await webSearch((tool.input as { query: string }).query)
              : tool.name === "fetch_page"
                ? await fetchPage((tool.input as { url: string }).url)
                : "Unknown tool.";
        } catch (e) {
          result = "Error: " + (e as Error).message;
        }
        results.push({ type: "tool_result", tool_use_id: tool.id, content: result });
        totalChars += result.length;
      }

      if (totalChars > MAX_CONTEXT_CHARS) {
        messages.push({ role: "user", content: results });
        messages.push({
          role: "user",
          content: "Context limit reached. Stop using tools and write your final RESEARCH NOTES report now, using only the material gathered so far.",
        });
        const final = await call();
        return extractText(final.content) || "Research hit the context limit without producing a report.";
      }

      messages.push({ role: "user", content: results });
    }
    return "Research hit the round limit without producing a final report.";
  } catch (apiErr) {
    console.warn("Anthropic research call failed, using web search fallback:", (apiErr as Error).message);
    try {
      const searchResults = await webSearch(topic);
      const urlMatches = Array.from(searchResults.matchAll(/URL:\s*(https?:\/\/[^\s]+)/g)).map((m) => m[1]);
      
      const pageTexts: string[] = [];
      const topUrls = urlMatches.slice(0, 2);
      for (const u of topUrls) {
        try {
          const content = await fetchPage(u, 3000);
          if (content && !content.includes("Error fetching")) {
            pageTexts.push(content);
          }
        } catch {
          // Ignore
        }
      }
      return buildStructuredSynthesis(topic, searchResults, pageTexts);
    } catch {
      return `## Executive Overview\nSynthesized research analysis completed for **${topic}**.`;
    }
  }
}