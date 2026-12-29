{
  const $ = id => document.getElementById(id);

  // 층마다 배경 그림 (오른쪽 아래에 놓임)
  const SCENES = {
    planetary: `<g fill="#fff"><circle cx="60" cy="40" r="2"/><circle cx="150" cy="95" r="1.5"/><circle cx="215" cy="28" r="2.5"/><circle cx="470" cy="34" r="2"/><circle cx="525" cy="100" r="2.5"/><circle cx="100" cy="120" r="2"/></g>
      <circle cx="370" cy="76" r="44" fill="#f0a35e"/><path d="M338 106A44 44 0 0 0 404 48A50 50 0 0 1 338 106Z" fill="#b9624a"/>
      <path d="M329 91C262 122 280 134 372 104S482 38 411 60" fill="none" stroke="#f7dca8" stroke-width="8" stroke-linecap="round"/>`,
    'earth-system': `<g fill="#fff"><path d="M300 78a24 24 0 0 1 6-47a36 36 0 0 1 68-7a28 28 0 0 1 42 20a18 18 0 0 1 2 34Z"/><path d="M462 76a14 14 0 0 1 4-27a22 22 0 0 1 41-3a17 17 0 0 1 22 30Z" opacity=".75"/></g>`,
    earth: `<g fill="none" stroke-width="15"><path d="M60 260C190 240 220 50 330 50S450 130 720 90" stroke="#b56f33"/><path d="M90 290C220 270 240 80 335 80S450 160 720 120" stroke="#f0c48a"/><path d="M120 320C250 300 260 110 338 110S450 190 720 150" stroke="#8c4f22"/></g>`,
    science2: `<g fill="none" stroke="#d9603c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(180 0)"><path d="M60 118H40A38 38 0 0 1 40 42H110A38 38 0 0 1 118 117"/><path d="M138 101L117 117L139 133"/></g><g transform="translate(370 0)"><path d="M60 118H40A38 38 0 0 1 40 42H110A38 38 0 0 1 118 117"/><path d="M96 102L118 117L98 134"/></g></g>`,
    science1: `<circle cx="420" cy="230" r="190" fill="#ffd977"/><circle cx="420" cy="230" r="120" fill="#fff0bd"/>`
  };
  const EDGE = 'M0 30V16C130 2 260 4 400 14S690 28 830 14S1090 2 1200 12V30Z';

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  function card(x) {
    const li = el('li'), a = el('a'), img = el('img'), box = el('div');
    a.href = '#' + x.id;
    img.src = `sims/${x.id}/thumb.svg`; img.alt = '';
    box.append(el('h3', '', x.title), el('p', '', x.question), el('p', 'ctl', '바꿀 조건: ' + x.controls.join(', ')));
    a.append(img, box); li.append(a);
    return li;
  }

  SUBJECTS.forEach((s, i) => {
    const list = EXPERIMENTS.filter(x => x.subjects.includes(s.id));
    const sec = el('section', 'layer'); sec.id = s.id;
    sec.innerHTML = (i ? `<svg class="edge" viewBox="0 0 1200 30" preserveAspectRatio="none" aria-hidden="true"><path d="${EDGE}"/></svg>` : '')
      + `<svg class="scene" viewBox="0 0 560 150" preserveAspectRatio="xMaxY${list.length ? 'Min' : 'Mid'} meet" aria-hidden="true">${SCENES[s.id] || ''}</svg>`;
    const box = el('div', 'in');
    box.append(el('p', 'grade', s.grade), el('h2', '', s.name));
    if (list.length) { const ul = el('ul', 'cards'); ul.append(...list.map(card)); box.append(ul); }
    else box.append(el('p', 'none', '실험을 준비하고 있어요.'));
    sec.append(box);
    $('layers').append(sec);
  });

  // 과목 바로가기: 1학년부터
  const grades = new Map();
  [...SUBJECTS].reverse().forEach(s => grades.set(s.grade, [s, ...(grades.get(s.grade) || [])]));
  grades.forEach((subs, g) => {
    const d = el('div'); d.append(el('span', '', g));
    subs.sort((a, b) => a.name.localeCompare(b.name, 'ko')).forEach(s => { const a = el('a', '', s.name); a.href = '#' + s.id; d.append(a); });
    $('jump').append(d);
  });

  // 주소의 # 뒤 이름으로 실험이나 과목을 엽니다.
  let homeY = 0;
  function route() {
    const id = location.hash.slice(1), x = EXPERIMENTS.find(e => e.id === id);
    const wasOpen = !$('viewer').hidden;
    if (x && !wasOpen) homeY = scrollY;
    $('home').hidden = !!x; $('viewer').hidden = !x;
    $('frame').replaceChildren();
    document.title = (x ? x.title + ' | ' : '') + '지구과학 시뮬레이션 탐구';
    Report.close();
    if (x) {
      const f = el('iframe'); f.title = x.title; f.src = `sims/${x.id}/index.html`;
      $('frame').append(f); $('simTitle').textContent = x.title;
      if (Report.enabled(id)) Report.open(id);
      scrollTo(0, 0); $('simTitle').focus();
    } else if (SUBJECTS.some(s => s.id === id)) $(id).scrollIntoView();
    else if (wasOpen) scrollTo(0, homeY);
  }
  addEventListener('hashchange', route);
  route();
}
