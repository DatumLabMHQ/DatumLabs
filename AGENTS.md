# Datum Labs website — agent guide

This is the **Datum Labs marketing site** (Next.js 15 App Router, React 19, Tailwind v4), live at **https://www.datumlab.xyz**. It is NOT a v0 project and NOT an Aave dashboard — ignore anything suggesting otherwise.

**Deploy rule (memorize this):** pushing to `main` does NOT publish the site yet. Whoever is signed in to the Datum Labs Cloudflare account publishes it with `pnpm run deploy`, from an up-to-date `main`. Automatic publishing (Cloudflare Workers Builds) is still to be connected.

---

## The two content systems (do not mix them up)

| Content type | Lives in | Published by | Shows in Sanity Studio? |
|---|---|---|---|
| **Reports** | `content/reports/*.mdx` in THIS repo | commit + push | **No — never** |
| Blog posts, case studies, research | Sanity CMS (cloud) | https://www.datumlab.xyz/studio → Publish | Yes |

MDX reports do **not** appear in Sanity, and Sanity posts do **not** exist in this repo. They only merge on the website itself. After publishing, a report automatically appears in:

- its own page: `/resources/reports/<slug>`
- the Research index: `/research` (tagged "Report", merged with blog posts; `/resources` redirects there)
- the homepage "Latest research" strip
- `sitemap.xml`

It does NOT appear in `/feed.xml` (RSS is Sanity posts only) or in the Studio.

---

## TASK: Publish a report (the most common job)

### Step 1 — create the file

Path: `content/reports/<slug>.mdx` — kebab-case filename, e.g. `state-of-lending-sui-july-2026.mdx`.

### Step 2 — frontmatter (YAML, between `---` fences, first thing in the file)

```yaml
---
title: The State of Lending on Sui — July 2026   # REQUIRED. Page H1 + <title>.
slug: state-of-lending-sui-july-2026             # optional; defaults to filename. Must be unique.
period: July 2026                                # optional; small eyebrow label above the H1.
publishedAt: 2026-08-02                          # REQUIRED. YYYY-MM-DD. Controls ordering (newest first).
summary: One or two sentences.                   # REQUIRED. Shown under the H1 + used as meta description.
excerpt: Short teaser.                           # optional; card teaser. Falls back to summary.
cover: /images/my-cover.png                      # optional; put the file in public/images/ first.
pdf: /reports/my-report.pdf                      # optional download button; file goes in public/reports/.
---
```

**YAML gotcha (has broken builds before):** if `title`, `summary`, or `excerpt` contains a colon `:`, wrap the whole value in double quotes — `summary: "TVL fell 20%: the full breakdown"` — or YAML parsing fails.

### Step 3 — write the body

Everything after the frontmatter is the report. Supported:

- **Markdown + GFM**: headings (`##`, `###`), bold, lists, blockquotes, links, images, and **pipe tables** (GFM tables render as styled tables — keep each table row on ONE line).
- **The components below** — use them directly, no imports needed.

#### `<Chart>` — line / area / bar charts

```mdx
<Chart type="line" title="Daily TVL by protocol ($M)" x="date"
  series={["NAVI","Suilend"]}
  data={[
    { date: "07/01", NAVI: 125.9, Suilend: 104.2 },
    { date: "07/02", NAVI: 126.4, Suilend: 105.1 }
  ]} />
```

| Prop | Type | Rules |
|---|---|---|
| `type` | `"line" \| "area" \| "bar"` | optional, default `"line"` |
| `x` | string | key in each data row used for the x-axis |
| `series` | string[] | each entry MUST match a key in the data rows exactly (case-sensitive) |
| `data` | object[] | numbers unquoted; keys containing spaces/`%`/`$` must be quoted, e.g. `"May %": -1.6` |
| `title` | string | optional caption above the chart |
| `height` | number | optional, default 300 |

- A series may stop early (rows simply omit that key) — the line ends, no crash.
- Negative values are fine.
- ~60 data points fit comfortably at the report column width; the axis auto-thins labels.
- **`<Chart` must start on its own line with a blank line before it** (has broken builds before: a chart tag glued to the end of a paragraph fails MDX compilation). Same applies to `<Callout>`, `<KPIGrid>`, `<Figure>`.

#### `<KPIGrid>` + `<KPI>` — headline stats (1–4 sit on one row)

```mdx
<KPIGrid>
  <KPI label="Sector TVL" value="−20.4%" sub="$446.7M → $355.6M" />
  <KPI label="Liquidations" value="5,875" />
</KPIGrid>
```

`KPI` props: `label` (string), `value` (string), `sub` (string, optional).

#### `<Callout>` — highlighted box

```mdx
<Callout tone="brand" title="What we're watching">One or two sentences.</Callout>
```

`tone`: `"default" | "brand" | "warn"` (optional). `title`: optional.

#### `<Figure>` — image with caption

```mdx
<Figure src="/images/chart.png" caption="Source: Datum Labs" />
```

