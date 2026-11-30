import type { Framework } from './docs-settings';

/** Another library that a component works with, and the whole component that joins them. */
export interface WorksWith {
  name: string;
  /** Its own documentation. */
  url: string;
  /** What to install; nothing when it comes with the framework. */
  install?: string;
  code: string;
}

/** A field: how each framework writes it, and what makes it valid. */
interface Field {
  /** The kit's name: TextField. */
  name: string;
  tag: string;
  label: string;
  /** The key of its value in the form. */
  key: string;
  type: string;
  empty: string;
  message?: string;
  /** Attributes the same in every framework: type="email". */
  attrs?: string;
  options?: { name: string; code: string };
  /** A native element underneath, which React Hook Form registers by itself. */
  native?: boolean;
  /** Vue: the type of the v-model when it is not `type`. */
  vue?: string;
}

const CITIES = {
  name: 'cities',
  code: `const cities = [
  { value: 'cai', label: 'Cairo' },
  { value: 'alx', label: 'Alexandria' },
];
`,
};
const SPEEDS = {
  name: 'speeds',
  code: `const speeds = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
];
`,
};

const FIELDS: Record<string, Field> = {
  'text-field': {
    name: 'TextField',
    tag: 'ui-text-field',
    label: 'Work email',
    key: 'email',
    type: 'string',
    empty: "''",
    message: 'Email is required',
    attrs: 'type="email"',
    native: true,
  },
  textarea: {
    name: 'Textarea',
    tag: 'ui-textarea',
    label: 'Notes',
    key: 'notes',
    type: 'string',
    empty: "''",
    message: 'Notes are required',
    native: true,
  },
  checkbox: {
    name: 'Checkbox',
    tag: 'ui-checkbox',
    label: 'I accept the terms',
    key: 'accepted',
    type: 'boolean',
    empty: 'false',
    message: 'Accept the terms',
    native: true,
  },
  switch: {
    name: 'Switch',
    tag: 'ui-switch',
    label: 'Email me offers',
    key: 'offers',
    type: 'boolean',
    empty: 'false',
    native: true,
  },
  select: {
    name: 'Select',
    tag: 'ui-select',
    label: 'City',
    key: 'city',
    type: 'string | null',
    empty: 'null',
    message: 'Choose a city',
    options: CITIES,
  },
  combobox: {
    name: 'Combobox',
    tag: 'ui-combobox',
    label: 'City',
    key: 'city',
    type: 'string | null',
    empty: 'null',
    message: 'Choose a city',
    options: CITIES,
  },
  'radio-group': {
    name: 'RadioGroup',
    tag: 'ui-radio-group',
    label: 'Delivery',
    key: 'speed',
    type: 'string | null',
    empty: 'null',
    message: 'Choose a delivery',
    options: SPEEDS,
    vue: 'string',
  },
  'date-picker': {
    name: 'DatePicker',
    tag: 'ui-date-picker',
    label: 'Delivery day',
    key: 'day',
    type: 'string | null',
    empty: 'null',
    message: 'Choose a day',
  },
};

/** The attributes of a tag, one on a line. */
const lines = (indent: string, attrs: (string | false | undefined)[]) =>
  attrs
    .filter(Boolean)
    .map((a) => `${indent}${a}`)
    .join('\n');
const component = (f: Field) => `${f.name}Component`;
const Form = (f: Field) => `${f.name}Form`;

const signalForms = (f: Field): WorksWith => ({
  name: 'Signal Forms',
  url: 'https://angular.dev/guide/forms/signals/overview',
  code: `import { Component, signal } from '@angular/core';
import { FormField, form${f.message ? ', required' : ''} } from '@angular/forms/signals';
import { ${component(f)} } from '@okaapi-ui/angular';

@Component({
  selector: 'app-${f.tag.slice(3)}-form',
  imports: [FormField, ${component(f)}],
  template: \`
    <${f.tag}
${lines('      ', [
  `label="${f.label}"`,
  f.attrs,
  f.options && `[options]="${f.options.name}"`,
  `[formField]="fields.${f.key}"`,
  f.message &&
    `[error]="fields.${f.key}().touched() ? fields.${f.key}().errors()[0]?.message : undefined"`,
])}
    />
  \`,
})
export class ${Form(f)} {
${f.options ? `  protected readonly ${f.options.name} = ${f.options.code.slice(f.options.code.indexOf('[')).trim().replace(/\n/g, '\n  ')}\n` : ''}  readonly model = signal<{ ${f.key}: ${f.type} }>({ ${f.key}: ${f.empty} });
  protected readonly fields = form(this.model${
    f.message
      ? `, (path) => {
    required(path.${f.key}, { message: '${f.message}' });
  }`
      : ''
  });
}`,
});

