// 负责人周视角的纯计算部分（体验合同 §6.9）。不读库，只用固定时间验证回放规则。
import { describe, expect, it } from "vitest";
import { buildWeeks } from "../../apps/web/lib/admin-weekly-view";

const H = 3600000;
// 2026-12-10 是周四；该周周一为 2026-12-07。
const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const MON = Date.UTC(2026, 11, 7, 0, 0, 0);

describe("周视角回放", () => {
  it("按周统计新进、关闭与周末积压", () => {
    const weeks = buildWeeks(
      [
        { enteredAt: MON + 1 * H, closedAt: MON + 3 * H },      // 本周：进+关
        { enteredAt: MON + 2 * H, closedAt: null },              // 本周：仍在积压
        { enteredAt: MON - 7 * 24 * H, closedAt: MON + 5 * H },  // 上周进，本周关
      ],
      NOW,
      2
    );
    expect(weeks).toHaveLength(2);
    const [last2, last1] = weeks;
    // 上上周（MON-7d）：新进 1，关闭 0，周末积压 1
    expect(last2.newCount).toBe(1);
    expect(last2.closedCount).toBe(0);
    expect(last2.backlogEnd).toBe(1);
    // 本周：新进 2，关闭 2（含上周那件），周末积压 1
    expect(last1.newCount).toBe(2);
    expect(last1.closedCount).toBe(2);
    expect(last1.backlogEnd).toBe(1);
  });

  it("平均停留只统计进出时间都存在的已关闭项", () => {
    const weeks = buildWeeks(
      [
        { enteredAt: MON + 1 * H, closedAt: MON + 5 * H }, // 4 小时
        { enteredAt: MON + 1 * H, closedAt: MON + 3 * H }, // 2 小时
        { enteredAt: MON + 1 * H, closedAt: null },        // 未关闭，不计入停留
      ],
      NOW,
      1
    );
    expect(weeks[0].dwellSampleSize).toBe(2);
    expect(weeks[0].avgDwellHours).toBe(3);
  });

  it("没有已关闭项时平均停留为 null，不用 0 冒充", () => {
    const weeks = buildWeeks([{ enteredAt: MON + H, closedAt: null }], NOW, 1);
    expect(weeks[0].avgDwellHours).toBeNull();
    expect(weeks[0].dwellSampleSize).toBe(0);
  });

  it("所有时间都缺失的项不会凭空计入任何一周", () => {
    const weeks = buildWeeks([{ enteredAt: null, closedAt: null }], NOW, 1);
    expect(weeks[0].newCount).toBe(0);
    expect(weeks[0].backlogEnd).toBe(0);
  });

  it("周序列以周一为界，最后一周就是当前周", () => {
    const weeks = buildWeeks([], NOW, 3);
    expect(weeks[weeks.length - 1].weekStart).toBe("2026-12-07");
    expect(weeks[0].weekStart).toBe("2026-11-23");
  });
});
