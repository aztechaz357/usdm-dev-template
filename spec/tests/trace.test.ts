import { describe, expect, it } from 'vitest';
import {
  casesSpec,
  requirementsSpec,
  specification,
  traceabilityMatrix,
} from '../tools/documents.ts';
import { findProblems, type Group, readTags, type TraceData } from '../tools/trace.ts';

const data: TraceData = {
  groups: [
    {
      group: 'X',
      title: '例',
      summary: '例',
      parameters: [{ name: 'gap', value: 5, unit: 'px', text: '間隔' }],
      requirements: [
        {
          id: 'REQ-X-01',
          text: 'できること',
          reason: '必要なため',
          status: 'implemented',
          specs: [
            { id: 'SPEC-X-001', text: '<<S>> を表示する' },
            { id: 'SPEC-X-002', text: 'gap 離す', kind: 'constraint', params: ['gap'] },
          ],
        },
        {
          id: 'REQ-X-02',
          text: 'これから',
          reason: '必要なため',
          status: 'planned',
          issue: 7,
          specs: [{ id: 'SPEC-X-003', text: '後で作る' }],
        },
      ],
    },
  ],
  code: [
    { symbol: 'a', file: 'packages/core/src/a.ts', specs: ['SPEC-X-001'] },
    { symbol: 'b', file: 'packages/core/src/a.ts', specs: ['SPEC-X-001'] },
  ],
  tests: [
    {
      id: 'UT-A',
      title: '計算',
      file: 'packages/core/src/a.test.ts',
      specs: ['SPEC-X-001'],
      details: ['%s を足す', '引く'],
    },
    { id: 'SA-A', title: '検査', file: 'spec/tests/a.test.ts', specs: ['SPEC-X-002'] },
  ],
};
const [a, b] = data.tests;
if (!a || !b) throw new Error('例がない');

// @verifies SPEC-ARCH-002
describe('UT-TRACE つながりの検査', () => {
  it('そろっていれば、何も言わない', () => {
    expect(findProblems(data)).toEqual([]);
  });

  it.each<[string, Partial<TraceData>, string]>([
    ['テストのない仕様', { tests: [a] }, 'SPEC-X-002: 検証するテストがない'],
    ['実装の印のない仕様', { code: [] }, 'SPEC-X-001: 実装の印がない'],
    ['ID のないテスト', { tests: [a, b, { ...a, id: '' }] }, 'ID がないか、形が違う'],
    ['仕様の印のないテスト', { tests: [a, b, { ...a, id: 'UT-B', specs: [] }] }, 'UT-B: 検証する'],
    ['ID の重なり', { tests: [a, b, { ...a, file: 'b.test.ts' }] }, 'UT-A: ID が重なっている'],
    [
      '存在しない仕様を指す印',
      { code: [...data.code, { symbol: 'c', file: 'c.ts', specs: ['SPEC-X-009'] }] },
      'c.ts の c: 仕様 SPEC-X-009 がない',
    ],
  ])('%sを見つける', (_name, part, message) => {
    const problems = findProblems({ ...data, ...part });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain(message);
  });

  it('印を、説明の後ろの宣言と結び付ける', () => {
    const code = '// @trace SPEC-X-001 SPEC-X-002\n/** 説明 */\nexport async function run() {}\n';
    expect(readTags(code, 'trace')).toEqual([
      { line: 3, symbol: 'run', specs: ['SPEC-X-001', 'SPEC-X-002'] },
    ]);
    expect(readTags(code, 'verifies')).toEqual([]);
  });
});