Image file must exist in `public/images/`.

#### Need a component that doesn't exist?

1. Create it in `components/mdx/report-components/` (add `"use client"` at the top if interactive).
2. Import + register it in the `mdxComponents` object in `components/mdx/mdx-components.tsx` (2 lines).
3. Use it in any report. Commit it with the report.

### Step 4 — verify locally (recommended, not required)

```bash
pnpm install          # first time only; needs .env.local (see "Run locally")
pnpm dev
```

Open `http://localhost:3000/resources/reports/<slug>`.

**GOTCHA:** if the dev server was already running when you created a NEW report file, the page 404s — the list of reports is taken in when the site is built (`lib/reports.ts`). **Restart the dev server** and it will appear. Production is unaffected (every push builds fresh). Edits to an existing report hot-reload normally.

Check: charts draw, tables render as tables (not raw `|` pipes), KPIs sit on one row.

### Step 5 — publish

```bash
git add content/reports/<slug>.mdx
git commit -m "Publish <report title>"
git push origin main
```

Then ask for the site to be published (see "Deploy rule" at the top) and verify: `https://www.datumlab.xyz/resources/reports/<slug>` loads, and the report shows in `https://www.datumlab.xyz/research`.

To unpublish: `git rm` the file, commit, push, and have the site published again.

---

## TASK: Publish a blog post / case study / research note

These do NOT involve this repo at all:

1. Go to `https://www.datumlab.xyz/studio`, log in.
2. **Blog Posts → Create**: Title, Slug (Generate), **Type** (Article / Case Study / Research — sets its tag/tab), Excerpt, optional cover + author, Body.
3. **Publish.** Live at `/resources/blog/<slug>` within ~60s. No commit, no deploy.

---

## Run locally

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

Requires `.env.local` (ask a teammate; never commit it):

```
NEXT_PUBLIC_SANITY_PROJECT_ID=suz3kpgy
NEXT_PUBLIC_SANITY_DATASET=production
ONCHAINSUITE_SECRET_KEY=sk_live_...   # email capture -> OnchainSuite funnel lists (app/api/subscribe)
DEMO_CONTENT=1      # local only — sample content so pages aren't empty. NEVER set in prod.
```

The site builds fine without Sanity/OnchainSuite keys (falls back to empty content), so report work only strictly needs Node + pnpm.

---

## Repo map

```
content/reports/*.mdx            ← REPORTS. The main thing you'll touch.
components/mdx/
  mdx-components.tsx             MDX component registry (Callout, KPIGrid, KPI, Figure, Chart)
  report-components/chart.tsx    The recharts Chart
lib/reports.ts                   Reads/parses report frontmatter
app/resources/reports/[slug]/    Renders a report (compiled at build time) + JSON-LD
app/research/                    Research index (merges Sanity posts + MDX reports)
app/page.tsx + components/onepager/  One-pager homepage, nav, podcast + research styling
app/api/latest-research/         Feeds the homepage research strip (also merged)
lib/onchainsuite.ts              Sends every sign-up to OnchainSuite
app/api/gate/                    Dashboard sign-ins (the Datum dashboards call it) -> OnchainSuite list "Dashboard Sign-ins"
vite.config.ts                   Build: vinext (Next.js on Vite) + the MDX report compiler
cloudflare.config.ts             The Worker: name, account, image service
app/api/subscribe/               Email capture -> OnchainSuite events API; source research|podcast|dashboards picks the funnel list
app/page.tsx                     Homepage
app/globals.css, app/ds-v2.css   Design system (brand accent #4A6CF7)
components/site-nav.tsx          Nav (mega-menu; "Research & Reports" → /resources)
app/resources/podcast/           Beyond the Protocol podcast + one page per episode ([slug]); feed parsed in lib/podcast.ts (Spotify RSS, hourly)
sanity/                          Sanity schemas + embedded Studio (blog only — NOT reports)
public/images/, public/reports/  Static assets (report covers, PDFs)
docs/HANDBOOK.md                 Human-facing team handbook (superset of this file)
```

---

## Hard constraints — do not "fix" these

- **The site runs on Cloudflare Workers through vinext**, which needs React 19.3.1 or newer. Keep one copy of React in `pnpm-lock.yaml`: a second one breaks `/studio`. Sanity is v3 with next-sanity v9.
- **Reports compile at build time** (`reportsMdx` in `vite.config.ts`), because Workers cannot read files or run code made at request time. Do not go back to `fs` or `next-mdx-remote`. `remark-gfm` there is what makes tables work, so keep it.
- **`/studio` loads in the browser only** (`studio-loader.tsx`). Rendering it on the Worker fails.
- The Chart component measures width with a ResizeObserver and passes recharts an explicit pixel width. Do not "simplify" it back to `<ResponsiveContainer>` — that renders 0-width (blank) charts in this layout.
- `middleware.ts`: keep the http→https and apex→www redirects.
- Canonical domain is `https://www.datumlab.xyz` (with www, no "s" in datumlab).
