const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.site-nav');

if (menuButton && menu) {
  menuButton.hidden = false;

  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
  }

  menuButton.addEventListener('click', () => {
    setMenu(menuButton.getAttribute('aria-expanded') === 'false');
  });

  menu.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    setMenu(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
    setMenu(false);
    menuButton.focus();
  });
}

const motion = matchMedia('(prefers-reduced-motion: no-preference)');

if (motion.matches && 'IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('is-pending', 'is-visible');
      revealObserver.unobserve(entry.target);
    }
  });

  for (const element of document.querySelectorAll('.reveal')) {
    if (element.getBoundingClientRect().top < window.innerHeight) continue;
    element.classList.add('is-pending');
    revealObserver.observe(element);
  }

  const formatNumber = new Intl.NumberFormat('de-DE');
  const countObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const number = entry.target;
      const target = Number(number.dataset.count);
      const start = performance.now();
      countObserver.unobserve(number);

      function count(now) {
        const progress = Math.min((now - start) / 630, 1);
        number.textContent = formatNumber.format(Math.round(target * (1 - (1 - progress) ** 3)));
        if (progress < 1 && motion.matches) requestAnimationFrame(count);
        else number.textContent = formatNumber.format(target);
      }

      requestAnimationFrame(count);
    }
  });

  for (const number of document.querySelectorAll('[data-count]')) countObserver.observe(number);
}

for (const carousel of document.querySelectorAll('[data-carousel]')) {
  const slides = [...carousel.querySelectorAll('.quote-slide')];
  if (slides.length < 2) continue;

  const controls = carousel.querySelector('.quote-controls');
  const position = carousel.querySelector('.quote-position');
  let current = 0;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, number) => { slide.hidden = number !== current; });
    position.textContent = `${current + 1} / ${slides.length}`;
  }

  carousel.querySelector('[data-prev]').addEventListener('click', () => showSlide(current - 1));
  carousel.querySelector('[data-next]').addEventListener('click', () => showSlide(current + 1));
  showSlide(0);
  controls.hidden = false;
}

function openLinkedDetails() {
  const linked = document.getElementById(location.hash.slice(1));
  const details = linked?.matches('details') ? linked : linked?.querySelector(':scope > .case-copy > details');
  if (details) details.open = true;
}

openLinkedDetails();
window.addEventListener('hashchange', openLinkedDetails);