// @verifies SPEC-ARCH-002
describe('UT-DOC 生成する文書の中身', () => {
  const lineOf = (document: string, part: string) =>
    document.split('\n').find((l) => l.includes(part));

  it('要求仕様書に、理由・仕様・計画の Issue を書く', () => {
    const document = requirementsSpec(data);
    expect(lineOf(document, '| 理由 |')).toContain('必要なため');
    expect(lineOf(document, 'SPEC-X-001')).toContain('&lt;&lt;S>> を表示する');
    expect(lineOf(document, '**REQ-X-02**')).toContain('📝 計画 [#7]');
  });

  it('仕様書に、定数・種別・検証の方法を書く', () => {
    expect(specification(data)).toContain('| `gap` | 5 | px | 間隔 | X |');
    expect(lineOf(specification(data), '**[SPEC-X-002]')).toContain('| `gap`（5 px）離す |');
    expect(lineOf(specification(data), '**[SPEC-X-001]')).toContain('| 機能 | UT 1 |');
    expect(lineOf(specification(data), '**[SPEC-X-002]')).toContain('| 制約 | SA 1 |');
  });

  it('テスト仕様書に、中のテストの名前を並べる', () => {
    expect(lineOf(casesSpec(data), 'UT-A |')).toContain('**計算**<br>・… を足す<br>・引く');
    expect(lineOf(casesSpec(data), '| `UT-` |')).toContain('| 2 |');
  });
});

// @verifies SPEC-ARCH-008
describe('UT-MATRIX 仕様とファイルの表', () => {
  const A = '[a.ts](../../packages/core/src/a.ts)';

  it('仕様とファイルの交わる所に数を書く', () => {
    const lines = traceabilityMatrix(data).split('\n');
    expect(lines).toContain(`| 仕様 | ${A} | UT | SA |`);
    expect(lines).toContain('| [SPEC-X-001](#spec-x-001) | ● | 1 |  |');
    expect(lines).toContain('| [SPEC-X-002](#spec-x-002) |  |  | 1 |');
  });

  it('ほかのグループのファイルを、列に出さない', () => {
    const [x] = data.groups;
    if (!x) throw new Error('例がない');
    const specs = [{ id: 'SPEC-Y-001', text: '別のこと' }];
    const y: Group = {
      group: 'Y',
      title: '別の例',
      summary: '別',
      requirements: [{ id: 'REQ-Y-01', text: '別', reason: '別', status: 'implemented', specs }],
    };
    const code = [...data.code, { symbol: 'c', file: 'src/ui/c.ts', specs: ['SPEC-Y-001'] }];
    const lines = traceabilityMatrix({ ...data, groups: [x, y], code }).split('\n');
    expect(lines).toContain(`| 仕様 | ${A} | UT | SA |`);
    expect(lines).toContain('| 仕様 | [c.ts](../../src/ui/c.ts) | UT | SA |');
  });

  it('同じ名前のファイルは、場所まで書く', () => {
    const code = [...data.code, { symbol: 'c', file: 'src/ui/a.ts', specs: ['SPEC-X-001'] }];
    expect(traceabilityMatrix({ ...data, code })).toContain(
      '| 仕様 | [packages/core/src/a.ts](../../packages/core/src/a.ts) | [src/ui/a.ts](../../src/ui/a.ts) |',
    );
  });
});

// @verifies SPEC-ARCH-006
describe('UT-SPECLINK 仕様の ID のリンク', () => {
  const anchor = '<a id="spec-x-001"></a>';

  it('要求仕様書から、仕様書の行へ飛ぶ', () => {
    expect(requirementsSpec(data)).toContain('[SPEC-X-001](specification.md#spec-x-001)');
    expect(specification(data)).toContain(anchor);
  });

  it('仕様書とマトリクスの間を、行き来する', () => {
    expect(specification(data)).toContain('[SPEC-X-001](traceability-matrix.md#spec-x-001)');
    expect(traceabilityMatrix(data)).toContain(
      `${anchor}**[SPEC-X-001](specification.md#spec-x-001)**`,
    );
  });

  it('マトリクスのテストの ID から、テスト仕様書の行へ飛ぶ', () => {
    expect(traceabilityMatrix(data)).toContain('[UT-A](test-spec.md#ut-a)');
    expect(casesSpec(data)).toContain('| <a id="ut-a"></a>UT-A |');
  });

  it('1 つの ID を分け合うテストでは、飛び先を 1 つだけにする', () => {
    const document = casesSpec({ ...data, tests: [a, { ...a, title: '続き' }, b] });
    expect(document.split('<a id="ut-a">')).toHaveLength(2);
  });
});
