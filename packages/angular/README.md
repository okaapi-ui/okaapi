<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/okaapi-ui/okaapi/main/apps/docs/public/banner-dark.svg">
  <img src="https://raw.githubusercontent.com/okaapi-ui/okaapi/main/apps/docs/public/banner-light.svg" alt="Okaapi" width="380">
</picture>

# @okaapi-ui/angular

Accessible Angular 22 components in the Okaapi design system, right to left ready: 76 components, from button, text field and date picker to data table, dialog and app shell. Built on signals and the Angular CDK; styles come from [`@okaapi-ui/css`](../css). See [every component](https://okaapi.dev/?utm_source=npm&utm_medium=referral) with its code.

Accessibility comes first: tested on every push, with the keys and what screen readers hear on every component page. See the [accessibility statement](https://okaapi.dev/accessibility/?utm_source=npm&utm_medium=referral).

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
import { BadgeComponent, ButtonComponent, CardComponent, DialogComponent, SelectComponent, TextareaComponent, TextFieldComponent, UiAlertDialog, UiDialog } from '@okaapi-ui/angular';
```

### Forms

Form controls support Angular Reactive Forms and `ngModel` through `ControlValueAccessor`, and Angular 22 Signal Forms through the same component API:

```ts
import { Component, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { CheckboxComponent, TextFieldComponent } from '@okaapi-ui/angular';

@Component({
  imports: [FormField, TextFieldComponent, CheckboxComponent],
  template: `
    <ui-text-field label="Email" [formField]="profileForm.email" [error]="profileForm.email().touched() && profileForm.email().invalid() ? profileForm.email().errors()[0]?.message : undefined" />
    <ui-checkbox label="Accept terms" [formField]="profileForm.accepted" />
  `,
})
export class ProfileForm {
  readonly model = signal({ email: '', accepted: false });
  readonly profileForm = form(this.model, (path) => {
    required(path.email, { message: 'Email is required' });
  });
}
```

The application owns validation rules and translated messages; pass the resulting message to the component's `error` input. Existing `formControlName`, `[formControl]`, and `ngModel` usage remains supported.

[Source and docs](https://github.com/okaapi-ui/okaapi). MIT licence.
