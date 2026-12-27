import { describe, expect, it } from 'vitest';
import { MATRIX_MARK } from '../tools/documents.ts';
import { layout, type Page, readResults, renderPage, siteLink } from '../tools/pages.ts';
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

// @verifies SPEC-ARCH-009
describe('UT-FACTS サイトにだけ出すもの', () => {
  const matrix = page('spec/generated/m.md', 'm.html');
  const all = [matrix, page('spec/generated/test-spec.md', 'test-spec.html')];
  const facts = {
    lines: new Map([['src/core/a.ts run', 7]]),
    results: new Map([
      ['UT-A', 'passed'],
      ['UT-B', 'skipped'],
    ] as const),
  };
  const render = (source: string) => renderPage(source, matrix, all, draw, facts);

  it('実装のリンクを、宣言の行へ向ける', async () => {
    const html = await render('[run](../../src/core/a.ts) [a.ts](../../src/core/a.ts)');
    expect(html).toContain(`${REPOSITORY}/blob/main/src/core/a.ts#L7">run</a>`);
    expect(html).toContain(`${REPOSITORY}/blob/main/src/core/a.ts">a.ts</a>`);
  });

  it('テストの ID の横に結果を出し、結果のないものには何も付けない', async () => {
    const html = await render(
      '| a |\n|---|\n| [UT-A](test-spec.md#ut-a) |\n| <a id="ut-b"></a>UT-B |\n| [UT-C](test-spec.md#ut-c) |\n',
    );
    expect(html).toContain('UT-A</a> <span class="result passed">合格</span>');
    expect(html).toContain('</a>UT-B <span class="result skipped">飛ばした</span>');
    expect(html).toContain('UT-C</a></td>');
  });

  it('仕様とファイルの表だけに、見出しを固定する印を付ける', async () => {
    const html = await render(
      `${MATRIX_MARK}\n\n| a |\n|---|\n| b |\n\n文\n\n| c |\n|---|\n| d |\n`,
    );
    expect(html.match(/<div class="[^"]*table[^"]*">/g)).toEqual([
      '<div class="table matrix">',
      '<div class="table">',
    ]);
  });

  it('同じ ID のテストが 1 つでも失敗か未実行なら、合格にしない', () => {
    const file = (...statuses: string[]) => ({
      assertionResults: statuses.map((status) => ({ ancestorTitles: ['UT-A 題'], status })),
    });
    expect(readResults({ testResults: [file('passed', 'passed')] }).get('UT-A')).toBe('passed');
    expect(readResults({ testResults: [file('passed', 'pending')] }).get('UT-A')).toBe('skipped');
    expect(readResults({ testResults: [file('failed', 'pending')] }).get('UT-A')).toBe('failed');
  });
});
