/* 탐구 보고서 접수 (구글시트에 연결된 앱스크립트)
   설치 방법은 같은 폴더의 README.md를 보세요.
   이 스크립트가 붙은 시트가 "설정 시트"이고, 학생 보고서는 학기별 기록 시트에 따로 쌓입니다. */

const SETTINGS = '설정', QUESTIONS = '질문', VIEW = '보고서 보기';
const FIXED = ['제출 시각', '학번', '최신', '기록표', '제출번호'];

const FIRST_QUESTIONS = [
  ['coriolis', '회전원판', 1, '실험 전', '예', '도는 판의 중심에서 구슬을 똑바로 굴리면 판 위에는 어떤 자국이 남을까? 그렇게 생각한 까닭도 써 보자.'],
  ['coriolis', '회전원판', 2, '결과 정리', '예', '판이 멈춰 있을 때와 돌 때, 구슬의 자국은 어떻게 다른가?'],
  ['coriolis', '회전원판', 3, '결과 정리', '예', '구슬이 나아가는 방향을 기준으로, 판이 시계 반대 방향으로 돌 때와 시계 방향으로 돌 때 자국은 각각 어느 쪽으로 휘었는가?'],
  ['coriolis', '회전원판', 4, '결과 정리', '예', '회전 속도만 다른 기록 두 개를 골라 도착 눈금을 비교해 보자. 회전 속도와 휘는 정도는 어떤 관계인가?'],
  ['coriolis', '회전원판', 5, '해석', '예', '판의 두 회전 방향은 지구의 어느 지역에 각각 해당할까? 그 까닭은?'],
  ['coriolis', '회전원판', 6, '해석', '예', '판의 회전 속도 차이는 지구에서 무엇의 차이에 해당할까?'],
  ['coriolis', '회전원판', 7, '결론', '예', '지구의 자전은 지표면 위에서 움직이는 물체의 방향에 어떤 영향을 주는가? 실험 결과를 근거로 정리해 보자.'],
  ['coriolis', '회전원판', 8, '더 생각해 보기', '아니요', '먼 거리를 날아가는 미사일과 달리, 양궁 화살을 쏠 때는 전향력을 고려하지 않아도 될까? 구슬 속도를 바꾼 자유 실험과 연결해 설명해 보자.']
];

/* ---------- 선생님 메뉴 ---------- */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('탐구 보고서')
    .addItem('처음 설정하기', 'setup')
    .addItem('새 학기 시트 만들기', 'newTerm')
    .addItem('보고서 보기 탭 만들기', 'makeView')
    .addToUi();
}

/* 여러 번 눌러도 이미 있는 설정과 질문은 바꾸지 않습니다. */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(QUESTIONS)) {
    const q = ss.insertSheet(QUESTIONS);
    const rows = [['실험 id', '실험 이름', '번호', '구분', '필수', '질문']].concat(FIRST_QUESTIONS);
    q.getRange(1, 1, rows.length, 6).setValues(rows);
    q.setFrozenRows(1);
    q.setColumnWidth(6, 640);
  }
  if (!ss.getSheetByName(SETTINGS)) {
    const s = ss.insertSheet(SETTINGS, 0);
    s.getRange(1, 1, 4, 3).setValues([
      ['제출 받기', '예', '"아니요"로 바꾸면 접수를 멈춥니다.'],
      ['제출 코드', "'" + (1000 + Math.floor(Math.random() * 9000)), '수업 때 학생에게 알려 주세요. 언제든 바꿀 수 있습니다.'],
      ['현재 학기', '', '메뉴 "새 학기 시트 만들기"를 쓰면 자동으로 채워집니다.'],
      ['기록 시트 주소', '', '학생 보고서가 쌓이는 시트입니다.']
    ]);
    s.setColumnWidth(2, 420);
    s.setColumnWidth(3, 420);
  }
  if (!readSettings_()['기록 시트 주소']) newTerm();
}

function newTerm() {
  const ui = SpreadsheetApp.getUi();
  if (!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS)) { ui.alert('"처음 설정하기"를 먼저 눌러 주세요.'); return; }
  const r = ui.prompt('새 학기 시트 만들기', '학기 이름을 써 주세요. 예: 2027-1', ui.ButtonSet.OK_CANCEL);
  const name = r.getResponseText().trim();
  if (r.getSelectedButton() !== ui.Button.OK || !name) return;
  const file = SpreadsheetApp.create('탐구 보고서 ' + name);
  buildView_(file);
  writeSetting_('현재 학기', "'" + name);
  writeSetting_('기록 시트 주소', file.getUrl());
  ui.alert('이제 보고서가 "탐구 보고서 ' + name + '" 시트에 쌓입니다. 주소는 설정 탭에 있고, 이전 학기 시트는 그대로 남아 있습니다.');
}

