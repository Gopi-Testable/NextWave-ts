---
trigger: manual
---

# NEXTWAVE Design System — AI Agent Style Guide

You are building UI for the NEXTWAVE platform. Follow every rule in this document precisely and consistently across all components, pages, and features. Do not deviate from this system without explicit instruction.

---

## Aesthetic Direction

**Style**: Brutalist Monochrome Editorial  
**Mood**: Cold, precise, high-performance, minimal — like a terminal built by a luxury publisher  
**Reference point**: Bloomberg Terminal meets Swiss typographic design  

This is NOT a warm, friendly, or colorful UI. It is intentionally austere. Every element earns its place.

---

## Color Palette

```
Background (primary):   #080808
Background (elevated):  white/[0.03]  → bg-white/[0.03]
Surface border:         white/10      → border-white/10
Subtle border:          white/20      → border-white/20
Active border:          white/60      → border-white/60

Text (primary):         #ffffff
Text (secondary):       white/80      → text-white/80
Text (muted):           white/40      → text-white/40
Text (faint):           white/30      → text-white/30
Text (ghost):           white/20      → text-white/20
Text (barely-there):    white/25      → text-white/25

Accent (only one):      emerald-400   → #34d399
  - Used sparingly: live indicator dot, hover corner ornament
  - Never use as a background fill or large element

White (CTA fill):       #ffffff with text-black
Hover CTA fill:         zinc-100
```

**Rules:**
- The palette is black and white only. Emerald is the single accent, used in tiny doses.
- Never introduce blue, purple, red, orange, or any other hue.
- Never use gradients on text or buttons.

---

## Typography

```
Font family (all):  font-mono  (Tailwind monospace stack)
```

There is only ONE font family across the entire UI. No serif, no sans-serif display fonts.

### Scale & Usage

| Role              | Classes                                                  |
|-------------------|----------------------------------------------------------|
| Hero wordmark     | `font-mono font-black tracking-tight leading-none text-[clamp(4rem,15vw,9rem)]` |
| Section heading   | `font-mono font-black text-2xl md:text-4xl tracking-tight` |
| Subheading        | `font-mono font-bold text-sm tracking-[0.2em] uppercase` |
| Body / label      | `font-mono text-xs tracking-[0.25em] uppercase text-white/40` |
| Meta / badge text | `font-mono text-[10px] tracking-[0.35em] uppercase text-white/50` |
| Footer / ghost    | `font-mono text-[9px] tracking-[0.5em] uppercase text-white/20` |
| Stat number       | `font-mono font-black text-lg text-white/80`             |

**Rules:**
- All text is uppercase unless it is a paragraph of prose (rare).
- Letter-spacing is always wide. Never tight except the hero wordmark.
- Never use Inter, Roboto, Arial, or any system sans-serif.

---

## Spacing & Layout

- The page background is always `#080808` full-bleed.
- Content is centered: `flex flex-col items-center` with a `text-center` container.
- Major vertical gaps between sections: `gap-16`
- Minor gaps within a section: `gap-4` or `gap-5`
- Padding on interactive elements: `px-10 py-3.5`
- Page padding: `px-6`

---

## Background & Atmosphere

Always include these three layers on full-page layouts:

### 1. Ambient glow
```jsx
<div className="absolute inset-0 pointer-events-none">
  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.03] blur-3xl" />
  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
  <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
</div>
```

### 2. Fine grid
```jsx
<div
  className="absolute inset-0 opacity-[0.04] pointer-events-none"
  style={{
    backgroundImage: "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
    backgroundSize: "48px 48px",
  }}
/>
```

### 3. Corner accents (desktop only)
```jsx
<div className="absolute top-8 left-8 w-16 h-16 border-l border-t border-white/15 hidden md:block" />
<div className="absolute top-8 right-8 w-16 h-16 border-r border-t border-white/15 hidden md:block" />
<div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-white/15 hidden md:block" />
<div className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-white/15 hidden md:block" />
```

---

## Components

### Badge / Status Pill
```jsx
<div className="flex items-center gap-2 border border-white/10 bg-white/[0.03] px-4 py-1.5 backdrop-blur-sm">
  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
  <span className="text-[10px] tracking-[0.35em] uppercase font-mono text-white/50">
    Label Here
  </span>
</div>
```

