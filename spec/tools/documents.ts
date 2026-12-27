/** 要求仕様書・仕様書・テスト仕様書・トレーサビリティマトリクスを組み立てる。ファイルの読み書きはしない。 */
import { project, REPOSITORY } from './project.ts';
import {
  allSpecs,
  type Group,
  type Requirement,
  type Spec,
  type TestCase,
  type TraceData,
} from './trace.ts';

const ISSUES = `${REPOSITORY}/issues`;
const ARCHITECTURE = '[アーキテクチャ設計書](../../docs/design/architecture-design.md)';
const TEST_DESIGN = '[テスト設計書](../../docs/design/test-design.md)';
const REQUIREMENTS = '[要求仕様書](requirements-spec.md)';
const SPECIFICATION = '[仕様書](specification.md)';
const TEST_SPEC = '[テスト仕様書](test-spec.md)';
const MATRIX = '[トレーサビリティマトリクス](traceability-matrix.md)';

/** 生成した文書の置き場所から、リポジトリの中のファイルへのリンク。 */
const linkTo = (text: string, file: string) => `[${text}](../../${file})`;
/** サイトで、見出しを固定する表の前に置く印。 */
export const MATRIX_MARK = '<!-- matrix -->';
const unique = (items: readonly string[]) => [...new Set(items)];
const cell = (text: string) => text.replaceAll('|', '\\|').replaceAll('\n', ' ');
const row = (...cells: string[]) => `| ${cells.map(cell).join(' | ')} |`;
const table = (header: string[], rows: string[][]) => [
  row(...header),
  `|${header.map(() => '---|').join('')}`,
  ...rows.map((r) => row(...r)),
];
/** 仕様の文には `<...>` も出てくる。タグとして消えないようにする */
const plain = (text: string) => text.replaceAll('<', '&lt;');

/** 仕様の文の中の定数の名前に、値を添える。 */
const textOf = ({ text, params = [] }: Spec, { parameters = [] }: Group) =>
  params.reduce((written, name) => {
    const p = parameters.find((one) => one.name === name);
    return p ? written.replace(`${name} `, `\`${name}\`（${p.value} ${p.unit}）`) : written;
  }, plain(text));

const head = (title: string) => [
  '<!-- spec/usdm/*.yaml と、コードの印から `just trace` で生成する。直接編集しない。 -->',
  '',
  `# ${title} — ${project.name}`,
  '',
];

