import { describe, expect, it } from 'vitest';
import { layout, type Page, renderPage, siteLink } from '../tools/pages.ts';
import { REPOSITORY } from '../tools/project.ts';

const page = (source: string, path: string): Page => ({ source, path, title: path, summary: '' });
const design = page('docs/design/a.md', 'a.html');
const pages = [design, page('GLOSSARY.md', 'glossary.html')];
const draw = async (source: string) => `<svg>${source.trim()}</svg>`;

// @verifies SPEC-ARCH-003
describe('UT-PAGE サイトのページ', () => {
  it.each([
    ['サイトにある文書', '../../GLOSSARY.md#x', 'glossary.html#x'],
    [
      'リポジトリのファイル',
      '../../packages/core/src/a.ts',
      `${REPOSITORY}/blob/main/packages/core/src/a.ts`,
    ],
    ['外のサイト', 'https://example.com/', 'https://example.com/'],
    ['同じページの中', '#x', '#x'],
  ])('%sへのリンクを、正しい所へ向ける', (_name, href, expected) => {
    expect(siteLink(href, design.source, pages)).toBe(expected);
  });

  it('見出しを目次にし、図を描き、今のページに印を付ける', async () => {
    const html = await renderPage(
      '# 題\n\n## 一 `x`\n\n```mermaid\nflowchart\n```\n\n| a |\n|---|\n| b |\n',
      design,
      pages,
      draw,
    );
    expect(html).toContain('<a class="depth2" href="#h1">一 x</a>');
    expect(html).toContain('<h2 id="h1">一 <code>x</code></h2>');
    expect(html).toContain('<div class="diagram"><svg>flowchart</svg></div>');
    expect(html).toContain('<div class="table"><table>');
    expect(html).toContain('<a href="a.html" aria-current="page">');
  });
});

// @verifies SPEC-ARCH-007
describe('UT-NAV サイトの上の欄', () => {
  it('すべての文書とカバレッジへのリンクを並べる', () => {
    const html = layout('題', '', pages, 'a.html');
    expect(html).toContain('<a href="a.html" aria-current="page">');
    expect(html).toContain('<a href="glossary.html">');
    expect(html).toContain('<a href="coverage/index.html">カバレッジ</a>');
  });
});