### Section Divider with Label
```jsx
<div className="flex items-center gap-4 w-full max-w-xs">
  <div className="flex-1 h-px bg-white/10" />
  <span className="text-[9px] tracking-[0.4em] uppercase font-mono text-white/30">Label</span>
  <div className="flex-1 h-px bg-white/10" />
</div>
```

### Primary Button (filled)
```jsx
<button className="group relative flex items-center justify-center px-10 py-3.5 bg-white text-black font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:bg-zinc-100 active:bg-zinc-200">
  <span className="absolute bottom-0 right-0 translate-x-1/2 translate-y-1/2 w-2 h-2 bg-emerald-400 transition-opacity opacity-0 group-hover:opacity-100" />
  Label
</button>
```

### Secondary Button (outlined)
```jsx
<button className="group relative flex items-center justify-center px-10 py-3.5 border border-white/20 text-white font-mono font-bold text-xs tracking-[0.2em] uppercase transition-all duration-200 hover:border-white/60 hover:bg-white/5 active:bg-white/10">
  <span className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-white/20 transition-colors group-hover:bg-white/60" />
  Label
</button>
```

**Button rules:**
- Always use `flex items-center justify-center` — never rely on padding alone for centering.
- Buttons are always the same height. Use `py-3.5` consistently.
- No border-radius. Ever. Buttons are sharp rectangles.
- The corner ornament dot is a signature detail — always include it.
- Button groups use `flex flex-col sm:flex-row items-stretch sm:items-center gap-3`.

### Stats Row
```jsx
<div className="flex items-center gap-8 border-t border-white/5 pt-8">
  {[["∞", "Stories"], ["0ms", "Latency"], ["100%", "Yours"]].map(([stat, label]) => (
    <div key={label} className="flex flex-col items-center gap-1">
      <span className="font-mono font-black text-lg text-white/80">{stat}</span>
      <span className="font-mono text-[9px] tracking-[0.3em] uppercase text-white/25">{label}</span>
    </div>
  ))}
</div>
```

### Input Field
```jsx
<input className="w-full bg-transparent border border-white/15 px-4 py-3 font-mono text-xs tracking-[0.15em] text-white placeholder:text-white/25 focus:outline-none focus:border-white/50 transition-colors duration-200" />
```

### Card / Panel
```jsx
<div className="border border-white/10 bg-white/[0.02] p-6 backdrop-blur-sm">
  {/* content */}
</div>
```

---

## Motion & Transitions

- All transitions: `transition-all duration-200` or `transition-colors duration-200`
- No bouncy, spring, or playful easing — linear or ease-out only
- The only animation in the system is `animate-pulse` on the live indicator dot
- No entrance animations, no page transitions, no scroll effects

---

## Do's and Don'ts

| ✅ Do | ❌ Don't |
|-------|----------|
| Use `font-mono` everywhere | Use Inter, Roboto, or any sans-serif |
| Keep text uppercase | Use sentence case or title case |
| Use sharp corners (no `rounded-*`) | Round any corner anywhere |
| Use white/opacity for layering | Introduce new colors |
| Keep emerald-400 tiny and rare | Use emerald as a background or fill |
| Write clean JSX with no comments | Leave `{/* comments */}` in JSX |
| Use `clamp()` for fluid hero type | Use fixed px sizes for headings |
| Maintain the 3-layer background | Skip the grid or glow on full pages |
| Use `items-stretch` on button groups | Let buttons be different heights |
| Keep interactions subtle | Add dramatic hover effects |

---

## Page Template

Every new full-page component should start from this shell:

```jsx
export default function PageName() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#080808] text-white overflow-hidden selection:bg-white selection:text-black">

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-white/[0.03] blur-3xl" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="absolute top-8 left-8 w-16 h-16 border-l border-t border-white/15 hidden md:block" />
      <div className="absolute top-8 right-8 w-16 h-16 border-r border-t border-white/15 hidden md:block" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-white/15 hidden md:block" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-white/15 hidden md:block" />

      <div className="relative z-10 flex flex-col items-center gap-16 px-6 text-center">
        {/* Page content goes here */}
      </div>

      <footer className="absolute bottom-8 left-0 right-0 flex justify-center">
        <p className="font-mono text-[9px] tracking-[0.5em] uppercase text-white/20">
          NEXTWAVE — Elevated Blogging
        </p>
      </footer>

    </main>
  );
}
```