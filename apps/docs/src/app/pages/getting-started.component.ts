import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AlertComponent } from '@okaapi-ui/angular';
import { CodeBlockComponent } from '../shared/code-block.component';
import {
  DocsSettings,
  FRAMEWORKS,
  type Framework,
} from '../shared/docs-settings';
import { PageComponent } from '../shared/page.component';

/** The setup guide: numbered steps, each one required, for the reader's framework. */
@Component({
  selector: 'app-getting-started',
  imports: [PageComponent, CodeBlockComponent, RouterLink, AlertComponent],
  template: `
    <app-page
      title="Getting started"
      lead="Follow every step, in order, and skip none: each one is required. The steps and the code follow the framework picked at the top of the page."
    >
      <p class="doc-note">
        Setting up for <strong>{{ frameworkLabel() }}</strong>. Using another
        framework? Pick it at the top first.
      </p>

      <section
        class="doc-section doc-framework-guides"
        aria-labelledby="gs-guides"
      >
        <h2 class="ui-heading doc-h2" id="gs-guides">Framework guides</h2>
        <div class="doc-framework-guides__grid">
          <button
            type="button"
            class="doc-framework-guide"
            [class.doc-framework-guide--active]="
              settings.framework() === 'angular'
            "
            [attr.aria-pressed]="settings.framework() === 'angular'"
            (click)="selectFramework('angular')"
          >
            <span class="doc-framework-guide__name">Angular</span>
            <span class="doc-framework-guide__copy">Components and setup</span>
          </button>
          <button
            type="button"
            class="doc-framework-guide"
            [class.doc-framework-guide--active]="
              settings.framework() === 'react'
            "
            [attr.aria-pressed]="settings.framework() === 'react'"
            (click)="selectFramework('react')"
          >
            <span class="doc-framework-guide__name">React</span>
            <span class="doc-framework-guide__copy">Components and setup</span>
          </button>
          <button
            type="button"
            class="doc-framework-guide"
            [class.doc-framework-guide--active]="settings.framework() === 'vue'"
            [attr.aria-pressed]="settings.framework() === 'vue'"
            (click)="selectFramework('vue')"
          >
            <span class="doc-framework-guide__name">Vue</span>
            <span class="doc-framework-guide__copy">Components and setup</span>
          </button>
        </div>
      </section>

      @if (settings.framework() !== 'vue') {
        <ui-alert title="Tailwind is optional">
          Okaapi works without Tailwind, and nothing installs it for you. To
          skip it, leave out the <code>pnpm add -D</code> line in step 2, and in
          step 3 put <code>&#64;import '&#64;okaapi-ui/css/ui.css';</code> in
          place of the two Tailwind lines and skip the build file. Space and
          type then come from the kit's <code>ui-</code> classes:
          <code>ui-p-4</code>, <code>ui-head-md</code>.
        </ui-alert>
      }

      <section class="doc-section">
        <h2 class="ui-heading doc-h2" id="gs-requirements">
          Step 1. Check the requirements
        </h2>
        <p>
          Every line must be true before you install. Older versions are not
          supported.
        </p>
        <div
          class="ui-table-wrap"
          tabindex="0"
          role="region"
          aria-labelledby="gs-requirements"
        >
          <table class="ui-table">
            <thead>
              <tr>
                <th scope="col">What</th>
                <th scope="col">Minimum</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Node.js</th>
                <td>22</td>
              </tr>
              @switch (settings.framework()) {
                @case ('angular') {
                  <tr>
                    <th scope="row">Angular (core, common, forms, router)</th>
                    <td>22.2</td>
                  </tr>
                  <tr>
                    <th scope="row">Angular CDK</th>
                    <td>22.2, the same major version as Angular</td>
                  </tr>
                  <tr>
                    <th scope="row">RxJS</th>
                    <td>7.8</td>
                  </tr>
                }
                @case ('react') {
                  <tr>
                    <th scope="row">React and React DOM</th>
                    <td>19</td>
                  </tr>
                }
                @case ('vue') {
                  <tr>
                    <th scope="row">Vue</th>
                    <td>3.5</td>
                  </tr>
                }
                @case ('html') {
                  <tr>
                    <th scope="row">Build</th>
                    <td>
                      A bundler that resolves CSS imports from node_modules
                      (Vite, webpack, Angular CLI), or a server that serves the
                      package folder as it is
                    </td>
                  </tr>
                }
              }
              @if (settings.framework() !== 'vue') {
                <tr>
                  <th scope="row">Tailwind CSS (optional)</th>
                  <td>4.1, only if you use it</td>
                </tr>
              }
              <tr>
                <th scope="row">Browsers</th>
                <td>Chrome and Edge 123, Firefox 128, Safari 17.5</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="doc-section">
        <h2 class="ui-heading doc-h2">Step 2. Install the packages</h2>
        <app-code-block [code]="install" caption="Terminal" />
        <ul class="doc-list">
          <li>
            With Tailwind, it runs under the kit: its classes read the kit's
            tokens, so
            <code>p-4</code>, <code>bg-primary</code> and
            <code>rounded-xl</code> are the kit's own space, colour and radius.
          </li>
          <li>
            Install <code>&#64;okaapi-ui/css</code> yourself, even though the
            framework package depends on it. With pnpm, a package you did not
            add is not visible to your own imports, and step 3 imports it.
          </li>
          <li>
            Each <code>&#64;okaapi-ui/*</code> package has its own version. When
            you update a framework package, update
            <code>&#64;okaapi-ui/css</code> with it, so your direct css install
            matches the version the framework package depends on.
          </li>
          @if (settings.framework() === 'angular') {
            <li>
              <code>&#64;angular/cdk</code> must have the same major version as
              <code>&#64;angular/core</code>.
            </li>
          }
        </ul>
      </section>

      <section class="doc-section">
        <h2 class="ui-heading doc-h2">Step 3. Load the stylesheet once</h2>
        @if (settings.framework() === 'vue') {
          <p>
            The kit's <code>ui.css</code> loads the fonts and every component
            style. Load it once, globally.
          </p>
        } @else {
          <p>
            Tailwind first, then the kit's <code>tailwind.css</code>: it loads
            the fonts and every component style, and makes the kit's tokens
            Tailwind's theme. Load them once, globally.
          </p>
        }
        <app-code-block [code]="styles" />
        @if (settings.framework() !== 'vue') {
          <app-code-block [code]="build" />
        }
        <ul class="doc-list">
          @switch (settings.framework()) {
            @case ('angular') {
              <li>
                Put it in the global stylesheet listed under
                <code>styles</code> in <code>angular.json</code> (or
                <code>project.json</code>). Never in a component's
                <code>styles</code> or <code>styleUrl</code>.
              </li>
              <li>
                The CDK overlay stylesheet is required: select, combobox, menu,
                popover and tooltip float on it.
              </li>
              <li>
                The CDK a11y stylesheet is required: it hides the text that
                toasts and dialogs announce to screen readers. Without it that
                text sits at the bottom of the page and adds a scrollbar.
              </li>
            }
            @case ('react') {
              <li>
                Import it in the entry file only (<code>main.tsx</code>, or the
                root <code>app/layout.tsx</code> in Next.js), above every other
                CSS import.
              </li>
            }
            @case ('vue') {
              <li>
                Import the global stylesheet once in <code>main.ts</code>; Vue
                needs no other stylesheet.
              </li>
            }
            @case ('html') {
              <li>
                The fonts load from <code>./fonts/</code> next to the kit's CSS
                files. If you copy them, copy the <code>fonts</code> folder
                beside it, or the text falls back to the system font.
              </li>
            }
          }
          <li>
            @if (settings.framework() !== 'vue') {
              Extend the theme in your own <code>&#64;theme</code> block after
              the import;
            }
            Override a token on <code>:root</code> to re-brand.
          </li>
          <li>
            Write your own CSS inside <code>&#64;layer base</code> or
            <code>&#64;layer components</code>, or a plain rule on an element
            (<code>a</code>, <code>button</code>) beats the kit's classes.
          </li>
          <li>
            @if (settings.framework() === 'vue') {
              Space and type come from the kit's <code>ui-</code> classes:
            } @else {
              Without Tailwind, load <code>ui.css</code> on its own and use the
              kit's <code>ui-</code> classes:
            }
            <code>ui-p-4</code>, <code>ui-head-md</code>.
          </li>
        </ul>
      </section>

      <section class="doc-section">
        <h2 class="ui-heading doc-h2">
          Step 4. Set the language and direction
        </h2>
        <p>
          <code>lang</code> and <code>dir</code> on <code>&lt;html&gt;</code>
          are required. Fonts, spacing and keyboard direction all read them.
          When the reader switches language, change both together.
        </p>
        <app-code-block [text]="htmlTag" caption="index.html" />
        @if (settings.framework() === 'react') {
          <p>
            For Arabic, also wrap the app in React Aria's
            <code>I18nProvider</code>, so arrow keys in tabs, menus and lists
            follow the direction. It needs <code>react-aria-components</code> as
            your own dependency.
          </p>
          <app-code-block [text]="i18n" caption="React" />
        }
        @if (settings.framework() === 'vue') {
          <p>
            The components read both on their own and follow a change. With
            <code>lang="ar-EG"</code> dates and numbers use Arabic digits; with
            <code>lang="ar"</code> Western ones. For a part of the page in
            another language, or a right-to-left page rendered on the server,
            wrap it in <code>ConfigProvider</code> from <code>reka-ui</code>.
          </p>
        }
        @if (settings.framework() !== 'html') {
          <p>
            The components also say words of their own: close buttons,
            announcements, pagination, empty lists. Give them Arabic in one
            place, and switch it with the language.
          </p>
          <app-code-block [code]="uiLabels" />
        }
      </section>

      <section class="doc-section">
        <h2 class="ui-heading doc-h2">Step 5. Add the app-wide parts</h2>
        @switch (settings.framework()) {
          @case ('angular') {
            <p>
              Nothing to provide: <code>UiDialog</code>,
              <code>UiAlertDialog</code> and <code>UiToast</code> are provided
              in root, so inject them where you need them.
            </p>
          }
          @case ('react') {
            <p>
              Using toasts? Wrap the app in <code>ToastProvider</code>, or
              <code>useToast()</code> throws.
              <code>useAlertDialog()</code> needs no provider: render the
              <code>dialog</code> it returns.
            </p>
          }
          @case ('vue') {
            <p>
              Wrap the app in <code>&lt;ToastProvider&gt;</code> if you use
              toasts (<code>useToast()</code> throws without it).
              <code>useAlertDialog()</code> needs no provider: render the
              <code>dialog</code> it returns with
              <code>&lt;component :is="dialog" /&gt;</code>.
            </p>
          }
          @case ('html') {
            <p>
              The CSS package ships no JavaScript. Behaviour is yours to write:
              each component page lists the elements and attributes it needs.
              Open dialogs with <code>showModal()</code>, never
              <code>show()</code>.
            </p>
          }
        }
        <app-code-block [code]="appWide" />
      </section>

      <section class="doc-section">
        <h2 class="ui-heading doc-h2">Step 6. Use a component</h2>
        <app-code-block [code]="first" />
        <p>
          Every component page shows each option live, with the code for your
          framework. Start with the
          <a routerLink="/components/button">button</a>.
        </p>
      </section>

      @if (settings.framework() === 'vue') {
        <section class="doc-section">
          <h2 class="ui-heading doc-h2">How the Vue API reads</h2>
          <ul class="doc-list">
            <li>
              The names, options and markup are the same as in the other
              frameworks.
            </li>
            <li>
              The value is <code>v-model</code>; a second value has its own,
              such as <code>v-model:open</code>, <code>v-model:page</code> or
              <code>v-model:selected</code>.
            </li>
            <li>
              What happens is an event: <code>&#64;dismiss</code>,
              <code>&#64;remove</code>, <code>&#64;run</code>.
            </li>
            <li>
              Content goes in slots: <code>#actions</code>,
              <code>#trigger</code>, a tab's panel in the slot named after its
              id.
            </li>
          </ul>
        </section>
      }

      @if (settings.framework() !== 'html') {
        <section class="doc-section">
          <h2 class="ui-heading doc-h2">
            With
            {{
              settings.framework() === 'react'
                ? 'Next.js'
                : settings.framework() === 'vue'
                  ? 'Nuxt'
                  : 'server rendering'
            }}
          </h2>
          @switch (settings.framework()) {
            @case ('angular') {
              <p>
                The components render on the server and hydrate in the browser.
                Nothing is needed beyond Angular's own setup. Code of yours that
                reads the page goes through <code>DOCUMENT</code> or
                <code>afterNextRender</code>.
              </p>
            }
            @case ('react') {
              <p>
                The components are client components and render on the server.
                Import the stylesheet in the root layout, and put the providers
                in a client component of your own.
              </p>
            }
            @case ('vue') {
              <p>
                The components render on the server. List the stylesheet in the
                config, set the language and direction there, and provide the
                words in <code>app.vue</code>.
              </p>
            }
          }
          <app-code-block [code]="server" />
        </section>
      }

      <section class="doc-section">
        <h2 class="ui-heading doc-h2">Step 7. Check that it works</h2>
        <p>
          Run the app and check each line. Stop at the first one that fails and
          find it in the table below.
        </p>
        <ol class="doc-list">
          <li>
            The text is in IBM Plex Sans (DevTools, Computed, Rendered fonts).
          </li>
          <li>The primary button is Okaapi blue with white text.</li>
          <li>Pressing Tab to the button shows a focus ring around it.</li>
          <li>
            <code>data-theme="dark"</code> on <code>&lt;html&gt;</code> turns
            the page dark.
          </li>
          <li>
            <code>dir="rtl"</code> on <code>&lt;html&gt;</code> mirrors the
            layout.
          </li>
          @if (
            settings.framework() === 'angular' ||
            settings.framework() === 'react'
          ) {
            <li>An open select shows its list right under the field.</li>
          }
        </ol>
      </section>

      <section class="doc-section">
        <h2 class="ui-heading doc-h2" id="gs-fix">When a check fails</h2>
        <div
          class="ui-table-wrap"
          tabindex="0"
          role="region"
          aria-labelledby="gs-fix"
        >
          <table class="ui-table">
            <thead>
              <tr>
                <th scope="col">What you see</th>
                <th scope="col">Cause and fix</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">No styles at all</th>
                <td>
                  <code>{{
                    settings.framework() === 'vue' ? 'ui.css' : 'tailwind.css'
                  }}</code>
                  is not loaded. Redo step 3; with pnpm, check that step 2 added
                  <code>&#64;okaapi-ui/css</code>.
                </td>
              </tr>
              @if (settings.framework() !== 'vue') {
                <tr>
                  <th scope="row">
                    Kit components look right, Tailwind classes do nothing
                  </th>
                  <td>
                    Tailwind is not running: the build file in step 3 is
                    missing, or <code>&#64;import 'tailwindcss'</code> is not
                    the first line.
                  </td>
                </tr>
              }
              <tr>
                <th scope="row">System font instead of Plex</th>
                <td>
                  The font files return 404 (Network tab, filter
                  <code>woff2</code>). Keep <code>fonts</code> next to
                  <code>ui.css</code>.
                </td>
              </tr>
              <tr>
                <th scope="row">Components look wrong in places</th>
                <td>
                  Your own CSS sits outside a layer, or overrides a
                  <code>.ui-*</code> class. Put it in
                  <code>&#64;layer components</code>, and restyle through tokens
                  or Tailwind classes only.
                </td>
              </tr>
              @if (settings.framework() === 'angular') {
                <tr>
                  <th scope="row">
                    Text at the bottom of the page, or a scrollbar, after a
                    toast
                  </th>
                  <td>
                    <code>&#64;angular/cdk/a11y-prebuilt.css</code> is missing
                    from the global stylesheet (step 3).
                  </td>
                </tr>
              }
              @if (settings.framework() === 'angular') {
                <tr>
                  <th scope="row">
                    A select list shows at the bottom of the page
                  </th>
                  <td>
                    <code>&#64;angular/cdk/overlay-prebuilt.css</code> is
                    missing from the global stylesheet (step 3).
                  </td>
                </tr>
              }
              @if (settings.framework() === 'react') {
                <tr>
                  <th scope="row">
                    "useToast() needs a &lt;ToastProvider&gt;"
                  </th>
                  <td>Wrap the app in <code>ToastProvider</code> (step 5).</td>
                </tr>
                <tr>
                  <th scope="row">Arrow keys go the wrong way in Arabic</th>
                  <td>Add <code>I18nProvider locale="ar"</code> (step 4).</td>
                </tr>
              }
              <tr>
                <th scope="row">Arabic shows in the Latin font</th>
                <td><code>lang="ar"</code> is missing (step 4).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="doc-section">
        <h2 class="ui-heading doc-h2">Rules</h2>
        <ul class="doc-list">
          <li>
            Restyle only through the <code>--ui-*</code> tokens and Tailwind
            classes.
            @switch (settings.framework()) {
              @case ('angular') {
                Never override a <code>.ui-*</code> class or the Angular CDK's
                <code>cdk-*</code> classes: they change without notice.
              }
              @case ('react') {
                Never override a <code>.ui-*</code> class or style React Aria's
                <code>data-*</code> attributes: they change without notice.
              }
              @default {
                Never override a <code>.ui-*</code> class: it changes without
                notice.
              }
            }
          </li>
          <li>
            Never copy the kit's CSS into your project. Update the package
            instead, so fixes reach you.
          </li>
          <li>Never let colour carry meaning alone: an error also has text.</li>
          <li>
            In an Arabic app, give the components Arabic words with
            <code>arabicLabels</code> (step 4), and write your own labels in
            Arabic too.
          </li>
        </ul>
      </section>

      <section class="doc-section">
        <h2 class="ui-heading doc-h2">Re-brand for a client</h2>
        <p>
          Override the primary colours after the stylesheet. The "on" colour
          must reach 7:1 against its ground, and the focus colour 3:1 against
          the page, in both themes.
        </p>
        <app-code-block [text]="rebrand" caption="CSS" />
      </section>
    </app-page>
  `,
})
export class GettingStartedComponent {
  protected readonly settings = inject(DocsSettings);
  protected readonly frameworkLabel = computed(
    () => FRAMEWORKS.find((f) => f.id === this.settings.framework())?.label,
  );

