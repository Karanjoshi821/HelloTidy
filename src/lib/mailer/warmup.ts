/*
 * Warm-up and pacing for a new sending domain. Pure maths, India time.
 *
 * - Day 0 is the day the first campaign started sending. Each day's limit is
 *   start × (1 + growth%)^day, rounded, and never above max_per_day.
 * - Emails go out only between send_hour_start and send_hour_end (IST).
 * - The worker runs every 10 minutes. Each run may send at most
 *   ceil(left today ÷ runs left in today's window), so a day's limit is spread
 *   across the day instead of going out in one burst.
 */

export const RUN_EVERY_MINUTES = 10;

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface PacingSettings {
  /** "YYYY-MM-DD" (India date), or null before the first send. */
  warmupStartedOn: string | null;
  warmupStartPerDay: number;
  warmupGrowthPct: number;
  maxPerDay: number;
  sendHourStart: number;
  sendHourEnd: number;
}

/** India calendar date "YYYY-MM-DD" and minutes since midnight there. */
export function istClock(now: Date): { ymd: string; minutes: number } {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  return { ymd: shifted.toISOString().slice(0, 10), minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() };
}

/** The moment an India calendar day starts. */
export function istDayStartOf(now: Date): Date {
  return new Date(`${istClock(now).ymd}T00:00:00+05:30`);
}

/** Whole days from the warm-up start to `ymd`; 0 before it has started. */
export function warmupDay(startedOn: string | null, ymd: string): number {
  if (!startedOn) return 0;
  const days = Math.round((Date.parse(`${ymd}T00:00:00Z`) - Date.parse(`${startedOn}T00:00:00Z`)) / DAY_MS);
  return Number.isFinite(days) ? Math.max(0, days) : 0;
}

export function capForDay(s: Pick<PacingSettings, "warmupStartPerDay" | "warmupGrowthPct" | "maxPerDay">, day: number) {
  const grown = Math.round(s.warmupStartPerDay * Math.pow(1 + s.warmupGrowthPct / 100, Math.max(0, day)));
  return Math.max(0, Math.min(s.maxPerDay, Number.isFinite(grown) ? grown : s.maxPerDay));
}

export function capToday(s: PacingSettings, now: Date): number {
  return capForDay(s, warmupDay(s.warmupStartedOn, istClock(now).ymd));
}

export function inSendWindow(s: Pick<PacingSettings, "sendHourStart" | "sendHourEnd">, now: Date): boolean {
  const { minutes } = istClock(now);
  return minutes >= s.sendHourStart * 60 && minutes < s.sendHourEnd * 60;
}

/** Worker runs left in today's window, counting this one. At least 1. */
export function runsLeftInWindow(s: Pick<PacingSettings, "sendHourEnd">, now: Date): number {
  const left = s.sendHourEnd * 60 - istClock(now).minutes;
  return Math.max(1, Math.ceil(left / RUN_EVERY_MINUTES));
}

/** How many this run may send: 0 outside the window or once today's limit is used up. */
export function allowanceThisRun(s: PacingSettings, now: Date, sentToday: number): number {
  if (!inSendWindow(s, now)) return 0;
  const remaining = capToday(s, now) - sentToday;
  if (remaining <= 0) return 0;
  return Math.max(1, Math.ceil(remaining / runsLeftInWindow(s, now)));
}

/** The limit for each of the next `days` India days, starting today. */
export function capSchedule(s: PacingSettings, now: Date, days = 14): { ymd: string; day: number; cap: number }[] {
  const today = istClock(now).ymd;
  // Before the first send, today would be day 0.
  const started = s.warmupStartedOn ?? today;
  return Array.from({ length: days }, (_, i) => {
    const ymd = new Date(Date.parse(`${today}T00:00:00Z`) + i * DAY_MS).toISOString().slice(0, 10);
    const day = warmupDay(started, ymd);
    return { ymd, day, cap: capForDay(s, day) };
  });
}
