<h1>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/docs/public/banner-dark.svg">
  <img src="apps/docs/public/banner-light.svg" alt="Okaapi" width="380">
</picture>
</h1>

Okaapi (أوكابي, "okapi") is an open-source, accessibility-first design system, in Arabic and English from the start, for Angular, React, Vue and plain HTML.

[![CI](https://img.shields.io/github/actions/workflow/status/okaapi-ui/okaapi/ci.yml?branch=main&label=CI)](https://github.com/okaapi-ui/okaapi/actions/workflows/ci.yml)
[![WCAG 2.2 A and AA: 38 of 55 supported](https://img.shields.io/badge/WCAG_2.2_A%2FAA-38_of_55_supported-0047cc)](https://okaapi.dev/accessibility/conformance/?utm_source=github&utm_medium=referral)
[![MIT licence](https://img.shields.io/badge/licence-MIT-0047cc)](LICENSE)

**[Read the docs](https://okaapi.dev/?utm_source=github&utm_medium=referral)** ([setup guide](https://okaapi.dev/getting-started/?utm_source=github&utm_medium=referral)): every component live, with the code for your framework.

| Package                                                                                                                                                                                                                                                                                           | What it is                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| [`@okaapi-ui/angular`](packages/angular)<br>[![@okaapi-ui/angular version](https://img.shields.io/npm/v/@okaapi-ui/angular?label=npm)](https://www.npmjs.com/package/@okaapi-ui/angular) ![@okaapi-ui/angular weekly downloads](https://img.shields.io/npm/dw/@okaapi-ui/angular?label=downloads) | Angular 22, on the Angular CDK                 |
| [`@okaapi-ui/react`](packages/react)<br>[![@okaapi-ui/react version](https://img.shields.io/npm/v/@okaapi-ui/react?label=npm)](https://www.npmjs.com/package/@okaapi-ui/react) ![@okaapi-ui/react weekly downloads](https://img.shields.io/npm/dw/@okaapi-ui/react?label=downloads)               | React 19, on React Aria                        |
| [`@okaapi-ui/vue`](packages/vue)<br>[![@okaapi-ui/vue version](https://img.shields.io/npm/v/@okaapi-ui/vue?label=npm)](https://www.npmjs.com/package/@okaapi-ui/vue) ![@okaapi-ui/vue weekly downloads](https://img.shields.io/npm/dw/@okaapi-ui/vue?label=downloads)                             | Vue 3, on Reka UI                              |
| [`@okaapi-ui/css`](packages/css)<br>[![@okaapi-ui/css version](https://img.shields.io/npm/v/@okaapi-ui/css?label=npm)](https://www.npmjs.com/package/@okaapi-ui/css) ![@okaapi-ui/css weekly downloads](https://img.shields.io/npm/dw/@okaapi-ui/css?label=downloads)                             | Plain HTML or any stack: fonts, tokens, styles |
| [`@okaapi-ui/icons`](packages/icons)<br>[![@okaapi-ui/icons version](https://img.shields.io/npm/v/@okaapi-ui/icons?label=npm)](https://www.npmjs.com/package/@okaapi-ui/icons) ![@okaapi-ui/icons weekly downloads](https://img.shields.io/npm/dw/@okaapi-ui/icons?label=downloads)               | Icons; arrows flip in right-to-left text       |

## Accessibility first

Of the 55 WCAG 2.2 criteria at levels A and AA, the components support 38. 10 depend on your app, and 7 do not apply. The [conformance report](https://okaapi.dev/accessibility/conformance/?utm_source=github&utm_medium=referral) goes through them one by one.

| What we support                      | What we don't, yet                        |
| ------------------------------------ | ----------------------------------------- |
| Keyboard                             | Testing with real screen readers          |
| Contrast, in light and dark          | An outside audit                          |
| Zoom, text spacing, small screens    | React and Vue tests in Firefox and WebKit |
| Visible focus that returns           | Keyboard script for plain HTML            |
| Names, roles and states              | Tooltips on touch screens                 |
| Announced errors and messages        | Level AAA, except contrast                |
| Touch targets, and acting on release |                                           |
| Arabic and English, right to left    |                                           |

- **Tested on every push.** CI runs axe (WCAG 2.2 AA and best practice) on every docs page in light and dark, on the component pages in every framework view, and with dialogs, alerts and lists open. Any problem fails the build.
- **Keyboard tested** in Chromium, Firefox and WebKit, left to right and right to left.
- **Tested under pressure.** Every page is loaded with text at 200%, with the WCAG text spacing override and at 320 pixels wide. The main controls are checked in Windows high contrast.
- **Measured contrast.** A unit test reads `ui.css` and fails if any text pair falls under 7:1, or any border or focus ring under 3:1, in either theme.
- **Written down.** Every component page lists its keys and what screen readers hear. The [accessibility statement](https://okaapi.dev/accessibility/?utm_source=github&utm_medium=referral) says how we check, and what is not done yet.

## Components

Every one ships in Angular, React and Vue with the same name, the same options and the same markup, and in plain HTML through `@okaapi-ui/css`.

- **Actions:** button, button group, toggle, toolbar, menu, context menu, command palette
- **Fields:** text field, textarea, number field, phone field, PIN input, search field, chip input, input group, file field, fieldset
- **Choices:** checkbox, radio group, switch, segmented control, select, combobox, slider, rating, calendar, date picker
- **Overlays:** dialog, alert dialog, drawer, bottom sheet, popover, tooltip
- **Navigation:** navigation, breadcrumbs, tabs, pagination, stepper, language switcher
- **Layout:** app shell, card, accordion, divider
- **Labels:** badge, tag, status dot, avatar, avatar group, keyboard key
- **Feedback:** alert, toast, progress, spinner, skeleton, empty state
- **Data:** data table, tree, property list, timeline, stat, meter
- **Charts:** line, bar, area, pie, combo, scatter, heatmap, gauge, radar, funnel, treemap, waterfall, histogram, box plot, candlestick

## How it fits together

- **One source for how it looks.** Every visual decision lives in [`packages/css/ui.css`](packages/css/ui.css). Framework packages write markup and class names only, never styles, so a fix there reaches every framework at once.
- **Behaviour from tested headless libraries.** Keyboard, focus and screen reader behaviour come from the standard headless library of each framework, not from code written again here.
- **The same component in every framework.** Same name, same options, same stories. A component is done when it ships in all of them.

## The look

Every value comes from the Okaapi palette:

- **Colour.** Brand blue `#0059FF` is the primary colour, brand red `#DC4B4B` carries danger, on ink `#0B1020` and paper `#F6F7FB` grounds, with slate `#586087` for secondary text. Product UI needs shades the palette doesn't name. Each one is the brand colour darkened or lightened along its own hue until small text reaches 7:1. Red and blue never meet as large areas.
- **Type.** IBM Plex Sans and IBM Plex Sans Arabic for body text, Archivo Expanded and Alexandria for headlines, IBM Plex Mono for labels. The font files ship in the package (SIL Open Font License). Arabic is never letter-spaced.
- **Light and dark.** Every colour is a `light-dark()` pair. The theme follows the user's system setting; set `data-theme="light"` or `"dark"` on any ancestor to force one.
- **Right to left without a second stylesheet.** All spacing and alignment use logical properties, so `dir="rtl"` is enough.

## Use it

Any stack. **Tailwind is optional:** Okaapi works without it, and nothing installs it for you.

Without Tailwind, one import, then the kit's own `ui-*` classes (`ui-p-4`, `ui-head-md`):

```css
@import '@okaapi-ui/css/ui.css';
```

With Tailwind CSS 4, import the kit after it and the kit's tokens become the Tailwind theme (`p-4`, `bg-primary`, `head-md`):

```css
@import 'tailwindcss';
@import '@okaapi-ui/css/tailwind.css';
```

The framework steps below use Tailwind. Without it, leave out the `pnpm add -D` line and put `@import '@okaapi-ui/css/ui.css';` in place of the two Tailwind imports.

Icons: `<ui-icon>` in Angular and `<Icon>` in React come with those packages. In plain HTML, add `@okaapi-ui/icons` and `@import '@okaapi-ui/icons/icons.css';`, then write `<i class="ui-icon ui-icon-search"></i>`.

Angular:

```shell
pnpm add @okaapi-ui/angular @okaapi-ui/css @angular/cdk
pnpm add -D tailwindcss @tailwindcss/postcss
```

```css
/* styles.css; .postcssrc.json: { "plugins": { "@tailwindcss/postcss": {} } } */
@import 'tailwindcss';
@import '@okaapi-ui/css/tailwind.css';
@import '@angular/cdk/overlay-prebuilt.css';
@import '@angular/cdk/a11y-prebuilt.css';
```

```ts
import { ButtonComponent, SelectComponent, TextFieldComponent } from '@okaapi-ui/angular';
```

React:

```shell
pnpm add @okaapi-ui/react @okaapi-ui/css
pnpm add -D tailwindcss @tailwindcss/vite
```

```css
/* src/index.css; add tailwindcss() from @tailwindcss/vite to the Vite plugins */
@import 'tailwindcss';
@import '@okaapi-ui/css/tailwind.css';
```

```tsx
import './index.css';
import { Button, Select, TextField } from '@okaapi-ui/react';
```

Vue:

```shell
pnpm add @okaapi-ui/vue @okaapi-ui/css vue
```

```ts
import { Button, TextField } from '@okaapi-ui/vue';
```

The Vue package ships every component, on Reka UI where Angular uses the CDK and React uses React Aria.

A client re-brands by overriding `--ui-primary`, `--ui-focus`, `--ui-highlight` and their `--ui-on-*` pairs on `:root`; Tailwind classes and kit components follow. The [theme builder](https://okaapi.dev/foundations/theme/?utm_source=github&utm_medium=referral) makes those values from one brand colour and checks every pair.

## Work on it

Requires Node 22 and pnpm 10.

```shell
pnpm install
pnpm nx serve docs           # the docs site on http://localhost:4200
pnpm nx run-many -t test     # Vitest, including the contrast check
pnpm nx run-many -t lint     # ESLint, including the Angular template accessibility rules
pnpm llms --check            # verify checked-in AI docs match their source pages
pnpm nx build css            # package styles and fonts into dist/packages/css
pnpm nx build angular        # package into dist/packages/angular
pnpm nx build vue            # package into dist/packages/vue
pnpm nx e2e docs             # Playwright on the built docs: axe (WCAG 2.2 AA) on every page,
                             # keyboard checks in Chromium/Firefox/WebKit, screenshots
                             # report: dist/.playwright/report/index.html
pnpm nx e2e docs -- --update-snapshots visual   # accept new screenshots
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org), checked by commitlint on every commit. CI runs lint, unit and browser interaction tests, builds the packages and docs, checks screenshot regressions, and audits accessibility on every push and pull request. It publishes the docs site from `main`.

## Release

Each package (`css`, `angular`, `react`, `icons`, `vue`) is versioned on its own by [Nx Release](https://nx.dev/features/manage-releases), from the conventional commits that touch it (`feat` = minor, `fix` = patch). [`tools/release.mjs`](tools/release.mjs) versions, publishes to npm, then writes the changelog, tags and GitHub releases, so a failed publish leaves nothing pushed.

```shell
pnpm release:dry                                   # see what would happen, for every package
pnpm release:react --dry-run                       # one package
pnpm release:vue --dry-run                          # Vue package
node tools/release.mjs --first-release --specifier=0.1.0 --dry-run
```

The release workflow publishes for real only when its dry run box is unticked. A local release is off until `RELEASE_ENABLED=true` is set. The first release needs `--first-release` and a `--specifier`, because there is no earlier tag to compare with.

## Questions, ideas and bugs

Something broken? [Open an issue](https://github.com/okaapi-ui/okaapi/issues). Questions or ideas? [Discussions](https://github.com/orgs/okaapi-ui/discussions).

## Licence

Code: [MIT](LICENSE). Fonts: SIL Open Font License; flags: Twemoji, CC-BY 4.0; see [`packages/css/fonts/licenses`](packages/css/fonts/licenses).
