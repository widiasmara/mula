import { nextRemaining, isDone } from './timer-core.js';

let interval = null;
let remaining = 0;

self.onmessage = (e) => {
  const { type, seconds } = e.data;
  if (type === 'start') {
    if (interval) clearInterval(interval);
    remaining = seconds;
    self.postMessage({ type: 'tick', remaining });
    interval = setInterval(() => {
      remaining = nextRemaining(remaining);
      if (isDone(remaining)) {
        clearInterval(interval);
        interval = null;
        self.postMessage({ type: 'done' });
      } else {
        self.postMessage({ type: 'tick', remaining });
      }
    }, 1000);
  } else if (type === 'stop') {
    if (interval) clearInterval(interval);
    interval = null;
  }
};