  protected selectFramework(framework: Framework): void {
    this.settings.framework.set(framework);
  }

  protected readonly install = {
    angular:
      'pnpm add @okaapi-ui/angular @okaapi-ui/css @angular/cdk@^22.2.0\npnpm add -D tailwindcss @tailwindcss/postcss',
    react:
      'pnpm add @okaapi-ui/react @okaapi-ui/css\npnpm add -D tailwindcss @tailwindcss/vite',
    vue: 'pnpm add @okaapi-ui/vue @okaapi-ui/css vue',
    html: 'pnpm add @okaapi-ui/css @okaapi-ui/icons\npnpm add -D tailwindcss @tailwindcss/cli',
  };

  protected readonly styles = {
    angular: `/* src/styles.css: the global stylesheet, first lines */
@import 'tailwindcss';
@import '@okaapi-ui/css/tailwind.css';
@import '@angular/cdk/overlay-prebuilt.css';
@import '@angular/cdk/a11y-prebuilt.css';

/* your own theme and styles below */`,
    react: `/* src/index.css, imported once in main.tsx */
@import 'tailwindcss';
@import '@okaapi-ui/css/tailwind.css';

/* your own theme and styles below */`,
    vue: `/* src/main.css: the global stylesheet */
@import '@okaapi-ui/css/ui.css';`,
    html: `/* src/app.css */
@import 'tailwindcss';
@import '@okaapi-ui/css/tailwind.css';
@import '@okaapi-ui/icons/icons.css'; /* <i class="ui-icon ui-icon-x"> in the markup */

/* your own theme and styles below */`,
  };

