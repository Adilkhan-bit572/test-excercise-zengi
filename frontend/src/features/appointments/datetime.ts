const pad = (value: number) => String(value).padStart(2, '0')

/** ISO datetime → `YYYY-MM-DDTHH:mm` in local time, for `<input type="datetime-local">`. */
export function isoToLocalInput(iso: string): string {
  const date = new Date(iso)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** `datetime-local` value (local time) → ISO 8601 string (UTC). */
export function localInputToIso(local: string): string {
  return new Date(local).toISOString()
}

/** Local `YYYY-MM-DD` key for an ISO datetime (used for grouping by day). */
export function dateKey(iso: string): string {
  const date = new Date(iso)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Today's local `YYYY-MM-DD` key. */
export function todayKey(): string {
  return dateKey(new Date().toISOString())
}

const dateHeadingFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
})

/** Human date heading from a `YYYY-MM-DD` key, e.g. "Mon, 30 Jun 2026". */
export function formatDateHeading(key: string): string {
  // Parse as local midnight to avoid timezone drift.
  const [year, month, day] = key.split('-').map(Number)
  return dateHeadingFormat.format(new Date(year, month - 1, day))
}

/** "10:00 – 11:30" from two ISO datetimes. */
export function formatTimeRange(startIso: string, endIso: string): string {
  return `${timeFormat.format(new Date(startIso))} – ${timeFormat.format(
    new Date(endIso),
  )}`
}
