# フロントエンドモジュール

## 概要

フロントエンドは ES Modules 形式で記述されており、タイマーロジックと UI 操作を分離した構成になっています。

**現在の実装状態**: Phase 2 完了（ロジック層のみ実装済み）

---

## モジュール一覧

| ファイル | 状態 | 役割 |
|---|---|---|
| `static/js/timerModel.js` | ✅ 実装済み | タイマービジネスロジック（純粋関数） |
| `static/js/app.js` | 🔜 未実装 | DOM 操作・イベントリスナー・カウントダウン制御 |
| `static/css/style.css` | 🔜 未実装 | UI スタイル |
| `templates/index.html` | 🔜 骨格のみ | メインページ |

---

## timerModel.js

**パス**: `static/js/timerModel.js`  
**モジュール形式**: ES Modules（`export` / `import`）  
**DOM 依存**: なし（Node.js 上でもテスト可能な純粋関数のみ）

### 定数

| 定数 | 値 | 説明 |
|---|---|---|
| `DURATIONS.work` | `1500`（25 分） | 作業モードのデフォルト秒数 |
| `DURATIONS["short-break"]` | `300`（5 分） | 短い休憩モードのデフォルト秒数 |
| `DURATIONS["long-break"]` | `900`（15 分） | 長い休憩モードのデフォルト秒数 |
| `LONG_BREAK_INTERVAL` | `4` | 長い休憩に移行するまでの作業回数 |

### エクスポート関数

#### `createTimer(config?)`

タイマーの初期状態オブジェクトを生成します。

| パラメータ | 型 | 省略 | 説明 |
|---|---|---|---|
| `config.mode` | `string` | ✅ | 初期モード（既定: `"work"`） |
| `config.remainingSeconds` | `number` | ✅ | 初期残り秒数（省略時はモードの既定値） |
| `config.durations` | `object` | ✅ | 各モードの秒数を上書きする場合に指定 |

**戻り値**: `TimerState` オブジェクト（詳細は [data-models.md](./data-models.md) 参照）

---

#### `tick(state)`

1 秒経過後の新しい状態を返します。  
`isRunning` が `false` または `remainingSeconds` が `0` の場合は同一オブジェクトをそのまま返します。

| パラメータ | 型 | 説明 |
|---|---|---|
| `state` | `TimerState` | 現在の状態 |

**戻り値**: 新しい `TimerState`

- `remainingSeconds` が 1 減る
- `currentMode === "work"` の場合は `todayFocusSeconds` が 1 増える

---

#### `getNextMode(state)`

タイマー完了時の次のモードを返します。

| パラメータ | 型 | 説明 |
|---|---|---|
| `state` | `TimerState` | 完了時点の状態 |

**戻り値**: `"work"` / `"short-break"` / `"long-break"` のいずれか

遷移ルールの詳細は [data-models.md](./data-models.md) を参照してください。

---

#### `switchMode(state, mode)`

指定モードに切り替えた新しい状態を返します。

| パラメータ | 型 | 説明 |
|---|---|---|
| `state` | `TimerState` | 現在の状態 |
| `mode` | `string` | 切り替え先のモード |

**戻り値**: 新しい `TimerState`

- `currentMode` が指定モードに変わる
- `remainingSeconds` が切り替え先モードの既定秒数にリセットされる
- `isRunning` が `false` になる

---

#### `resetTimer(state)`

現在のモードを維持したまま残り秒数を既定値に戻します。

| パラメータ | 型 | 説明 |
|---|---|---|
| `state` | `TimerState` | 現在の状態 |

**戻り値**: 新しい `TimerState`（`remainingSeconds` リセット、`isRunning` → `false`）

---

#### `formatTime(seconds)`

秒数を `"MM:SS"` 形式の文字列に変換します。

```javascript
formatTime(1500) // → "25:00"
formatTime(65)   // → "01:05"
formatTime(0)    // → "00:00"
```

---

#### `formatFocusTime(seconds)`

秒数を `"○時間○分"` または `"○分"` 形式の文字列に変換します。

```javascript
formatFocusTime(4500)  // → "1時間15分"
formatFocusTime(300)   // → "5分"
formatFocusTime(7200)  // → "2時間0分"
formatFocusTime(0)     // → "0分"
```

---

#### `calcProgress(state)`

現在の残り秒数を合計秒数で割った割合（0〜1）を返します。  
プログレスリングの `stroke-dashoffset` 計算に使用します。

```javascript
calcProgress({ currentMode: "work", remainingSeconds: 750, durations: { work: 1500 } })
// → 0.5
```

---

#### `addCompletedPomodoro(stats, focusSecondsToAdd?)`

ポモドーロ完了時に進捗データを更新して返します。

| パラメータ | 型 | 省略 | 説明 |
|---|---|---|---|
| `stats` | `ProgressStats` | — | 現在の進捗データ |
| `focusSecondsToAdd` | `number` | ✅（既定: `0`） | 追加する集中秒数 |

**戻り値**: 新しい `ProgressStats`

```javascript
addCompletedPomodoro({ todayCompleted: 2, todayFocusSeconds: 3000 }, 1500)
// → { todayCompleted: 3, todayFocusSeconds: 4500 }
```

---

## テスト

**パス**: `static/js/__tests__/timerModel.test.js`  
**テストランナー**: Jest  
**実行コマンド**: `npm test`

| テストスイート | テスト数 | 対象関数 |
|---|---|---|
| `tick` | 5 | `tick()` |
| `getNextMode` | 4 | `getNextMode()` |
| `switchMode` | 3 | `switchMode()` |
| `resetTimer` | 1 | `resetTimer()` |
| `formatTime` | 5 | `formatTime()` |
| `formatFocusTime` | 4 | `formatFocusTime()` |
| `addCompletedPomodoro` | 2 | `addCompletedPomodoro()` |
| `calcProgress` | 3 | `calcProgress()` |

---

## index.html（現状）

現在は HTML 骨格のみが実装されています（Phase 3 以降で UI コンテンツを追加予定）。

```html
<body>
  <div class="container">
    <header>
      <h1>🍅 ポモドーロタイマー</h1>
    </header>
    <main>
      <div class="card">
        <!-- Phase 2 以降でコンテンツを追加 -->
      </div>
    </main>
  </div>
</body>
```

---

## style.css（現状）

スタイルシートは未実装です。Phase 8 で以下のデザインを実装予定です。

- 紫系グラデーション背景
- モードごとの色分け（作業: 赤系、短い休憩: 緑系、長い休憩: 青系）
- SVG 円形プログレスリング
- レスポンシブ対応（モバイル幅でのレイアウト調整）
