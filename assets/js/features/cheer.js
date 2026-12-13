import { $, session } from '../core/state.js';

export const CHEERS = ['🎉', '😍', '😜', '👏', '🤞', '🔥'];

// Only emoji from the fixed list are drawn, so a friend's message can't inject anything else.
export function floatEmoji(emoji) {
  const stage = $('stage');
  if (!CHEERS.includes(emoji) || stage.querySelectorAll('.cheer').length > 30) return;
  const span = document.createElement('span');
  span.className = 'cheer';
  span.textContent = emoji;
  span.style.setProperty('--x', 10 + Math.random() * 75 + '%');
  stage.append(span);
  setTimeout(() => span.remove(), 1700);
}

export function initializeCheer() {
  for (const emoji of CHEERS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ib emo';
    button.textContent = emoji;
    button.setAttribute('aria-label', 'Cheer ' + emoji);
    button.onclick = () => {
      floatEmoji(emoji);
      if (session.conn?.open) session.conn.send({ type: 'cheer', emoji });
    };
    $('cheers').append(button);
  }
}
