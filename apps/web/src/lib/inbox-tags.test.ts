import { describe, expect, it } from "vitest";
import { inferNextLane, inferTarget } from "./inbox-tags";

describe("inferTarget", () => {
  it("detects decisions tags", () => {
    expect(inferTarget("新規プロジェクト #案件")).toBe("decisions");
    expect(inferTarget("Review #decision")).toBe("decisions");
  });

  it("detects next tags", () => {
    expect(inferTarget("やること #今日")).toBe("next");
    expect(inferTarget("Task #next")).toBe("next");
  });

  it("returns unknown when no tags match", () => {
    expect(inferTarget("ただのメモ")).toBe("unknown");
  });
});

describe("inferNextLane", () => {
  it("detects 1-minute lane tags", () => {
    expect(inferNextLane("返信する #1分")).toBe("one");
    expect(inferNextLane("Quick task #1min")).toBe("one");
  });

  it("detects 15-minute lane tags", () => {
    expect(inferNextLane("資料整える #15分")).toBe("fifteen");
    expect(inferNextLane("Short task #15min")).toBe("fifteen");
  });

  it("detects focus lane tags", () => {
    expect(inferNextLane("集中作業 #集中")).toBe("focus");
    expect(inferNextLane("Deep work #focus")).toBe("focus");
  });

  it("returns unspecified when no lane tags match", () => {
    expect(inferNextLane("やること #今日")).toBe("unspecified");
  });
});
