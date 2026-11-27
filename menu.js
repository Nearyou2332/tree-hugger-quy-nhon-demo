const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const staticPlates = matchMedia('(max-width: 1024px), (max-width: 1440px) and (pointer: coarse)');
const menuFeature = document.querySelector('.menu-feature');
const menuScene = menuFeature.querySelector('.menu-scene');
const plates = [...menuScene.querySelectorAll('.plate-art img')];
const mast = document.querySelector('.mast');
let menuFrame = 0;

function clampProgress(progress) {
  return Math.min(1, Math.max(0, progress));
}

function updateMenuScene() {
  menuFrame = 0;
  if (staticPlates.matches) return;
  const bounds = menuFeature.getBoundingClientRect();
  const offset = mast.getBoundingClientRect().bottom - bounds.top;
  const remaining = document.scrollingElement.scrollHeight - innerHeight - scrollY;
  const distance = Math.max(1, Math.min(bounds.height, offset + remaining));
  const progress = clampProgress(offset / distance);
  const frame = progress * plates.length;
  const current = Math.min(Math.floor(frame), plates.length - 1);
  const reduce = reduceMotion.matches;

  // Spread the four images over the total scroll distance, independent of menu headings.
  const blend = reduce || current === plates.length - 1
    ? 0
    : clampProgress((frame - current - .68) / .32);
  const fade = blend ** 2 * (3 - 2 * blend);
  menuScene.style.setProperty('--plate-turn', (reduce ? 0 : progress * 720) + 'deg');

  plates.forEach((plate, index) => {
    const opacity = index === current ? 1 - fade : index === current + 1 ? fade : 0;
    plate.style.setProperty('--plate-opacity', opacity);
  });
}

function scheduleMenuScene() {
  if (!staticPlates.matches && !menuFrame) menuFrame = requestAnimationFrame(updateMenuScene);
}

menuFeature.classList.add('is-animated');
addEventListener('scroll', scheduleMenuScene, {passive: true});
addEventListener('resize', scheduleMenuScene);
reduceMotion.addEventListener('change', scheduleMenuScene);
staticPlates.addEventListener('change', scheduleMenuScene);
new ResizeObserver(scheduleMenuScene).observe(menuFeature);
scheduleMenuScene();
