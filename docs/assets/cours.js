(() => {
  const byId = id => document.getElementById(id);
  const slides = Array.from(byId('slides').children);
  const links = Array.from(document.querySelectorAll('[data-slide-link]'));
  const outline = byId('outline');
  let current = 0;
  let reading = false;
  let observer;

  function indexFromHash() {
    const index = slides.findIndex(slide => '#' + slide.id === location.hash);
    return index < 0 ? 0 : index;
  }

  function showPosition(index) {
    current = index;
    const number = index + 1;
    byId('position').textContent = 'Étape ' + number + ' sur ' + slides.length;
    byId('page-number').textContent = number + ' / ' + slides.length;
    byId('progress').value = number;
    byId('progress-label').textContent = Math.round(100 * number / slides.length) + ' %';
    byId('previous').disabled = index === 0;
    byId('next').disabled = number === slides.length;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
  }

  function select(index, focus = false) {
    if (index < 0 || index >= slides.length) return;
    slides.forEach((slide, i) => { slide.hidden = !reading && index !== i; });
    showPosition(index);
    if (focus) {
      if (location.hash !== '#' + slides[index].id) location.hash = slides[index].id;
      slides[index].focus();
    }
  }

  function setReading(value) {
    reading = value;
    observer?.disconnect();
    document.body.classList.toggle('reading-mode', value);
    byId('mode-reading').setAttribute('aria-pressed', String(value));
    byId('mode-slides').setAttribute('aria-pressed', String(!value));
    select(current);
    if (value) {
      slides[current].scrollIntoView({block: 'start'});
      if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
          const active = entries.find(entry => entry.isIntersecting);
          if (active) showPosition(slides.indexOf(active.target));
        }, {rootMargin: '0px 0px -65% 0px'});
        slides.forEach(slide => observer.observe(slide));
      }
    }
  }

  byId('previous').addEventListener('click', () => select(current - 1, true));
  byId('next').addEventListener('click', () => select(current + 1, true));
  byId('mode-reading').addEventListener('click', () => setReading(true));
  byId('mode-slides').addEventListener('click', () => setReading(false));
  byId('toggle-outline').addEventListener('click', event => {
    event.currentTarget.setAttribute('aria-expanded', String(outline.classList.toggle('is-open')));
  });
  links.forEach((link, index) => link.addEventListener('click', event => {
    event.preventDefault();
    outline.classList.remove('is-open');
    byId('toggle-outline').setAttribute('aria-expanded', 'false');
    select(index, true);
    slides[index].scrollIntoView({block: 'start'});
  }));
  document.addEventListener('keydown', event => {
    if (reading || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest('input, textarea, select, summary')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      select(current + (event.key === 'ArrowRight' ? 1 : -1), true);
    }
  });
  window.addEventListener('hashchange', () => {
    if (!location.hash || slides.some(slide => '#' + slide.id === location.hash)) select(indexFromHash());
  });
  byId('print').addEventListener('click', () => window.print());
  let closedDetails = [];
  window.addEventListener('beforeprint', () => {
    closedDetails = Array.from(document.querySelectorAll('details:not([open])'));
    closedDetails.forEach(detail => { detail.open = true; });
  });
  window.addEventListener('afterprint', () => closedDetails.forEach(detail => { detail.open = false; }));

  const slider = byId('effectif');
  if (slider) {
    function calculate() {
      const n = Number(slider.value);
      byId('inscrits').value = n;
      byId('simulation').textContent = 'Recettes : ' + (50 * n) + ' € · Charges : ' +
        (360 + 20 * n) + ' € · Résultat : ' + (30 * n - 360) + ' €';
    }
    slider.closest('.effectif').hidden = false;
    slider.addEventListener('input', calculate);
    calculate();
  }

  select(indexFromHash());
  document.body.classList.add('enhanced');
})();
