import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { compileTemplate, parse } from 'vue/compiler-sfc';

const root = process.cwd();
const pagesDir = join(root, 'apps/docs/src/app/pages');
const files = readdirSync(pagesDir)
  .filter(
    (file) =>
      file.endsWith('-page.component.ts') && file !== 'icons-page.component.ts',
  )
  .sort();
const failures = [];
/** Every page in the side bar, so "When to use something else" rows can only link to real pages. */
const navPaths = new Set(
  [
    ...readFileSync(
      join(root, 'apps/docs/src/app/shared/nav.ts'),
      'utf8',
    ).matchAll(/path: '([^']+)'/g),
  ].map((m) => m[1]),
);

/** Props and emits of every Vue component, read from packages/vue/src: name → Set of 'prop' and '@event'. */
const vueDir = join(root, 'packages/vue/src/lib');
const vueComponents = new Map();
for (const file of readdirSync(vueDir).filter(
  (f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'),
)) {
  const source = ts.createSourceFile(
    file,
    readFileSync(join(vueDir, file), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const constants = new Map();
  ts.forEachChild(source, function collect(node) {
    if (ts.isVariableDeclaration(node) && node.initializer) {
      let init = node.initializer;
      while (ts.isAsExpression(init)) init = init.expression;
      if (ts.isObjectLiteralExpression(init))
        constants.set(node.name.getText(source), init);
    }
    ts.forEachChild(node, collect);
  });
  ts.forEachChild(source, function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      node.initializer &&
      ts.isCallExpression(node.initializer) &&
      node.initializer.expression.getText(source) === 'defineComponent'
    ) {
      const options = node.initializer.arguments[0];
      const names = new Set();
      for (const prop of options.properties ?? []) {
        const key = prop.name?.getText(source);
        if (
          (key === 'props' || key === 'emits') &&
          prop.initializer?.properties
        ) {
          // Follow spreads of objects declared in the same file (...sharedProps).
          const entries = (literal) =>
            literal.properties.flatMap((entry) =>
              ts.isSpreadAssignment(entry)
                ? entries(
                    constants.get(entry.expression.getText(source)) ?? {
                      properties: [],
                    },
                  )
                : [entry],
            );
          for (const entry of entries(prop.initializer)) {
            const name = entry.name.getText(source).replace(/['"]/g, '');
            names.add(key === 'emits' ? '@' + name : name);
            // A function prop named onX is also how Vue receives @x.
            if (/^on[A-Z]/.test(name))
              names.add('@' + name[2].toLowerCase() + name.slice(3));
          }
        }
      }
      vueComponents.set(node.name.getText(source), names);
    }
    ts.forEachChild(node, visit);
  });
}
const kebab = (name) => name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
const intentionalDifferences = {
  'accordion-page.component.ts': {
    heading:
      'React accepts ReactNode; Angular accepts text or a projected heading template.',
    description:
      'React accepts ReactNode; Angular accepts text for this summary line.',
  },
  'data-table-page.component.ts': {
    rowKey:
      'Angular track functions allow unknown return types; React keys are restricted to React Key.',
  },
};
const usedDifferences = new Set();

function evaluate(node, context = {}) {
  const js = ts.transpileModule(`export default (${node.getText()});`, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', js).call(context, module, module.exports);
  return module.exports.default;
}

/**
 * Words that belong to another framework: a page copied from React to Vue must not keep them.
 * Tag's demo shows the framework names as tags, so a name between tags is allowed.
 */
const foreign = {
  angular: /React|\bVue\b|Reka|I18nProvider|className=|v-model|useState/,
  react:
    /Angular|\bCDK\b|\bVue\b|Reka|ConfigProvider|v-model|<!--|\sclass=|\s@[a-z]+=|\s\[\(?\w+\)?\]=/,
  vue: /React|react-|Angular|\bCDK\b|I18nProvider|className|htmlFor|NavLink|Outlet|useState|\bon[A-Z][a-z]+[A-Za-z]*\b|=\{|\{\{ ?\w+:|autoComplete|mounts the children/,
  html: /\bReka|React Aria|\bCDK\b|className=|v-model|=\{|Angular or React/,
};
const tagged = />(Angular|React|Vue)</g;
/** Native attributes a Vue component passes down to its element. */
const nativeAttribute =
  /^(aria-.+|data-.+|class|style|id|key|ref|name|required|disabled|type|min|max|step|rows|maxlength|minlength|autocomplete|inputmode|placeholder|accept|multiple|tabindex|readonly|…)$/;

function checkVue(file, field, code) {
  const fail = (text) =>
    failures.push(`${file}: the Vue code in "${field}" ${text}`);
  // Single-file component, or a fragment: script lines first, then markup.
  const isSfc = code.includes('<script setup');
  const at = isSfc ? 0 : code.search(/^</m);
  const sfc = isSfc ? parse(code).descriptor : null;
  const script = sfc
    ? sfc.scriptSetup.content
    : at < 0
      ? code
      : code.slice(0, at);
  const template = sfc
    ? (sfc.template?.content ?? '')
    : at < 0
      ? ''
      : code.slice(at);
  const broken = ts.transpileModule(script, { reportDiagnostics: true })
    .diagnostics[0];
  if (broken) fail(`has a script error: ${broken.messageText}`);
  if (!template) return;
  const { ast, errors } = compileTemplate({
    source: template.replace(/ …(?=>)/g, ''),
    filename: file,
    id: 'x',
    compilerOptions: { expressionPlugins: ['typescript'] },
  });
  for (const error of errors)
    fail(`does not compile: ${error.message ?? error}`);
  const camel = (name) =>
    name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
  (function walk(node) {
    const known = vueComponents.get(node.tag);
    for (const prop of known ? (node.props ?? []) : []) {
      // 6: a plain attribute. 7: a directive (v-bind, v-on, v-model).
      const name =
        prop.type === 6
          ? prop.name
          : prop.name === 'model'
            ? (prop.arg?.content ?? 'modelValue')
            : prop.name === 'bind' || prop.name === 'on'
              ? prop.arg?.content
              : null;
      if (!name || nativeAttribute.test(name)) continue;
      const found =
        prop.name === 'on'
          ? name === 'click' ||
            [...known].some(
              (k) => k[0] === '@' && kebab(k) === '@' + kebab(name),
            )
          : known.has(camel(name));
      if (!found) fail(`uses "${name}", which <${node.tag}> does not have.`);
    }
    for (const child of node.children ?? []) walk(child);
  })(ast ?? { children: [] });
}

/** Every sample and option row of a page, in the framework it is shown for. */
function checkFrameworks(file, field, value) {
  for (const [framework, words] of Object.entries(foreign)) {
    const content = value[framework];
    const rows =
      typeof content === 'string'
        ? [content]
        : Array.isArray(content)
          ? content.map((r) => `${r.name} ${r.type} ${r.description ?? ''}`)
          : [];
    for (const row of rows) {
      const word = row.replace(tagged, '><').match(words);
      if (word)
        failures.push(
          `${file}: the ${framework} view of "${field}" says "${word[0].trim()}", which belongs to another framework.`,
        );
    }
    if (framework === 'vue' && typeof content === 'string')
      checkVue(file, field, content);
  }
}

for (const file of files) {
  const source = ts.createSourceFile(
    file,
    readFileSync(join(pagesDir, file), 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  let api;
  const context = {};
  const initializers = new Map();

  function visit(node) {
    if (ts.isPropertyDeclaration(node) && node.initializer) {
      initializers.set(node.name.getText(source), node.initializer);
      if (node.name.getText(source) === 'api') {
        api = node.initializer;
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  const fields = {};
  for (const [field, initializer] of initializers) {
    if (!ts.isObjectLiteralExpression(initializer)) continue;
    if (initializer.getText(source).includes('vue:')) {
      // Real this.x reads only; a sample's text can say this.x too.
      (function read(node) {
        if (
          ts.isPropertyAccessExpression(node) &&
          node.expression.kind === ts.SyntaxKind.ThisKeyword
        ) {
          const name = node.name.text;
          fields[name] ??= evaluate(initializers.get(name), fields);
        }
        ts.forEachChild(node, read);
      })(initializer);
      checkFrameworks(file, field, evaluate(initializer, fields));
    }
  }
  // Every page says which component to reach for instead, like it documents its API.
  const alternatives = initializers.get('alternatives');
  const rows = alternatives ? evaluate(alternatives) : [];
  if (!rows.length) {
    failures.push(
      `${file}: needs a "When to use something else" table (alternatives, at least one row).`,
    );
  }
  for (const row of rows) {
    if (!row.need || !row.use)
      failures.push(`${file}: every alternative needs "need" and "use".`);
    if (row.path && !navPaths.has(row.path))
      failures.push(
        `${file}: alternative "${row.use}" links to ${row.path}, which is not in the side bar.`,
      );
  }
  if (!api) {
    failures.push(`${file}: missing API table.`);
    continue;
  }
  const hydrated = new Set();
  function hydrate(name) {
    if (hydrated.has(name)) return;
    const initializer = initializers.get(name);
    if (!initializer) {
      failures.push(`${file}: API table references missing field "${name}".`);
      return;
    }
    hydrated.add(name);
    for (const [, dependency] of initializer
      .getText()
      .matchAll(/this\.(\w+)/g)) {
      hydrate(dependency);
    }
    context[name] = evaluate(initializer, context);
  }
  for (const [, dependency] of api.getText().matchAll(/this\.(\w+)/g)) {
    hydrate(dependency);
  }
  api = evaluate(api, context);
  if (!api.angular || !api.react) {
    failures.push(`${file}: API table must document both Angular and React.`);
    continue;
  }

  const byName = {};
  for (const framework of ['angular', 'react']) {
    byName[framework] = new Map();
    for (const row of api[framework]) {
      if (!row?.name || !row?.type) {
        failures.push(`${file}: ${framework} API rows need a name and type.`);
        continue;
      }
      if (byName[framework].has(row.name)) {
        failures.push(`${file}: duplicate ${framework} API row "${row.name}".`);
      }
      byName[framework].set(row.name, row);
    }
  }

  for (const [name, angular] of byName.angular) {
    const react = byName.react.get(name);
    if (!react || name.startsWith('...')) continue;
    for (const field of ['type', 'default']) {
      if ((angular[field] ?? '') !== (react[field] ?? '')) {
        const reason = intentionalDifferences[file]?.[name];
        if (reason && field === 'type') {
          usedDifferences.add(`${file}:${name}`);
          console.log(`ℹ ${file}: ${name} intentionally differs: ${reason}`);
        } else {
          failures.push(
            `${file}: shared prop "${name}" differs: Angular ${field}=${JSON.stringify(angular[field] ?? null)}, React ${field}=${JSON.stringify(react[field] ?? null)}.`,
          );
        }
      }
    }
  }

  // Vue: every documented prop and event must exist on the Vue component the page imports.
  const usageText = initializers.get('usage')?.getText(source) ?? '';
  const vueImports = [
    ...usageText.matchAll(
      /import \{([^}]+)\} from '@okaapi-ui\/vue(?:\/charts)?'/g,
    ),
  ]
    .flatMap(([, names]) =>
      names
        .split(',')
        .map((n) => n.trim())
        // Type-only imports (type SelectOption) are not components.
        .filter((n) => !n.startsWith('type ')),
    )
    // Constants such as PHONE_COUNTRIES are not components.
    .filter((n) => !/^[A-Z0-9_]+$/.test(n));
  // Vue is at parity: every component page documents it.
  if (!vueImports.length || !api.vue) {
    failures.push(
      `${file}: needs a Vue usage line (import from @okaapi-ui/vue) and a Vue API table.`,
    );
  }
  if (api.vue) {
    const known = new Set();
    for (const name of vueImports) {
      const names = vueComponents.get(name);
      if (!names && !/^use[A-Z]/.test(name))
        failures.push(`${file}: @okaapi-ui/vue has no component "${name}".`);
      for (const n of names ?? []) known.add(n);
    }
    // A composable (useAlertDialog) documents functions and options, not props.
    const composablesOnly = vueImports.every((n) => /^use[A-Z]/.test(n));
    for (const row of composablesOnly ? [] : api.vue) {
      // Slots, and type rows (TimelineItem, TimelineItem.status) document shapes, not props.
      if (
        row.type === 'slot' ||
        /^(#|\.\.\.|[A-Z])/.test(row.name) ||
        row.name.includes('.') ||
        row.name === 'everything else' ||
        // Component tags and function calls describe usage, not props.
        /[<(]/.test(row.name) ||
        // Native attributes fall through to the element.
        /^(aria-|data-)/.test(row.name)
      )
        continue;
      for (const part of row.name.split(/\s*[/|,]\s*/)) {
        // v-model binds modelValue; v-model:open binds open.
        const name =
          part === 'v-model' ? 'modelValue' : part.replace(/^v-model:/, '');
        const event = name.startsWith('@') && '@' + name.slice(1);
        const found = event
          ? [...known].some(
              (k) => k.startsWith('@') && kebab(k) === kebab(event),
            )
          : known.has(name) || known.has('@' + name);
        if (!found) {
          failures.push(
            `${file}: Vue API row "${part}" is not a prop or event of ${vueImports.join(', ')}.`,
          );
        }
      }
    }
  }
}

for (const [file, differences] of Object.entries(intentionalDifferences)) {
  for (const name of Object.keys(differences)) {
    if (!usedDifferences.has(`${file}:${name}`)) {
      failures.push(
        `${file}: remove the obsolete intentional-difference note for "${name}".`,
      );
    }
  }
}

// The words the components say on their own are one file, the same in every package.
const labelsFile = (pkg) =>
  readFileSync(join(root, `packages/${pkg}/src/lib/ui-labels.ts`), 'utf8');
for (const pkg of ['react', 'vue']) {
  if (labelsFile(pkg) !== labelsFile('angular'))
    failures.push(
      `packages/${pkg}/src/lib/ui-labels.ts differs from the Angular copy: copy it over.`,
    );
}

// So is what the charts draw.
const CHART_FILES = [
  'chart-shared',
  ...[
    'line',
    'bar',
    'area',
    'pie',
    'combo',
    'scatter',
    'heatmap',
    'gauge',
    'radar',
    'funnel',
    'treemap',
    'waterfall',
    'histogram',
    'box',
    'candlestick',
  ].map((name) => `${name}-chart-core`),
];
const chartFile = (path) => readFileSync(join(root, 'packages', path), 'utf8');
for (const name of CHART_FILES)
  for (const pkg of ['react', 'vue'])
    if (
      chartFile(`${pkg}/src/lib/${name}.ts`) !==
      chartFile(`angular/charts/src/${name}.ts`)
    )
      failures.push(
        `packages/${pkg}/src/lib/${name}.ts differs from the Angular copy: copy it over.`,
      );

if (failures.length) {
  console.error(failures.map((failure) => `✖ ${failure}`).join('\n'));
  process.exit(1);
}

console.log(
  `✔ ${files.length} component API tables checked for Angular/React parity, Vue rows checked against @okaapi-ui/vue, no sample shows another framework's code and every Vue sample compiles, every page says when to use something else, the built-in labels match in every package.`,
);
