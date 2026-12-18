# CELE MASTERY — Master Design System

Synthesized from **Impeccable** (typography discipline, optical rhythm, anti-card-grid clutter), **UI UX Pro Max** (Plan → Commit → Build → See → Review, industry-aligned tokens, anti-patterns), and **Taste Skill** (Soft Structuralism, double-bezel crispness, intentional whitespace, custom cubic-bezier motion).

## 1. Visual Direction & Dominant Tone
- **Archetype**: *Architectural Soft Structuralism* — inspired by precision engineering drafting sheets, Linear, Notion, and Brilliant.org.
- **Signature Element**: Subtle 1px drafting-grid accents on hero/diagram surfaces, crisp structural borders (`1px solid var(--border)`), and tabular-nums numerical readouts for every engineering value.
- **Strictly Forbidden**: Neon purple gradients, generic Inter/Roboto/Arial defaults, glassmorphism blur slop, nested cards-inside-cards, repetitive symmetrical 3-column icon-tile grids, oversized display headings in dense workspaces.

## 2. Typography System (Fixed Application Scale)
- **Display & Headings**: `Plus Jakarta Sans` (tight tracking `-0.02em`, crisp geometric authority)
- **Body & Interface**: `DM Sans` (high legibility at `14px`–`15px`, line-height `1.55`)
- **Equations, Units & Telemetry**: `JetBrains Mono` (only for numerical outputs, units, formulas, code/IDs — never for decorative headings) + **KaTeX** for all mathematical notation.

## 3. Color Tokens (Light & Dark)
### Light Mode (Warm Drafting Paper)
- `--bg-canvas`: `#F7F8FA` (off-white drafting surface)
- `--bg-surface`: `#FFFFFF` (primary panels)
- `--bg-subtle`: `#EEF1F5` (secondary strips, active nav)
- `--ink-primary`: `#0B192C` (deep engineering navy)
- `--ink-secondary`: `#3D4F66` (slate body text, WCAG AA+)
- `--ink-muted`: `#64748B` (metadata, units)
- `--border`: `#DCE2EA` (crisp 1px architectural divider)
- `--accent`: `#1D4ED8` (blueprint cobalt blue)
- `--accent-soft`: `#DBEAFE`
- `--semantic-correct`: `#15803D` / `#DCFCE7`
- `--semantic-wrong`: `#B91C1C` / `#FEE2E2`
- `--semantic-warn`: `#B45309` / `#FEF3C7`

### Dark Mode (Night Blueprint)
- `--bg-canvas`: `#09111E`
- `--bg-surface`: `#0F1B2D`
- `--bg-subtle`: `#16253C`
- `--ink-primary`: `#F1F5F9`
- `--ink-secondary`: `#B8C7DC`
- `--ink-muted`: `#7C92B0`
- `--border`: `#1F324D`
- `--accent`: `#3B82F6`
- `--accent-soft`: `#172A4D`

## 4. Layout & Rhythm Rules
- Left-aligned asymmetric layouts with a clear singular focal point per page.
- Collapsible desktop sidebar (`256px` expanded / `68px` rail) + top command bar with Global Search (`Ctrl+K`) + mobile bottom/drawer navigation.
- Unified 4px spacing grid; generous section separation (`gap-6` / `p-6`) and tight proximity (`gap-1.5`) between labels and inputs.
- Motion: `cubic-bezier(0.22, 1, 0.36, 1)` on `transform` and `opacity` only (`150ms–220ms`).
