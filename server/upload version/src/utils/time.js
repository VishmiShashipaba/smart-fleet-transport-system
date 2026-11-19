/** Small date/time helpers shared by booking, slot and trip logic. */

/** "14:30" -> 870 (minutes after midnight). Returns null when invalid. */
export function hhmmToMinutes(value) {
  if (typeof value !== "string" || !/^\d{1,2}:\d{2}$/.test(value)) return null;
  const [h, m] = value.split(":").map(Number);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

/** Combines a date ("2026-11-20" or Date) and "HH:mm" into a Date in server local time. */
export function combineDateAndTime(date, hhmm) {
  const d = new Date(date);
  const mins = hhmmToMinutes(hhmm);
  if (Number.isNaN(d.getTime()) || mins === null) return null;
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return d;
}

export const addMinutes = (date, minutes) => new Date(new Date(date).getTime() + minutes * 60000);

export const minutesBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 60000);

/** True when [aStart, aEnd) and [bStart, bEnd) overlap. */
export const rangesOverlap = (aStart, aEnd, bStart, bEnd) =>
  new Date(aStart) < new Date(bEnd) && new Date(bStart) < new Date(aEnd);

export function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

/** Date -> "HH:mm" */
export function toHHMM(date) {
  const d = new Date(date);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