const statusOf = ({ status, issue }: Requirement) =>
  status === 'implemented'
    ? '✅ 実装済'
    : `📝 計画${issue ? ` [#${issue}](${ISSUES}/${issue})` : ''}`;
const kindOf = (spec: Spec) => (spec.kind ? '制約' : '機能');
const anchorOf = (g: Group) => g.group.toLowerCase();
const titleOf = (g: Group) => `${g.group} — ${g.title}`;
const requirementLink = (id: string, g: Group) => `[${id}](requirements-spec.md#${anchorOf(g)})`;

// @trace SPEC-ARCH-006
/** 仕様書の、その仕様の行（説明）へのリンク。 */
const toSpecification = (id: string) => `[${id}](specification.md#${id.toLowerCase()})`;
/** マトリクスの、その仕様の行（実装とテスト）へのリンク。 */
const toMatrix = (id: string) => `[${id}](traceability-matrix.md#${id.toLowerCase()})`;
/** テスト仕様書の、そのテストの行へのリンク。 */
const toTest = (id: string) => `[${id}](test-spec.md#${id.toLowerCase()})`;
/** リンクの飛び先の行に付ける印。 */
const anchor = (id: string) => `<a id="${id.toLowerCase()}"></a>`;

export function requirementsSpec({ groups }: TraceData): string {
  return [
    ...head('要求仕様書（USDM）'),
    '要求 → 理由 → 説明 → 仕様の階層で書く。要求は「できること」、仕様は実装とテストで確かめられる粒度の振る舞いを表す。',
    '',
    '- 原本: `spec/usdm/*.yaml`',
    `- 関連文書: ${[SPECIFICATION, MATRIX, TEST_SPEC, ARCHITECTURE].join('、')}`,
    '',
    '## 一覧',
    '',
    ...table(
      ['要求グループ', '要求', '仕様', '状態'],
      groups.map((g) => {
        const planned = g.requirements.filter((r) => r.status === 'planned').length;
        return [
          `[${titleOf(g)}](#${anchorOf(g)})`,
          String(g.requirements.length),
          String(allSpecs([g]).length),
          planned === 0 ? '実装済' : `一部は計画（${planned} 件の要求）`,
        ];
      }),
    ),
    ...groups.flatMap((g) => [
      '',
      `<a id="${anchorOf(g)}"></a>`,
      '',
      `## ${titleOf(g)}`,
      '',
      g.summary,
      ...g.requirements.flatMap((r) => [
        '',
        `### ${r.id} ${r.text}`,
        '',
        ...table(
          ['区分', 'ID', '内容', '状態'],
          [
            ['**要求**', `**${r.id}**`, `**${r.text}**`, statusOf(r)],
            ['理由', '', r.reason, ''],
            ...(r.description ? [['説明', '', r.description, '']] : []),
            ...(r.specs ?? []).map((s) => [
              '仕様',
              toSpecification(s.id),
              textOf(s, g),
              s.kind ? '制約' : '',
            ]),
          ],
        ),
      ]),
    ]),
    '',
  ].join('\n');
}

const LEVELS = [
  ['UT', 'コンポーネントテスト', '画面や外のサービスを使わない計算。Vitest で動かす'],
  ['ST', 'システムテスト', '本物の画面での操作。Playwright で動かす'],
  ['SA', '静的な検査', '部品の依存の向き。動かす前のコードを調べる'],
] as const;

const levelOf = (id: string) => id.split('-')[0] ?? '';

export function specification({ groups, tests }: TraceData): string {
  const methods = (id: string) =>
    LEVELS.flatMap(([level]) => {
      const found = tests.filter((t) => levelOf(t.id) === level && t.specs.includes(id));
      return found.length > 0 ? [`${level} ${unique(found.map((t) => t.id)).length}`] : [];
    }).join('、') || '—';
  return [
    ...head('仕様書'),
    `${REQUIREMENTS}の仕様を 1 件ずつ取り出し、上位の要求・種別・検証の方法をまとめる。`,
    '',
    '- **仕様の ID** から、マトリクスのその行（実装とテスト）へ飛べる',
    '- **種別**: 「機能」は、実装とテストの両方が必要。「制約」は構造や性質の決まりで、テストだけが必要',
    `- **検証**: 確かめているテストの ID の数。レベルの意味は${TEST_DESIGN}にある`,
    '',
    '## 定数',
    '',
    ...table(
      ['名前', '値', '単位', '内容', 'グループ'],
      groups.flatMap((g) =>
        (g.parameters ?? []).map((p) => [
          `\`${p.name}\``,
          String(p.value),
          p.unit,
          p.text,
          g.group,
        ]),
      ),
    ),
    ...groups.flatMap((g) => [
      '',
      `## ${titleOf(g)}`,
      '',
      ...table(
        ['仕様', '内容', '上位の要求', '種別', '検証', '状態'],
        allSpecs([g]).map(({ spec, requirement, parentId }) => [
          `${anchor(spec.id)}**${toMatrix(spec.id)}**`,
          textOf(spec, g),
          requirementLink(parentId, g),
          kindOf(spec),
          methods(spec.id),
          statusOf(requirement),
        ]),
      ),
    ]),
    '',
  ].join('\n');
}

/** 値を変えて繰り返すテストの名前から、値の入る場所の記号を除く。 */
export const nameOf = (detail: string) =>
  /^%\w$/.test(detail) ? '値を変えて繰り返す確認' : detail.replaceAll(/%\w/g, '…');

/** テスト仕様書。名前を `test` で始めると、テストの中で呼んだ所が Vitest の一覧に載ってしまう。 */
export function casesSpec({ tests }: TraceData): string {
  const of = (level: string) => tests.filter((t) => levelOf(t.id) === level);
  const total = (list: readonly TestCase[]) =>
    list.reduce((n, t) => n + (t.details ? unique(t.details.map(nameOf)).length : 1), 0);
  return [
    ...head('テスト仕様書'),
    `テストの一覧。名前が、確かめる条件と期待する結果を表す。手順はリンク先のテストコードにある。分け方・環境・技法・合格の基準は${TEST_DESIGN}にある。`,
    '',
    `- 関連文書: ${[REQUIREMENTS, MATRIX].join('、')}`,
    '',
    '## テストレベル',
    '',
    ...table(
      ['ID の頭', 'レベル', '確かめること', '件数'],
      LEVELS.map(([level, name, text]) => [`\`${level}-\``, name, text, String(total(of(level)))]),
    ),
    '',
    '同じテストを値を変えて繰り返すものは、1 件と数える。乱数で多数の本文や操作を作って、いつも成り立つ性質を確かめるテストもある。',
    ...LEVELS.filter(([level]) => of(level).length > 0).flatMap(([level, name]) => [
      '',
      `## ${name}（${level}）`,
      '',
      ...table(
        ['ID', '確かめること', '検証する仕様', 'テストコード'],
        // いくつかの行で分け合う ID は、はじめの行だけを飛び先にする
        of(level).map((t, i, all) => [
          all.findIndex((o) => o.id === t.id) === i ? `${anchor(t.id)}${t.id}` : t.id,
          plain(t.details ? '' : t.title) ||
            [
              `**${plain(t.title)}**`,
              ...unique((t.details ?? []).map(nameOf)).map((d) => `・${plain(d)}`),
            ].join('<br>'),
          t.specs.map(toMatrix).join('<br>'),
          linkTo(t.file.split('/').at(-1) ?? '', t.file),
        ]),
      ),
    ]),
    '',
  ].join('\n');
}

/** ファイルの名前。同じ名前のものが並ぶときは、場所まで書いて見分ける。 */
const labelsOf = (files: readonly string[]) => {
  const nameOfFile = (file: string) => file.split('/').at(-1) ?? file;
  return files.map((file) =>
    files.filter((f) => nameOfFile(f) === nameOfFile(file)).length > 1 ? file : nameOfFile(file),
  );
};

// @trace SPEC-ARCH-008
/** 1 つのグループの、仕様とファイルの対応。関係するファイルだけを列にする。 */
function filesTable(
  specs: readonly Spec[],
  { tests, code }: TraceData,
  levels: readonly string[],
): string[] {
  const ids = specs.map((s) => s.id);
  const files = unique(
    code.filter((c) => c.specs.some((id) => ids.includes(id))).map((c) => c.file),
  ).sort();
  const labels = labelsOf(files);
  return table(
    ['仕様', ...files.map((file, i) => linkTo(labels[i] ?? file, file)), ...levels],
    ids.map((id) => [
      `[${id}](#${id.toLowerCase()})`,
      ...files.map((file) =>
        code.some((c) => c.file === file && c.specs.includes(id)) ? '●' : '',
      ),
      ...levels.map((level) => {
        const found = tests.filter((t) => levelOf(t.id) === level && t.specs.includes(id));
        return found.length > 0 ? String(unique(found.map((t) => t.id)).length) : '';
      }),
    ]),
  );
}

export function traceabilityMatrix(data: TraceData): string {
  const { groups, tests, code } = data;
  const placed = allSpecs(groups);
  const done = placed.filter((p) => p.requirement.status === 'implemented');
  const needsCode = done.filter((p) => p.spec.kind !== 'constraint');
  const verifying = (id: string) => tests.filter((t) => t.specs.includes(id));
  const implementing = (id: string) => code.filter((c) => c.specs.includes(id));
  const levels = LEVELS.map(([l]) => l).filter((l) => tests.some((t) => levelOf(t.id) === l));
  const files = unique(code.map((c) => c.file)).sort();
  return [
    ...head('トレーサビリティマトリクス'),
    '要求から仕様、実装、テストまでのつながりを示す。抜けや食い違いがあると CI が失敗する。',
    '',
    '- つながりの原本: `spec/usdm/*.yaml` と、コードの `// @trace`（実装）・`// @verifies`（検証）の印',
    `- 関連文書: ${[REQUIREMENTS, TEST_SPEC].join('、')}`,
    '',
    '## 1. 網羅の状況',
    '',
    ...table(
      ['対象', '件数', 'つながりあり'],
      [
        [
          '実装済みの仕様 → テスト',
          String(done.length),
          String(done.filter((p) => verifying(p.spec.id).length > 0).length),
        ],
        [
          '実装済みの仕様 → 実装（制約を除く）',
          String(needsCode.length),
          String(needsCode.filter((p) => implementing(p.spec.id).length > 0).length),
        ],
        [
          'テスト → 仕様',
          String(tests.length),
          String(tests.filter((t) => t.specs.length > 0).length),
        ],
        ['計画中の仕様', String(placed.length - done.length), '—'],
      ],
    ),
    '',
    '## 2. 要求 → 仕様 → 実装 → テスト',
    ...groups.flatMap((g) => [
      '',
      `### ${titleOf(g)}`,
      '',
      ...table(
        ['要求', '仕様', '実装', 'テスト', '状態'],
        placed
          .filter((p) => p.group === g)
          .map(({ spec, requirement, parentId }) => [
            requirementLink(parentId, g),
            `${anchor(spec.id)}**${toSpecification(spec.id)}** ${textOf(spec, g)}`,
            implementing(spec.id)
              .map((c) => linkTo(c.symbol, c.file))
              .join('<br>') || '—',
            unique(verifying(spec.id).map((t) => toTest(t.id))).join('<br>') || '—',
            requirement.status === 'implemented' ? '✅' : statusOf(requirement),
          ]),
      ),
    ]),
    '',
    '## 3. 仕様 × ファイル（XDDP 形式）',
    '',
    '●は、仕様を実装しているファイル。数字は、テストの段階ごとの ID の数。仕様を変えるときは行を横に見て影響するファイルを、ファイルを変えるときは列を縦に見て確かめ直す仕様を探す。',
    ...groups.flatMap((g) => {
      const specs = done.filter((p) => p.group === g).map((p) => p.spec);
      if (specs.length === 0) return [];
      return ['', `### ${titleOf(g)}`, '', MATRIX_MARK, '', ...filesTable(specs, data, levels)];
    }),
    '',
    '## 4. 実装 → 仕様',
    '',
    'コードを変えるときに、どの仕様に影響するかを調べるための逆引き。',
    '',
    ...table(
      ['ファイル', '仕様'],
      files.map((file) => [
        linkTo(file, file),
        unique(code.filter((c) => c.file === file).flatMap((c) => c.specs))
          .sort()
          .map((id) => `[${id}](#${id.toLowerCase()})`)
          .join('、'),
      ]),
    ),
    '',
  ].join('\n');
}
