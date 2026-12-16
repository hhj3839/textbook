const filter = document.querySelector('.filter');
if (filter) {
  const filters = filter.querySelectorAll('button');
  const groups = filter.closest('main').querySelectorAll('section');
  const param = filter.dataset.param || 'character';
  const url = new URL(location.href);
  function selectGroup(name) {
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button.dataset.name === name));
    }
    for (const group of groups) group.hidden = group.id !== name;
  }
  const selected = [...filters].find(button => button.dataset.name === url.searchParams.get(param));
  selectGroup((selected || filters[0]).dataset.name);
  for (const button of filters) {
    button.onclick = () => {
      selectGroup(button.dataset.name);
      url.searchParams.set(param, button.dataset.name);
      url.hash = '';
      history.replaceState(null, '', url);
    };
  }
}

const expandGrid = document.querySelector('#expand-grid');
if (expandGrid) {
  expandGrid.hidden = false;
  expandGrid.onclick = () => {
    const expanded = document.body.classList.toggle('expanded-grid');
    expandGrid.querySelector('span').textContent = expanded ? '돌아가기' : '네 장 크게 보기';
    window.scrollTo(0, 0);
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !viewer.open && document.body.classList.contains('expanded-grid')) {
      expandGrid.click();
      expandGrid.focus();
    }
  });
}

const viewer = document.createElement('dialog');
viewer.setAttribute('aria-label', '그림 크게 보기');
viewer.innerHTML = `
  <div class="bar">
    <strong aria-live="polite"></strong>
    <button type="button" aria-label="닫기" autofocus>×</button>
  </div>
  <div class="stage">
    <button aria-pressed="false" aria-label="두 배 확대"><img alt="" draggable="false"></button>
  </div>
  <div class="sides" role="group" aria-label="표지 보기" hidden>
    <button data-side="front">앞표지</button>
    <button data-side="spread">펼친표지</button>
    <button data-side="back">뒷표지</button>
  </div>
  <div class="sides dialogue-options" role="group" aria-label="말풍선 표시" hidden>
    <button data-side="front">마스코트만</button>
    <button data-side="dialogue">말풍선 포함</button>
  </div>
  <div class="actions">
    <button aria-label="이전 그림">← 이전</button>
    <a download tabindex="0">원본 다운로드</a>
    <button aria-label="다음 그림">다음 →</button>
  </div>`;
document.body.append(viewer);

const stage = viewer.querySelector('.stage');
const photo = stage.querySelector('img');
const zoom = stage.querySelector('button');
const sides = viewer.querySelector('.sides');
const dialogueOptions = viewer.querySelector('.dialogue-options');
const download = viewer.querySelector('a');
const [previous, next] = viewer.querySelectorAll('.actions button');
let items, index, side, objectURL, request;

function releaseImage() {
  request?.abort();
  if (objectURL) URL.revokeObjectURL(objectURL);
  objectURL = null;
}

async function show() {
  releaseImage();
  zoom.setAttribute('aria-pressed', 'false');
  const item = items[index];
  const thumb = item.querySelector('img');
  const source = new URL(item.dataset[side] || item.href, document.baseURI);
  sides.hidden = !item.dataset.spread;
  dialogueOptions.hidden = !item.dataset.dialogue;
  for (const button of viewer.querySelectorAll('[data-side]')) {
    button.setAttribute('aria-pressed', String(button.dataset.side === side));
  }
  const description = side === 'dialogue' ? item.dataset.dialogueTitle : thumb.alt;
  viewer.querySelector('strong').textContent = sides.hidden
    ? description.split(' — ')[0] : description;
  photo.alt = sides.hidden ? description : description + ' ' + sides.querySelector('[aria-pressed=true]').textContent;
  download.textContent = '원본 다운로드';
  download.download = decodeURIComponent(source.pathname.split('/').pop());
  download.href = source.href;
  download.removeAttribute('target');
  if (source.origin === location.origin) {
    photo.src = item.dataset.preview || source.href;
    return;
  }

  // GitHub hosts the transparent PNGs on another origin. Use the same bytes
  // for display and download so the browser can honor the download attribute.
  photo.src = thumb.src;
  download.removeAttribute('href');
  download.textContent = '불러오는 중…';
  request = new AbortController();
  const { signal } = request;
  try {
    const response = await fetch(source, { signal });
    if (!response.ok) throw new Error(response.status);
    const blob = await response.blob();
    if (signal.aborted) return;
    objectURL = URL.createObjectURL(blob);
    photo.src = download.href = objectURL;
    download.textContent = '원본 다운로드';
  } catch {
    if (signal.aborted) return;
    download.href = source.href;
    download.target = '_blank';
    download.textContent = '원본 열기';
  }
}

function openImage(link, initialSide = 'front') {
  items = [...document.querySelectorAll('.grid a')].filter(a => !a.closest('[hidden]'));
  index = items.indexOf(link);
  side = initialSide;
  show();
  viewer.showModal();
}
function move(step) {
  index = (index + step + items.length) % items.length;
  if (side === 'dialogue') side = 'front';
  show();
}

document.addEventListener('click', event => {
  const link = event.target.closest('.grid a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openImage(link);
});
for (const button of viewer.querySelectorAll('[data-side]')) {
  button.onclick = () => {
    side = button.dataset.side;
    show();
  };
}
previous.onclick = () => move(-1);
next.onclick = () => move(1);
viewer.querySelector('.bar button').onclick = () => viewer.close();
viewer.onclose = () => {
  releaseImage();
  photo.removeAttribute('src');
};
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }
};

zoom.onclick = () => {
  const enlarged = zoom.getAttribute('aria-pressed') === 'true';
  zoom.setAttribute('aria-pressed', String(!enlarged));
  if (!enlarged) stage.scrollTo(stage.clientWidth / 2, stage.clientHeight / 2);
};

let start;
stage.ontouchstart = event => {
  start = event.touches.length === 1 && zoom.getAttribute('aria-pressed') === 'false'
    ? event.touches[0] : null;
};
stage.ontouchcancel = () => { start = null; };
stage.ontouchend = event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
  start = null;
};

// Support bookmarked views from the previous gallery.
const view = new URLSearchParams(location.search).get('view');
if (document.querySelector('.index') && ['front', 'spread', 'back'].includes(view)) {
  const cover = document.getElementById(location.hash.slice(1));
  openImage(cover?.matches('.index .grid a') ? cover : document.querySelector('.index .grid a'), view);
}
if (location.hash === '#pdf' && document.querySelector('#pdf')) document.querySelector('#pdf').open = true;
if (location.hash === '#covers') location.replace('index.html');
