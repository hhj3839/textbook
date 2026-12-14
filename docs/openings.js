(() => {
  // Keep links to the former cover section working.
  if (location.hash === '#covers') {
    location.replace('index.html?menu=4');
    return;
  }
  const controls = document.querySelector('.toolbar fieldset');
  const viewer = document.querySelector('.art-viewer');
  const stage = viewer.querySelector('.viewer-stage');
  const images = [...document.querySelectorAll('.art'), stage];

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
    for (const frame of images) layout(frame, mode === 'split');
  }
  viewer.addEventListener('artchange', event => {
    stage.classList.toggle('align-fold', event.detail.classList.contains('align-fold'));
    layout(stage, document.body.dataset.mode === 'split');
  });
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
