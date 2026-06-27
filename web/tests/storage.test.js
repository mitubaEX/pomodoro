import { describe, it, expect, beforeEach } from 'vitest';
import { loadTodayCount, incrementTodayCount, COUNT_KEY, DATE_KEY } from '../src/storage.js';

const today = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

describe('storage (today count)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loadTodayCount() returns 0 when nothing stored', () => {
    expect(loadTodayCount()).toBe(0);
  });

  it('incrementTodayCount() returns 1 on first call', () => {
    expect(incrementTodayCount()).toBe(1);
    expect(loadTodayCount()).toBe(1);
  });

  it('incrementTodayCount() accumulates within same day', () => {
    incrementTodayCount();
    incrementTodayCount();
    expect(incrementTodayCount()).toBe(3);
    expect(loadTodayCount()).toBe(3);
  });

  it('resets to 0 when stored date differs from today', () => {
    localStorage.setItem(DATE_KEY, '2000-01-01');
    localStorage.setItem(COUNT_KEY, '42');
    expect(loadTodayCount()).toBe(0);
  });

  it('keeps count when stored date is today', () => {
    localStorage.setItem(DATE_KEY, today());
    localStorage.setItem(COUNT_KEY, '7');
    expect(loadTodayCount()).toBe(7);
  });

  it('increment after stale date starts fresh at 1', () => {
    localStorage.setItem(DATE_KEY, '2000-01-01');
    localStorage.setItem(COUNT_KEY, '99');
    expect(incrementTodayCount()).toBe(1);
    expect(localStorage.getItem(DATE_KEY)).toBe(today());
  });
});
