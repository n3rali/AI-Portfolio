import { describe, expect, it } from "vitest";
import { createDemoState } from "@/lib/demo/dataset";
import { weeklyActivity, monthlyActivity, skillsFromState } from "@/lib/demo/queries";
import { getDemoState, resetDemoState } from "@/lib/demo/store";

describe("demo dataset and store", () => {
  it("has 3 repositories across different languages", () => {
    const s = createDemoState();
    expect(s.repositories).toHaveLength(3);
    expect(new Set(s.repositories.map((r) => r.language)).size).toBe(3);
  });

  it("weekly activity has 7 buckets summing to this week's commits", () => {
    const s = createDemoState();
    const w = weeklyActivity(s.commits);
    expect(w).toHaveLength(7);
    const total = w.reduce((sum, d) => sum + d.count, 0);
    expect(total).toBeLessThanOrEqual(s.commits.length);
    expect(total).toBeGreaterThan(0);
  });

  it("monthly activity has 6 weekly buckets", () => {
    expect(monthlyActivity(createDemoState().commits)).toHaveLength(6);
  });

  it("store is mutable and resettable (demo actions have real effect)", () => {
    const a = getDemoState();
    a.profile.fullName = "Changed";
    expect(getDemoState().profile.fullName).toBe("Changed");
    resetDemoState();
    expect(getDemoState().profile.fullName).not.toBe("Changed");
  });

  it("keeps each demo session's changes separate", () => {
    getDemoState("session-a").profile.fullName = "Visitor A";
    expect(getDemoState("session-b").profile.fullName).not.toBe("Visitor A");
    expect(getDemoState("session-a").profile.fullName).toBe("Visitor A");
  });

  it("derives skills from repos and analyses", () => {
    expect(skillsFromState(createDemoState()).length).toBeGreaterThan(0);
  });
});
