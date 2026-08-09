# Design Specification: MiniManus Landing Page, Login Page, Supabase Auth & History

**Date**: 2026-08-09  
**Status**: Approved by User  
**Target Application**: MiniManus Next.js Research Agent (`manusmini`)  

---

## 1. Executive Summary

This design specification details the architecture, UI components, authentication system, theme options, and history tracking for **MiniManus** — an autonomous multi-agent AI research assistant.

The update introduces:
1. A public **Landing Page** showcasing the 3-agent research architecture (Orchestrator, Research, PDF Generator), interactive feature grids, and tech stack.
2. A public **Login Page** with Supabase Auth integration, styled credentials callout (`demouser` / `demopassword`), and a one-click demo login trigger.
3. A protected **Research Dashboard** guarded by Next.js Middleware.
4. A **Navigation Bar Research History Drawer** storing and retrieving past research queries, steps, and generated PDF reports.
5. A **Dual-Theme Design System**:
   - **Dark Mode**: Luminous cyan & slate glassmorphism.
   - **Light Mode**: Warm off-white background with vibrant orange/amber accents.
6. **Stitch MCP Integration**: Utilizing Stitch MCP server tools to generate and manage UI screens and design system tokens.

---

## 2. Architecture & Routing Structure

### 2.1 File & Route Map

```
manusmini/
├── app/
│   ├── page.tsx                       # Public Landing Page (Hero, Agent Architecture, Feature Grid, Tech Stack, CTAs)
│   ├── login/
│   │   └── page.tsx                   # Public Login Page (Glassmorphism Auth form + Demo Credentials & One-Click Login)
│   ├── dashboard/
│   │   ├── page.tsx                   # Protected Research Dashboard (Refactored main research interface)
│   │   └── history/
│   │       └── page.tsx               # Dedicated History View (or Slide-over Drawer)
│   ├── api/
│   │   ├── auth/
│   │   │   └── callback/route.ts      # Supabase Auth callback handler
│   │   └── agent/
│   │       ├── route.ts               # Task creation API (Guarded by Supabase auth, logs task to user account)
│   │       ├── history/route.ts       # GET user's past research tasks & generated PDF reports
│   │       └── tasks/[taskId]/...     # Task status API
│   └── layout.tsx                     # Global Root Layout (Fonts, Theme Provider, Supabase Auth Provider)
├── middleware.ts                      # Next.js Middleware guarding /dashboard and /api/agent/history
└── lib/
    ├── supabase/
    │   ├── client.ts                  # Client-side Supabase Browser Client helper
    │   ├── server.ts                  # Server-side Supabase Client helper (@supabase/ssr)
    │   └── middleware.ts              # Middleware Supabase session refresher
    └── auth/
        └── demo-auth.ts               # Demo user helper (validates demouser/demopassword with offline fallback)
```

### 2.2 Access Control Rules

| Route | Access Level | Description / Behavior |
|---|---|---|
| `/` | Public | Visitor landing page. Navigation header includes "Sign In" and "Dashboard" links. |
| `/login` | Public | Auth page. If user is already authenticated, redirects automatically to `/dashboard`. |
| `/dashboard` | Protected | Guarded by Next.js Middleware. Unauthenticated requests redirect to `/login?next=/dashboard`. |
| `/api/agent/history` | Protected | Returns research task history for the currently authenticated Supabase/Demo user. |

---

## 3. UI Component Specs & Design System

### 3.1 Dual-Theme Tokens (`manusmini-theme`)

| Design Token | Dark Slate Glassmorphism Mode | Warm Light Orange Mode |
|---|---|---|
| **Background** | `#090d16` (slate-950) | `#fafaf9` (stone-50) |
| **Surface / Card** | `bg-slate-900/60 backdrop-blur-md border-slate-800` | `bg-white/80 backdrop-blur-md border-orange-100 shadow-lg shadow-orange-500/5` |
| **Primary Accent** | `#06b6d4` (cyan-500) & `#6366f1` (indigo-500) | `#f97316` (orange-500) & `#f59e0b` (amber-500) |
| **Text Primary** | `#f8fafc` (slate-50) | `#1c1917` (stone-900) |
| **Text Muted** | `#94a3b8` (slate-400) | `#78716c` (stone-500) |
| **Interactive Glow** | `shadow-[0_0_25px_rgba(6,182,212,0.25)]` | `shadow-[0_0_25px_rgba(249,115,22,0.25)]` |

