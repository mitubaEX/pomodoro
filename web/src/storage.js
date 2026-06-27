export const COUNT_KEY = 'todayIterationCount';
export const DATE_KEY = 'todayIterationDate';

function todayString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadTodayCount() {
  const savedDate = localStorage.getItem(DATE_KEY);
  if (savedDate !== todayString()) {
    localStorage.removeItem(COUNT_KEY);
    localStorage.removeItem(DATE_KEY);
    return 0;
  }
  return parseInt(localStorage.getItem(COUNT_KEY) || '0', 10);
}

export function incrementTodayCount() {
  const today = todayString();
  const current = localStorage.getItem(DATE_KEY) === today
    ? parseInt(localStorage.getItem(COUNT_KEY) || '0', 10)
    : 0;
  const next = current + 1;
  localStorage.setItem(COUNT_KEY, String(next));
  localStorage.setItem(DATE_KEY, today);
  return next;
}
