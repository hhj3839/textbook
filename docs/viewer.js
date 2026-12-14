(() => {
  const viewer = document.createElement('dialog');
  viewer.className = 'art-viewer';
  viewer.setAttribute('aria-label', '그림 크게 보기');
  viewer.innerHTML = '<div class="viewer-bar"><strong aria-live="polite"></strong><button type="button" autofocus>닫기</button></div><div class="viewer-stage"><img alt=""></div><div class="viewer-controls"><button type="button" aria-label="이전 그림">← 이전</button><output></output><button type="button" aria-label="다음 그림">다음 →</button></div>';
  document.body.append(viewer);
  const photo = viewer.querySelector('img');
  const [close, prev, next] = viewer.querySelectorAll('button');
  let items = [], index = 0, start = null;
  const side = new URLSearchParams(location.search).get('view');
  if (side === 'front' || side === 'back') {
    for (const link of document.querySelectorAll(`a[data-${side}]`)) {
      const img = link.querySelector('img');
      link.href = link.dataset[side];
      img.removeAttribute('srcset');
      img.src = link.href;
      img.classList.add('front-page');
    }
  }
  function show() {
    const link = items[index];
    const name = link.querySelector('img').alt;
    photo.alt = name;
    photo.classList.toggle('front-page', link.querySelector('img').classList.contains('front-page'));
    photo.src = link.href;
    viewer.dispatchEvent(new CustomEvent('artchange', {detail: link}));
    viewer.querySelector('strong').textContent = name;
    viewer.querySelector('output').textContent = (index + 1) + ' / ' + items.length;
    prev.disabled = next.disabled = items.length < 2;
  }
  function move(step) {
    index = (index + step + items.length) % items.length;
    show();
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('.grid a');
    if (!link || !link.querySelector('img') || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const group = link.closest('[data-viewer-group]');
    const scope = group || link.closest('dialog') || document.querySelector('main');
    items = [...scope.querySelectorAll('.grid a')].filter(a =>
      !a.closest('[hidden]') && a.closest('[data-viewer-group]') === group);
    index = items.indexOf(link);
    show();
    viewer.showModal();
  });
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  close.onclick = () => viewer.close();
  viewer.onkeydown = event => {
    if (['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  };
  const stage = viewer.querySelector('.viewer-stage');
  stage.ontouchstart = event => { start = event.touches.length === 1 ? event.touches[0] : null; };
  stage.ontouchcancel = () => { start = null; };
  stage.ontouchend = event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
    start = null;
  };
})();
