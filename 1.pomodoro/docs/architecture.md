# アーキテクチャ概要

## 現在の実装状態

**実装済みフェーズ**: Phase 1（Flask 基盤）、Phase 2（タイマーロジック）

---

## システム構成

```
ブラウザ（フロントエンド）
  ├── index.html       … UI 骨格（ヘッダー・カード枠）
  ├── style.css        … スタイルシート（未実装）
  └── timerModel.js    … タイマービジネスロジック（純粋関数）

         ↑ GET /
Flask（バックエンド）
  └── app.py           … HTML テンプレート配信のみ
```

---

## レイヤー構成

| レイヤー | ファイル | 役割 |
|---|---|---|
| バックエンド | `app.py` | `GET /` でテンプレートを配信するだけ。状態管理なし |
| ロジック層 | `static/js/timerModel.js` | タイマー状態の生成・更新・フォーマットを行う純粋関数群 |
| UI 層 | `templates/index.html` | 画面の骨格（現時点はヘッダーとカード枠のみ） |
| スタイル | `static/css/style.css` | UI スタイル（未実装・Phase 8 で実装予定） |
| テスト | `static/js/__tests__/timerModel.test.js` | Jest によるユニットテスト |

---

## ディレクトリ構成（現状）

```
1.pomodoro/
├── app.py
├── package.json                 # Jest 設定
├── package-lock.json
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── timerModel.js
│       └── __tests__/
│           └── timerModel.test.js
└── templates/
    └── index.html
```

---

## 設計方針

| 方針 | 理由 |
|---|---|
| タイマーロジックはすべて JavaScript | サーバー通信不要でリアルタイム動作。オフライン環境でも動く |
| Flask はテンプレート配信のみ | 状態管理が不要なため、バックエンドをシンプルに保つ |
| ロジック層（timerModel.js）と UI 層（app.js）を分離 | ロジック層をブラウザ環境に依存しない純粋関数にすることで、Jest でテスト可能にする |
| 進捗データは localStorage に保存（予定） | DB 不要。日付をキーにして当日分を保存・復元する |

---

## モジュール間依存関係（実装済み部分）

```
app.py
  └─(render_template)─→ index.html

timerModel.js（自己完結・DOM 依存なし）
  └─(import)─→ timerModel.test.js
```

---

## 未実装部分

以下は今後の Phase で実装予定です。

| Phase | 内容 |
|---|---|
| 3 | `app.js` による基本UI配線（開始・一時停止・リセット） |
| 4 | モード切り替えタブ + 自動遷移 |
| 5 | SVG 円形プログレスリング + インジケーター |
| 6 | `localStorage` による進捗の保存・復元 |
| 7 | ブラウザ通知 + ビープ音 |
| 8 | CSS デザイン仕上げ + レスポンシブ対応 |
