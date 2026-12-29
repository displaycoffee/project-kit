# @displaycoffee/alexandria

Dev and build scripts, a Next.js config helper, and head helpers for projects based on [Alexandria](https://github.com/displaycoffee/alexandria), a Next.js (App Router) template.

### Install

```
npm install @displaycoffee/alexandria
npm install --save-dev @iconify-json/lucide prettier sass
```

Requires Node 22.18 or newer. `next`, `react-dom` and `prettier` are peer dependencies.

### Shared styles and scripts

This package forwards [`@displaycoffee/common`](https://www.npmjs.com/package/@displaycoffee/common) (installed with it), so a project only needs `@displaycoffee/alexandria`:

```scss
@use 'pkg:@displaycoffee/alexandria/functions';
@use 'pkg:@displaycoffee/alexandria/mixins';
```

```ts
import { useRespond, useViewTransition } from '@displaycoffee/alexandria/hooks';
import { getFonts } from '@displaycoffee/alexandria/tokens';
import { utils } from '@displaycoffee/alexandria/utils';
import type { UtilsType } from '@displaycoffee/alexandria/utils-types';
```

Next.js resolves `pkg:` URLs without extra config. See the `common` README for what each file includes.

### Structure

- **src/_core** - The forwarded `common` styles and scripts, and the Next.js hooks.
- **src/layout/head** - The head helpers.
- **build** - The `alexandria` command, its scripts, and the Next.js config helper.

### hooks

`@displaycoffee/alexandria/hooks` has the shared hooks from `common` (`useFormattedId`, `useRespond`), plus these for Next.js (App Router) client components:

- **useAvailableMinHeight(ref)** - `setAvailableMinHeight` for a React ref, re-measuring on each route change (using `usePathname()`).
- **useBodyClass(defaultPrefix)** - Adds a `page-*` class to `body` for the current route (e.g. `/some/path` to `page-some-path`), using `page-<defaultPrefix>` on the home page. The class is added after hydration, so it isn't in the server HTML on first load.
- **useViewTransition(options?)** - Returns a handler, `(event, target)`, that runs a `router.push()` navigation (or a state update) inside a View Transition. Pass `null` for the event when there's no click, e.g. a state update at the end of a form action. Without View Transition support, or with a modifier key held, a state update still runs, just without the transition. Since `router.push()` can't be awaited, it waits for the new pathname to render, or for the calling component to unmount when the navigation removes it (e.g. a link in the page content, or in a route group layout), capped at 2 seconds. Then it waits briefly for visible images to load. It also names the new element when the update swaps it (e.g. moving between route groups swaps the layout). By default it transitions `.content` as `page-content`. Pass `{ selector, name }` to transition another element instead, e.g. `useViewTransition({ selector: '.tv-screen', name: 'tv-screen' })` for part of a page that changes with state, styled with `::view-transition-*(tv-screen)`.

### Commands

Run these from the project root (npm scripts do this automatically). They follow the Alexandria folder layout: tokens in `src/_core/tokens` and the icon list in `src/_core/data/icons.json`.

- **alexandria dev** - Runs the token and icon generators, starts `next dev --experimental-https`, and re-runs a generator when its sources change (`src/_core/tokens/*.json` except `theme.json`, and `src/_core/data/icons.json`). Extra arguments are passed to `next dev`, e.g. `npm run dev -- --port 3001`. Turbopack has no plugin API, so this runs alongside Next instead of inside `next.config.ts` like `@displaycoffee/burmecia`'s `tokensWatch()` Vite plugin.
- **alexandria tokens** - Runs `tokens-generate` from `@displaycoffee/common` once (`alexandria dev` already runs and watches it).
- **alexandria icons** - Builds `src/_core/data/icons.ts` with only the icons listed in `icons.json`, so full icon sets never reach the browser. `icons.json` is `{ "<set prefix>": [...names] }`, and each set needs its `@iconify-json/<prefix>` package installed. Icons from the default set stay unprefixed (`x`), and others are keyed `prefix:name` (`mdi:home`). The default set is `lucide`, or another set named with `"$default"`, e.g. `{ "$default": "pixelarticons", "pixelarticons": [...names] }`. Keys starting with `$` (like `$description`) aren't icon sets.

Example `package.json` scripts:

```json
"dev": "alexandria dev",
"generate:icons": "alexandria icons",
"generate:tokens": "alexandria tokens",
"build": "npm run generate:tokens && npm run generate:icons && next build"
```

### Next.js config

```ts
import { createNextConfig } from '@displaycoffee/alexandria/next';

export default createNextConfig(__dirname);
```

- **createNextConfig(projectPath, config?)** - Turns on the React Compiler and typed routes, sets `turbopack.root` and `outputFileTracingRoot` to the folder above the project (the shared npm workspace, since Next only looks for a lockfile inside the project's Git repo), transpiles `@displaycoffee/alexandria` and `@displaycoffee/common` (they ship TypeScript source), and adds `src` as a Sass load path so styles can `@use '_core/styles/_theme'`. Project-specific options go in `config`; `transpilePackages` and `sassOptions.loadPaths` are added to rather than replaced.

### Head helpers

```ts
import { createHead } from '@displaycoffee/alexandria/layout/head';
import themeJson from '@/_core/tokens/theme.json' with { type: 'json' };

export const head = createHead({ site, themeJson });
```

- **createHead({ site, themeJson })** - Builds everything for the root layout's `<head>` from the tokens and site data (`{ name, description, url }`):
    - `head.metadata.all` and `head.metadata.viewport` - export as `metadata` and `viewport` from `app/layout.tsx` (title template, description, Open Graph, favicons, and a theme color per light / dark theme when the tokens follow the OS).
    - `head.preload.fonts()` - preloads the fonts marked `isPreload`. Call it while rendering the layout.
    - `head.styles.fallbacks()` and `head.styles.fonts()` - `@font-face` rules for the size-adjusted fallback fonts and the theme fonts, for a `<style>` in `<head>`.
