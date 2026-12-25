import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { parse } from 'parse5';
import { buildLessons } from '../scripts/build-lessons.mjs';

const examples = JSON.parse(await readFile(new URL('../lessons/examples.json', import.meta.url), 'utf8'));

function find(node, predicate) {
  return (node.childNodes || []).flatMap((child) => [
    ...(predicate(child) ? [child] : []),
    ...find(child, predicate),
  ]);
}

function attr(node, name) {
  return node.attrs?.find((item) => item.name === name)?.value;
}

test('build uses the pinned source lines with frames, markers and original line numbers', async () => {
  const outputDir = await mkdtemp(join(tmpdir(), 'expression-lessons-'));
  try {
    await buildLessons({ outputDir });
    const html = await readFile(join(outputDir, 'problem-1-solution.html'), 'utf8');
    const doc = parse(html);
    const source = examples['solution-validation'][0];
    const expected = execFileSync('git', ['show', `${source.commit}:${source.path}`], { encoding: 'utf8' })
      .split(/\r?\n/).slice(source.startLine - 1, source.endLine).join('\n')
      .replace(/^[ \t]+$/gm, '');
    const copyButton = find(doc, (node) => attr(node, 'data-code')?.includes('lhs.strip()'))[0];
    assert.equal(attr(copyButton, 'data-code').replaceAll('\x7f', '\n'), expected);
    assert.match(html, /class="ln" aria-hidden="true">14</);
    assert.match(html, /class="ec-line highlight ins tm-label"/);
    const labeledLines = find(doc, (node) => attr(node, 'class')?.includes('tm-label'));
    assert.ok(labeledLines.some((node) => attr(node, 'style')?.includes("--tmLabel:'A'")));
    assert.match(html, /--0:#[\da-fA-F]{6}/);
    assert.match(html, /class="frame has-title"/);
    assert.match(html, /A<\/strong> removes surrounding whitespace/);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test('additional source variants are rendered as language panels', async () => {
  const outputDir = await mkdtemp(join(tmpdir(), 'expression-lessons-'));
  try {
    const variants = structuredClone(examples);
    variants['solution-validation'].push({ ...variants['solution-validation'][0], label: 'Another language' });
    await buildLessons({ outputDir, examples: variants });
    const html = await readFile(join(outputDir, 'problem-1-solution.html'), 'utf8');
    assert.match(html, /data-label="Python"/);
    assert.match(html, /data-label="Another language"/);
    assert.match(html, /src="example-tabs.js"/);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test('build includes the scanner used by lesson 3', async () => {
  const outputDir = await mkdtemp(join(tmpdir(), 'expression-lessons-'));
  try {
    await buildLessons({ outputDir });
    const html = await readFile(join(outputDir, 'lesson-3.html'), 'utf8');
    assert.match(html, /src="scanner\.js"/);
    assert.equal(
      await readFile(join(outputDir, 'scanner.js'), 'utf8'),
      await readFile(new URL('../lessons/scanner.js', import.meta.url), 'utf8'),
    );
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test('both lessons render the pinned Python and C source in language panels', async () => {
  const outputDir = await mkdtemp(join(tmpdir(), 'expression-lessons-'));
  try {
    await buildLessons({ outputDir });
    for (const [page, exampleId] of [
      ['index.html', 'starter-validation'],
      ['problem-1-solution.html', 'solution-validation'],
    ]) {
      const doc = parse(await readFile(join(outputDir, page), 'utf8'));
      const group = find(doc, (node) => attr(node, 'data-example-id') === exampleId)[0];
      const panels = find(group, (node) => attr(node, 'data-example-panel') !== undefined);
      assert.deepEqual(panels.map((panel) => attr(panel, 'data-label')), ['Python', 'C']);
      for (const [index, source] of examples[exampleId].entries()) {
        const expected = execFileSync('git', ['show', `${source.commit}:${source.path}`], { encoding: 'utf8' })
          .split(/\r?\n/).slice(source.startLine - 1, source.endLine).join('\n')
          .replace(/^[ \t]+$/gm, '');
        const copyButton = find(panels[index], (node) => attr(node, 'data-code') !== undefined)[0];
        assert.equal(attr(copyButton, 'data-code').replaceAll('\x7f', '\n'), expected);
      }
      if (page === 'index.html') {
        const introductoryGroup = find(doc, (node) => attr(node, 'data-example-group') === 'function-example')[0];
        assert.deepEqual(
          find(introductoryGroup, (node) => attr(node, 'data-example-panel') !== undefined)
            .map((node) => attr(node, 'data-label')),
          ['Python', 'C'],
        );
      }
    }
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test('switching languages keeps syntax-highlighted code visible', async () => {
  const contents = ['Python', 'C'].map((language) => ({ dataset: { lessonLanguage: language } }));
  const highlightedCode = { dataset: { language: 'c' }, hidden: false };
  const panels = ['Python', 'C'].map((language) => ({
    dataset: { label: language },
    setAttribute() {},
    querySelector() { return {}; },
  }));
  const group = {
    dataset: { exampleGroup: 'example-1' },
    querySelectorAll() { return panels; },
    prepend(tablist) { this.tabs = tablist.children; },
  };
  const document = {
    createElement() {
      return {
        children: [],
        setAttribute(name, value) { this[name] = value; },
        addEventListener(name, callback) { this[name] = callback; },
        append(child) { this.children.push(child); },
      };
    },
    querySelectorAll(selector) {
      return {
        '[data-lesson-language]': contents,
        '[data-language]': [highlightedCode],
        '[data-example-group]': [group],
      }[selector] || [];
    },
  };
  const window = {
    location: { href: 'https://example.test/lesson.html' },
    history: { replaceState() {} },
  };
  const script = await readFile(new URL('../lessons/example-tabs.js', import.meta.url), 'utf8');
  runInNewContext(script, { document, window, URL });
  assert.equal(contents[0].hidden, false);
  assert.equal(contents[1].hidden, true);
  group.tabs[1].click();
  assert.equal(contents[0].hidden, true);
  assert.equal(contents[1].hidden, false);
  assert.equal(highlightedCode.hidden, false);
  assert.equal(group.tabs[1]['aria-selected'], 'true');
});

test('missing branch history and invalid source ranges fail the build', async () => {
  const outputDir = await mkdtemp(join(tmpdir(), 'expression-lessons-'));
  try {
    const missingBranch = structuredClone(examples);
    missingBranch['starter-validation'][0].branch = 'missing-branch';
    await assert.rejects(buildLessons({ outputDir, examples: missingBranch }), /fetch the branch history/);
    const invalidRange = structuredClone(examples);
    invalidRange['starter-validation'][0].endLine = 9999;
    await assert.rejects(buildLessons({ outputDir, examples: invalidRange }), /do not exist/);
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});
