import { describe, it, expect, vi } from 'vitest';
import { PomodoroTimer, formatTime } from '../src/timer.js';

describe('formatTime', () => {
  it('zero seconds → "00:00"', () => {
    expect(formatTime(0)).toBe('00:00');
  });
  it('25 minutes → "25:00"', () => {
    expect(formatTime(25 * 60)).toBe('25:00');
  });
  it('65 seconds → "01:05"', () => {
    expect(formatTime(65)).toBe('01:05');
  });
  it('5 minutes - 1 second → "04:59"', () => {
    expect(formatTime(5 * 60 - 1)).toBe('04:59');
  });
});

describe('PomodoroTimer', () => {
  it('initial state: work session, 25:00, not running, 0 completed', () => {
    const t = new PomodoroTimer();
    expect(t.timeRemaining).toBe(25 * 60);
    expect(t.isRunning).toBe(false);
    expect(t.isWorkSession).toBe(true);
    expect(t.workSessionsCompleted).toBe(0);
  });

  it('start() flips isRunning to true', () => {
    const t = new PomodoroTimer();
    t.start();
    expect(t.isRunning).toBe(true);
  });

  it('pause() flips isRunning to false', () => {
    const t = new PomodoroTimer();
    t.start();
    t.pause();
    expect(t.isRunning).toBe(false);
  });

  it('tick() decrements timeRemaining when running', () => {
    const t = new PomodoroTimer();
    t.start();
    t.tick();
    expect(t.timeRemaining).toBe(25 * 60 - 1);
  });

  it('tick() does NOT decrement when paused', () => {
    const t = new PomodoroTimer();
    t.tick();
    expect(t.timeRemaining).toBe(25 * 60);
  });

  it('ticks down to 0 then switches to break (5:00) and increments completed count', () => {
    const t = new PomodoroTimer();
    t.start();
    for (let i = 0; i < 25 * 60; i++) t.tick();
    // last tick moves timeRemaining from 1 -> 0 (still work session, no switch yet)
    expect(t.timeRemaining).toBe(0);
    expect(t.isWorkSession).toBe(true);
    // next tick triggers session switch
    t.tick();
    expect(t.isWorkSession).toBe(false);
    expect(t.timeRemaining).toBe(5 * 60);
    expect(t.workSessionsCompleted).toBe(1);
  });

  it('after break completes returns to work session (25:00), does NOT increment count', () => {
    const t = new PomodoroTimer();
    t.start();
    // burn through work
    for (let i = 0; i < 25 * 60 + 1; i++) t.tick();
    expect(t.isWorkSession).toBe(false);
    // burn through break
    for (let i = 0; i < 5 * 60 + 1; i++) t.tick();
    expect(t.isWorkSession).toBe(true);
    expect(t.timeRemaining).toBe(25 * 60);
    expect(t.workSessionsCompleted).toBe(1); // still 1, break end doesn't count
  });

  it('reset() restores work session / 25:00 / paused', () => {
    const t = new PomodoroTimer();
    t.start();
    for (let i = 0; i < 100; i++) t.tick();
    t.reset();
    expect(t.isRunning).toBe(false);
    expect(t.isWorkSession).toBe(true);
    expect(t.timeRemaining).toBe(25 * 60);
  });

  it('onSwitch callback fires with new session type on switch', () => {
    const onSwitch = vi.fn();
    const t = new PomodoroTimer({ onSwitch });
    t.start();
    for (let i = 0; i < 25 * 60 + 1; i++) t.tick();
    expect(onSwitch).toHaveBeenCalledTimes(1);
    expect(onSwitch).toHaveBeenCalledWith({ isWorkSession: false });
  });

  it('onTick callback fires every tick while running', () => {
    const onTick = vi.fn();
    const t = new PomodoroTimer({ onTick });
    t.start();
    t.tick();
    t.tick();
    expect(onTick).toHaveBeenCalledTimes(2);
  });

  it('accepts custom durations', () => {
    const t = new PomodoroTimer({ workDuration: 3, breakDuration: 2 });
    t.start();
    t.tick(); t.tick(); t.tick(); // remaining: 0
    expect(t.isWorkSession).toBe(true);
    t.tick(); // switch
    expect(t.isWorkSession).toBe(false);
    expect(t.timeRemaining).toBe(2);
  });
});
