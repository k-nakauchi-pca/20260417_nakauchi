import {
  createTimer,
  tick,
  getNextMode,
  switchMode,
  resetTimer,
  formatTime,
  formatFocusTime,
  calcProgress,
  addCompletedPomodoro,
} from "../../timerModel.js";

// E-1: tick のテスト
describe("tick", () => {
  test("残り秒数が1減る", () => {
    const state = { ...createTimer(), isRunning: true };
    const next = tick(state);
    expect(next.remainingSeconds).toBe(state.remainingSeconds - 1);
  });

  test("作業モード中は集中秒数が1加算される", () => {
    const state = { ...createTimer({ mode: "work" }), isRunning: true };
    const next = tick(state);
    expect(next.todayFocusSeconds).toBe(1);
  });

  test("休憩モード中は集中秒数が加算されない", () => {
    const state = { ...createTimer({ mode: "short-break" }), isRunning: true };
    const next = tick(state);
    expect(next.todayFocusSeconds).toBe(0);
  });

  test("isRunning が false の場合は状態が変化しない", () => {
    const state = createTimer();
    const next = tick(state);
    expect(next).toBe(state);
  });

  test("残り秒数が0の場合は状態が変化しない", () => {
    const state = { ...createTimer(), isRunning: true, remainingSeconds: 0 };
    const next = tick(state);
    expect(next).toBe(state);
  });
});

// E-2: 次モード判定のテスト
describe("getNextMode", () => {
  test("作業完了（1〜3回目）→ 短い休憩", () => {
    const state = createTimer({ mode: "work" });
    expect(getNextMode({ ...state, pomodorosInCycle: 0 })).toBe("short-break");
    expect(getNextMode({ ...state, pomodorosInCycle: 1 })).toBe("short-break");
    expect(getNextMode({ ...state, pomodorosInCycle: 2 })).toBe("short-break");
  });

  test("作業完了（4回目）→ 長い休憩", () => {
    const state = createTimer({ mode: "work" });
    expect(getNextMode({ ...state, pomodorosInCycle: 3 })).toBe("long-break");
  });

  test("短い休憩完了 → 作業", () => {
    const state = createTimer({ mode: "short-break" });
    expect(getNextMode(state)).toBe("work");
  });

  test("長い休憩完了 → 作業", () => {
    const state = createTimer({ mode: "long-break" });
    expect(getNextMode(state)).toBe("work");
  });
});

// E-3: モード切り替えのテスト
describe("switchMode", () => {
  test("指定モードに切り替わる", () => {
    const state = createTimer({ mode: "work" });
    const next = switchMode(state, "short-break");
    expect(next.currentMode).toBe("short-break");
  });

  test("残り秒数が切り替え先モードの既定値にリセットされる", () => {
    const state = { ...createTimer({ mode: "work" }), remainingSeconds: 100 };
    const next = switchMode(state, "short-break");
    expect(next.remainingSeconds).toBe(5 * 60);
  });

  test("切り替え後は isRunning が false になる", () => {
    const state = { ...createTimer({ mode: "work" }), isRunning: true };
    const next = switchMode(state, "short-break");
    expect(next.isRunning).toBe(false);
  });
});

// E-4: リセットのテスト
describe("resetTimer", () => {
  test("モードは変わらずに残り秒数が既定値に戻る", () => {
    const state = {
      ...createTimer({ mode: "work" }),
      isRunning: true,
      remainingSeconds: 100,
    };
    const next = resetTimer(state);
    expect(next.currentMode).toBe("work");
    expect(next.remainingSeconds).toBe(25 * 60);
    expect(next.isRunning).toBe(false);
  });
});

// E-5: formatTime のテスト
describe("formatTime", () => {
  test("25:00", () => expect(formatTime(1500)).toBe("25:00"));
  test("05:00", () => expect(formatTime(300)).toBe("05:00"));
  test("00:00", () => expect(formatTime(0)).toBe("00:00"));
  test("01:05", () => expect(formatTime(65)).toBe("01:05"));
  test("99:59", () => expect(formatTime(5999)).toBe("99:59"));
});

// E-6: formatFocusTime のテスト
describe("formatFocusTime", () => {
  test("0分", () => expect(formatFocusTime(0)).toBe("0分"));
  test("5分", () => expect(formatFocusTime(300)).toBe("5分"));
  test("1時間15分", () => expect(formatFocusTime(4500)).toBe("1時間15分"));
  test("2時間0分", () => expect(formatFocusTime(7200)).toBe("2時間0分"));
});

// E-7: addCompletedPomodoro のテスト
describe("addCompletedPomodoro", () => {
  test("完了回数が1増える", () => {
    const stats = { todayCompleted: 2, todayFocusSeconds: 3000 };
    const next = addCompletedPomodoro(stats);
    expect(next.todayCompleted).toBe(3);
  });

  test("集中秒数が加算される", () => {
    const stats = { todayCompleted: 0, todayFocusSeconds: 1000 };
    const next = addCompletedPomodoro(stats, 1500);
    expect(next.todayFocusSeconds).toBe(2500);
  });
});

// E-8: calcProgress のテスト
describe("calcProgress", () => {
  test("開始直後は 1.0", () => {
    const state = createTimer({ mode: "work" });
    expect(calcProgress(state)).toBe(1);
  });

  test("半分経過で 0.5", () => {
    const state = {
      ...createTimer({ mode: "work" }),
      remainingSeconds: 25 * 60 / 2,
    };
    expect(calcProgress(state)).toBeCloseTo(0.5);
  });

  test("0秒で 0", () => {
    const state = { ...createTimer({ mode: "work" }), remainingSeconds: 0 };
    expect(calcProgress(state)).toBe(0);
  });
});
