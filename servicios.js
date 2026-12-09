const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

for (const strip of document.querySelectorAll('[data-moving-strip]')) {
  const track = strip.querySelector('.service-track');
  const copy = track.querySelector('.service-set').cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.inert = true;

  function applyMotionPreference() {
    if (reducedMotion.matches) {
      copy.remove();
      strip.classList.remove('is-moving');
      return;
    }
    track.append(copy);
    strip.scrollLeft = 0;
    strip.classList.add('is-moving');
  }

  reducedMotion.addEventListener('change', applyMotionPreference);
  applyMotionPreference();
}
