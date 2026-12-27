# @displaycoffee/burmecia

Build scripts and Vite helpers for projects based on [Burmecia](https://github.com/displaycoffee/burmecia), a React/TypeScript template.

### Install

```
npm install --save-dev @displaycoffee/burmecia sass vite
```

Requires Node 22.18 or newer, since the scripts import the project's TypeScript data files directly.

### Shared styles and scripts

This package forwards [`@displaycoffee/common`](https://www.npmjs.com/package/@displaycoffee/common) (installed with it), so a project only needs `@displaycoffee/burmecia`:

```scss
@use 'pkg:@displaycoffee/burmecia/functions';
@use 'pkg:@displaycoffee/burmecia/mixins';
```

```ts
import { useRespond, useViewTransition } from '@displaycoffee/burmecia/hooks';
import { getFonts } from '@displaycoffee/burmecia/tokens';
import { utils } from '@displaycoffee/burmecia/utils';
import type { UtilsType } from '@displaycoffee/burmecia/utils-types';
```

`pkg:` URLs need Sass's `NodePackageImporter` in `vite.config.js` (`css.preprocessorOptions.scss.importers: [new NodePackageImporter()]`). See the `common` README for what each file includes.

### Structure

- **src/_core** - The forwarded `common` styles and scripts, and the TanStack Router hooks.
- **build** - The `burmecia` command, its generate scripts, and the Vite helpers.

### hooks

`@displaycoffee/burmecia/hooks` has the shared hooks from `common` (`useFormattedId`, `useRespond`), plus these for TanStack Router:

- **useAvailableMinHeight(ref)** - `setAvailableMinHeight` for a React ref, re-measuring on each route change.
- **useBodyClass(defaultPrefix)** - Adds a `page-*` class to `body` for the current route (e.g. `/some/path` to `page-some-path`), using `page-<defaultPrefix>` on the home page.
- **useViewTransition(options?)** - Returns a handler, `(event, target)`, that runs a TanStack Router navigation (or a state update) inside a View Transition, waiting briefly for visible images to load. It also names the new element when the update swaps it (e.g. a keyed component remounts). By default it transitions `.content` as `page-content`. Pass `{ selector, name }` to transition another element instead, e.g. `useViewTransition({ selector: '.gallery-image', name: 'gallery-image' })`, styled with `::view-transition-*(gallery-image)`. Pass `null` for the event when there's no click, e.g. a state update at the end of a form action. Without View Transition support, or with a modifier key held, a state update still runs, just without the transition.

### Commands

Run these from the project root (npm scripts do this automatically). They follow the Burmecia folder layout: data in `src/_core/data`, tokens in `src/_core/tokens`, and routes read from `src/components/navigation/scripts/navigation.ts`.

- **burmecia src** - Builds `src/index.html` from the included HTML template, filling in the `head` (meta tags, favicons, theme colors, font preloads, and preloaded `@font-face` styles) and `body` targets from `src/_core/data`.
- **burmecia dist** - Post-processes `dist/index.html` after `vite build`: loads CSS without blocking render and moves the preloaded styles after the scripts.
- **burmecia public** - Builds `public/manifest.json` from the site, favicon, and color data.
- **burmecia tokens** - Runs `tokens-generate` from `@displaycoffee/common`, compiling `src/_core/tokens` into `_root.scss`, `_theme.scss`, and `theme.json`.
- **burmecia sitemap** - Generates `vite.sitemap.js` for `vite-plugin-sitemap`, using the internal navigation items that have `includeInSitemap` set. The `public/assets` folders (including each folder in `assets/images`) are excluded.

Example `package.json` scripts:

```json
"generate:dev": "burmecia src && npx prettier --write src/index.html",
"generate:dist": "burmecia dist && npx prettier --write dist/index.html --ignore-path /dev/null",
"generate:public": "burmecia public && npx prettier --write public/manifest.json",
"generate:sitemap": "burmecia sitemap && npx prettier --write vite.sitemap.js",
"generate:tokens": "burmecia tokens",
"build": "npm run generate:tokens && npm run generate:sitemap && npm run generate:dev && vite build && npm run generate:dist && npm run generate:public"
```

### Vite helpers

```js
import { assetFileNames, chunkFileNames, cssTarget, entryFileNames, tokensWatch } from '@displaycoffee/burmecia/vite';
```

- **tokensWatch()** and **cssTarget** - Forwarded from [`@displaycoffee/common`](https://www.npmjs.com/package/@displaycoffee/common) (see its README).
- **assetFileNames(file)** - Names CSS by route (e.g. `assets/css/styles.page-two.[hash].css`) and other assets by their own name.
- **chunkFileNames(file)** - Names route chunks by route instead of `index` (e.g. `assets/js/bundle.page-two.lazy.[hash].js`).
- **entryFileNames()** - Names the entry bundle `assets/js/bundle.[hash].js`.
- **getRouteName(filePath)** - Gets the route folder a file belongs to, skipping `(group)` folders. Used by the naming helpers.

Pass `cssTarget` to `build.cssTarget` and the naming helpers to `build.rollupOptions.output` in `vite.config.js`.
