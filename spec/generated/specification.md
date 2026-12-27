<!-- spec/usdm/*.yaml と、コードの印から `just trace` で生成する。直接編集しない。 -->

# 仕様書 — usdm-dev-template

[要求仕様書](requirements-spec.md)の仕様を 1 件ずつ取り出し、上位の要求・種別・検証の方法をまとめる。

- **仕様の ID** から、マトリクスのその行（実装とテスト）へ飛べる
- **種別**: 「機能」は、実装とテストの両方が必要。「制約」は構造や性質の決まりで、テストだけが必要
- **検証**: 確かめているテストの ID の数。レベルの意味は[テスト設計書](../../docs/design/test-design.md)にある

## 定数

| 名前 | 値 | 単位 | 内容 | グループ |
|---|---|---|---|---|
| `max_length` | 20 | 文字 | 題の文字数の上限 | TITLE |

## TITLE — 題の表示（見本）

| 仕様 | 内容 | 上位の要求 | 種別 | 検証 | 状態 |
|---|---|---|---|---|---|
| <a id="spec-title-001"></a>**[SPEC-TITLE-001](traceability-matrix.md#spec-title-001)** | `max_length`（20 文字）を超える題は、終わりを「…」にして上限に収める | [REQ-TITLE-01](requirements-spec.md#title) | 機能 | UT 1 | ✅ 実装済 |
| <a id="spec-title-002"></a>**[SPEC-TITLE-002](traceability-matrix.md#spec-title-002)** | 題の前後の空白は除く | [REQ-TITLE-01](requirements-spec.md#title) | 機能 | UT 1 | ✅ 実装済 |
| <a id="spec-title-003"></a>**[SPEC-TITLE-003](traceability-matrix.md#spec-title-003)** | 縮めた題をもう一度縮めても、変わらない | [REQ-TITLE-01](requirements-spec.md#title) | 制約 | UT 1 | ✅ 実装済 |
| <a id="spec-title-004"></a>**[SPEC-TITLE-004](traceability-matrix.md#spec-title-004)** | 縮めた題にカーソルを置くと、元の題を出す | [REQ-TITLE-02](requirements-spec.md#title) | 機能 | — | 📝 計画 |

## ARCH — 構造と文書

| 仕様 | 内容 | 上位の要求 | 種別 | 検証 | 状態 |
|---|---|---|---|---|---|
| <a id="spec-arch-001"></a>**[SPEC-ARCH-001](traceability-matrix.md#spec-arch-001)** | 部品ごとに決めたもの以外の、外の部品を使わない | [REQ-ARCH-01](requirements-spec.md#arch) | 制約 | SA 1 | ✅ 実装済 |
| <a id="spec-arch-002"></a>**[SPEC-ARCH-002](traceability-matrix.md#spec-arch-002)** | 仕様・実装・テストのつながりの抜けと食い違いを見つけ、CI を失敗させる | [REQ-ARCH-01](requirements-spec.md#arch) | 機能 | UT 3 | ✅ 実装済 |
| <a id="spec-arch-003"></a>**[SPEC-ARCH-003](traceability-matrix.md#spec-arch-003)** | 文書を 1 つのサイトにまとめる。文書どうしのリンクはサイトの中で、コードへのリンクは GitHub でつながる | [REQ-ARCH-01](requirements-spec.md#arch) | 機能 | UT 1 | ✅ 実装済 |
| <a id="spec-arch-006"></a>**[SPEC-ARCH-006](traceability-matrix.md#spec-arch-006)** | 仕様の ID から、仕様書の説明と、マトリクスの実装・テストへ飛べる。テストの ID から、テスト仕様書の説明へ飛べる | [REQ-ARCH-01](requirements-spec.md#arch) | 機能 | UT 1 | ✅ 実装済 |
| <a id="spec-arch-007"></a>**[SPEC-ARCH-007](traceability-matrix.md#spec-arch-007)** | サイトのどのページからも、すべての文書とカバレッジへ飛べる | [REQ-ARCH-01](requirements-spec.md#arch) | 機能 | UT 1 | ✅ 実装済 |
| <a id="spec-arch-008"></a>**[SPEC-ARCH-008](traceability-matrix.md#spec-arch-008)** | 仕様とファイルの対応を、要求グループごとの表にする。列は、そのグループに関係するファイルだけにする。サイトでは、表を動かしても、見出しの行と仕様の ID の列が残る | [REQ-ARCH-01](requirements-spec.md#arch) | 機能 | UT 1 | ✅ 実装済 |
| <a id="spec-arch-009"></a>**[SPEC-ARCH-009](traceability-matrix.md#spec-arch-009)** | サイトでは、実装のリンクから宣言の行へ飛べ、テストの ID の横に結果が出る | [REQ-ARCH-01](requirements-spec.md#arch) | 機能 | UT 1 | ✅ 実装済 |
| <a id="spec-arch-004"></a>**[SPEC-ARCH-004](traceability-matrix.md#spec-arch-004)** | ラベル・Pages・ロードマップ・main の保護のうち、足りないものだけを作る。そろっていれば何もしない | [REQ-ARCH-02](requirements-spec.md#arch) | 機能 | UT 1 | ✅ 実装済 |
| <a id="spec-arch-005"></a>**[SPEC-ARCH-005](traceability-matrix.md#spec-arch-005)** | 指定がなければ、行うことを出すだけで、GitHub を変えない | [REQ-ARCH-02](requirements-spec.md#arch) | 機能 | UT 1 | ✅ 実装済 |
