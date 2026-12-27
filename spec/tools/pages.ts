/** Markdown の文書を、サイトのページにする。ファイルの読み書きはしない。 */
import { Marked, type Tokens } from 'marked';
import { MATRIX_MARK } from './documents.ts';
import { project, REPOSITORY } from './project.ts';

export type Page = {
  /** リポジトリの中の、元の文書 */
  readonly source: string;
  /** サイトの中の置き場所。すべて同じ階層に置く */
  readonly path: string;
  readonly title: string;
  readonly summary: string;
};

const BLOB = `${REPOSITORY}/blob/main`;

export const escapeHtml = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

/** 文書の中の相対リンクを、サイトの中のページか、GitHub のファイルへ向け直す。 */
export function siteLink(href: string, source: string, pages: readonly Page[]): string {
  if (/^([a-z]+:|#)/.test(href)) return href;
  const target = new URL(href, `file:///${source}`);
  const file = decodeURIComponent(target.pathname.slice(1));
  const page = pages.find((p) => p.source === file);
  return (page?.path ?? `${BLOB}/${file}`) + target.hash;
}

type Heading = { readonly id: string; readonly text: string; readonly depth: number };

const contentsOf = (headings: readonly Heading[]) =>
  headings.length === 0
    ? ''
    : `<details class="toc" open><summary>目次</summary><nav aria-label="目次">${headings
        .map(
          ({ id, text, depth }) => `<a class="depth${depth}" href="#${id}">${escapeHtml(text)}</a>`,
        )
        .join('')}</nav></details>`;

// @trace SPEC-ARCH-007
export function layout(
  title: string,
  body: string,
  pages: readonly Page[],
  path: string,
  headings: readonly Heading[] = [],
): string {
  const links = [
    { path: 'index.html', title: project.name },
    ...pages,
    { path: 'coverage/index.html', title: 'カバレッジ' },
  ].map(
    (p) =>
      `<a href="${p.path}"${p.path === path ? ' aria-current="page"' : ''}>${escapeHtml(p.title)}</a>`,
  );
  return `<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <header><nav aria-label="文書">${links.join('\n')}</nav></header>
    <div class="${headings.length > 0 ? 'with-toc' : ''}">
${contentsOf(headings)}
<main>
${body}
</main>
    </div>
  </body>
</html>
`;
}

type Result = 'passed' | 'failed' | 'skipped';
const RESULTS: Record<Result, string> = {
  passed: '合格',
  failed: '不合格',
  skipped: '飛ばした',
};

/** コードを変えるたびに変わるので、リポジトリの文書には書かず、サイトにだけ出すもの。 */
export type Facts = {
  /** `ファイル 宣言の名前` から、宣言の行 */
  readonly lines: ReadonlyMap<string, number>;
  /** テストの ID から、結果 */
  readonly results: ReadonlyMap<string, Result>;
};
const NO_FACTS: Facts = { lines: new Map(), results: new Map() };

/** Vitest の `json` の出力のうち、使う部分。 */
export type VitestReport = {
  readonly testResults: readonly {
    readonly assertionResults: readonly {
      readonly ancestorTitles: readonly string[];
      readonly status: string;
    }[];
  }[];
};

/** テストの ID ごとの結果。1 つでも失敗か未実行があれば、合格にしない。 */
export function readResults({ testResults }: VitestReport): Map<string, Result> {
  const results = new Map<string, Result>();
  for (const { ancestorTitles, status } of testResults.flatMap((f) => f.assertionResults)) {
    const id = ancestorTitles[0]?.split(' ')[0] ?? '';
    const before = results.get(id);
    if (status === 'failed' || before === 'failed') results.set(id, 'failed');
    else if (status !== 'passed' || before === 'skipped') results.set(id, 'skipped');
    else results.set(id, 'passed');
  }
  return results;
}

/** テストの行の印か、そこへのリンクの後ろに、結果を付ける。 */
const withResults = (html: string, results: Facts['results']) =>
  html.replaceAll(
    /<a id="[^"]+"><\/a>([A-Z0-9-]+)|<a href="[^"#]*#[^"]+">([A-Z0-9-]+)<\/a>/g,
    (found, row?: string, link?: string) => {
      const result = results.get(row ?? link ?? '');
      return result ? `${found} <span class="result ${result}">${RESULTS[result]}</span>` : found;
    },
  );

// @trace SPEC-ARCH-003 SPEC-ARCH-009
/** `draw` は、Mermaid の本文を SVG にする。 */
export async function renderPage(
  markdown: string,
  page: Page,
  pages: readonly Page[],
  draw: (source: string) => Promise<string>,
  { lines, results }: Facts = NO_FACTS,
): Promise<string> {
  const headings: Heading[] = [];
  const marked = new Marked({
    async: true,
    async walkTokens(token) {
      if (token.type !== 'code' || token.lang !== 'mermaid') return;
      const svg = await draw(token.text);
      Object.assign(token, { type: 'html', text: `<div class="diagram">${svg}</div>` });
    },
    renderer: {
      heading({ tokens, depth, text }: Tokens.Heading) {
        const isListed = depth === 2 || depth === 3;
        const id = `h${headings.length + 1}`;
        if (isListed) headings.push({ id, text: text.replaceAll('`', ''), depth });
        return `<h${depth}${isListed ? ` id="${id}"` : ''}>${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
      link({ href, tokens, text }: Tokens.Link) {
        const target = siteLink(href, page.source, pages);
        const line = lines.get(`${target.replace(`${BLOB}/`, '')} ${text}`);
        const url = line ? `${target}#L${line}` : target;
        return `<a href="${escapeHtml(url)}">${this.parser.parseInline(tokens)}</a>`;
      },
    },
  });
  const html = (await marked.parse(markdown))
    .replaceAll('<table>', '<div class="table"><table>')
    .replaceAll('</table>', '</table></div>')
    .replaceAll(
      new RegExp(`${MATRIX_MARK}\\s*<div class="table">`, 'g'),
      '<div class="table matrix">',
    );
  return layout(
    `${page.title} — ${project.name}`,
    withResults(html, results),
    pages,
    page.path,
    headings,
  );
}
