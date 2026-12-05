<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/okaapi-ui/okaapi/main/apps/docs/public/banner-dark.svg">
  <img src="https://raw.githubusercontent.com/okaapi-ui/okaapi/main/apps/docs/public/banner-light.svg" alt="Okaapi" width="380">
</picture>

# @okaapi-ui/vue

Accessible Vue 3.5 components for the Okaapi design system, right to left ready: the same 76 components, names and options as `@okaapi-ui/angular` and `@okaapi-ui/react`, styled by [`@okaapi-ui/css`](../css). Overlays, menus, dates and trees run on [Reka UI](https://reka-ui.com).

Accessibility comes first: tested on every push, with the keys and what screen readers hear on every component page. See the [accessibility statement](https://okaapi.dev/accessibility/?utm_source=npm&utm_medium=referral).

```shell
pnpm add @okaapi-ui/vue @okaapi-ui/css vue
```

Import the design-system stylesheet once in the app:

```css
@import '@okaapi-ui/css/ui.css';
```

```vue
<script setup lang="ts">
import { Button, TextField } from '@okaapi-ui/vue';
import { ref } from 'vue';

const email = ref('');
</script>

<template>
  <form>
    <TextField v-model="email" label="Email" type="email" required />
    <Button type="submit">Continue</Button>
  </form>
</template>
```

Values bind with `v-model` (and `v-model:open`, `v-model:page`, `v-model:selected` for a second value), callbacks are events (`@dismiss`, `@run`), and content goes in slots (`#actions`, `#trigger`). Wrap the app in `<ToastProvider>` to use `useToast()`; `useAlertDialog()` gives `alert()` and `confirm()` as promises. Set `dir` and `lang` on `<html>`: direction, arrow keys, dates and numbers follow them, live. For a part of the page in another language, wrap it in Reka's `ConfigProvider`.

Every component, with live examples and its Vue code: [okaapi.dev](https://okaapi.dev/?utm_source=npm&utm_medium=referral).

[Docs and source](https://github.com/okaapi-ui/okaapi). MIT licence.
