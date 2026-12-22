import { describe, it } from "vitest";
import assert from "node:assert/strict";
import { computeMohenVisibleState, isDockedSurface } from "../../../apps/web/app/lib/mohen/host-state";

// STC-01-R：可见状态推导（§11.2 十态 + 诚实连接态）。
// 重点修复 E-1：Live 模式下用户主动展开 Host，状态必须与实际 UI 一致（OPEN/COLLABORATING），
// 不得仍被判为 QUIET；同时 Live 未接线时绝不显示 RUNNING/COMPLETED。
// A：EXP/Studio/WATCH 并列协作（COLLABORATING）；HOME/Admin/Personal 低干扰浮层（OPEN）。

describe("STC-01-R host-state visible state", () => {
  it("Live mode with open floating panel returns OPEN (fixes E-1)", () => {
    const state = computeMohenVisibleState({
      mode: "LIVE",
      open: true,
      presentation: "overlay",
      taskState: null,
      muted: false,
      autoHint: true,
      hint: null,
    });
    assert.equal(state, "OPEN");
  });

  it("Live mode with open docked panel returns COLLABORATING", () => {
    const state = computeMohenVisibleState({
      mode: "LIVE",
      open: true,
      presentation: "docked",
      taskState: null,
      muted: false,
      autoHint: true,
      hint: null,
    });
    assert.equal(state, "COLLABORATING");
  });

  it("Live mode collapsed stays QUIET (honest HOLD, never RUNNING/COMPLETED)", () => {
    const state = computeMohenVisibleState({
      mode: "LIVE",
      open: false,
      presentation: "overlay",
      taskState: null,
      muted: false,
      autoHint: true,
      hint: "some hint",
    });
    assert.equal(state, "QUIET");
  });

  it("Demo open floating panel returns OPEN", () => {
    const state = computeMohenVisibleState({
      mode: "DEMO",
      open: true,
      presentation: "overlay",
      taskState: "RUNNING",
      muted: false,
      autoHint: true,
      hint: null,
    });
    assert.equal(state, "OPEN");
  });

  it("Demo open docked panel returns COLLABORATING (A: side-by-side)", () => {
    const state = computeMohenVisibleState({
      mode: "DEMO",
      open: true,
      presentation: "docked",
      taskState: "RUNNING",
      muted: false,
      autoHint: true,
      hint: null,
    });
    assert.equal(state, "COLLABORATING");
  });

  it("Demo collapsed derives from task receipt state", () => {
    assert.equal(
      computeMohenVisibleState({ mode: "DEMO", open: false, presentation: "overlay", taskState: "RUNNING", muted: false, autoHint: true, hint: null }),
      "RUNNING"
    );
    assert.equal(
      computeMohenVisibleState({ mode: "DEMO", open: false, presentation: "overlay", taskState: "COMPLETED", muted: false, autoHint: true, hint: null }),
      "RESULT"
    );
    assert.equal(
      computeMohenVisibleState({ mode: "DEMO", open: false, presentation: "overlay", taskState: "AWAITING_USER_CONFIRMATION", muted: false, autoHint: true, hint: null }),
      "WAITING_CONFIRMATION"
    );
  });

  it("Demo hint follows autoHint only; audio mute does not hide visual hints (MOH-005/PD-03)", () => {
    assert.equal(
      computeMohenVisibleState({ mode: "DEMO", open: false, presentation: "overlay", taskState: null, muted: false, autoHint: true, hint: "tip" }),
      "HINT"
    );
    // 静音只控制音频输出，不关闭视觉提示（B3 §11.7.12 第3条）。
    assert.equal(
      computeMohenVisibleState({ mode: "DEMO", open: false, presentation: "overlay", taskState: null, muted: true, autoHint: true, hint: "tip" }),
      "HINT"
    );
    // 主动提示关闭时才不显示自动轻提示。
    assert.equal(
      computeMohenVisibleState({ mode: "DEMO", open: false, presentation: "overlay", taskState: null, muted: false, autoHint: false, hint: "tip" }),
      "QUIET"
    );
  });

  it("docked surfaces are exactly EXP/Studio/WATCH (A)", () => {
    assert.equal(isDockedSurface("exp"), true);
    assert.equal(isDockedSurface("studio"), true);
    assert.equal(isDockedSurface("watch"), true);
    assert.equal(isDockedSurface("home"), false);
    assert.equal(isDockedSurface("personal"), false);
    assert.equal(isDockedSurface("admin"), false);
    assert.equal(isDockedSurface(null), false);
  });
});