/* 지금 학기 기록 시트에 "보고서 보기" 탭을 만듭니다. 이미 있으면 새로 고칩니다. */
function makeView() {
  const ui = SpreadsheetApp.getUi();
  const url = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS) && readSettings_()['기록 시트 주소'];
  if (!url) { ui.alert('"처음 설정하기"를 먼저 눌러 주세요.'); return; }
  const file = SpreadsheetApp.openByUrl(url);
  buildView_(file);
  ui.alert('"' + file.getName() + '" 시트에 "보고서 보기" 탭을 만들었습니다. 그 탭에서 학번을 고르면 보고서가 펼쳐집니다.');
}

/* 수식으로만 되어 있어 새 제출이 오면 저절로 바뀝니다. 학생마다 "최신" 제출을 보여 줍니다. */
function buildView_(file) {
  const v = file.getSheetByName(VIEW) || file.insertSheet(VIEW, 0);
  const names = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(QUESTIONS).getDataRange().getDisplayValues().slice(1)
    .map(r => r[1].trim()).filter((n, i, all) => n && all.indexOf(n) === i);
  const tab = `"'"&$B$1&"'!`, row = `INDIRECT(${tab}D"&$B$4&":"&$B$4)`, head = `INDIRECT(${tab}D1:1")`;
  const pick = what => `=IF(ISNUMBER($B$4),TRANSPOSE(FILTER(${what},${head}<>"제출번호",${row}<>"")),"")`;

  v.getRange('A1:A4').setValues([['실험'], ['학번'], ['제출 시각'], ['기록 시트의 줄 번호']]);
  v.getRange('B2').setNumberFormat('@');
  if (names.indexOf(v.getRange('B1').getDisplayValue()) < 0) v.getRange('B1').setValue(names[0] || '');
  v.getRange('B3').setFormula(`=IF(ISNUMBER($B$4),INDIRECT(${tab}A"&$B$4),"")`).setNumberFormat('yyyy-mm-dd hh:mm');
  v.getRange('B4').setFormula(`=IFERROR(MATCH($B$2&"|최신",ARRAYFORMULA(INDIRECT(${tab}B1:B")&"|"&INDIRECT(${tab}C1:C")),0),"제출 없음")`);
  v.getRange('A6').setFormula(pick(head));
  v.getRange('B6').setFormula(pick(row));
  v.getRange('D1').setFormula('="제출한 학번 ("&COUNTA(D2:D)-COUNTBLANK(D2)&"명)"');
  v.getRange('D2').setFormula(`=IFERROR(SORT(UNIQUE(FILTER(INDIRECT(${tab}B2:B"),INDIRECT(${tab}C2:C")="최신"))),"")`);

  v.getRange('B1').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(names, true).build());
  v.getRange('B2').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInRange(v.getRange('D2:D'), true).setAllowInvalid(true).build());

  v.setColumnWidth(1, 300); v.setColumnWidth(2, 620); v.setColumnWidth(3, 30); v.setColumnWidth(4, 150);
  v.getRange('A:B').setWrap(true).setVerticalAlignment('top').setHorizontalAlignment('left');
  v.getRange('A:A').setFontWeight('bold');
  v.getRange('B1:B2').setBackground('#fff2cc').setFontWeight('bold');
  v.getRange('D1').setFontWeight('bold');
}

/* ---------- 모음웹과 주고받기 ---------- */

/* 질문 목록 보내기 */
function doGet(e) {
  try {
    const list = readQuestions_(String(e.parameter.exp || ''));
    return json_({
      ok: true,
      open: isOpen_(readSettings_()),
      questions: list.map(q => q.required ? { n: q.n, group: q.group, text: q.text } : { n: q.n, group: q.group, optional: true, text: q.text })
    });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: '질문을 불러오지 못했어요.' });
  }
}

