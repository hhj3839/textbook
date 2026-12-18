(() => {
  const main = document.querySelector('.characters');
  const buttons = [...main.querySelectorAll('.chooser button')];
  const search = main.querySelector('input');
  const sections = [...main.querySelectorAll('section')];
  const empty = main.querySelector('.empty');
  const status = main.querySelector('[role=status]');
  const url = new URL(location.href);
  const initial = url.searchParams.get('character');
  let current = buttons.some(button => button.value === initial) ? initial : 'all';
  const normalize = value => value.normalize('NFC').toLowerCase().replace(/[·_-]/g, ' ');

  function refresh() {
    const terms = normalize(search.value).trim().split(/\s+/);
    const names = ['배돌이', '버드리', '홍돌이'];
    let total = 0;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.value === current));
    }
    for (const section of sections) {
      let count = 0;
      for (const card of section.querySelectorAll('.grid a')) {
        const matchesType = current === 'all' || current === section.dataset.name ||
          (current === 'body' && card.hasAttribute('data-body'));
        const text = normalize(card.querySelector('img').alt).replace(/\s/g, '');
        card.hidden = !matchesType || !terms.every(term => {
          if (names.includes(term)) return text.startsWith(term);
          const number = term.match(/^(\d{1,2})번?$/);
          if (number) return Number(card.querySelector('b').textContent) === Number(number[1]);
          return text.includes(term);
        });
        if (!card.hidden) count++;
      }
      section.hidden = count === 0;
      section.querySelector('h3 small').textContent = count + '점';
      total += count;
    }
    empty.hidden = total !== 0;
    status.textContent = '표시한 그림 ' + total + '점';
  }

  function select(name) {
    current = name;
    search.value = '';
    refresh();
    url.hash = '';
    if (name === 'all') url.searchParams.delete('character');
    else url.searchParams.set('character', name);
    if (location.protocol !== 'file:') history.replaceState(null, '', url);
    if (window.scrollY > main.offsetTop) window.scrollTo(0, main.offsetTop);
  }

  buttons.forEach(button => button.addEventListener('click', () => select(button.value)));
  search.addEventListener('input', () => {
    refresh();
    if (window.scrollY > main.offsetTop) window.scrollTo(0, main.offsetTop);
  });
  empty.querySelector('button').onclick = () => {
    select('all');
    search.focus();
  };
  refresh();
  window.addEventListener('pageshow', refresh);
})();