  /** Where Tailwind runs: PostCSS for the Angular CLI, the Vite plugin for React, the CLI for plain HTML. */
  protected readonly build = {
    angular: `// .postcssrc.json, next to angular.json
{
  "plugins": {
    "@tailwindcss/postcss": {}
  }
}`,
    react: `// vite.config.ts
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});`,
    html: `# builds dist/app.css; link it in every page
npx @tailwindcss/cli -i src/app.css -o dist/app.css --watch`,
  };

  protected readonly htmlTag = `<!-- English -->
<html lang="en" dir="ltr">

<!-- Arabic -->
<html lang="ar" dir="rtl">`;

  protected readonly i18n = `import { I18nProvider } from 'react-aria-components';

<I18nProvider locale="ar">
  <App />
</I18nProvider>`;

  protected readonly uiLabels = {
    angular: `// app.config.ts: lang() is your language signal
import { computed } from '@angular/core';
import { arabicLabels, englishLabels, provideUiLabels } from '@okaapi-ui/angular';

providers: [
  provideUiLabels(computed(() => (lang() === 'ar' ? arabicLabels : englishLabels))),
]`,
    react: `import { arabicLabels, englishLabels, UiLabelsProvider } from '@okaapi-ui/react';

<UiLabelsProvider labels={lang === 'ar' ? arabicLabels : englishLabels}>
  <App />
</UiLabelsProvider>`,
    vue: `// App.vue, in <script setup>: lang is your language ref
import { computed } from 'vue';
import { arabicLabels, englishLabels, provideUiLabels } from '@okaapi-ui/vue';

provideUiLabels(computed(() => (lang.value === 'ar' ? arabicLabels : englishLabels)));`,
  };

