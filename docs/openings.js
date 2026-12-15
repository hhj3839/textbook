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
  const compare = document.querySelector('#compare-naju');
  const styles = [...overview.querySelectorAll('input[name="style"]')];
  const initial = new URLSearchParams(location.search).get('style');
  const selected = styles.find(input => input.value === initial);
  if (selected) selected.checked = true;

  function makeFigure(unit, style, comparing) {
    const unchanged = unit.id === 'unit-3';
    const source = unchanged && style === 'unified' ? 'naju' : style;
    const art = unit.querySelector(`.art[href*="/${source}-"]`).cloneNode(true);
    const img = art.querySelector('img');
    // The source may already be split. Rebuild the layout from one image.
    art.replaceChildren(img);
    img.loading = 'eager';
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    if (comparing) {
      const version = {naju: '나주교재 원본', original: '기존버전', unified: '통일본'}[style];
      caption.append(unit.querySelector('h2 span').cloneNode(true),
        unchanged ? '원본과 통일본 동일' : version);
      if (unchanged) figure.className = 'unchanged';
    } else {
      const title = unit.querySelector('h2').cloneNode(true);
      title.querySelector('a')?.remove();
      caption.append(...title.childNodes);
      if (style === 'unified' && unchanged) caption.querySelector('span').append(' · 원본 유지');
    }
    if (unit.id === 'unit-1' && style === 'unified') caption.querySelector('span').append(' · 새 그림');
    figure.append(art, caption);
    return figure;
  }

  function renderOverview(comparing) {
    const style = overview.querySelector(':checked').value;
    compare.setAttribute('aria-pressed', String(comparing));
    compare.textContent = comparing ? '모아보기' : '원본과 비교';
    overview.classList.toggle('comparing', comparing);
    overview.querySelector('h2').textContent = comparing ? '나주교재 비교' : '단원 모아보기';
    overview.querySelector('fieldset').hidden = comparing;
    const figures = units.flatMap(unit => {
      if (!comparing) return makeFigure(unit, style, false);
      if (unit.id === 'unit-3') return makeFigure(unit, 'naju', true);
      const baseline = unit.id === 'unit-1' ? 'original' : 'naju';
      return [baseline, 'unified'].map(version => makeFigure(unit, version, true));
    });
    overview.querySelector('.grid').replaceChildren(...figures);
    const pdf = overview.querySelector('.overview-pdf');
    const file = comparing ? 'unified-compare' : style + '-overview';
    pdf.href = document.querySelector(`#pdf a[href*="/${file}.pdf"]`).href;
    pdf.textContent = comparing ? '비교 PDF ↓' : '한 장 PDF ↓';
    for (const frame of overview.querySelectorAll('.art')) layout(frame, document.body.dataset.mode === 'split');
  }

  function switchView(comparing) {
    renderOverview(comparing);
    const url = new URL(location.href);
    url.searchParams.set('style', comparing ? 'compare' : overview.querySelector(':checked').value);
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
  renderOverview(initial === 'compare');
  overview.hidden = false;
  document.querySelector('a[href="#overview"]').hidden = false;
  overview.querySelector('fieldset').addEventListener('change', () => switchView(false));
  compare.addEventListener('click', () => switchView(!overview.classList.contains('comparing')));
  controls.hidden = false;
  controls.addEventListener('change', setMode);
  setMode();

  const links = [...document.querySelectorAll('.toolbar nav a')];
  const sections = links.map(a => document.querySelector(a.hash));
  const detail = document.querySelector('#unit-1-detail');
  function openDetail() {
    if (location.hash === '#' + detail.id) detail.open = true;
  }
  window.addEventListener('hashchange', openDetail);
  openDetail();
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
