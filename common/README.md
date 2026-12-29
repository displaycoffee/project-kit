# @displaycoffee/common

Resources for every project: Sass functions and mixins, React hooks and utility functions, and design token generation with [Style Dictionary](https://styledictionary.com).

Projects get all of this through their kit ([`@displaycoffee/burmecia`](https://www.npmjs.com/package/@displaycoffee/burmecia), [`@displaycoffee/alexandria`](https://www.npmjs.com/package/@displaycoffee/alexandria), or [`@displaycoffee/memoria`](https://www.npmjs.com/package/@displaycoffee/memoria)), which forwards these files, so they only need one package.

### Structure

- **src/_core/styles** - Sass functions and mixins.
- **src/_core/scripts** - React hooks, utility functions, and the token helpers. The TypeScript files ship as source, so the project's bundler compiles them.
- **build** - `tokens-generate` and the Vite helpers, which run in Node during dev and builds.

### Install

```
npm install --save-dev @displaycoffee/common sass
```

The hooks need `react` and `react-dom` 19. Router and framework hooks (TanStack Router, Next.js, Astro) live in the kits' own `hooks`, alongside these.

### Setup

Sass files are loaded with `pkg:` URLs, which read the package's `exports`. Add Sass's `NodePackageImporter` to the Sass options:

```js
import { NodePackageImporter } from 'sass';

// Vite (or vite.css in an Astro config)
css: {
	preprocessorOptions: {
		scss: {
			importers: [new NodePackageImporter()],
		},
	},
},
```

Next.js resolves `pkg:` URLs without any extra config, but it only compiles TypeScript in `node_modules` for listed packages, so add the package to `transpilePackages` in `next.config.ts`:

```ts
const nextConfig: NextConfig = {
	transpilePackages: ['@displaycoffee/common'],
};
```

### Sass

```scss
@use 'pkg:@displaycoffee/common/functions';
@use 'pkg:@displaycoffee/common/mixins';

.button {
	@include mixins.flex-layout((flex-flow: row nowrap, align-items: center));
	padding: functions.em(12px);
	@include mixins.respond(768px) {
		padding: functions.em(16px, rem);
	}
}
```

Neither file outputs any CSS on its own, so they're safe to `@use` in any stylesheet.

#### functions

- **em($pixels, $unit: em, $context: 16px)** - Converts pixels to `em`, or `rem` when `$unit` is `rem`.
- **string-replace($string, $search, $replace: '')** - Replaces every match in a string.
- **svg-encode($svg)** - Encodes an SVG string as a `url()` for `background-image`.

#### mixins

- **Layout** - `flex-layout`, `gap-width`, `grid-layout`, `margin-trim`, `position`, `position-fill`, `sizing`.
- **Responsive** - `respond($breakpoint, $rule: 'min-width')` wraps `@content` in a media query. Unitless breakpoints get `px`.
- **Text** - `ellipsis`, `line-clamp`, `text-decoration`, `placeholder`.
- **Images and icons** - `object-fit`, `icon-sizing`.
- **Visuals** - `gradient`, `gradient-stripes`, `scrollbar`.
- **Animation** - `animate-spin`, `animate-loading`, `toggle-content`.
- **Utilities** - `clearfix`, `sr-only`.

See the comments in `_mixins.scss` for arguments and examples.

### Scripts

```ts
import { useFormattedId, useRespond } from '@displaycoffee/common/hooks';
import { utils, utilsBrowser } from '@displaycoffee/common/utils';
import type { UtilsType } from '@displaycoffee/common/utils-types';
```

#### utils

Safe anywhere, including server rendering.

- **getLast(value, delimeter?)** - Last item of an array, or of a string split by `delimeter`.
- **handleize(value)** - Formats a string for HTML classes (e.g. `Page One!` to `page-one`).
- **stripHTML(string)** - Removes HTML tags and newlines. Returns an empty string for `null` / `undefined`.
- **truncate(string, limit)** - Cuts a string to `limit` characters, ending with `...`. Returns an empty string for `null` / `undefined`.

#### utilsBrowser

These use `window` / `document`, so only call them in `useEffect` or event handlers, never during render.

- **isSticky(element, stickyClass)** - Toggles `stickyClass` while the element is stuck. Returns a cleanup function that stops observing.
- **scrollTo(e?, selector?, offset?)** - Smooth scrolls to an element (or the top) and moves focus to it.
- **setAttributes(element, attributes)** - Sets several attributes at once.
- **setAvailableMinHeight(element)** - Sets the element's `min-height` to the viewport space left around it (e.g. so `main` fills the screen between the header and footer), updating when the page or window resizes. Returns a cleanup function that stops watching.

#### hooks

- **useFormattedId()** - `useId()` formatted for HTML ids and `aria-*` attributes (e.g. `R-1`).
- **useRespond(bp, rule = 'min-width')** - Whether a media query matches, updating on change. Renders as `false` on the server, then updates after hydration.

### Tokens

#### tokens-generate

Add it as a script in `package.json` (kit projects run it as `burmecia tokens`, `alexandria tokens`, or `memoria tokens` instead):

```json
"generate:tokens": "tokens-generate"
```

It runs from the project root and expects this layout:

- **src/_core/tokens/*.json** - The token source files.
- **src/_core/styles/_root.scss** - Generated. CSS custom properties on `:root`, including the alternate theme. Only import this once, since it outputs CSS.
- **src/_core/styles/_theme.scss** - Generated. Sass variables that point to the custom properties, safe to `@use` anywhere.
- **src/_core/tokens/theme.json** - Generated. Resolved values grouped by category, for scripts (e.g. `{ "color": { "bg": "#fdfdfd", "bg-dark": "#1a1a1a" } }`).

For a dev server, a plugin can re-run it when token files change. The script's path is exported as `@displaycoffee/common/tokens-generate`:

```js
import { fileURLToPath } from 'url';

const scriptPath = fileURLToPath(import.meta.resolve('@displaycoffee/common/tokens-generate'));
```

#### Token options

- Exclude from `scss` files by adding `"$extensions": { "sass": false }`. The token still goes to `theme.json`.
- Add as a static variable in `scss` files by adding `"$extensions": { "static": true }`. The `breakpoint`, `font`, and `spacing` tokens are static by default, so they stay plain Sass values and are left out of `:root`.
- Customize a value for dark mode by using `"$extensions": { "dark": "#ffffff" }`. This only applies to tokens that end up in `:root`.
- Themes are set with the `setting.theme` tokens. `setting.theme.default` is the theme `$value` is written for (`light` or `dark`). For a dark-first project, set it to `dark` and use `"$extensions": { "light": "#ffffff" }` instead. Set `setting.theme.system` to `false` if only a manual `[data-theme]` toggle should switch themes, not the OS setting.
- Set a value to `false` to leave it unset (`$name: null` in Sass, so declarations using it are skipped). The build fails if another token references an unset token.

#### Helpers

Each helper takes the generated `theme.json` and returns data for the app and build scripts. Every token group is optional, so a project without one gets an empty list (or the default settings).

```ts
import { getFonts } from '@displaycoffee/common/tokens';
import themeJson from '../tokens/theme.json' with { type: 'json' };

export const fonts = getFonts(themeJson);
```

- **getFallbacks(themeJson)** - Fallback `@font-face` details from the `fallback` tokens. Families work the same way as in `getFonts`.
- **getFavicons(themeJson)** - Favicon links and manifest icons from the `favicon` tokens.
- **getFonts(themeJson)** - `@font-face` and preload details from the `font` tokens. Supports local fonts like `local('Courier New')`.
  - **Families:** the first word of a `src` key is its family, and the rest is the variant (`header-bold-italic` is the `header` family). The family's `font.name` token sets its `font-family`, so `body` and `header` work like any other. To add one, e.g. `buttons`, add `font.name.buttons` and `font.src.buttons` (plus `-bold` / `-italic` variants if needed), and a `font.family.buttons` token for Sass. Family names have to be one word. If `font.family.buttons` names a fallback (`{fallback.name.buttons}`), that fallback token has to exist too, or reuse one (`{fallback.name.header}`). Otherwise Style Dictionary stops with a reference error.
  - **Weights:** a three-digit weight at the end of a file name sets its `font-weight`, e.g. `commit-mono-200.woff2` (200) or `commit-mono-200-italic.woff2` (200 italic). The number has to follow a `-` and come right before the extension or `-italic`. Files without one use 700 for `bold` keys (`body-bold`, `header-bold-italic`) and 400 for the rest.
  - **Styles:** keys with `italic` are `font-style: italic`, and the rest are `normal`.
  - **Preloads:** by default, each family's base file is preloaded (`src.body`, `src.buttons`), whatever its weight. Headers are the exception: the non-italic header file whose weight matches `font.weight.header` is preloaded. Local fonts are never preloaded.
  - **Preload tokens:** to choose the files yourself, add `font.preload` tokens named after the `src` keys, set to `true` (use `"$extensions": { "sass": false }` to keep them out of Sass). Once any preload token exists, it replaces the default, so only the files set to `true` are preloaded. Set one to `false` to preload nothing. Only preload files that show up on first render: a preloaded file downloads whether the page uses it or not, while an `@font-face` file only downloads when text uses it.

    ```json
    "preload": {
    	"header": { "$value": true, "$extensions": { "sass": false } },
    	"header-bold": { "$value": true, "$extensions": { "sass": false } },
    	"body": { "$value": true, "$extensions": { "sass": false } }
    }
    ```
  - Body and header fonts with the same `font.name` need different files for each weight and style, or the later `@font-face` rule wins. If headers use the body font, point `font.family.header` at the body's name and leave out the header `src` tokens.
- **getSettings(themeJson)** - Theme settings (`default`, `alternate`, `system`) from the `setting` tokens.

The helpers are plain JavaScript, so Node build scripts can import them directly. Types (`Fallback`, `Favicon`, `Font`, `Settings`, `ThemeMode`) are exported for TypeScript projects.

### Vite helpers

```js
import { cssTarget, tokensWatch } from '@displaycoffee/common/vite';
```

- **tokensWatch()** - A dev-only plugin that re-runs `tokens-generate` whenever a token file in `src/_core/tokens` changes.
- **cssTarget** - CSS build targets for `build.cssTarget`. Vite's defaults with Safari / iOS lowered to 16.3, so Lightning CSS keeps `min-width` / `max-width` media queries instead of rewriting them to range syntax like `(width>=768px)`.