### 3.2 Key Components

#### A. Landing Page (`app/page.tsx`)
- **`Navbar`**: Sticky header with logo, section anchors, Theme Switcher toggle (Moon 🌙 / Sun ☀️), and Login/Dashboard CTAs.
- **`HeroSection`**: Animated headline, interactive prompt simulation bar, and dual CTA buttons ("Launch Dashboard" & "Demo Login").
- **`AgentTrioShowcase`**: Visual representation of:
  1. **Orchestrator Agent**: Task planning and execution graph.
  2. **Deep Research Agent**: Search tool loops and web scraping analysis.
  3. **PDF Generator**: Styled HTML-to-PDF engine powered by Playwright.
- **`FeatureGrid`**: Capabilities breakdown (Real-time logs, History, Supabase auth, PDF exports).
- **`TechStack`**: Next.js 16, TypeScript, Anthropic SDK, Playwright, Supabase, Tailwind.

#### B. Login Page (`app/login/page.tsx`)
- **`LoginCard`**: Glassmorphism container with theme-adaptive styling.
- **`DemoCredentialsBanner`**: Luminous callout box:
  - `Demo Username: demouser`
  - `Demo Password: demopassword`
  - Includes quick copy icons for each credential.
- **`QuickDemoLoginButton`**: **"⚡ One-Click Demo Sign-In"** button that auto-populates `demouser` & `demopassword` and submits immediately.
- **`StandardAuthForm`**: Inputs for Username/Email, Password, Show/Hide password toggle, and error alert box.

#### C. Research History Nav Bar Drawer (`HistoryDrawer.tsx`)
- **Header Trigger**: "Research History" button in top nav bar with activity badge.
- **Slide-Over Panel**: Right-side drawer showing:
  - Filter / Search input for past research tasks.
  - Cards listing task prompt, execution date/time, and status badge (`Completed`, `Running`, `Failed`).
  - Actions: "Load Report into Dashboard" and "Download PDF".

---

## 4. Data Flow & Supabase Auth Integration

### 4.1 Schema Definition

```sql
-- Supabase Schema for Tasks Persistence
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  prompt TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  steps JSONB DEFAULT '[]'::jsonb,
  report_markdown TEXT DEFAULT '',
  pdf_path TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON public.tasks(user_id);
```

### 4.2 Auth & Fallback Mechanics

1. **Supabase Production Mode**:
   - Uses `@supabase/ssr` to set/refresh HTTP-only session cookies in Next.js Server Components and Middleware.
   - `demouser@minimanus.local` / `demopassword` is automatically provisioned/authenticated in Supabase Auth.
2. **Offline Fallback Mode**:
   - If `NEXT_PUBLIC_SUPABASE_URL` is unconfigured, `lib/auth/demo-auth.ts` handles local verification of `demouser` / `demopassword` and sets a fallback cookie `minimanus_demo_session`.
   - Local task store fallback stores history in memory / local storage so dev environment works seamlessly.

---

## 5. Error Handling & Edge Cases

1. **Unconfigured Backend**: Displays fallback "Demo Mode Active" notification without breaking UI functions.
2. **Invalid Sign-In**: Highlights credentials inputs in warning colors with clear helper text.
3. **Session Expiry**: Intercepted by middleware; redirects to `/login?next=/dashboard`.
4. **Theme Persistence**: Saved in `localStorage` (`theme` = `dark` | `light-orange`) to prevent layout shifts/flashes on navigation.

---

## 6. Verification & Quality Assurance Plan

### Automated Checks
- TypeScript compilation check: `npx tsc --noEmit`
- Linter verification: `npm run lint`

### Manual Test Steps
1. Navigate to `/` landing page. Toggle between Dark Slate and Light Orange themes.
2. Go to `/login`. Verify copy credentials banner (`demouser` / `demopassword`).
3. Click "⚡ One-Click Demo Sign-In" — verify instant login to `/dashboard`.
4. Open an incognito browser tab and attempt to open `/dashboard` directly — verify middleware redirects to `/login`.
5. Submit a research task on `/dashboard`. Click "Research History" in navbar drawer — verify task appears in drawer with PDF download button.
6. Verify Stitch MCP screen generations and design system integration.
