/**
 * Exam timing. The deadline is an absolute instant set by the server; the
 * remaining time is always "deadline minus now", recomputed on every tick.
 * Nothing counts down a stored number, so a reload, a sleeping laptop or a
 * throttled background tab cannot stretch or shrink the exam.
 */

/**
 * How far the device clock is from the server's, in milliseconds. Add it to
 * Date.now() to get server time. Zero when the server sent no clock reading.
 */
export function clockOffsetMs(serverNow: Date | undefined, clientNow: number = Date.now()): number {
  return serverNow ? serverNow.getTime() - clientNow : 0;
}

/** Whole seconds left until the deadline, never negative. */
export function remainingSeconds(deadline: Date, offsetMs = 0, clientNow: number = Date.now()): number {
  return Math.max(0, Math.ceil((deadline.getTime() - (clientNow + offsetMs)) / 1000));
}

/** 75 -> "1:15", 3725 -> "1:02:05". */
export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = (seconds % 60).toString().padStart(2, "0");
  return h > 0 ? `${h}:${m.toString().padStart(2, "0")}:${s}` : `${m}:${s}`;
}
