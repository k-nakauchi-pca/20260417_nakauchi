const DURATIONS = {
  "work": 25 * 60,
  "short-break": 5 * 60,
  "long-break": 15 * 60,
};

const LONG_BREAK_INTERVAL = 4;

/**
 * タイマー初期状態を生成する
 * @param {Object} config - オプション設定（省略可）
 * @returns {Object} タイマー状態
 */
export function createTimer(config = {}) {
  const mode = config.mode ?? "work";
  return {
    currentMode: mode,
    remainingSeconds: config.remainingSeconds ?? DURATIONS[mode],
    isRunning: false,
    pomodorosInCycle: 0,
    todayCompleted: 0,
    todayFocusSeconds: 0,
    durations: { ...DURATIONS, ...(config.durations ?? {}) },
  };
}

/**
 * 1秒経過後の新しい状態を返す
 * @param {Object} state
 * @returns {Object} 新しい状態
 */
export function tick(state) {
  if (!state.isRunning || state.remainingSeconds <= 0) return state;
  const focusDelta = state.currentMode === "work" ? 1 : 0;
  return {
    ...state,
    remainingSeconds: state.remainingSeconds - 1,
    todayFocusSeconds: state.todayFocusSeconds + focusDelta,
  };
}

/**
 * タイマー完了時の次モードを返す
 * @param {Object} state
 * @returns {string} 次のモード
 */
export function getNextMode(state) {
  if (state.currentMode !== "work") return "work";
  const nextCount = state.pomodorosInCycle + 1;
  if (nextCount >= LONG_BREAK_INTERVAL) return "long-break";
  return "short-break";
}

/**
 * 指定モードに切り替えた新しい状態を返す
 * @param {Object} state
 * @param {string} mode
 * @returns {Object} 新しい状態
 */
export function switchMode(state, mode) {
  return {
    ...state,
    currentMode: mode,
    remainingSeconds: state.durations[mode],
    isRunning: false,
  };
}

/**
 * 現在のモードのまま残り秒数を既定値に戻す
 * @param {Object} state
 * @returns {Object} 新しい状態
 */
export function resetTimer(state) {
  return {
    ...state,
    remainingSeconds: state.durations[state.currentMode],
    isRunning: false,
  };
}

/**
 * 秒数を "MM:SS" 形式の文字列に変換する
 * @param {number} seconds
 * @returns {string}
 */
export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * 秒数を "○時間○分" / "○分" 形式の文字列に変換する
 * @param {number} seconds
 * @returns {string}
 */
export function formatFocusTime(seconds) {
  const totalMinutes = Math.floor(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}時間${minutes}分`;
  return `${minutes}分`;
}

/**
 * プログレスリングの割合 (0〜1) を返す
 * @param {Object} state
 * @returns {number}
 */
export function calcProgress(state) {
  const total = state.durations[state.currentMode];
  if (total === 0) return 0;
  return state.remainingSeconds / total;
}

/**
 * ポモドーロ完了時に進捗データを更新して返す
 * @param {Object} stats - { todayCompleted, todayFocusSeconds }
 * @param {number} focusSecondsToAdd
 * @returns {Object} 新しい進捗データ
 */
export function addCompletedPomodoro(stats, focusSecondsToAdd = 0) {
  return {
    todayCompleted: stats.todayCompleted + 1,
    todayFocusSeconds: stats.todayFocusSeconds + focusSecondsToAdd,
  };
}
