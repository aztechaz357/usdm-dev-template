<!-- spec/usdm/*.yaml と、コードの印から `just trace` で生成する。直接編集しない。 -->

# トレーサビリティマトリクス — usdm-dev-template

要求から仕様、実装、テストまでのつながりを示す。抜けや食い違いがあると CI が失敗する。

- つながりの原本: `spec/usdm/*.yaml` と、コードの `// @trace`（実装）・`// @verifies`（検証）の印
- 関連文書: [要求仕様書](requirements-spec.md)、[テスト仕様書](test-spec.md)

## 1. 網羅の状況

| 対象 | 件数 | つながりあり |
|---|---|---|
| 実装済みの仕様 → テスト | 12 | 12 |
| 実装済みの仕様 → 実装（制約を除く） | 10 | 10 |
| テスト → 仕様 | 13 | 13 |
| 計画中の仕様 | 1 | — |

## 2. 要求 → 仕様 → 実装 → テスト

### TITLE — 題の表示（見本）

| 要求 | 仕様 | 実装 | テスト | 状態 |
|---|---|---|---|---|
| [REQ-TITLE-01](requirements-spec.md#title) | <a id="spec-title-001"></a>**[SPEC-TITLE-001](specification.md#spec-title-001)** `max_length`（20 文字）を超える題は、終わりを「…」にして上限に収める | [shorten](../../src/core/shorten.ts) | [UT-SHORTEN](test-spec.md#ut-shorten) | ✅ |
| [REQ-TITLE-01](requirements-spec.md#title) | <a id="spec-title-002"></a>**[SPEC-TITLE-002](specification.md#spec-title-002)** 題の前後の空白は除く | [shorten](../../src/core/shorten.ts) | [UT-SHORTEN](test-spec.md#ut-shorten) | ✅ |
| [REQ-TITLE-01](requirements-spec.md#title) | <a id="spec-title-003"></a>**[SPEC-TITLE-003](specification.md#spec-title-003)** 縮めた題をもう一度縮めても、変わらない | — | [UT-SHORTENTWICE](test-spec.md#ut-shortentwice) | ✅ |
| [REQ-TITLE-02](requirements-spec.md#title) | <a id="spec-title-004"></a>**[SPEC-TITLE-004](specification.md#spec-title-004)** 縮めた題にカーソルを置くと、元の題を出す | — | — | 📝 計画 |

### ARCH — 構造と文書

| 要求 | 仕様 | 実装 | テスト | 状態 |
|---|---|---|---|---|
| [REQ-ARCH-01](requirements-spec.md#arch) | <a id="spec-arch-001"></a>**[SPEC-ARCH-001](specification.md#spec-arch-001)** 部品ごとに決めたもの以外の、外の部品を使わない | — | [SA-LAYER](test-spec.md#sa-layer) | ✅ |
| [REQ-ARCH-01](requirements-spec.md#arch) | <a id="spec-arch-002"></a>**[SPEC-ARCH-002](specification.md#spec-arch-002)** 仕様・実装・テストのつながりの抜けと食い違いを見つけ、CI を失敗させる | [findProblems](../../spec/tools/trace.ts) | [UT-CONSTANT](test-spec.md#ut-constant)<br>[UT-DOC](test-spec.md#ut-doc)<br>[UT-TRACE](test-spec.md#ut-trace) | ✅ |
| [REQ-ARCH-01](requirements-spec.md#arch) | <a id="spec-arch-003"></a>**[SPEC-ARCH-003](specification.md#spec-arch-003)** 文書を 1 つのサイトにまとめる。文書どうしのリンクはサイトの中で、コードへのリンクは GitHub でつながる | [renderPage](../../spec/tools/pages.ts) | [UT-PAGE](test-spec.md#ut-page) | ✅ |
| [REQ-ARCH-01](requirements-spec.md#arch) | <a id="spec-arch-006"></a>**[SPEC-ARCH-006](specification.md#spec-arch-006)** 仕様の ID から、仕様書の説明と、マトリクスの実装・テストへ飛べる。テストの ID から、テスト仕様書の説明へ飛べる | [toSpecification](../../spec/tools/documents.ts) | [UT-SPECLINK](test-spec.md#ut-speclink) | ✅ |
| [REQ-ARCH-01](requirements-spec.md#arch) | <a id="spec-arch-007"></a>**[SPEC-ARCH-007](specification.md#spec-arch-007)** サイトのどのページからも、すべての文書とカバレッジへ飛べる | [layout](../../spec/tools/pages.ts) | [UT-NAV](test-spec.md#ut-nav) | ✅ |
| [REQ-ARCH-01](requirements-spec.md#arch) | <a id="spec-arch-008"></a>**[SPEC-ARCH-008](specification.md#spec-arch-008)** 仕様とファイルの対応を、要求グループごとの表にする。列は、そのグループに関係するファイルだけにする。サイトでは、表を動かしても、見出しの行と仕様の ID の列が残る | [filesTable](../../spec/tools/documents.ts) | [UT-MATRIX](test-spec.md#ut-matrix) | ✅ |
| [REQ-ARCH-01](requirements-spec.md#arch) | <a id="spec-arch-009"></a>**[SPEC-ARCH-009](specification.md#spec-arch-009)** サイトでは、実装のリンクから宣言の行へ飛べ、テストの ID の横に結果が出る | [renderPage](../../spec/tools/pages.ts) | [UT-FACTS](test-spec.md#ut-facts) | ✅ |
| [REQ-ARCH-02](requirements-spec.md#arch) | <a id="spec-arch-004"></a>**[SPEC-ARCH-004](specification.md#spec-arch-004)** ラベル・Pages・ロードマップ・main の保護のうち、足りないものだけを作る。そろっていれば何もしない | [missingSteps](../../setup/settings.ts) | [UT-SETTINGS](test-spec.md#ut-settings) | ✅ |
| [REQ-ARCH-02](requirements-spec.md#arch) | <a id="spec-arch-005"></a>**[SPEC-ARCH-005](specification.md#spec-arch-005)** 指定がなければ、行うことを出すだけで、GitHub を変えない | [carryOut](../../setup/settings.ts) | [UT-SETTINGSRUN](test-spec.md#ut-settingsrun) | ✅ |

## 3. 仕様 × ファイル（XDDP 形式）

●は、仕様を実装しているファイル。数字は、テストの段階ごとの ID の数。仕様を変えるときは行を横に見て影響するファイルを、ファイルを変えるときは列を縦に見て確かめ直す仕様を探す。

### TITLE — 題の表示（見本）

<!-- matrix -->

| 仕様 | [shorten.ts](../../src/core/shorten.ts) | UT | SA |
|---|---|---|---|
| [SPEC-TITLE-001](#spec-title-001) | ● | 1 |  |
| [SPEC-TITLE-002](#spec-title-002) | ● | 1 |  |
| [SPEC-TITLE-003](#spec-title-003) |  | 1 |  |

### ARCH — 構造と文書

<!-- matrix -->

| 仕様 | [settings.ts](../../setup/settings.ts) | [documents.ts](../../spec/tools/documents.ts) | [pages.ts](../../spec/tools/pages.ts) | [trace.ts](../../spec/tools/trace.ts) | UT | SA |
|---|---|---|---|---|---|---|
| [SPEC-ARCH-001](#spec-arch-001) |  |  |  |  |  | 1 |
| [SPEC-ARCH-002](#spec-arch-002) |  |  |  | ● | 3 |  |
| [SPEC-ARCH-003](#spec-arch-003) |  |  | ● |  | 1 |  |
| [SPEC-ARCH-006](#spec-arch-006) |  | ● |  |  | 1 |  |
| [SPEC-ARCH-007](#spec-arch-007) |  |  | ● |  | 1 |  |
| [SPEC-ARCH-008](#spec-arch-008) |  | ● |  |  | 1 |  |
| [SPEC-ARCH-009](#spec-arch-009) |  |  | ● |  | 1 |  |
| [SPEC-ARCH-004](#spec-arch-004) | ● |  |  |  | 1 |  |
| [SPEC-ARCH-005](#spec-arch-005) | ● |  |  |  | 1 |  |

## 4. 実装 → 仕様

コードを変えるときに、どの仕様に影響するかを調べるための逆引き。

| ファイル | 仕様 |
|---|---|
| [setup/settings.ts](../../setup/settings.ts) | [SPEC-ARCH-004](#spec-arch-004)、[SPEC-ARCH-005](#spec-arch-005) |
| [spec/tools/documents.ts](../../spec/tools/documents.ts) | [SPEC-ARCH-006](#spec-arch-006)、[SPEC-ARCH-008](#spec-arch-008) |
| [spec/tools/pages.ts](../../spec/tools/pages.ts) | [SPEC-ARCH-003](#spec-arch-003)、[SPEC-ARCH-007](#spec-arch-007)、[SPEC-ARCH-009](#spec-arch-009) |
| [spec/tools/trace.ts](../../spec/tools/trace.ts) | [SPEC-ARCH-002](#spec-arch-002) |
| [src/core/shorten.ts](../../src/core/shorten.ts) | [SPEC-TITLE-001](#spec-title-001)、[SPEC-TITLE-002](#spec-title-002) |
