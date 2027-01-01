import { describe, it, expect } from "vitest";
import { formatPaymentDeadline, formatSessionSlot, formatSessionSlots } from "./dateFormat";

describe("formatSessionSlot", () => {
  it("formats date+start time+computed end time with computed weekday, no year", () => {
    // 2026-07-22 is a Wednesday; 19:00 + 80min (伴侶 session) = 20:20
    const result = formatSessionSlot({ date: "2026-07-22", startTime: "19:00", durationMinutes: 80 });
    expect(result).toBe("7/22 (三) 19:00-20:20");
  });

  it("computes a different weekday correctly", () => {
    // 2026-02-12 is a Thursday; 19:30 + 50min (一般 session) = 20:20
    const result = formatSessionSlot({ date: "2026-02-12", startTime: "19:30", durationMinutes: 50 });
    expect(result).toBe("2/12 (四) 19:30-20:20");
  });

  it("carries the end time into the next hour when duration crosses it", () => {
    const result = formatSessionSlot({ date: "2026-07-22", startTime: "19:45", durationMinutes: 50 });
    expect(result).toBe("7/22 (三) 19:45-20:35");
  });

  it("supports a custom duration", () => {
    const result = formatSessionSlot({ date: "2026-07-22", startTime: "10:00", durationMinutes: 30 });
    expect(result).toBe("7/22 (三) 10:00-10:30");
  });
});

describe("formatSessionSlots", () => {
  it("returns a single inline string and count 1 for one slot", () => {
    const result = formatSessionSlots([{ date: "2026-07-22", startTime: "19:00", durationMinutes: 80 }]);
    expect(result).toEqual({ text: "7/22 (三) 19:00-20:20", count: 1 });
  });

  it("returns a bulleted list and count for two or more slots", () => {
    // 2026-02-12 Thursday, 2026-02-24 Tuesday
    const result = formatSessionSlots([
      { date: "2026-02-12", startTime: "19:30", durationMinutes: 50 },
      { date: "2026-02-24", startTime: "19:30", durationMinutes: 50 },
    ]);
    expect(result.count).toBe(2);
    expect(result.text).toBe("◉ 2/12 (四) 19:30-20:20\n◉ 2/24 (二) 19:30-20:20");
  });

  it("labels each slot with its length when the slots differ in length", () => {
    // 探索 programs offer the same start as 50 min (first of two) or 100 min (one go)
    const result = formatSessionSlots([
      { date: "2026-12-31", startTime: "15:00", durationMinutes: 50 },
      { date: "2026-12-31", startTime: "15:00", durationMinutes: 100 },
    ]);
    expect(result.text).toBe("◉ 12/31 (四) 15:00-15:50（50 分鐘）\n◉ 12/31 (四) 15:00-16:40（100 分鐘）");
  });

  it("labels every slot's length when asked, even if all lengths match", () => {
    const same = formatSessionSlots(
      [
        { date: "2026-12-31", startTime: "15:00", durationMinutes: 50 },
        { date: "2027-01-05", startTime: "15:00", durationMinutes: 50 },
      ],
      { alwaysLabelLength: true }
    );
    expect(same.text).toBe("◉ 12/31 (四) 15:00-15:50（50 分鐘）\n◉ 1/5 (二) 15:00-15:50（50 分鐘）");
    const single = formatSessionSlots([{ date: "2026-12-31", startTime: "15:00", durationMinutes: 100 }], {
      alwaysLabelLength: true,
    });
    expect(single).toEqual({ text: "12/31 (四) 15:00-16:40（100 分鐘）", count: 1 });
  });

  it("returns empty text and count 0 for no slots", () => {
    expect(formatSessionSlots([])).toEqual({ text: "", count: 0 });
  });
});

describe("formatPaymentDeadline", () => {
  it("is 24 hours after the session start, with the next day's weekday", () => {
    // 2026-10-08 is a Thursday → deadline Friday 10/9 at the same start time
    const result = formatPaymentDeadline({ date: "2026-10-08", startTime: "19:00", durationMinutes: 50 });
    expect(result).toBe("10/9 (五) 19:00");
  });

  it("rolls over month ends", () => {
    // 2026-10-31 is a Saturday → Sunday 11/1
    const result = formatPaymentDeadline({ date: "2026-10-31", startTime: "10:30", durationMinutes: 50 });
    expect(result).toBe("11/1 (日) 10:30");
  });
});
