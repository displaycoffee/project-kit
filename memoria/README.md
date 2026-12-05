# @displaycoffee/memoria

A tokens command, Vite and head helpers, and the shared [`@displaycoffee/common`](https://www.npmjs.com/package/@displaycoffee/common) styles and scripts for memoria, an Astro project, and its WordPress theme (memoria-headless).

### Install

```
npm install --save-dev @displaycoffee/memoria sass
```

Requires Node 22.18 or newer.

### Shared styles and scripts

This package forwards `@displaycoffee/common` (installed with it), so a project only needs `@displaycoffee/memoria`:

```scss
@use 'pkg:@displaycoffee/memoria/functions';
@use 'pkg:@displaycoffee/memoria/mixins';
```

```ts
import { useFormattedId } from '@displaycoffee/memoria/hooks';
import { getFonts } from '@displaycoffee/memoria/tokens';
import { utils } from '@displaycoffee/memoria/utils';
import type { UtilsType } from '@displaycoffee/memoria/utils-types';
```

`pkg:` URLs need Sass's `NodePackageImporter` in the Sass options (`vite.css.preprocessorOptions.scss.importers: [new NodePackageImporter()]` in `astro.config.mjs`). See the `common` README for what each file includes.

### Structure

- **src/_core** - The forwarded `common` styles and scripts, and the Astro hooks.
- **src/layout/head** - The head helpers.
- **build** - The `memoria` command and the Vite helpers.

### hooks

`@displaycoffee/memoria/hooks` has the shared hooks from `common` (`useFormattedId`, `useRespond`), plus these for React islands in Astro:

- **useAvailableMinHeight(ref)** - `utilsBrowser.setAvailableMinHeight` for a React ref, re-measuring on `astro:page-load` so an island kept with `transition:persist` updates after `<ClientRouter />` navigations. Outside React, call `utilsBrowser.setAvailableMinHeight()` from a `<script>` instead.

### Commands

Run these from the project root (npm scripts do this automatically).

- **memoria tokens** - Runs `tokens-generate` from `@displaycoffee/common`, compiling `src/_core/tokens` into `_root.scss`, `_theme.scss`, and `theme.json`.

```json
"generate:tokens": "memoria tokens"
```

### Vite helpers

```js
import { assetFileNames, chunkFileNames, cssTarget, entryFileNames, tokensWatch } from '@displaycoffee/memoria/vite';
```

- **tokensWatch()** and **cssTarget** - Forwarded from `@displaycoffee/common` (see its README).
- **assetFileNames(file)** - Names CSS `assets/css/styles.[name].[hash].css` (`styles.[hash].css` for `index.css`) and other assets by their own name.
- **chunkFileNames(file)** - Names chunks `assets/js/bundle.[name].[hash].js`.
- **entryFileNames()** - Names the entry bundle `assets/js/bundle.[hash].js`.

Pass `cssTarget` to `vite.build.cssTarget` and the naming helpers to `vite.build.rollupOptions.output` in `astro.config.mjs`.

### Head helpers

```ts
import { createHead } from '@displaycoffee/memoria/layout/head';
import themeJson from '@/_core/tokens/theme.json' with { type: 'json' };

export const head = createHead(themeJson);
```

- **createHead(themeJson)** - Builds the `<head>` pieces that come from the tokens. Site details (title, description, URL) come from WordPress, so the project adds those itself.
    - `head.data.favicons()` - favicon links from the `favicon` tokens.
    - `head.data.themeColors()` - a theme color per light / dark theme when the tokens follow the OS, otherwise one.
    - `head.data.fontsPreload()` - preload links for the fonts marked `isPreload`.
    - `head.styles.fallbacks()` and `head.styles.fonts()` - `@font-face` rules for the size-adjusted fallback fonts and the theme fonts, for a `<style>` in `<head>`.