  protected readonly appWide = {
    angular: `// Nothing to set up: inject the services where you need them.
import { inject } from '@angular/core';
import { UiToast } from '@okaapi-ui/angular';

private readonly toast = inject(UiToast);`,
    react: `// main.tsx
import { ToastProvider } from '@okaapi-ui/react';

createRoot(root).render(
  <ToastProvider>
    <App />
  </ToastProvider>,
);`,
    html: `<button class="ui-button ui-button--primary ui-button--md" type="button"
  onclick="document.getElementById('edit').showModal()">Edit</button>
<dialog class="ui-dialog" closedby="any" id="edit" aria-labelledby="edit-title">…</dialog>`,
  };

  protected readonly server = {
    angular: `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig: ApplicationConfig = {
  providers: [provideClientHydration(withEventReplay())],
};`,
    react: `// app/layout.tsx
import '@okaapi-ui/css/ui.css';
import type { ReactNode } from 'react';
import { Providers } from './providers';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

// app/providers.tsx
'use client';

import { arabicLabels, ToastProvider, UiLabelsProvider } from '@okaapi-ui/react';
import type { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <UiLabelsProvider labels={arabicLabels}>
      <ToastProvider>{children}</ToastProvider>
    </UiLabelsProvider>
  );
}`,
    vue: `// nuxt.config.ts
export default defineNuxtConfig({
  css: ['@okaapi-ui/css/ui.css'],
  app: { head: { htmlAttrs: { lang: 'ar', dir: 'rtl' } } },
});

// app/app.vue
<script setup lang="ts">
import { arabicLabels, provideUiLabels, ToastProvider } from '@okaapi-ui/vue';

provideUiLabels(arabicLabels);
</script>

<template>
  <ToastProvider>
    <NuxtPage />
  </ToastProvider>
</template>`,
  };

  protected readonly first = {
    react: `import { Button } from '@okaapi-ui/react';

export function SaveBar() {
  return <Button>Save</Button>;
}`,
    angular: `import { Component } from '@angular/core';
import { ButtonComponent } from '@okaapi-ui/angular';

@Component({
  selector: 'app-save-bar',
  imports: [ButtonComponent],
  template: \`<button ui-button>Save</button>\`,
})
export class SaveBarComponent {}`,
    vue: `<script setup lang="ts">
import { Button } from '@okaapi-ui/vue';
</script>

<template>
  <Button>Save</Button>
</template>`,
    html: `<button class="ui-button ui-button--primary ui-button--md">Save</button>`,
  };

  protected readonly rebrand = `:root {
  --ui-primary: light-dark(#0f5132, #6ee7b7);
  --ui-on-primary: light-dark(#ffffff, #0b1020);
  --ui-focus: light-dark(#0f5132, #6ee7b7);
  --ui-highlight: light-dark(#d1fae5, #064e3b);
  --ui-on-highlight: light-dark(#0b1020, #f6f7fb);
}`;
}