const reactiveForms = (f: Field): WorksWith => ({
  name: 'Reactive Forms',
  url: 'https://angular.dev/guide/forms/reactive-forms',
  code: `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule${f.message ? ', Validators' : ''} } from '@angular/forms';
import { ${component(f)} } from '@okaapi-ui/angular';

@Component({
  selector: 'app-${f.tag.slice(3)}-form',
  imports: [ReactiveFormsModule, ${component(f)}],
  template: \`
    <${f.tag}
${lines('      ', [
  `label="${f.label}"`,
  f.attrs,
  f.options && `[options]="${f.options.name}"`,
  `[formControl]="${f.key}"`,
  f.message &&
    `[error]="${f.key}.touched && ${f.key}.invalid ? '${f.message}' : undefined"`,
])}
    />
  \`,
})
export class ${Form(f)} {
${f.options ? `  protected readonly ${f.options.name} = ${f.options.code.slice(f.options.code.indexOf('[')).trim().replace(/\n/g, '\n  ')}\n` : ''}  readonly ${f.key} = new FormControl<${f.type}>(${f.empty}${
    f.message
      ? `, {
    validators: Validators.required${f.type === 'boolean' ? 'True' : ''},
  }`
      : ''
  });
}`,
});

const reactHookForm = (f: Field): WorksWith => {
  const rules = f.message ? `{ required: '${f.message}' }` : '';
  const native = `      <${f.name}
${lines('        ', [
  `label="${f.label}"`,
  f.attrs,
  `{...register('${f.key}'${rules && `, ${rules}`})}`,
  f.message && `error={errors.${f.key}?.message}`,
])}
      />`;
  const controlled = `      <Controller
        name="${f.key}"
        control={control}
        rules={${rules}}
        render={({ field, fieldState }) => (
          <${f.name}
${lines('            ', [
  `label="${f.label}"`,
  f.options && `options={${f.options.name}}`,
  `error={fieldState.error?.message}`,
  '{...field}',
])}
          />
        )}
      />`;
  return {
    name: 'React Hook Form',
    url: 'https://react-hook-form.com',
    install: 'pnpm add react-hook-form',
    code: `import { ${f.name} } from '@okaapi-ui/react';
import { ${f.native ? '' : 'Controller, '}useForm } from 'react-hook-form';

${f.options ? `${f.options.code}\n` : ''}export function ${Form(f)}() {
  const { ${f.native ? `register, handleSubmit${f.message ? ', formState: { errors }' : ''}` : 'control, handleSubmit'} } = useForm<{
    ${f.key}: ${f.type};
  }>({ defaultValues: { ${f.key}: ${f.empty} } });

  return (
    <form noValidate onSubmit={handleSubmit((values) => console.log(values))}>
${f.native ? native : controlled}
      <button type="submit">Save</button>
    </form>
  );
}`,
  };
};

const veeValidate = (f: Field): WorksWith => ({
  name: 'VeeValidate',
  url: 'https://vee-validate.logaretm.com/v4/',
  install: 'pnpm add vee-validate',
  code: `<script setup lang="ts">
import { ${f.name} } from '@okaapi-ui/vue';
import { useField, useForm } from 'vee-validate';

${f.options ? `${f.options.code}\n` : ''}const { handleSubmit } = useForm();
const { value${f.message ? ', errorMessage' : ''} } = useField<${f.vue ?? f.type}>('${f.key}'${
    f.message
      ? `, (value) =>
  value ? true : '${f.message}',
`
      : ''
  }${f.type === 'boolean' ? `${f.message ? '' : ', undefined'}${f.message ? '  ' : ', '}{ initialValue: false },\n` : ''});
const save = handleSubmit((values) => console.log(values));
</script>

<template>
  <form novalidate @submit="save">
    <${f.name}
${lines('      ', [
  'v-model="value"',
  `label="${f.label}"`,
  f.attrs,
  f.options && `:options="${f.options.name}"`,
  f.message && ':error="errorMessage"',
])}
    />
    <button type="submit">Save</button>
  </form>
</template>`,
});

