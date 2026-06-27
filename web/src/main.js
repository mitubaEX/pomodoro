import { PomodoroTimer, formatTime } from './timer.js';
import { loadTodayCount, incrementTodayCount } from './storage.js';

const sessionLabel = document.getElementById('session-label');
const timeDisplay = document.getElementById('time-display');
const iterationCount = document.getElementById('iteration-count');
const toggleBtn = document.getElementById('toggle-btn');
const resetBtn = document.getElementById('reset-btn');

let todayCount = loadTodayCount();
iterationCount.textContent = String(todayCount);

const timer = new PomodoroTimer({
  onTick: render,
  onSwitch: handleSwitch,
});

function render() {
  timeDisplay.textContent = formatTime(timer.timeRemaining);
  if (timer.isWorkSession) {
    sessionLabel.textContent = '作業中';
    sessionLabel.classList.add('work');
    sessionLabel.classList.remove('break');
  } else {
    sessionLabel.textContent = '休憩中';
    sessionLabel.classList.add('break');
    sessionLabel.classList.remove('work');
  }
  toggleBtn.textContent = timer.isRunning ? '一時停止' : '開始';
  toggleBtn.classList.toggle('btn-start', !timer.isRunning);
  toggleBtn.classList.toggle('btn-pause', timer.isRunning);
}

function handleSwitch({ isWorkSession }) {
  if (!isWorkSession) {
    // a work session just completed
    todayCount = incrementTodayCount();
    iterationCount.textContent = String(todayCount);
  }
  vibrate();
  notify(isWorkSession);
  render();
}

function vibrate() {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate([120, 60, 120]);
  }
}

function notify(isWorkSession) {
  if (typeof Notification === 'undefined') return;
  if (Notification.permission !== 'granted') return;
  const title = isWorkSession ? '作業を再開しましょう' : '休憩時間です';
  const body = isWorkSession ? '次のセッションを始めます' : '5 分間の休憩を取りましょう';
  try {
    new Notification(title, { body, icon: './icons/icon-192.svg' });
  } catch (_) {
    /* some browsers (iOS Safari) require ServiceWorkerRegistration.showNotification */
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then((reg) => reg.showNotification(title, { body }));
    }
  }
}

async function requestNotificationPermission() {
  if (typeof Notification === 'undefined') return;
  if (Notification.permission === 'default') {
    try { await Notification.requestPermission(); } catch (_) { /* ignore */ }
  }
}

toggleBtn.addEventListener('click', async () => {
  if (timer.isRunning) {
    timer.pause();
  } else {
    await requestNotificationPermission();
    timer.start();
  }
  render();
});

resetBtn.addEventListener('click', () => {
  timer.reset();
  render();
});

// 1 Hz driver
setInterval(() => timer.tick(), 1000);

render();

// Register Service Worker for PWA / offline.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* ignore */ });
  });
}
