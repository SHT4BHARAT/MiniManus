# MiniManus

A mini Manus-style AI research agent built with Next.js. Three cooperating agents:

1. **Orchestrator** — plans the task and delegates (`lib/agents/orchestrator.ts`)
2. **Research** — deep, wide web research with its own search/fetch tool loop (`lib/agents/research.ts`)
3. **PDF generator** — renders the final report to PDF via Playwright (`lib/agents/pdf.ts`)

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind
- Anthropic SDK (`@anthropic-ai/sdk`) for the LLM agents
- Playwright (chromium) for print-to-PDF
- Web search via Tavily (optional) with a DuckDuckGo fallback

## Setup

```bash
npm install
# download chromium for PDF generation (skip if already done)
npx playwright install chromium
```

Create `.env.local` (see `.env.local.example`):

```
ANTHROPIC_API_KEY=sk-ant-...
# optional
# ANTHROPIC_MODEL=claude-sonnet-4-5
# TAVILY_API_KEY=tvly-...
```

> Note: this shell's path contains spaces, so use `node node_modules/...` instead of
> `.bin` shims if `npx`/`npm run` misbehaves.

## Run

```bash
npm run dev
```

Open http://localhost:3000, type a research request, and press Enter. The UI polls the task
status, shows each agent step, and offers a "Download PDF" link when done.

## API

- `POST /api/agent` `{ "prompt": "..." }` → `{ "taskId": "..." }` (runs agents in background)
- `GET /api/agent/tasks/[taskId]` → task status, steps, report markdown, and PDF path

## Layout

```
app/
  page.tsx                chat UI
  api/agent/route.ts      create task
  api/agent/tasks/[taskId]/route.ts   task status
lib/
  llm.ts                  Anthropic client + model
  search.ts               web search + page fetch
  tasks.ts                in-memory task store
  types.ts                shared types
  agents/
    orchestrator.ts       planner + dispatcher
    research.ts           deep-research tool loop
    pdf.ts                markdown → styled HTML → PDF
```
