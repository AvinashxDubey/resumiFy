export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthValue(text, fallbackYear) {
  const year = text.match(/\b(19\d{2}|20\d{2}|2100)\b/)?.[0] || fallbackYear;
  const index = months.findIndex((month) => new RegExp('\\b' + month, 'i').test(text));
  return year ? `${year}-${String(index < 0 ? 1 : index + 1).padStart(2, '0')}` : '';
}

export function parseDuration(value = '') {
  const parts = value.split(/\s*[–—]\s*|\s+-\s+|\s+to\s+/i);
  const year = value.match(/\b(19\d{2}|20\d{2}|2100)\b/)?.[0];
  return { start: monthValue(parts[0] || '', year), end: parts[1] && !/present|current/i.test(parts[1]) ? monthValue(parts[1], year) : '', current: /present|current/i.test(value) };
}

function label(value) {
  const [year, month] = value.split('-');
  return months[Number(month) - 1] + ' ' + year;
}

export function formatDuration({ start, end, current }) {
  return start ? label(start) + (current ? ' – Present' : end ? ' – ' + label(end) : '') : '';
}

export function durationError(value) {
  if (!/^[A-Z][a-z]{2} \d{4} – [A-Z][a-z]{2} \d{4}$/.test(value)) return '';
  const { start, end } = parseDuration(value);
  return end && start && end < start ? 'End date must be on or after the start date.' : '';
}
