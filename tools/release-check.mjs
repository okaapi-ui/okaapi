import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = process.cwd();
const nx = JSON.parse(await readFile(join(root, 'nx.json'), 'utf8'));
assert.equal(
  nx.cli?.packageManager,
  'pnpm',
  'Nx must use pnpm to resolve workspace dependencies',
);
const workflow = await readFile(
  join(root, '.github/workflows/release.yml'),
  'utf8',
);
const projects = nx.release.projects;
const workflowChoices = workflow.match(/options:\s*\[all,([^\]]+)\]/)?.[1];
assert.ok(workflowChoices, 'release workflow must define package choices');
assert.deepEqual(
  workflowChoices
    .split(',')
    .map((project) => project.trim())
    .sort(),
  [...projects].sort(),
  'release workflow choices must match nx.json release projects',
);

const preVersionCommand = nx.release.version.preVersionCommand;
const docsVersions = JSON.parse(
  await readFile(join(root, 'apps/docs/src/app/shared/versions.json'), 'utf8'),
);
const buildProjects = preVersionCommand.match(/-p\s+(.+)$/)?.[1]?.split(/\s+/);
assert.ok(buildProjects, 'preVersionCommand must build release packages');
for (const project of projects) {
  assert.ok(
    buildProjects.includes(project),
    `preVersionCommand does not build ${project}`,
  );
  const packageRoot = join(root, 'packages', project);
  const manifest = JSON.parse(
    await readFile(join(packageRoot, 'package.json'), 'utf8'),
  );
  const projectConfig = JSON.parse(
    await readFile(join(packageRoot, 'project.json'), 'utf8'),
  );
  assert.equal(manifest.name, `@okaapi-ui/${project}`);
  const changelog = await readFile(join(packageRoot, 'CHANGELOG.md'), 'utf8');
  assert.equal(
    docsVersions[project],
    changelog.match(/^#+ (\d\S*)/m)?.[1],
    `versions.json: the docs must show ${project}'s latest release`,
  );
  assert.ok(projectConfig.targets?.build, `${project} has no build target`);
  // Versions are written to dist, so publishing from anywhere else would ship 0.0.0.
  assert.equal(
    projectConfig.targets?.['nx-release-publish']?.options?.packageRoot,
    'dist/{projectRoot}',
    `${project} must publish from dist`,
  );
}

// ng-packagr only takes a LICENSE from its own folder; the other packages copy the root one.
assert.equal(
  await readFile(join(root, 'packages/angular/LICENSE'), 'utf8'),
  await readFile(join(root, 'LICENSE'), 'utf8'),
  'packages/angular/LICENSE must match the root LICENSE',
);
// The README repeats the conformance report's numbers.
const wcag = await readFile(
  join(root, 'apps/docs/src/app/shared/wcag.ts'),
  'utf8',
);
const results = (result) => wcag.split(`result: '${result}'`).length - 1;
const readme = await readFile(join(root, 'README.md'), 'utf8');
assert.ok(
  readme.includes(
    `the components support ${results('Supports')}. ${results('Your app')} depend on your app, and ${results('Not applicable')} do not apply.`,
  ),
  'README.md: the WCAG numbers differ from apps/docs/src/app/shared/wcag.ts',
);
assert.match(workflow, /first_release:/);
assert.match(workflow, /--first-release/);
console.log(
  `✔ release workflow and build configuration cover ${projects.length} packages`,
);
