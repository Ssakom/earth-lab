/* 내 보고서: 학번과 비밀번호로 낸 보고서를 다시 봅니다. 피드백과 모범답안은 선생님이 시트에 쓰고 연 것만 옵니다.
   불러온 글과 비밀번호는 기기에 저장하지 않고, 화면을 떠나면 지웁니다. */
const Mine = (() => {
  const $ = id => document.getElementById(id);
  const sample = typeof PREVIEW_MINE !== 'undefined' ? PREVIEW_MINE : null;    // 미리보기에서만 쓰는 보기 자료
  let turn = 0;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const say = (t, bad) => { $('mMsg').textContent = t; $('mMsg').classList.toggle('bad', !!bad); };
  const day = s => { const m = /^(\d+)-(\d+)-(\d+) (\d+:\d+)/.exec(s); return m ? `${m[1]}년 ${+m[2]}월 ${+m[3]}일 ${m[4]}` : s; };

  function report(r) {
    const box = el('details'), head = el('summary'), x = EXPERIMENTS.find(e => e.id === r.exp);
    const tags = [r.feedback && '선생님 피드백', r.items.some(i => i.model) && '모범답안'].filter(Boolean);
    head.append(el('b', '', x ? x.title : r.name), el('span', '', [r.term && r.term + '학기', day(r.at) + ' 제출'].filter(Boolean).join(', ')));
    if (tags.length) { const p = el('span', 'tags'); p.append(...tags.map(t => el('i', '', t))); head.append(p); }
    box.append(head);
    if (r.feedback) {
      const f = el('section', 'feed');
      f.append(el('h3', '', '선생님 피드백'), el('p', 'txt', r.feedback));
      if (r.feedbackFor) f.append(el('p', 'small', `${day(r.feedbackFor)}에 낸 보고서를 보고 쓰신 글이에요.`));
      box.append(f);
    }
    r.items.forEach(i => {
      const q = el('section', 'qa');
      q.append(el('h3', '', i.q), el('p', i.a ? 'txt' : 'small', i.a || '답을 쓰지 않은 질문이에요.'));
      if (i.model) { const m = el('div', 'model'); m.append(el('h4', '', '모범답안'), el('p', 'txt', i.model)); q.append(m); }
      box.append(q);
    });
    if (r.records) { const q = el('section', 'qa'); q.append(el('h3', '', '기록표'), el('p', 'txt', r.records)); box.append(q); }
    if (x) { const p = el('p'), a = el('a', '', '이 실험 다시 하기'); a.href = '#' + x.id; p.append(a); box.append(p); }
    return box;
  }

  async function load(e) {
    e.preventDefault();
    if ($('mGo').disabled) return;
    const no = $('mNo').value.trim(), pw = $('mPw').value.trim(), my = ++turn;
    if (!/^\d{3,8}$/.test(no)) { say('학번을 숫자로 써 주세요.', true); return $('mNo').focus(); }
    if (!/^\d{6}$/.test(pw)) { say('비밀번호를 숫자 6자리로 써 주세요.', true); return $('mPw').focus(); }
    $('mGo').disabled = true; say('불러오는 중이에요. 조금 걸릴 수 있어요.');
    let r;
    try { r = sample ? { ok: true, reports: sample } : await Report.post(JSON.stringify({ action: 'mine', no, pw })); }
    catch (err) { r = { ok: false, error: '연결이 되지 않았어요. 잠시 뒤 다시 눌러 주세요.' }; }
    if (my !== turn) return;                     // 기다리는 동안 화면을 떠났으면 그리지 않습니다.
    $('mGo').disabled = false; $('mPw').value = '';
    if (!r.ok) return say(r.error || '불러오지 못했어요. 다시 눌러 주세요.', true);
    say('');
    const list = r.reports.map(report);
    if (list.length === 1) list[0].open = true;
    $('mList').replaceChildren(el('p', '', `학번 ${no}의 보고서 ${list.length}개예요. 여러 번 낸 실험은 마지막에 낸 것이 보여요.`), ...list);
    $('mForm').hidden = true; $('mList').hidden = $('mOut').hidden = false;
    $('mTitle').focus(); scrollTo(0, 0);
  }
  function close() {
    turn++;
    $('mList').replaceChildren(); $('mList').hidden = $('mOut').hidden = true; $('mForm').hidden = false;
    $('mNo').value = $('mPw').value = ''; $('mGo').disabled = false; say('');
  }
  $('mForm').addEventListener('submit', load);
  $('mOut').addEventListener('click', () => { location.hash = ''; });
  return { hash: 'my-reports', enabled: !!REPORT_URL || !!sample, open: () => $('mTitle').focus(), close };
})();
