// Small motion: a pill that slides to the selected option, and pops on presses and the countdown.
import { $ } from '../core/state.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pop = (element, from) => {
  if (!calm.matches) element.animate([{ transform: `scale(${from})` }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' });
};

// only groups where one option is selected at a time
function glide(group) {
  group.classList.add('glide');
  let queued = false;
  const place = () => {
    queued = false;
    const on = group.querySelector(':scope > [aria-pressed="true"]:not([hidden])');
    // a group inside a hidden panel has no size yet; it is placed when it appears
    if (!on || !on.offsetWidth) {
      group.classList.remove('on', 'moving');
      return;
    }
    for (const [name, value] of [['x', on.offsetLeft], ['y', on.offsetTop], ['w', on.offsetWidth], ['h', on.offsetHeight]]) {
      group.style.setProperty(`--${name}`, `${value}px`);
    }
    // slide only after the first placement, so it never flies in from the corner
    if (group.classList.contains('on')) group.classList.add('moving');
    group.classList.add('on');
  };
  const queue = () => {
    if (!queued) requestAnimationFrame(place);
    queued = true;
  };
  new MutationObserver(queue).observe(group, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden'] });
  new ResizeObserver(queue).observe(group);
  document.fonts?.ready.then(queue);
  queue();
}

export function initializeMotion() {
  for (const id of ['modes', 'tabs', 'timers', 'filterCats', 'stickerCats', 'filters', 'layout-picker', 'count-picker', 'spare-picker', 'frame-picker', 'font-picker']) glide($(id));
  for (const id of ['stickerBtns', 'effects', 'backdrops', 'theme', 'surprise']) {
    $(id).addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (button) pop(button, 0.8);
    });
  }
  new MutationObserver(() => pop($('count'), 1.5)).observe($('count'), { childList: true });
}