const ngForge: WorksWith = {
  name: 'ng-forge',
  url: 'https://ng-forge.com/dynamic-forms/material/building-an-adapter',
  install: 'pnpm add @ng-forge/dynamic-forms @standard-schema/spec',
  code: `// okaapi-input-field.ts: one field type, used by every form
import { AsyncPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { TextFieldComponent } from '@okaapi-ui/angular';
import {
  DynamicTextPipe,
  injectNgForgeField,
  NgForgeControl,
  NgForgeFieldHost,
} from '@ng-forge/dynamic-forms/integration';

interface OkaapiInputProps extends Record<string, unknown> {
  type?: 'text' | 'email';
}

@Component({
  selector: 'okaapi-input-field',
  imports: [AsyncPipe, DynamicTextPipe, FormField, NgForgeControl, TextFieldComponent],
  hostDirectives: [NgForgeFieldHost],
  template: \`
    @let label = ngf.label();
    @let error = ngf.errorsToDisplay()[0]?.message;
    <ui-text-field
      ngForgeControl="input"
      [formField]="ngf.field()"
      [label]="label ? (label | dynamicText | async) ?? '' : ''"
      [type]="props()?.type ?? 'text'"
      [error]="error ? (error | dynamicText | async) ?? undefined : undefined"
    />
  \`,
})
export default class OkaapiInputField {
  protected readonly ngf = injectNgForgeField<string>();
  readonly props = input<OkaapiInputProps>();
}

// app.config.ts: register it once, then use type: 'input' in a form
import { provideDynamicForm } from '@ng-forge/dynamic-forms';
import {
  valueFieldMapper,
  type FieldTypeDefinition,
  type InputField,
} from '@ng-forge/dynamic-forms/integration';

declare module '@ng-forge/dynamic-forms' {
  interface FieldRegistryLeaves {
    input: InputField<{ type?: 'text' | 'email' }>;
  }
}

const okaapiInput: FieldTypeDefinition = {
  name: 'input',
  loadComponent: () => import('./okaapi-input-field'),
  mapper: valueFieldMapper,
};

export const okaapiForms = provideDynamicForm(okaapiInput);`,
};

const orders = (
  column: string,
) => `type Order = { id: number; customer: string; total: number };

const orders: Order[] = [
  { id: 1041, customer: 'Mohamed Ibrahim', total: 320 },
  { id: 1042, customer: 'Hatem Mohamed', total: 85 },
];
// What TanStack sorts, and what the Okaapi table shows.
const sortable = [{ accessorKey: 'customer' }, { accessorKey: 'total' }];
const columns: ${column}[] = [
  { key: 'customer', header: 'Customer', sortable: true },
  { key: 'total', header: 'Total', sortable: true, align: 'end' },
];
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { text: sortFn_text },
});
const sorting = (sort: TableSort | null) =>
  sort ? [{ id: sort.key, desc: sort.direction === 'descending' }] : [];
`;
const TABLE = (adapter: string, use: string) => `import {
  createSortedRowModel,
  ${use},
  rowSortingFeature,
  sortFn_text,
  tableFeatures,
} from '@tanstack/${adapter}';`;
const tanstackTable = (framework: Framework): WorksWith => ({
  name: 'TanStack Table',
  url: 'https://tanstack.com/table/latest',
  install: `pnpm add @tanstack/${framework}-table`,
  code: {
    angular: `import { Component, computed, signal } from '@angular/core';
import { DataTableComponent, type TableColumn, type TableSort } from '@okaapi-ui/angular';
${TABLE('angular-table', 'injectTable')}

${orders('TableColumn<Order>')}
@Component({
  selector: 'app-orders',
  imports: [DataTableComponent],
  template: \`
    <ui-data-table caption="Orders" [columns]="columns" [rows]="rows()" [(sort)]="sort" />
  \`,
})
export class Orders {
  protected readonly columns = columns;
  protected readonly sort = signal<TableSort | null>(null);
  private readonly table = injectTable(() => ({
    features,
    columns: sortable,
    data: orders,
    state: { sorting: sorting(this.sort()) },
  }));
  protected readonly rows = computed(() =>
    this.table.getRowModel().rows.map((row) => row.original),
  );
}`,
    react: `import { DataTable, type TableColumn, type TableSort } from '@okaapi-ui/react';
import { useState } from 'react';
${TABLE('react-table', 'useTable')}

${orders('TableColumn<Order>')}
export function Orders() {
  const [sort, setSort] = useState<TableSort | null>(null);
  const table = useTable({
    features,
    columns: sortable,
    data: orders,
    state: { sorting: sorting(sort) },
  });

  return (
    <DataTable
      caption="Orders"
      columns={columns}
      rows={table.getRowModel().rows.map((row) => row.original)}
      sort={sort}
      onSortChange={setSort}
    />
  );
}`,
    vue: `<script setup lang="ts">
import { DataTable, type TableColumn, type TableSort } from '@okaapi-ui/vue';
import { computed, ref } from 'vue';
${TABLE('vue-table', 'useTable')}

${orders('TableColumn')}
const sort = ref<TableSort | null>(null);
const table = useTable({
  features,
  columns: sortable,
  data: ref(orders),
  state: computed(() => ({ sorting: sorting(sort.value) })),
});
const rows = computed(() => table.getRowModel().rows.map((row) => row.original));
</script>

<template>
  <DataTable v-model:sort="sort" caption="Orders" :columns="columns" :rows="rows" />
</template>`,
    html: '',
  }[framework],
});