/* 보고서 받기 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (e.postData.contents.length > 60000) return fail_('내용이 너무 길어요. 줄여서 다시 내 주세요.');
    const d = JSON.parse(e.postData.contents);
    const set = readSettings_();
    if (!isOpen_(set)) return fail_('지금은 보고서를 받고 있지 않아요. 선생님께 확인해 주세요.');
    if (String(d.code).trim() !== String(set['제출 코드']).trim()) return fail_('제출 코드가 맞지 않아요. 선생님이 알려 주신 코드를 확인해 주세요.');
    const no = String(d.no), sid = String(d.sid);
    if (!/^\d{3,8}$/.test(no)) return fail_('학번을 숫자로 써 주세요.');
    if (!/^[0-9a-f]{24}$/.test(sid)) return fail_('제출하지 못했어요. 새로고침한 뒤 다시 내 주세요.');
    const qs = readQuestions_(String(d.exp));
    if (!qs.length) return fail_('이 실험의 질문이 설정 시트에 없어요. 선생님께 알려 주세요.');
    const answers = d.answers || {};
    const miss = qs.find(q => q.required && !String(answers[q.n] || '').trim());
    if (miss) return fail_(miss.n + '번 답을 써 주세요.');
    const records = (Array.isArray(d.records) ? d.records : []).slice(0, 30)
      .map((r, i) => (i + 1) + '회: ' + String(r).slice(0, 200)).join('\n');

    if (!lock.tryLock(25000)) return fail_('한꺼번에 많이 내고 있어요. 잠시 뒤 다시 눌러 주세요.');
    const sh = recordSheet_(set['기록 시트 주소'], qs[0].name);
    const head = headers_(sh, qs);
    const lastRow = sh.getLastRow();
    if (lastRow > 1) {
      const old = sh.getRange(2, 1, lastRow - 1, FIXED.length).getDisplayValues();
      if (old.some(r => r[4] === sid)) return json_({ ok: true });      // 같은 제출이 다시 온 경우
      old.forEach((r, i) => { if (r[1] === no && r[2]) sh.getRange(i + 2, 3).setValue(''); });
    }
    const row = head.map(() => '');
    row[0] = new Date(); row[1] = "'" + no; row[2] = '최신'; row[3] = text_(records); row[4] = "'" + sid;
    qs.forEach(q => { row[head.indexOf(title_(q))] = text_(String(answers[q.n] || '').slice(0, 2000)); });
    sh.getRange(lastRow + 1, 1, 1, row.length).setValues([row]);
    sh.getRange(lastRow + 1, 1).setNumberFormat('yyyy-mm-dd hh:mm');
    SpreadsheetApp.flush();
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return fail_('저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
  } finally {
    lock.releaseLock();
  }
}

/* ---------- 도우미 ---------- */

const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const fail_ = error => json_({ ok: false, error: error });
const title_ = q => q.n + '. ' + q.text;
const isOpen_ = set => String(set['제출 받기']).trim() === '예' && !!set['기록 시트 주소'];
/* 학생이 쓴 글이 =, +, -, @로 시작해도 수식으로 실행되지 않게 합니다. */
const text_ = s => /^[=+\-@']/.test(s) ? "'" + s : s;

function readSettings_() {
  const out = {};
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS).getDataRange().getDisplayValues()
    .forEach(r => { out[r[0].trim()] = r[1]; });
  return out;
}

function writeSetting_(name, value) {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS);
  const i = s.getDataRange().getDisplayValues().findIndex(r => r[0].trim() === name);
  s.getRange((i < 0 ? s.getLastRow() : i) + 1, 1, 1, 2).setValues([[name, value]]);
}

function readQuestions_(exp) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(QUESTIONS).getDataRange().getDisplayValues().slice(1)
    .filter(r => exp && r[0].trim() === exp && r[5].trim())
    .map(r => ({ name: r[1].trim() || exp, n: Number(r[2]), group: r[3].trim(), required: r[4].trim() !== '아니요', text: r[5].trim() }));
}

function recordSheet_(url, name) {
  const ss = SpreadsheetApp.openByUrl(url);
  const sh = ss.getSheetByName(name);
  if (sh) return sh;
  const made = ss.insertSheet(name, 0);
  made.getRange(1, 1, 1, FIXED.length).setValues([FIXED]);
  made.setFrozenRows(1);
  made.setFrozenColumns(2);
  return made;
}

/* 질문 문장이 바뀌면 새 열을 만들어, 답이 언제나 그때의 질문 아래에 놓이게 합니다. */
function headers_(sh, qs) {
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  const add = qs.map(title_).filter(t => head.indexOf(t) < 0);
  if (add.length) {
    const need = head.length + add.length - sh.getMaxColumns();
    if (need > 0) sh.insertColumnsAfter(sh.getMaxColumns(), need);
    sh.getRange(1, head.length + 1, 1, add.length).setValues([add]);
  }
  return head.concat(add);
}
