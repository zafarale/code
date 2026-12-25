import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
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
    assert.match(html, /href="lesson-2.html"/);
    const lesson = await readFile(join(outputDir, 'lesson-3.html'), 'utf8');
    assert.match(lesson, /src="scanner.js"/);
    assert.match(lesson, /Validate the equation first/);
    assert.equal(
      await readFile(join(outputDir, 'scanner.js'), 'utf8'),
      await readFile(new URL('../lessons/scanner.js', import.meta.url), 'utf8'),
    );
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

test('every lesson links to the full lesson sequence', async () => {
  const outputDir = await mkdtemp(join(tmpdir(), 'expression-lessons-'));
  try {
    await buildLessons({ outputDir });
    const pages = ['index.html', 'problem-1-solution.html', 'lesson-2.html', 'lesson-3.html'];
    for (const page of pages) {
      const doc = parse(await readFile(join(outputDir, page), 'utf8'));
      const nav = find(doc, (node) => attr(node, 'aria-label') === 'All lessons')[0];
      assert.ok(nav, `Missing lesson navigation in ${page}`);
      const links = find(nav, (node) => node.tagName === 'a');
      assert.deepEqual(links.map((link) => attr(link, 'href')), pages);
      assert.equal(attr(links.find((link) => attr(link, 'href') === page), 'aria-current'), 'page');
      if (page === 'index.html') {
        assert.ok(find(doc, (node) => node.tagName === 'a' &&
          attr(node, 'href') === 'lesson-2.html' && attr(node, 'class')?.includes('button-primary')).length);
      }
    }
  } finally {
    await rm(outputDir, { recursive: true, force: true });
  }
});

test('scanner controls precede the growing output', async () => {
  const lesson = parse(await readFile(new URL('../lessons/lesson-3.html', import.meta.url), 'utf8'));
  const scanner = find(lesson, (node) => attr(node, 'id') === 'scanner')[0];
  const nodes = find(scanner, (node) =>
    attr(node, 'id') === 'scanner-next' || attr(node, 'id') === 'scanner-output');
  assert.deepEqual(nodes.map((node) => attr(node, 'id')), ['scanner-next', 'scanner-output']);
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
