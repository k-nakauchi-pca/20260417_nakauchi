# データモデル仕様

## 概要

本アプリはサーバーサイドのデータベースを持ちません。  
すべての状態はクライアントサイドの JavaScript オブジェクトとして管理され、
永続化が必要なデータは `localStorage` に保存されます（Phase 6 で実装予定）。

---

## タイマー状態（TimerState）

`timerModel.js` の `createTimer()` が生成するオブジェクトです。

| フィールド | 型 | 説明 | 既定値 |
|---|---|---|---|
| `currentMode` | `string` | 現在のモード。`"work"` / `"short-break"` / `"long-break"` のいずれか | `"work"` |
| `remainingSeconds` | `number` | 現在のモードの残り秒数 | モードに対応する時間（秒） |
| `isRunning` | `boolean` | タイマーが実行中かどうか | `false` |
| `pomodorosInCycle` | `number` | 現サイクルでの完了ポモドーロ数（0〜3） | `0` |
| `todayCompleted` | `number` | 今日の完了ポモドーロ総数 | `0` |
| `todayFocusSeconds` | `number` | 今日の累計集中秒数 | `0` |
| `durations` | `object` | 各モードの合計秒数（カスタマイズ可） | 下記「デフォルト時間」参照 |

### デフォルト時間（`durations`）

| モード | キー | 時間 |
|---|---|---|
| 作業 | `"work"` | 1500 秒（25 分） |
| 短い休憩 | `"short-break"` | 300 秒（5 分） |
| 長い休憩 | `"long-break"` | 900 秒（15 分） |

### 生成例

```javascript
import { createTimer } from "./timerModel.js";

// デフォルト設定で生成
const state = createTimer();
// {
//   currentMode: "work",
//   remainingSeconds: 1500,
//   isRunning: false,
//   pomodorosInCycle: 0,
//   todayCompleted: 0,
//   todayFocusSeconds: 0,
//   durations: { work: 1500, "short-break": 300, "long-break": 900 }
// }

// カスタム設定で生成
const customState = createTimer({ mode: "short-break", durations: { "short-break": 600 } });
```

---

## 進捗データ（ProgressStats）

`addCompletedPomodoro()` が受け取り・返すオブジェクトです。  
`TimerState` の一部フィールドに対応しています。

| フィールド | 型 | 説明 |
|---|---|---|
| `todayCompleted` | `number` | 今日の完了ポモドーロ数 |
| `todayFocusSeconds` | `number` | 今日の累計集中秒数 |

### 更新例

```javascript
import { addCompletedPomodoro } from "./timerModel.js";

const stats = { todayCompleted: 2, todayFocusSeconds: 3000 };
const updated = addCompletedPomodoro(stats, 1500);
// { todayCompleted: 3, todayFocusSeconds: 4500 }
```

---

## モード遷移ルール

`getNextMode(state)` が返すモードの決定ロジックです。

| 現在のモード | `pomodorosInCycle` | 次のモード |
|---|---|---|
| `"work"` | 0〜2（完了後が 1〜3 回目） | `"short-break"` |
| `"work"` | 3（完了後が 4 回目） | `"long-break"` |
| `"short-break"` | 任意 | `"work"` |
| `"long-break"` | 任意 | `"work"` |

> **注**: 4 回ごとの長い休憩インターバルは `LONG_BREAK_INTERVAL = 4` 定数で定義されています。

---

## localStorage スキーマ（Phase 6 で実装予定）

日付をキーとして進捗データを保存する予定です（詳細は実装時に更新）。