const LANGUAGES = `const languages: Language[] = [
  { code: 'en', name: 'English' },
  { code: 'ar', name: 'عربي' },
];
`;
const transloco: WorksWith = {
  name: 'Transloco',
  url: 'https://jsverse.gitbook.io/transloco',
  install: 'pnpm add @jsverse/transloco',
  code: `import { Component, computed, DOCUMENT, effect, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  arabicLabels,
  englishLabels,
  LanguageSwitcherComponent,
  provideUiLabels,
  type Language,
} from '@okaapi-ui/angular';

const language = signal('en');

// app.config.ts: the components' own words follow the language
export const okaapiWords = provideUiLabels(
  computed(() => (language() === 'ar' ? arabicLabels : englishLabels)),
);

@Component({
  selector: 'app-language',
  imports: [LanguageSwitcherComponent],
  template: \`<ui-language-switcher [languages]="languages" [(current)]="language" />\`,
})
export class LanguageMenu {
  protected readonly language = language;
  protected readonly languages: Language[] = [
    { code: 'en', name: 'English' },
    { code: 'ar', name: 'عربي' },
  ];

  constructor() {
    const transloco = inject(TranslocoService);
    const root = inject(DOCUMENT).documentElement;
    effect(() => {
      transloco.setActiveLang(language());
      root.lang = language();
      root.dir = language() === 'ar' ? 'rtl' : 'ltr';
    });
  }
}`,
};
const reactI18next: WorksWith = {
  name: 'react-i18next',
  url: 'https://react.i18next.com',
  install: 'pnpm add i18next react-i18next',
  code: `import {
  arabicLabels,
  englishLabels,
  LanguageSwitcher,
  UiLabelsProvider,
  type Language,
} from '@okaapi-ui/react';
import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

${LANGUAGES}
export function App({ children }: { children?: ReactNode }) {
  const { i18n } = useTranslation();
  const arabic = i18n.language === 'ar';

  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.documentElement.dir = arabic ? 'rtl' : 'ltr';
  }, [i18n.language, arabic]);

  return (
    <UiLabelsProvider labels={arabic ? arabicLabels : englishLabels}>
      <LanguageSwitcher
        languages={languages}
        current={i18n.language}
        onChange={(code) => void i18n.changeLanguage(code)}
      />
      {children}
    </UiLabelsProvider>
  );
}`,
};
const vueI18n: WorksWith = {
  name: 'vue-i18n',
  url: 'https://vue-i18n.intlify.dev',
  install: 'pnpm add vue-i18n',
  code: `<script setup lang="ts">
import {
  arabicLabels,
  englishLabels,
  LanguageSwitcher,
  provideUiLabels,
  type Language,
} from '@okaapi-ui/vue';
import { computed, onMounted, watchEffect } from 'vue';
import { useI18n } from 'vue-i18n';

${LANGUAGES}
const { locale } = useI18n({ useScope: 'global' });
// The components' own words follow the language.
provideUiLabels(
  computed(() => (locale.value === 'ar' ? arabicLabels : englishLabels)),
);
onMounted(() =>
  watchEffect(() => {
    document.documentElement.lang = locale.value;
    document.documentElement.dir = locale.value === 'ar' ? 'rtl' : 'ltr';
  }),
);
</script>

<template>
  <LanguageSwitcher v-model:current="locale" :languages="languages" />
  <slot />
</template>`,
};

/** What each component page shows under "Works with", by its last path segment. */
export const WORKS_WITH: Record<
  string,
  Partial<Record<Framework, WorksWith[]>>
> = {
  ...Object.fromEntries(
    Object.entries(FIELDS).map(([page, f]) => [
      page,
      {
        angular: [
          signalForms(f),
          reactiveForms(f),
          ...(page === 'text-field' ? [ngForge] : []),
        ],
        react: [reactHookForm(f)],
        vue: [veeValidate(f)],
      },
    ]),
  ),
  'data-table': {
    angular: [tanstackTable('angular')],
    react: [tanstackTable('react')],
    vue: [tanstackTable('vue')],
  },
  'language-switcher': {
    angular: [transloco],
    react: [reactI18next],
    vue: [vueI18n],
  },
};
