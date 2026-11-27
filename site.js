const movedPage = {'#menu': '.menu-tab', '#about': '.about-link'}[location.hash];
if (movedPage) location.replace(document.querySelector(movedPage).href);

const stayPhotos = document.querySelector('#stay-photos');
const photos = [...stayPhotos.children];
const stayControls = document.querySelector('.stay-controls');
const previousPhoto = stayControls.querySelector('.stay-prev');
const nextPhoto = stayControls.querySelector('.stay-next');
const photoCount = stayControls.querySelector('.stay-count');
const stayReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stayScrollTolerance = 3;

function updateStayControls() {
  const left = stayPhotos.scrollLeft;
  const right = left + stayPhotos.clientWidth;
  const visible = photos.flatMap((photo, index) => {
    const start = photo.offsetLeft;
    const width = photo.offsetWidth;
    const overlap = Math.min(right, start + width) - Math.max(left, start);
    return overlap >= width / 2 ? [index + 1] : [];
  });
  if (visible.length) {
    const first = visible[0];
    const last = visible.at(-1);
    const range = first === last ? first : first + '–' + last;
    const label = range + ' / ' + photos.length;
    if (photoCount.value !== label) photoCount.value = label;
  }
  previousPhoto.setAttribute('aria-disabled', String(left <= stayScrollTolerance));
  nextPhoto.setAttribute('aria-disabled', String(right >= stayPhotos.scrollWidth - stayScrollTolerance));
}

function moveStayPhotos(direction) {
  const limit = stayPhotos.scrollWidth - stayPhotos.clientWidth;
  const targets = photos.map(photo => Math.min(limit, photo.offsetLeft));
  const position = stayPhotos.scrollLeft;
  const nearest = targets.reduce((closest, target) =>
    Math.abs(target - position) < Math.abs(closest - position) ? target : closest);
  const nextPosition = direction > 0
    ? targets.find(target => target > nearest + stayScrollTolerance)
    : targets.findLast(target => target < nearest - stayScrollTolerance);
  if (nextPosition === undefined) return;
  stayPhotos.scrollTo({left: nextPosition, behavior: stayReducedMotion.matches ? 'instant' : 'smooth'});
}

stayControls.hidden = false;
stayPhotos.classList.add('is-enhanced');
previousPhoto.addEventListener('click', () => moveStayPhotos(-1));
nextPhoto.addEventListener('click', () => moveStayPhotos(1));
stayPhotos.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  moveStayPhotos(event.key === 'ArrowRight' ? 1 : -1);
});
stayPhotos.addEventListener('scroll', updateStayControls, {passive: true});
new ResizeObserver(updateStayControls).observe(stayPhotos);
updateStayControls();
