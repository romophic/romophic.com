---
name: "romophic.com"
theme: "light-only"
aesthetic: "German Industrial Design"
colors:
  canvas: "#ffffff"
  tint: "#f2f5f7"
  water: "#2c4a5e"
  waterHover: "#21394a"
  slate: "#7c92a6"
  moss: "#3a5543"
  stone: "#e5e9ec"
  rock: "#111518"
  secondary: "#4e5b66"
  tertiary: "#808d99"
typography:
  display: "Plus Jakarta Sans Variable, Noto Sans JP Variable"
  body: "Plus Jakarta Sans Variable, Noto Sans JP Variable"
  code: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
radius:
  default: "3px"
  avatar: "9999px"
  grass: "2px"
---

# DESIGN.md — romophic.com Design Contract

## 1. Design Thesis
**German Industrial Design ("Less, but better").**
- Precision, restraint, clarity, and structural honesty (Braun / Dieter Rams / Ulm School ethos).
- Light mode only — optimize a single surface system to perfection rather than maintaining two diluted themes.
- The site itself is the craft proof: unified sans-serif typography, 1px grid alignment, and living technical diagrams speak louder than promotional copy.

## 2. Color System (Sampled from `public/icon.webp`)
Every color is derived from the riverside photograph used as the site avatar:
- **Canvas (`#FFFFFF`)** — Primary editorial surface for reading (`Writings`, articles, `About`, `Tools`).
- **Tint (`#F2F5F7`)** — Quiet stone/mist surface for full-bleed bands (`Hero`, `Activity`).
- **Water (`#2C4A5E`)** — Primary accent. Used sparingly for primary actions (`About` CTA), active links, focus rings, and highlighted graph nodes/edges.
- **Slate (`#7C92A6`)** — Soft atmospheric wash and secondary diagram tones.
- **Moss (`#3A5543`)** — Graph accent and mineral tag color.
- **Stone (`#E5E9EC`)** — Hairline structural fills and light swatch.
- **Rock (`#111518`)** — Primary ink and the grounding deep-black footer.

### Tag-Based Graph Palette (Mineral Scale)
Used exclusively for Knowledge Graph tag/category differentiation, anchored in the riverside palette with clear hue separation across clusters:
`#2C4A5E` (Water), `#3A5543` (Moss), `#6B859E` (Slate), `#8F5D47` (Driftwood), `#54507A` (Mineral Indigo), `#2F6F6A` (Deep Reed), `#7C6D45` (Ochre Stone).
Posts connected to multiple tags inherit the color of their **most specific (lowest-degree)** tag so broad umbrella tags (e.g. `#c++`) do not collapse distinct topics into a single color.

## 3. Typography Rules
- **Single Unified Sans-Serif System**: `Plus Jakarta Sans Variable` paired with `Noto Sans JP Variable` across all display headings, UI navigation, and body copy. Avoid mixing literary serif headings with technical sans-serif/CJK body copy.
- **Hierarchy via Scale & Tracking**: Display headings use weight `600` with tight negative tracking (`-0.02em` to `-0.03em`) and crisp `1px` rules.
- **Numbers & Dates**: Always apply `font-variant-numeric: tabular-nums` on proportional sans-serif — **never use monospace for dates, counts, navigation, or UI labels**.
- **Monospace Scope**: Strictly reserved for actual source code blocks, inline code, and JSON/code editors.
- **CJK Optical Balance**: Keep Japanese list titles at weight `400` so they visually match Latin `500` without looking heavy.
- **No Weight Shift on Hover**: Never change `font-weight` on hover/active states (prevents layout jitter).

## 4. Layout & Spatial Discipline
- **Open Editorial Surface (No Containeritis)**: Avoid wrapping standard lists (`Writings`, `Activity`) in nested card boxes. Use generous vertical whitespace and crisp `1px` hairlines (`--border` / `--border-strong`).
- **True Optical Alignment**:
  - Header uses `grid-template-columns: 1fr auto 1fr` with centered navigation and no redundant brand text on the left.
  - List dividers must sit strictly flush with section heading rules (no negative-margin overhang).
- **Frosted Glass Scope**: Reserve `backdrop-filter: blur()` strictly for floating layers (sticky header, subtle atmospheric hero wash, frosted graph label pills).
- **Corner Radius**: Crisp, restrained radii (`2px–4px`) for structural elements; circular `rounded-full` for the personal avatar.
- **Interactive Islands**: Keep the site shell pure Astro + Tailwind. Use React Islands (`client:visible` / `client:load`) strictly inside interactive article diagrams and `/tools` utilities.

## 5. Anti-Slop Blacklist (Strictly Forbidden)
- **NO** dark mode toggles or `.dark` duplicate token maintenance.
- **NO** mixing serif/script display fonts with technical sans-serif UI chrome.
- **NO** monospace font on UI chrome (dates, tags, buttons, counters, graph node labels).
- **NO** nested card-in-card dashboards, heavy colored drop shadows, or glowing purple/blue SaaS gradients.
- **NO** promotional slogans, buzzword hero taglines, or redundant filler copy in headers/footers.
- **NO** emoji buttons (use crisp 1.5–1.8px stroke SVG / Lucide icons).
- **NO** raw unmasked graph labels where edges cut across text (always render crisp frosted micro-pill backgrounds).
