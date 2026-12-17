# sinedied.github.io

Personal website of Yohan Lasorsa — Principal Developer Advocate at Microsoft. Terminal-themed static site built with Astro and Lit v3 web components.

## Overview

- Static personal website deployed on GitHub Pages at https://sinedied.github.io
- Terminal/CLI aesthetic with multiple selectable color themes
- Sections: Home (about/neofetch-style), Projects (GitHub repos), Events (conference talks)
- Hidden help page (`/help/`) documents all terminal commands
- Interactive terminal input easter egg in the footer
- Projects page fetches live data from the GitHub API at build time

## Project Structure

```
blog/<category>/      # Blog posts (Markdown content collection), media in assets/<slug>/
src/
├── components/       # Lit v3 web components (TypeScript)
├── data/             # YAML data files (projects, events)
├── layouts/          # Astro layouts (BaseLayout)
├── lib/              # Shared utilities (config, GitHub API, Markdown plugins, blog media integration)
├── pages/            # Astro pages (index, projects, events, help, blog)
└── styles/           # CSS: base, animations, blog, themes/
public/               # Static assets (.nojekyll)
.github/workflows/    # GitHub Actions deploy pipeline
```

## Key Technologies and Frameworks

- **Astro** — static site generator (output: static)
- **Lit v3** — web components (`@astrojs/lit` integration)
- **TypeScript** — with legacy decorators (`experimentalDecorators: true`, `useDefineForClassFields: false`)
- **Vite** — bundler (via Astro)
- **JetBrains Mono** — primary font (`@fontsource/jetbrains-mono`)
- **Node.js 22+** — required runtime

## Constraints and Requirements

