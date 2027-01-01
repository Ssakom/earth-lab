/* 실험 화면 옆 보고서 칸. app.js가 실험을 열 때 openReport, 닫을 때 closeReport를 부릅니다. */
const Report = (() => {
  const $ = id => document.getElementById(id);
  const PREDICT = '실험 전';           // 이 구분의 질문은 첫 기록 뒤에 잠깁니다.
  const preview = typeof REPORT_PREVIEW !== 'undefined' && REPORT_PREVIEW;
  let id = null, form = null, qs = [], d = null, last = null, pending = null, sending = false;
  let part = null, jump = false;   // part: 시뮬레이션에서 보고 있는 부분, jump: 보고서 칸이 보이면 그 부분으로 옮길지
  let live = false, note = '', hold = 0;   // live: 값이 계속 바뀌는 시뮬레이션. hold: 안내 문장을 잠시 그대로 두는 시각

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const enabled = x => !!REPORTS[x] && (!!REPORT_URL || preview);
  const key = () => 'earthlab:report:' + id;
  const blank = () => ({ no: '', answers: {}, rows: [], sent: '' });
  const save = () => { try { localStorage.setItem(key(), JSON.stringify(d)); } catch (e) {} };
  const load = () => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(key())) }; } catch (e) { return blank(); } };
  const cell = (r, [k, , unit]) => r[k] == null ? '–' : r[k] + (unit === '°' ? '°' : unit ? ' ' + unit : '');
  const rowText = r => form.columns.map(c => c[1] + ' ' + cell(r, c)).join(', ');
  const say = (t, bad) => { $('rMsg').textContent = t; $('rMsg').classList.toggle('bad', !!bad); };

  function open(x) {
    id = x; form = REPORTS[x]; qs = form.questions; d = load(); top = 0; last = null; pending = null; live = false; note = ''; hold = 0; part = null; jump = false;
    $('rLog').hidden = !!form.sections;
    $('viewer').classList.add('has-report');
    $('rNo').value = d.no; $('rCode').value = ''; clearPw(); say('');
    $('rPreview').hidden = !preview;
    fold(false); show('sim'); drawQuestions(); drawRows(); drawLast(); drawSent();
    if (REPORT_URL) {
      fetch(REPORT_URL + '?exp=' + encodeURIComponent(x)).then(r => r.json()).then(r => {
        if (id !== x || !r.ok) return;
        if (!r.questions.length) return close();      // 설정 시트에 질문이 없는 실험은 보고서를 받지 않습니다.
        if (JSON.stringify(r.questions) !== JSON.stringify(qs)) { qs = r.questions; drawQuestions(); }
        if (!r.open) say('지금은 보고서를 받고 있지 않아요. 선생님께 확인해 주세요.', true);
      }).catch(() => {});           // 못 불러오면 기본 질문을 그대로 씁니다.
    }
  }
  function close() { id = null; $('viewer').classList.remove('has-report'); }

  function show(tab) {              // 좁은 화면에서 실험과 보고서를 번갈아 봅니다.
    $('viewer').dataset.tab = tab;
    $('tabSim').setAttribute('aria-pressed', tab === 'sim');
    $('tabRep').setAttribute('aria-pressed', tab === 'rep');
    if (tab === 'rep' && jump) follow();
  }

  /* 넓은 화면에서 보고서를 접으면 시뮬레이션이 화면 전체를 씁니다. 쓰던 답과 기록은 그대로 남습니다. */
  let top = 0;
  function fold(on) {
    if (on) top = $('rForm').scrollTop;
    $('viewer').classList.toggle('fold', on);
    $('rFold').setAttribute('aria-expanded', !on);
    drawFold();
    if (!on) { $('rForm').scrollTop = top; if (jump) follow(); }
  }
  const drawFold = () => { $('rFold').textContent = $('viewer').classList.contains('fold') ? `보고서 열기 (기록 ${d.rows.length}개)` : '보고서 접기'; };

  /* 방법별로 나눈 보고서(form.sections): 시뮬레이션에서 방법을 바꾸면 보고서도 그 부분으로 옮깁니다. */
  function follow() {
    const h = $('rPost').querySelector(`[data-part="${part}"]`);
    if (!h || !$('rForm').offsetParent) return;        // 좁은 화면에서 보고서가 가려져 있으면 열 때 옮깁니다.
    jump = false;
    $('rForm').scrollTo({ top: $('rForm').scrollTop + h.getBoundingClientRect().top - $('rForm').getBoundingClientRect().top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function sectionBox(s) {
    const h = el('h3', 'part', s.group), box = el('div'); h.dataset.part = s.group; box.dataset.log = s.group;
    return [h, box];
  }

  function drawQuestions() {
    const act = document.activeElement?.id;
    const pre = [], post = [], done = new Set(); let g = null;
    qs.forEach(q => {
      const to = q.group === PREDICT ? pre : post;
      if (q.group !== g) {
        const s = form.sections?.find(s => s.group === q.group && !done.has(s));
        g = q.group;
        if (s) { done.add(s); to.push(...sectionBox(s)); } else to.push(el('h3', '', g));
      }
      const lab = el('label', '', `${q.n}. ${q.text}${q.optional ? ' (선택)' : ''}`), ta = el('textarea');
      ta.id = 'rq' + q.n; lab.htmlFor = ta.id; ta.rows = 3; ta.maxLength = 2000;
      ta.value = d.answers[q.n] || '';
      ta.addEventListener('input', () => { d.answers[q.n] = ta.value; save(); drawGuess(); });
      to.push(lab, ta);
      if (q.group === PREDICT) to.push(el('p', 'small lock', ''));
    });
    // 마지막 필수 질문(결론) 바로 위에 처음에 쓴 예상을 보여 줍니다.
    const end = qs.filter(q => !q.optional && q.group !== PREDICT).pop();
    const at = end ? post.findIndex(n => n.htmlFor === 'rq' + end.n) : -1;
    if (at >= 0) { const b = el('div', 'guess'); b.id = 'rGuess'; post.splice(at, 0, b); }
    // 설정 시트에서 구분 이름을 바꾸어 짝이 맞지 않는 기록표는 질문 앞에 둡니다.
    const rest = (form.sections || []).filter(s => !done.has(s)).flatMap(sectionBox);
    post.unshift(...rest);
    $('rPre').replaceChildren(...pre); $('rPost').replaceChildren(...post);
    lock(); drawRows(); drawGuess();
    if (act?.startsWith('rq')) $(act)?.focus();
  }
  function drawGuess() {
    const box = $('rGuess'), list = qs.filter(q => q.group === PREDICT && (d.answers[q.n] || '').trim());
    if (!box) return;
    box.hidden = !list.length;
    box.replaceChildren(el('b', '', '내가 처음에 쓴 예상'), ...list.map(q => el('p', '', d.answers[q.n].trim())), el('p', 'small', '실험 결과와 견주어 보고, 생각이 달라졌다면 무엇 때문인지 떠올리며 아래 답을 써 보세요.'));
  }
  function lock() {
    const on = !!d.locked;
    $('rPre').querySelectorAll('textarea').forEach(t => { t.readOnly = on; });
    $('rPre').querySelectorAll('.lock').forEach(p => { p.textContent = on ? '실험을 기록해서 예상은 더 고칠 수 없어요.' : '첫 결과를 기록하면 잠깁니다. 결과와 달라도 괜찮아요.'; });
  }

  /* 번호는 제출되는 기록의 번호와 같습니다. 기록표를 나누어도 번호는 전체에서 이어집니다. */
  function fillTable(table, columns, rows) {
    const head = el('tr'); head.append(el('th', '', '회'), ...columns.map(c => el('th', '', c[1])), el('th'));
    const body = rows.map(r => {
      const i = d.rows.indexOf(r), tr = el('tr'), td = el('td'), b = el('button', 'x', '지우기');
      b.type = 'button'; b.setAttribute('aria-label', `${i + 1}회 기록 지우기`);
      b.addEventListener('click', () => { d.rows.splice(i, 1); save(); drawRows(); drawLast(); });
      td.append(b); tr.append(el('td', '', i + 1), ...columns.map(c => el('td', '', cell(r, c))), td);
      return tr;
    });
    table.replaceChildren(head, ...body);
    table.hidden = !rows.length;
  }
  const basicItems = list => list.map(b => {
    const ok = b.test(d.rows), li = el('li', ok ? 'ok' : '', b.label);
    li.prepend(el('span', '', ok ? '완료 ' : '남음 ')); return li;
  });
  function drawRows() {
    if (form.sections) form.sections.forEach(s => {
      const box = $('rPost').querySelector(`[data-log="${s.group}"]`), ul = el('ul', 'basics'), out = [el('p', 'small', '꼭 해야 하는 실험'), ul];
      if (!box) return;
      ul.append(...basicItems(form.basics.filter(b => b.section === s.group)));
      let n = 0;
      s.tables.forEach(t => {
        const rows = d.rows.filter(r => r.kind === t.kind); if (!rows.length) return;
        n += rows.length;
        const wrap = el('div', 'scroll'), table = el('table'); wrap.append(table); fillTable(table, t.columns, rows);
        out.push(el('p', 'cap', t.title || '기록표'), wrap);
      });
      if (!n) out.push(el('p', 'small', '실험을 한 뒤 "기록하기"를 누르면 이 방법의 기록이 여기에 쌓여요.'));
      box.replaceChildren(...out);
    });
    else {
      fillTable($('rTable'), form.columns, d.rows);
      $('rEmpty').hidden = !!d.rows.length;
      $('rBasics').replaceChildren(...basicItems(form.basics));
    }
    $('tabRep').textContent = `보고서 (기록 ${d.rows.length})`;
    drawFold();
    lock();
  }
  function drawLast() {
    $('rAdd').disabled = !last || (live && JSON.stringify(last) === JSON.stringify(d.rows[d.rows.length - 1]));
    if (Date.now() < hold) return;
    $('rLast').setAttribute('aria-live', live ? 'off' : 'polite');
    $('rLast').textContent = last ? (live ? '지금 값: ' : '') + rowText(last) : note ? note : d.rows.length ? `${d.rows.length}회 기록했어요. 조건을 바꿔 다시 실험해 보세요.` : '실험을 하면 여기에서 결과를 기록할 수 있어요.';
  }
  function drawSent() { $('rSent').textContent = d.sent; $('rSent').hidden = $('rMine').hidden = !d.sent; }
  const clearPw = () => { $('rPw').value = $('rPw2').value = ''; $('rFirst').hidden = true; };   // 비밀번호는 기기에 남기지 않습니다.

  function add() {
    if (!last) return;
    const miss = qs.find(q => q.group === PREDICT && !q.optional && !(d.answers[q.n] || '').trim());
    if (miss) { fold(false); show('rep'); say(''); hold = Date.now() + 5000; $('rLast').textContent = `보고서 ${miss.n}번 예상을 먼저 쓰면 기록할 수 있어요.`; $('rq' + miss.n).focus(); return; }
    if (d.rows.length >= 30) { $('rLast').textContent = '기록은 30회까지 할 수 있어요. 필요 없는 기록을 지워 주세요.'; return; }
    d.rows.push(last); d.locked = true; if (!live) last = null; save(); drawRows(); drawLast();
    if (live) { hold = Date.now() + 2500; $('rLast').textContent = `${d.rows.length}회 기록했어요. 조건을 바꿔 다시 실험해 보세요.`; }
  }

  addEventListener('message', e => {
    const f = $('frame').querySelector('iframe');
    if (!id || !f || e.source !== f.contentWindow || e.data?.type !== 'earthlab:result') return;
    last = e.data.values; live = !!e.data.live; note = e.data.note || '';
    if (form.sections && e.data.part && e.data.part !== part) {
      const first = part === null; part = e.data.part;
      if (!first) { jump = true; follow(); }           // 처음 열었을 때는 예상 질문부터 보이게 둡니다.
    }
    drawLast();
  });

  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function post(body) {       // 한 반이 동시에 내면 잠시 밀릴 수 있어 간격을 두고 다시 보냅니다.
    for (let i = 0; ; i++) {
      try { return await (await fetch(REPORT_URL, { method: 'POST', body, signal: AbortSignal.timeout(45000) })).json(); }
      catch (e) { if (i === 2) throw e; await wait(1500 * (i + 1) + Math.random() * 2500); }
    }
  }

  async function submit(e) {
    e.preventDefault();
    if (sending) return;
    const stop = (t, n) => { say(t, true); n?.focus(); };
    const no = $('rNo').value.trim(), pw = $('rPw').value.trim(), code = $('rCode').value.trim(), from = id;
    const left = form.basics.filter(b => !b.test(d.rows));
    if (left.length) return stop('아직 기록하지 않은 실험이 있어요: ' + left.map(b => (b.section ? b.section + ' - ' : '') + b.label).join(' / '));
    const miss = qs.find(q => !q.optional && !(d.answers[q.n] || '').trim());
    if (miss) return stop(`${miss.n}번 답을 써 주세요.`, $('rq' + miss.n));
    if (!/^\d{3,8}$/.test(no)) return stop('학번을 숫자로 써 주세요.', $('rNo'));
    if (!code) return stop('선생님이 알려 주신 제출 코드를 써 주세요.', $('rCode'));
    if (!/^\d{6}$/.test(pw)) return stop('비밀번호를 숫자 6자리로 써 주세요.', $('rPw'));
    const first = !$('rFirst').hidden;
    if (first && $('rPw2').value.trim() !== pw) return stop('두 비밀번호가 달라요. 똑같이 써 주세요.', $('rPw2'));
    if (preview) return stop('미리보기라서 실제로 보내지는 않았어요. 빠진 곳 없이 모두 채워졌습니다.');

    const data = { exp: id, no, code, answers: Object.fromEntries(qs.map(q => [q.n, (d.answers[q.n] || '').trim()])), records: d.rows.map(rowText) };
    const same = JSON.stringify(data);
    if (pending?.same !== same) pending = { same, sid: newId() };   // 같은 내용을 다시 보내도 한 번만 저장됩니다.
    sending = true; $('rSend').disabled = true; say('보내는 중이에요. 창을 닫지 마세요.');
    let r;
    try { r = await post(JSON.stringify({ ...data, pw, first, sid: pending.sid })); }
    catch (err) { r = { ok: false, error: '연결이 되지 않아 제출하지 못했어요. 쓴 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.' }; }
    sending = false; $('rSend').disabled = false;
    if (id !== from) return;
    if (r.first) { $('rFirst').hidden = false; return stop('아직 제출되지 않았어요. 비밀번호를 한 번 더 쓰고 제출하기를 눌러 주세요.', $('rPw2')); }
    if (!r.ok) return stop(r.error || '제출하지 못했어요. 다시 눌러 주세요.');
    pending = null; clearPw();
    d.sent = `학번 ${no}, ${new Date().toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}에 제출했어요. 고쳐서 다시 내면 새로 낸 것이 최신으로 표시됩니다.`;
    save(); drawSent(); say('');
  }

  let sure = 0;
  function reset() {
    if (Date.now() - sure > 5000) { sure = Date.now(); $('rReset').textContent = '정말 지울까요? 한 번 더 누르기'; setTimeout(() => { $('rReset').textContent = '모두 지우고 새로 쓰기'; }, 5000); return; }
    sure = 0; $('rReset').textContent = '모두 지우고 새로 쓰기';
    d = blank(); last = null; pending = null; try { localStorage.removeItem(key()); } catch (e) {}
    $('rNo').value = ''; $('rCode').value = ''; clearPw(); say(''); drawQuestions(); drawRows(); drawLast(); drawSent();
  }

  $('rNo').addEventListener('input', () => { $('rFirst').hidden = true; $('rPw2').value = ''; d.no = $('rNo').value; save(); });
  $('rAdd').addEventListener('click', add);
  $('rForm').addEventListener('submit', submit);
  $('rReset').addEventListener('click', reset);
  $('rFold').addEventListener('click', () => fold(!$('viewer').classList.contains('fold')));
  $('tabSim').addEventListener('click', () => show('sim'));
  $('tabRep').addEventListener('click', () => show('rep'));
  return { enabled, open, close, post };
})();
