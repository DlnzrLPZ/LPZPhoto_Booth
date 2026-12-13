const MIN_DISPLAY_TIME = 700;
const LOAD_TIME = 2600;
const FINISH_TIME = 450;
const MESSAGES = ['Warming up', 'Cleaning lens', 'Loading filters', 'Almost ready'];

const welcome = document.getElementById('welcome');
const fill = document.getElementById('welcome-fill');
const status = document.getElementById('welcome-status');
const percent = document.getElementById('welcome-percent');
const start = performance.now();
let readyAt = null;

function markReady() {
  readyAt = Math.max(performance.now(), start + MIN_DISPLAY_TIME);
}

window.addEventListener('booth:ready', markReady, { once: true });
if (document.documentElement.dataset.appReady === 'true') markReady();

function tick(now) {
  const elapsed = now - start;
  const loadingProgress = Math.min(elapsed / LOAD_TIME, 0.9);
  const finishProgress = readyAt === null ? 0 : Math.min(Math.max((now - readyAt) / FINISH_TIME, 0), 1);
  const p = loadingProgress + (1 - loadingProgress) * finishProgress;
  fill.style.width = p * 100 + '%';
  percent.textContent = Math.round(p * 100) + '%';
  status.textContent = MESSAGES[Math.min(Math.floor(p * MESSAGES.length), MESSAGES.length - 1)];
  if (p < 1) requestAnimationFrame(tick);
  else setTimeout(() => {
    welcome.classList.add('hide');
    setTimeout(() => welcome.remove(), 1000);
  }, 300);
}
requestAnimationFrame(tick);
