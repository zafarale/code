import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, parseFragment, serialize } from 'parse5';
import { ExpressiveCode, ExpressiveCodeTheme } from 'expressive-code';
import { toHtml } from 'expressive-code/hast';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';
import { bundledThemes } from 'shiki';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function attribute(node, name) {
  return node.attrs?.find((item) => item.name === name)?.value;
}

function descendants(node, predicate) {
  return (node.childNodes || []).flatMap((child) => [
    ...(predicate(child) ? [child] : []),
    ...descendants(child, predicate),
  ]);
}

function textContent(node) {
  return node.nodeName === '#text'
    ? node.value
    : (node.childNodes || []).map(textContent).join('');
}

function getSource(example, repoRoot) {
  const { branch, commit, path, startLine, endLine } = example;
  if (!/^[a-f0-9]{40}$/.test(commit) ||
      typeof branch !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/.test(branch) ||
      typeof path !== 'string' || !/^[a-zA-Z0-9_./-]+$/.test(path) ||
      path.split('/').includes('..') ||
      !Number.isInteger(startLine) || !Number.isInteger(endLine) ||
      startLine < 1 || endLine < startLine) {
    throw new Error(`Invalid source definition: ${JSON.stringify(example)}`);
  }
  try {
    execFileSync('git', ['merge-base', '--is-ancestor', commit, `refs/remotes/origin/${branch}`], {
      cwd: repoRoot,
      stdio: 'pipe',
    });
  } catch {
    throw new Error(`Commit ${commit} is not available on origin/${branch}; fetch the branch history first.`);
  }
  let source;
  try {
    source = execFileSync('git', ['show', `${commit}:${path}`], { cwd: repoRoot, encoding: 'utf8' });
  } catch {
    throw new Error(`Cannot read ${path} at ${commit}.`);
  }
  const lines = source.split(/\r?\n/);
  if (lines.at(-1) === '') lines.pop();
  if (endLine > lines.length) throw new Error(`Lines ${startLine}-${endLine} do not exist in ${path} at ${commit}.`);
  return lines.slice(startLine - 1, endLine).join('\n');
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export async function buildLessons({ outputDir = join(root, 'dist', 'lessons'), examples } = {}) {
  const lessonDir = join(root, 'lessons');
  examples ??= JSON.parse(await readFile(join(lessonDir, 'examples.json'), 'utf8'));
  const theme = new ExpressiveCodeTheme((await bundledThemes['github-dark']()).default);
  const engine = new ExpressiveCode({ themes: [theme], plugins: [pluginLineNumbers()] });
  const blockStyles = new Set();
  const pages = (await readdir(lessonDir)).filter((name) => name.endsWith('.html')).sort();
  const renderedPages = [];
  const usedExamples = new Set();
  let groupIndex = 0;

  async function renderCode(code, language, meta) {
    const result = await engine.render({ code, language, meta });
    for (const style of result.styles) blockStyles.add(style);
    return toHtml(result.renderedGroupAst);
  }

  for (const page of pages) {
    const document = parse(await readFile(join(lessonDir, page), 'utf8'));
    for (const node of descendants(document, (item) => attribute(item, 'data-ec-explanation') !== undefined)) {
      node.attrs = node.attrs.filter((item) => item.name !== 'hidden' && item.name !== 'data-ec-explanation');
    }
    const nodes = descendants(document, (item) =>
      attribute(item, 'data-ec-example') !== undefined || attribute(item, 'data-ec-language') !== undefined);
    for (const node of nodes) {
      const exampleId = attribute(node, 'data-ec-example');
      let html;
      if (exampleId !== undefined) {
        const variants = examples[exampleId];
        if (!Array.isArray(variants) || variants.length === 0) throw new Error(`No source examples for ${exampleId}.`);
        usedExamples.add(exampleId);
        const labels = new Set();
        const panels = [];
        for (const example of variants) {
          if (typeof example.label !== 'string' || !example.label.trim() || labels.has(example.label) ||
              typeof example.language !== 'string' || !example.language.trim() || typeof example.markers !== 'string') {
            throw new Error(`Invalid language variant for ${exampleId}.`);
          }
          labels.add(example.label);
          const code = getSource(example, root);
          const meta = `title=${JSON.stringify(example.path)} startLineNumber=${example.startLine} ${example.markers}`;
          const rendered = await renderCode(code, example.language, meta);
          panels.push(`<section data-example-panel data-label="${escapeHtml(example.label)}">${variants.length > 1 ? `<h3>${escapeHtml(example.label)}</h3>` : ''}${rendered}</section>`);
        }
        html = `<div class="example-group" data-example-group="example-${++groupIndex}" data-example-id="${escapeHtml(exampleId)}">${panels.join('')}</div>`;
      } else {
        const code = descendants(node, (item) => item.tagName === 'code')[0];
        if (!code) throw new Error(`Missing code block in ${page}.`);
        const title = attribute(node, 'data-ec-title');
        const markers = attribute(node, 'data-ec-markers') || '';
        const lineNumbers = attribute(node, 'data-ec-line-numbers') === 'false' ? 'showLineNumbers=false' : '';
        html = await renderCode(textContent(code), attribute(node, 'data-ec-language'),
          `${title ? `title=${JSON.stringify(title)}` : ''} ${lineNumbers} ${markers}`);
      }
      const replacement = parseFragment(html).childNodes;
      const parent = node.parentNode;
      for (const child of replacement) child.parentNode = parent;
      parent.childNodes.splice(parent.childNodes.indexOf(node), 1, ...replacement);
    }
    renderedPages.push([page, document]);
  }
  for (const id of Object.keys(examples)) {
    if (!usedExamples.has(id)) throw new Error(`Unused source example: ${id}.`);
  }

  const styles = [await engine.getBaseStyles(), await engine.getThemeStyles(), ...blockStyles].join('\n');
  const modules = (await engine.getJsModules()).join('\n');
  await mkdir(outputDir, { recursive: true });
  for (const [page, document] of renderedPages) {
    const head = descendants(document, (item) => item.tagName === 'head')[0];
    const additions = parseFragment(`<style>${styles}</style><script type="module">${modules}</script><script src="example-tabs.js" defer></script>`).childNodes;
    for (const child of additions) child.parentNode = head;
    head.childNodes.push(...additions);
    await writeFile(join(outputDir, page), serialize(document));
  }
  for (const asset of ['styles.css', 'lessons.js', 'example-tabs.js', 'scanner.js']) {
    await copyFile(join(lessonDir, asset), join(outputDir, asset));
  }
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  await buildLessons();
  console.log('Built lessons in dist/lessons');
}
