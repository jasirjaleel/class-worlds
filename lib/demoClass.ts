import { DEMO_NAMES, STUDENT_COLORS } from "./demo";
import type { Classroom, PointEvent, WorldId } from "./types";

// The public demo class. It lives only in the visitor's browser: made-up names, and
// nothing a visitor taps ever reaches our server or anyone else.

export const DEMO_CLASS_ID = "demo";

const DEMO_SIZE = 12;
// a few points each, so the world looks lived in on the first visit
const STARTING_POINTS = [3, 1, 4, 2, 0, 3, 2, 1, 4, 2, 1, 3];
const STARTING_REASONS = ["homework", "reading", "effort", "kindness", "helping"];

export function makeDemoClass(now: number): Classroom {
  const students = DEMO_NAMES.slice(0, DEMO_SIZE).map((name, i) => ({
    id: `demo-${i}`,
    name,
    color: STUDENT_COLORS[i % STUDENT_COLORS.length],
  }));
  const events: PointEvent[] = [];
  students.forEach((s, i) => {
    for (let n = 0; n < STARTING_POINTS[i]; n++) {
      // minutes ago, so they always fall in today's and this week's totals
      const at = now - (events.length + 1) * 60_000;
      events.push({ id: `demo-start-${now}-${i}-${n}`, studentId: s.id, amount: 1, at, reason: STARTING_REASONS[(i + n) % STARTING_REASONS.length] });
    }
  });
  events.sort((a, b) => a.at - b.at);
  return {
    id: DEMO_CLASS_ID,
    name: "Demo class",
    timeZone: "Asia/Dubai",
    termStart: now - 30 * 86_400_000,
    worldId: "space-fleet",
    lowGraphics: false,
    showScores: false,
    students,
    events,
  };
}

/** Does what the server would do with one of the remote's or class screen's actions. */
export function applyDemoAction(c: Classroom, body: Record<string, unknown>, now: number, newId: () => string): Classroom {
  switch (body.action) {
    case "award": {
      const amount = body.amount === undefined ? 1 : Number(body.amount);
      if (!c.students.some((s) => s.id === body.studentId) || !Number.isInteger(amount)) return c;
      const reason = typeof body.reason === "string" ? body.reason : null;
      return { ...c, events: [...c.events, { id: newId(), studentId: String(body.studentId), amount, at: now, reason }] };
    }
    case "undo": {
      const index = c.events.findLastIndex((e) => e.at >= c.termStart);
      return index < 0 ? c : { ...c, events: c.events.filter((_, i) => i !== index) };
    }
    case "startFresh":
      return { ...c, termStart: now };
    case "settings": {
      const next = { ...c };
      if (typeof body.worldId === "string") next.worldId = body.worldId as WorldId;
      if (typeof body.lowGraphics === "boolean") next.lowGraphics = body.lowGraphics;
      if (typeof body.showScores === "boolean") next.showScores = body.showScores;
      return next;
    }
    default:
      return c;
  }
}
