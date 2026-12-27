<!-- spec/usdm/*.yaml と、コードの印から `just trace` で生成する。直接編集しない。 -->

# テスト仕様書 — usdm-dev-template

テストの一覧。名前が、確かめる条件と期待する結果を表す。手順はリンク先のテストコードにある。分け方・環境・技法・合格の基準は[テスト設計書](../../docs/design/test-design.md)にある。

- 関連文書: [要求仕様書](requirements-spec.md)、[トレーサビリティマトリクス](traceability-matrix.md)

## テストレベル

| ID の頭 | レベル | 確かめること | 件数 |
|---|---|---|---|
| `UT-` | コンポーネントテスト | 画面や外のサービスを使わない計算。Vitest で動かす | 33 |
| `ST-` | システムテスト | 本物の画面での操作。Playwright で動かす | 0 |
| `SA-` | 静的な検査 | 部品の依存の向き。動かす前のコードを調べる | 3 |

同じテストを値を変えて繰り返すものは、1 件と数える。乱数で多数の本文や操作を作って、いつも成り立つ性質を確かめるテストもある。

## コンポーネントテスト（UT）

| ID | 確かめること | 検証する仕様 | テストコード |
|---|---|---|---|
| <a id="ut-constant"></a>UT-CONSTANT | **仕様の定数**<br>・コードの値と同じ | [SPEC-ARCH-002](traceability-matrix.md#spec-arch-002) | [constants.test.ts](../../spec/tests/constants.test.ts) |
| <a id="ut-doc"></a>UT-DOC | **生成する文書の中身**<br>・要求仕様書に、理由・仕様・計画の Issue を書く<br>・仕様書に、定数・種別・検証の方法を書く<br>・テスト仕様書に、中のテストの名前を並べる<br>・data | [SPEC-ARCH-002](traceability-matrix.md#spec-arch-002) | [trace.test.ts](../../spec/tests/trace.test.ts) |
| <a id="ut-facts"></a>UT-FACTS | **サイトにだけ出すもの**<br>・実装のリンクを、宣言の行へ向ける<br>・テストの ID の横に結果を出し、結果のないものには何も付けない<br>・仕様とファイルの表だけに、見出しを固定する印を付ける<br>・同じ ID のテストが 1 つでも失敗か未実行なら、合格にしない | [SPEC-ARCH-009](traceability-matrix.md#spec-arch-009) | [pages.test.ts](../../spec/tests/pages.test.ts) |
| <a id="ut-matrix"></a>UT-MATRIX | **仕様とファイルの表**<br>・仕様とファイルの交わる所に数を書く<br>・ほかのグループのファイルを、列に出さない<br>・同じ名前のファイルは、場所まで書く | [SPEC-ARCH-008](traceability-matrix.md#spec-arch-008) | [trace.test.ts](../../spec/tests/trace.test.ts) |
| <a id="ut-nav"></a>UT-NAV | **サイトの上の欄**<br>・すべての文書とカバレッジへのリンクを並べる | [SPEC-ARCH-007](traceability-matrix.md#spec-arch-007) | [pages.test.ts](../../spec/tests/pages.test.ts) |
| <a id="ut-page"></a>UT-PAGE | **サイトのページ**<br>・…へのリンクを、正しい所へ向ける<br>・見出しを目次にし、図を描き、今のページに印を付ける | [SPEC-ARCH-003](traceability-matrix.md#spec-arch-003) | [pages.test.ts](../../spec/tests/pages.test.ts) |
| <a id="ut-settings"></a>UT-SETTINGS | **GitHub の設定で足りないもの**<br>・そろっていれば、何もしない<br>・何もなければ、すべてを作り、main の保護を最後にする<br>・CI の処理の名前が違うルールセットは、同じものを直す<br>・main の保護で、PR と CI を必須にし、強制 push と削除を禁止する | [SPEC-ARCH-004](traceability-matrix.md#spec-arch-004) | [settings.test.ts](../../spec/tests/settings.test.ts) |
| <a id="ut-settingsrun"></a>UT-SETTINGSRUN | **GitHub の設定を行う**<br>・指定がなければ、行うことを文で出すだけにする<br>・1 つ失敗しても、ほかは行い、失敗を知らせる | [SPEC-ARCH-005](traceability-matrix.md#spec-arch-005) | [settings.test.ts](../../spec/tests/settings.test.ts) |
| <a id="ut-shorten"></a>UT-SHORTEN | **題を縮める**<br>・上限までの題は、そのまま返す<br>・上限を超える題は、終わりを … にして上限に収める<br>・前後の空白を除く | [SPEC-TITLE-001](traceability-matrix.md#spec-title-001)<br>[SPEC-TITLE-002](traceability-matrix.md#spec-title-002) | [shorten.test.ts](../../src/core/shorten.test.ts) |
| <a id="ut-shortentwice"></a>UT-SHORTENTWICE | **題を 2 回縮める**<br>・…は、もう変わらない | [SPEC-TITLE-003](traceability-matrix.md#spec-title-003) | [shorten.test.ts](../../src/core/shorten.test.ts) |
| <a id="ut-speclink"></a>UT-SPECLINK | **仕様の ID のリンク**<br>・要求仕様書から、仕様書の行へ飛ぶ<br>・仕様書とマトリクスの間を、行き来する<br>・マトリクスのテストの ID から、テスト仕様書の行へ飛ぶ<br>・data<br>・1 つの ID を分け合うテストでは、飛び先を 1 つだけにする | [SPEC-ARCH-006](traceability-matrix.md#spec-arch-006) | [trace.test.ts](../../spec/tests/trace.test.ts) |
| <a id="ut-trace"></a>UT-TRACE | **つながりの検査**<br>・そろっていれば、何も言わない<br>・…を見つける<br>・印を、説明の後ろの宣言と結び付ける | [SPEC-ARCH-002](traceability-matrix.md#spec-arch-002) | [trace.test.ts](../../spec/tests/trace.test.ts) |

## 静的な検査（SA）

| ID | 確かめること | 検証する仕様 | テストコード |
|---|---|---|---|
| <a id="sa-layer"></a>SA-LAYER | **部品の依存の向き**<br>・いろいろな書き方の import を見つける<br>・どのフォルダにも、使ってよい部品を決めてある<br>・… は、決めた部品だけを使う | [SPEC-ARCH-001](traceability-matrix.md#spec-arch-001) | [layers.test.ts](../../spec/tests/layers.test.ts) |
