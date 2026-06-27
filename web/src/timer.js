export const WORK_DURATION = 25 * 60;
export const BREAK_DURATION = 5 * 60;

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export class PomodoroTimer {
  constructor({
    workDuration = WORK_DURATION,
    breakDuration = BREAK_DURATION,
    onTick = null,
    onSwitch = null,
  } = {}) {
    this.workDuration = workDuration;
    this.breakDuration = breakDuration;
    this.onTick = onTick;
    this.onSwitch = onSwitch;
    this.timeRemaining = workDuration;
    this.isRunning = false;
    this.isWorkSession = true;
    this.workSessionsCompleted = 0;
  }

  start() {
    this.isRunning = true;
  }

  pause() {
    this.isRunning = false;
  }

  reset() {
    this.isRunning = false;
    this.isWorkSession = true;
    this.timeRemaining = this.workDuration;
  }

  tick() {
    if (!this.isRunning) return;
    if (this.timeRemaining > 0) {
      this.timeRemaining -= 1;
    } else {
      this._switchSession();
    }
    if (this.onTick) this.onTick();
  }

  _switchSession() {
    if (this.isWorkSession) {
      this.workSessionsCompleted += 1;
    }
    this.isWorkSession = !this.isWorkSession;
    this.timeRemaining = this.isWorkSession ? this.workDuration : this.breakDuration;
    if (this.onSwitch) this.onSwitch({ isWorkSession: this.isWorkSession });
  }
}
