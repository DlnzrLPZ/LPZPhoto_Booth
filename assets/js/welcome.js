// Welcome screen with a short loading delay. Change LOAD_TIME (ms) to taste.
const LOAD_TIME = 3500;
const MESSAGES = ['Warming up', 'Cleaning lens', 'Loading filters', 'Almost ready'];

const welcome = document.getElementById('welcome');
const fill = document.getElementById('welcome-fill');
const status = document.getElementById('welcome-status');
const percent = document.getElementById('welcome-percent');
const start = performance.now();

function tick(now) {
  const p = Math.min((now - start) / LOAD_TIME, 1);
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
