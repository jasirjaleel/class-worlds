import { describe, expect, it } from "vitest";
import { applyDemoAction, makeDemoClass } from "./demoClass";
import { currentTotals } from "./useClassroom";

const now = new Date("2026-12-07T05:00:00Z").getTime(); // Monday 09:00 in Dubai, early in the week
let n = 0;
const newId = () => `e${n++}`;

describe("demo class", () => {
  it("starts with made-up students who already have some points this week", () => {
    const c = makeDemoClass(now);
    expect(c.students).toHaveLength(12);
    const totals = currentTotals(c, now);
    expect(Object.values(totals).reduce((a, b) => a + b, 0)).toBe(c.events.length);
    expect(c.events.length).toBeGreaterThan(0);
  });

  it("awards, undoes and starts fresh like the real class", () => {
    let c = makeDemoClass(now);
    const before = c.events.length;
    c = applyDemoAction(c, { action: "award", studentId: "demo-4", reason: "kindness" }, now + 1, newId);
    expect(c.events.at(-1)).toMatchObject({ studentId: "demo-4", amount: 1, reason: "kindness" });
    c = applyDemoAction(c, { action: "undo" }, now + 2, newId);
    expect(c.events).toHaveLength(before);
    c = applyDemoAction(c, { action: "startFresh" }, now + 3, newId);
    expect(currentTotals(c, now + 4)).toEqual({});
    // Undo can't reach back past Start fresh
    expect(applyDemoAction(c, { action: "undo" }, now + 5, newId).events).toHaveLength(before);
  });

  it("ignores points for students who aren't in the class", () => {
    const c = makeDemoClass(now);
    expect(applyDemoAction(c, { action: "award", studentId: "nobody" }, now, newId)).toBe(c);
  });

  it("changes world and graphics", () => {
    const c = applyDemoAction(makeDemoClass(now), { action: "settings", worldId: "garden", lowGraphics: true }, now, newId);
    expect(c).toMatchObject({ worldId: "garden", lowGraphics: true });
  });
});
