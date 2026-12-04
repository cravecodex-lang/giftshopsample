const dayMilliseconds = 24 * 60 * 60 * 1000;
const maximumRangeDays = 366;

function isValidDateInput(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function datePartsAsUtc(parts) {
  const date = new Date(0);
  date.setUTCFullYear(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  date.setUTCHours(Number(parts.hour || 0), Number(parts.minute || 0), Number(parts.second || 0), 0);
  return date.getTime();
}

function startOfLocalDate(utcDate, formatter) {
  const targetTime = utcDate.getTime();
  let timestamp = targetTime;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(timestamp)).map(({ type, value }) => [type, value]),
    );
    const offset = datePartsAsUtc(parts) - timestamp;
    const nextTimestamp = targetTime - offset;
    if (nextTimestamp === timestamp) return new Date(timestamp);
    timestamp = nextTimestamp;
  }

  return null;
}

export function parseDateRange(from, to, now = new Date(), timeZone = 'UTC') {
  if (from === undefined && to === undefined) {
    return {
      start: new Date(now.getTime() - 7 * dayMilliseconds),
      end: now,
    };
  }
  if (!isValidDateInput(from) || !isValidDateInput(to) || from > to) return null;

  const firstDay = new Date(`${from}T00:00:00.000Z`);
  const lastDay = new Date(`${to}T00:00:00.000Z`);
  const dayCount = (lastDay.getTime() - firstDay.getTime()) / dayMilliseconds + 1;
  if (dayCount > maximumRangeDays || typeof timeZone !== 'string') return null;

  let formatter;
  try {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    });
  } catch {
    return null;
  }

  const start = startOfLocalDate(firstDay, formatter);
  const endExclusive = startOfLocalDate(new Date(lastDay.getTime() + dayMilliseconds), formatter);
  if (!start || !endExclusive) return null;
  return { start, end: new Date(endExclusive.getTime() - 1) };
}
