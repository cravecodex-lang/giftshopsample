const dayMilliseconds = 24 * 60 * 60 * 1000;
const maximumRangeDays = 366;

function isValidDateInput(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function parseDateRange(from, to, now = new Date()) {
  if (from === undefined && to === undefined) {
    return {
      start: new Date(now.getTime() - 7 * dayMilliseconds),
      end: now,
    };
  }
  if (!isValidDateInput(from) || !isValidDateInput(to) || from > to) return null;

  const start = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${to}T23:59:59.999Z`);
  if ((end.getTime() - start.getTime()) / dayMilliseconds > maximumRangeDays) return null;
  return { start, end };
}
