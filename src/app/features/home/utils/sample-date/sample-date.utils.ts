/**
 * Function sampleDate
 *
 * @description
 * Writes a plain date of the sample workspace the way the application's task cards do: the
 * abbreviated month and the day in the order of the language ("Nov 12" in English, "12 nov." in
 * French). The date is read and written in UTC, so no time zone moves it.
 *
 * @param {string} date - Plain date, `YYYY-MM-DD`.
 * @param {string} localeId - Locale id of the build.
 * @returns {string} The short date.
 */
export function sampleDate(date: string, localeId: string): string {
  return new Intl.DateTimeFormat(localeId, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}
