<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/okaapi-ui/okaapi/main/apps/docs/public/banner-dark.svg">
  <img src="https://raw.githubusercontent.com/okaapi-ui/okaapi/main/apps/docs/public/banner-light.svg" alt="Okaapi" width="380">
</picture>

# @okaapi-ui/react

Accessible React 19 components in the Okaapi design system, right to left ready: 76 components, from button, text field and date picker to data table, dialog and app shell. Built on React Aria; styles come from [`@okaapi-ui/css`](../css). See [every component](https://okaapi.dev/?utm_source=npm&utm_medium=referral) with its code.

Accessibility comes first: tested on every push, with the keys and what screen readers hear on every component page. See the [accessibility statement](https://okaapi.dev/accessibility/?utm_source=npm&utm_medium=referral).

```shell
pnpm add @okaapi-ui/react @okaapi-ui/css
pnpm add -D tailwindcss @tailwindcss/vite
```

```css
/* src/index.css, imported once in main.tsx; add tailwindcss() from @tailwindcss/vite to the Vite plugins */
@import 'tailwindcss';
@import '@okaapi-ui/css/tailwind.css';
```

```tsx
import { Button, Dialog, Select, TextField, useAlertDialog } from '@okaapi-ui/react';
```

Works with React Server Components: the files that need the browser start with `'use client'`.

### Forms

The React controls stay independent of form libraries. Native fields accept the usual input props; for compound controls, React Hook Form's `Controller` maps the field value, change/blur handlers, name, and focus ref. Install React Hook Form in your app:

```shell
pnpm add react-hook-form
```

```tsx
import { Controller, useForm } from 'react-hook-form';
import { Select, TextField } from '@okaapi-ui/react';

type Checkout = { email: string; city: string };

function CheckoutForm() {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Checkout>();

  return (
    <form onSubmit={handleSubmit((values) => console.log(values))}>
      <TextField label="Email" {...register('email', { required: 'Email is required' })} error={errors.email?.message} />
      <Controller
        name="city"
        control={control}
        rules={{ required: 'Choose a city' }}
        render={({ field, fieldState }) => (
          <Select
            label="City"
            options={[
              { value: 'cai', label: 'Cairo' },
              { value: 'alx', label: 'Alexandria' },
            ]}
            value={field.value || null}
            onChange={field.onChange}
            onBlur={field.onBlur}
            name={field.name}
            ref={field.ref}
            error={fieldState.error?.message}
          />
        )}
      />
      <button type="submit">Continue</button>
    </form>
  );
}
```

Validation rules and translated messages belong to the application. Controlled components expose `onBlur` and a ref to their focusable element for touched-state and focus-on-error behavior.

[Docs](https://okaapi.dev/?utm_source=npm&utm_medium=referral) · [Source](https://github.com/okaapi-ui/okaapi). MIT licence.