- Astro uses SSR (server-side rendering) with hydration for Lit components via `@astrojs/lit`. Components are first rendered on the server as static HTML (using Lit's SSR support), then hydrated on the client. This means component code runs in both environments: be aware that browser APIs (e.g., `window`, `document`, `localStorage`) are not available during SSR and must be guarded (e.g., check in lifecycle callbacks like `connectedCallback` or `firstUpdated`, not in constructors or initializers)
- Lit components must be imported with PascalCase named imports in Astro pages (e.g., `import { ThemeSwitcher } from '../components/theme-switcher.ts'`) and used as `<ThemeSwitcher client:load />` for Astro's Lit SSR renderer to match them
- Components use `client:load` directive for hydration, which tells Astro to SSR the component and then hydrate it on the client as soon as the page loads
- The `tsconfig.json` uses `experimentalDecorators: true` and `useDefineForClassFields: false` — do NOT switch to TC39 decorators
- All CSS colors use custom properties defined in `src/styles/base.css` and overridden by theme files in `src/styles/themes/`
- All animations must respect `prefers-reduced-motion: reduce`
- GitHub API data is fetched at build time in `src/lib/github.ts`; the `GITHUB_TOKEN` env var is used for auth when available
- GitHub emoji shortcodes (e.g. `:rocket:`, `:runner:`) in project descriptions are converted to Unicode via a custom `emojiMap` in `src/lib/github.ts` using the `replaceEmojiShortcodes()` helper. When a shortcode is not rendering, add the missing entry to `emojiMap` — do **not** install `remark-emoji` or similar plugins

## Development Workflow

```bash
npm run dev       # Start dev server (http://localhost:4321)
npm run build     # Production build to dist/
npm run preview   # Preview production build locally
```

- Add/edit projects: `src/data/projects.yaml` (repo slugs; stars/dates fetched via GitHub API)
- Add/edit events: `src/data/events.yaml` (YAML array of talk objects)
- Edit social links & personal info: `src/lib/config.ts`
- Add/edit blog posts: `blog/<category>/<slug>.md` (the filename is the URL slug, `published: false` keeps a post out of the lists but still builds its page). Put its media in `blog/<category>/assets/<slug>/`:
  - Images: Markdown syntax `![alt](./assets/<slug>/file.png)`, optimized by Astro. A caption is an italic line right below the image, with no blank line in between, so it renders in the same paragraph.
  - Audio and video: raw HTML with a relative `src`, e.g. `<audio controls preload="metadata" src="./assets/<slug>/demo.mp3"></audio>`, caption on the next line the same way. Astro doesn't process relative paths in raw HTML, so the `blog-media` integration (`src/lib/blog-media.ts`) rewrites them to `/blog/<path under blog/>`, serves the files in dev and copies them to `dist/` on build. Don't put post media in `public/`.
- Deployment: automatic via GitHub Actions on push to `main`

## Coding Guidelines

- Use ES modules (`"type": "module"` in package.json)
- Lit components: one class per file, `@customElement` decorator, Shadow DOM with `static styles = css\`...\``
- Export the class from each component file for Astro imports
- CSS: use CSS custom properties (`--term-*`) for all colors; never hardcode colors in components
- Astro pages: import components in frontmatter, use PascalCase JSX-style tags
- Keep data in YAML files under `src/data/`

## Themes

Three selectable themes stored in `localStorage` and applied via `data-theme` attribute on `<html>`:

- `green-phosphor` — classic CRT green
- `modern-minimal` / `modern-minimal-light` — clean dark/light mode (auto-detected)
- `cyberpunk-neon` — neon cyan/magenta

A blocking inline script in `<head>` applies the theme before first paint to prevent flash.

## Security Considerations

- No server-side code; fully static output
- `GITHUB_TOKEN` is only used at build time and passed via GitHub Actions secrets
- All external links use `target="_blank" rel="noopener noreferrer"`

## Terminal Easter Egg

The footer contains an interactive terminal input (`src/components/terminal-input.ts`) that accepts typed commands on a single line. Commands include navigation (`cd`, `ls`, `pwd`), info (`whoami`, `date`, `uptime`, `uname`, `echo`), help (`man`, `help`), and fun effects (`rm -rf /`, `shutdown`, `reboot`, `sudo`, `exit`, `clear`).

- The hidden help page at `src/pages/help.astro` (URL: `/help/`) documents all available commands and shortcuts
- **When adding, removing, or modifying commands in `terminal-input.ts`, always update the help page (`src/pages/help.astro`) to stay in sync**
- CRT shutdown/reboot animations are defined in `src/styles/animations.css` (`crtOff` keyframes, `.crt-shutdown` class)
- The reboot command synthesizes a Mac-like boot chime via the Web Audio API before replaying the CRT power-on animation

## Lit Component Pre-Hydration State Pattern

Lit components rendered via Astro SSR are server-rendered first, then hydrated on the client. Any state that depends on browser APIs (e.g. `localStorage`) cannot be known during SSR, so the SSR output may show the wrong visual state (e.g. a toggle button appearing active when the user disabled it). To prevent this flash of incorrect state, all stateful Lit components must follow this pattern:

1. **Blocking `<head>` script** — A `<script is:inline>` in `BaseLayout.astro` reads `localStorage` and sets a data attribute on `<html>` (e.g. `data-theme`, `data-reader-mode`) before first paint.

2. **CSS custom properties on `<html>`** — In BaseLayout's `<style>`, define CSS custom properties conditioned on the data attribute (e.g. `html[data-reader-mode] { --rt-active-color: var(--term-accent); }`). These inherit through Shadow DOM.

3. **Pre-hydration styling in the component** — Use `:host(:not([ready]))` selectors in the component's `static styles` to suppress the component's own state-driven styles (e.g. `aria-pressed` or `.active` class) and instead consume the inherited CSS custom properties. This makes the SSR output reflect the correct visual state from the `<html>` data attribute.

4. **`firstUpdated()` reads state from the DOM** — In `firstUpdated()` (which runs only client-side during hydration), read the actual state from the DOM attribute set by the blocking script and/or `localStorage`. Set the component's internal state accordingly (use `@state()`, not `@property({ reflect: true })` to avoid SSR reflecting a wrong default).

5. **Set `[ready]` attribute** — At the end of `firstUpdated()`, call `this.setAttribute('ready', '')`. This deactivates the `:host(:not([ready]))` rules and lets the component's normal state-driven styles take over.

**Key rules:**
- Use `@state()` (not `@property({ reflect: true })`) for persisted state to avoid SSR baking wrong defaults into the HTML
- Never use browser APIs (`localStorage`, `window`, `document`) in constructors or property initializers
- `connectedCallback()` runs during SSR — guard any browser API access there, or move logic to `firstUpdated()`
- Do NOT use `::part()` from Astro scoped styles to target components rendered in different Astro files — Astro scopes `<style>` blocks per component; use inherited CSS custom properties instead

**Reference implementations:** `theme-switcher.ts` (multi-button selection) and `reader-toggle.ts` (boolean toggle).

## Maintaining AGENTS.md

- **This file must be kept up to date.** All architectural decisions and important changes (new conventions, added/removed dependencies, structural refactors, new constraints) must be reflected here.
- When making a change that affects project structure, tooling, constraints, or conventions, update the relevant section of this file as part of the same change.
