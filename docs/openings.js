(() => {
  // Keep links to the former cover section working.
  if (location.hash === '#covers') {
    location.replace('index.html?menu=4');
    return;
  }
  const controls = document.querySelector('.toolbar fieldset');
  const viewer = document.querySelector('.art-viewer');
  const stage = viewer.querySelector('.viewer-stage');
  const overview = document.querySelector('#overview');
  const units = [...document.querySelectorAll('section[id^="unit-"]')];
  const styles = [...overview.querySelectorAll('input[name="style"]')];
  const initial = new URLSearchParams(location.search).get('style');
  // Old unified and comparison links now open the latest Naju set.
  const selected = styles.find(input => input.value === initial) || styles.find(input => input.defaultChecked);
  selected.checked = true;
  if (location.hash === '#unit-1-detail') location.replace('#unit-1');

  function makeFigure(unit, style) {
    const art = unit.querySelector(`[data-style="${style}"] .art`).cloneNode(true);
    const img = art.querySelector('img');
    // The source may already be split. Rebuild the layout from one image.
    art.replaceChildren(img);
    img.loading = 'eager';
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.append(...unit.querySelector('h2').cloneNode(true).childNodes);
    figure.append(art, caption);
    return figure;
  }

  function renderOverview() {
    const style = overview.querySelector(':checked').value;
    overview.querySelector('.grid').replaceChildren(...units.map(unit => makeFigure(unit, style)));
    const pdf = document.querySelector(`#pdf [data-style="${style}"] a[href*="-overview.pdf"]`);
    overview.querySelector('.overview-pdf').href = pdf.href;
    for (const frame of overview.querySelectorAll('.art')) layout(frame, document.body.dataset.mode === 'split');
  }

  function switchView() {
    renderOverview();
    const url = new URL(location.href);
    url.searchParams.set('style', overview.querySelector(':checked').value);
    url.hash = 'overview';
    history.replaceState(null, '', url);
    if (overview.getBoundingClientRect().top < controls.closest('.toolbar').offsetHeight) {
      overview.scrollIntoView();
    }
    highlight();
  }

  function layout(frame, split) {
    const img = frame.querySelector('img');
    if (!split || !img.hasAttribute('src')) {
      if (img.parentNode !== frame) frame.replaceChildren(img);
      return;
    }
    const left = document.createElement('span');
    left.className = 'leaf';
    const right = left.cloneNode();
    right.setAttribute('aria-hidden', 'true');
    right.append(img.cloneNode());
    left.append(img);
    frame.replaceChildren(left, right);
  }
  function setMode() {
    const mode = controls.querySelector(':checked').value;
    document.body.dataset.mode = mode;
    for (const frame of [...document.querySelectorAll('.art'), stage]) layout(frame, mode === 'split');
  }
  viewer.addEventListener('artchange', event => {
    stage.classList.toggle('align-fold', event.detail.classList.contains('align-fold'));
    layout(stage, document.body.dataset.mode === 'split');
  });
  renderOverview();
  overview.hidden = false;
  document.querySelector('a[href="#overview"]').hidden = false;
  overview.querySelector('fieldset').addEventListener('change', switchView);
  controls.hidden = false;
  controls.addEventListener('change', setMode);
  setMode();

  const links = [...document.querySelectorAll('.toolbar nav a')];
  const sections = links.map(a => document.querySelector(a.hash));
  function highlight() {
    const edge = controls.closest('.toolbar').getBoundingClientRect().bottom + 50;
    let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= edge);
    if (location.hash === '#pdf' && window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      active = sections.length - 1;
    }
    links.forEach((link, i) => {
      if (i === Math.max(0,active)) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('hashchange', highlight);
  window.addEventListener('resize', highlight);
  highlight();
})();
