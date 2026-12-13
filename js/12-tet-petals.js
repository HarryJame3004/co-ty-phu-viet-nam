// Decorative Tết ambience. Independent of all game state and random draws.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const randomWord = new Uint32Array(1);
  let seed = Date.now() >>> 0;
  function sample() {
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(randomWord);
      return randomWord[0] / 0x100000000;
    }
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  }
  let next, cleanup, layer;
  let shown = false;
  const canAnimate = () => !document.hidden && !reduced.matches;
  function clearPetals() {
    clearTimeout(cleanup);
    layer?.remove();
    layer = null;
  }
  function burst() {
    if (!canAnimate()) return;
    clearPetals();
    const compact = window.innerWidth < 600;
    const count = shown ? (compact ? 4 : 6) : (compact ? 3 : 4);
    shown = true;
    layer = document.createElement('div');
    layer.className = 'tet-petals';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i++) {
      const petal = document.createElement('span');
      const fromLeft = i % 2 === 0;
      petal.className = 'tet-petal ' + (sample() < .5 ? 'tet-petal-peach' : 'tet-petal-apricot');
      petal.style.setProperty('--petal-left', (fromLeft ? 1 + 19 * sample() : 80 + 19 * sample()) + '%');
      petal.style.setProperty('--petal-top', (3 + 68 * sample()) + '%');
      petal.style.setProperty('--petal-x', (fromLeft ? 1 : -1) * (12 + 12 * sample()) + 'vw');
      petal.style.setProperty('--petal-y', (14 + 14 * sample()) + 'vh');
      petal.style.setProperty('--petal-size', ((compact ? 6 : 8) + 5 * sample()) + 'px');
      petal.style.setProperty('--petal-spin', ((fromLeft ? 1 : -1) * (110 + 240 * sample())) + 'deg');
      petal.style.setProperty('--petal-time', (1700 + 1000 * sample()) + 'ms');
      petal.style.setProperty('--petal-delay', (Math.floor(230 * sample())) + 'ms');
      layer.append(petal);
    }
    document.body.append(layer);
    cleanup = setTimeout(clearPetals, 3000);
    schedule();
  }
  function schedule() {
    clearTimeout(next);
    if (!canAnimate()) {
      clearPetals();
      return;
    }
    next = setTimeout(burst, shown ? 40000 + 30000 * sample() : 3500 + 2500 * sample());
  }
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener?.('change', schedule);
  schedule();
})();
