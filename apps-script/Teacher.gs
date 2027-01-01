/* 교사용 보고서 화면 (설정 시트와 따로 만드는 앱스크립트)
   학생 보고서를 양식대로 읽고 피드백을 씁니다. 글은 모두 기록 시트에서 읽고 기록 시트에 저장합니다.
   설치 방법은 같은 폴더의 README.md를 보세요. 배포할 때 액세스 권한은 반드시 "나만"으로 고릅니다. */

const T_FIXED = 5, T_FEED = '피드백';      // 앞의 다섯 열: 제출 시각, 학번, 최신, 기록표, 제출번호

function doGet() {
  if (!owner_()) return HtmlService.createHtmlOutput('<p style="font:18px sans-serif">선생님 계정으로만 열 수 있는 화면입니다.</p>');
  return HtmlService.createHtmlOutput(PAGE).setTitle('탐구 보고서 (교사용)').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* 배포할 때 실수로 다른 사람에게 열어 두더라도 주인이 아니면 아무것도 보내지 않습니다. */
function owner_() {
  const me = Session.getEffectiveUser().getEmail();
  return !!me && Session.getActiveUser().getEmail() === me;
}
function guard_() { if (!owner_()) throw new Error('선생님 계정으로만 쓸 수 있습니다.'); }

function settings_() {
  const id = PropertiesService.getScriptProperties().getProperty('SETTINGS_ID');
  return id ? SpreadsheetApp.openById(id) : null;
}
function table_(ss, name) {
  const t = ss.getSheetByName(name);
  return t ? t.getDataRange().getDisplayValues().slice(1) : [];
}

/* 처음 한 번 설정 시트의 주소를 적어 둡니다. 주소 모양이 조금씩 달라도 되도록 시트 번호만 꺼내 씁니다. */
function connect(url) {
  guard_();
  const text = String(url).trim(), id = (text.match(/\/d\/([\w-]{20,})/) || text.match(/^([\w-]{20,})$/) || [])[1];
  if (!id || /\/d\/e\//.test(text)) return { error: /script\.google/.test(text) ? '앱스크립트 주소입니다. 설정 시트를 열었을 때 주소창에 나오는 docs.google.com/spreadsheets 주소를 넣어 주세요.' : '구글 시트 주소가 아닙니다. 설정 시트를 열었을 때 주소창에 나오는 docs.google.com/spreadsheets 주소를 넣어 주세요.' };
  let ss;
  try { ss = SpreadsheetApp.openById(id); } catch (e) {
    console.error(e);
    return { error: '시트를 열 수 없습니다. 지금 이 화면을 실행하는 계정은 ' + Session.getEffectiveUser().getEmail() + '입니다. 구글이 알려 준 까닭: ' + e.message };
  }
  const lack = ['설정', '질문'].filter(n => !ss.getSheetByName(n));
  if (lack.length) return { error: '"' + ss.getName() + '" 시트에는 "' + lack.join('", "') + '" 탭이 없습니다. 학기별 기록 시트가 아니라 "설정" 탭이 있는 시트의 주소를 넣어 주세요.' };
  PropertiesService.getScriptProperties().setProperty('SETTINGS_ID', id);
  return start();
}

/* 편집 화면에서 이 함수를 골라 "실행"을 누르면 시트를 여는 권한을 다시 묻습니다. */
function allow() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  console.log('권한이 모두 허용되어 있습니다.');
}

/* 학기와 실험 목록 */
function start() {
  guard_();
  const ss = settings_();
  if (!ss) return { connect: true };
  const set = {};
  ss.getSheetByName('설정').getDataRange().getDisplayValues().forEach(r => { set[r[0].trim()] = r[1].trim(); });
  const now = set['기록 시트 주소'];
  const terms = table_(ss, '학기 목록').filter(r => r[1].trim()).map(r => ({ name: r[0].trim(), url: r[1].trim() }));
  if (now && !terms.some(t => t.url === now)) terms.push({ name: set['현재 학기'], url: now });
  const exps = table_(ss, '질문').map(r => r[1].trim() || r[0].trim()).filter((n, i, all) => n && all.indexOf(n) === i);
  return { terms: terms.map(t => t.name), now: Math.max(0, terms.findIndex(t => t.url === now)), exps: exps, urls: terms.map(t => t.url) };
}

/* 목록에 있는 기록 시트만 엽니다. */
function sheet_(url, exp) {
  const list = start();
  if (list.connect || list.urls.indexOf(url) < 0) throw new Error('학기 목록에 없는 시트입니다.');
  return list.exps.indexOf(exp) < 0 ? null : SpreadsheetApp.openByUrl(url).getSheetByName(exp);
}

/* 한 실험의 보고서. 학생마다 가장 최근 제출만 보냅니다. */
function reports(url, exp) {
  guard_();
  const sh = sheet_(url, exp);
  if (!sh) return { questions: [], list: [] };
  const all = sh.getDataRange().getDisplayValues(), head = all[0], f = head.indexOf(T_FEED);
  const cols = head.map((h, i) => i).filter(i => i >= T_FIXED && i !== f && head[i]).sort((a, b) => parseInt(head[a], 10) - parseInt(head[b], 10));
  const old = {}, list = [];
  all.slice(1).forEach(r => {
    const no = r[1].trim();
    if (!no) return;
    const feed = f < 0 ? '' : r[f];
    if (r[2]) list.push({ no: no, at: r[0], records: r[3], sid: r[4], feedback: feed, answers: cols.map(i => r[i]) });
    else if (feed.trim()) old[no] = { at: r[0], text: feed };
  });
  list.forEach(x => { if (old[x.no]) x.before = old[x.no]; });
  list.sort((a, b) => a.no.length - b.no.length || (a.no < b.no ? -1 : 1));
  return { questions: cols.map(i => head[i]), list: list };
}

/* was: 화면을 열 때 시트에 있던 피드백. 그사이 시트에서 고쳤다면 덮어쓰지 않고 알려 줍니다. */
function saveFeedback(url, exp, sid, text, was) {
  guard_();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { error: '다른 저장이 끝나지 않았습니다. 잠시 뒤 다시 눌러 주세요.' };
  try {
    const sh = sheet_(url, exp);
    if (!sh) return { error: '기록 시트에서 이 실험을 찾지 못했습니다.' };
    const all = sh.getDataRange().getDisplayValues(), f = all[0].indexOf(T_FEED), i = all.findIndex((r, n) => n && r[4] === sid);
    if (f < 0) return { error: '기록 시트에 피드백 열이 없습니다. 설정 시트의 메뉴 "새 실험 질문 넣기"를 먼저 눌러 주세요.' };
    if (i < 0) return { error: '기록 시트에서 이 보고서를 찾지 못했습니다. 화면을 새로고침해 주세요.' };
    if (all[i][f] !== was) return { changed: all[i][f] };
    const t = String(text).trim().slice(0, 3000);
    sh.getRange(i + 1, f + 1).setValue(/^[=+\-@']/.test(t) ? "'" + t : t);
    SpreadsheetApp.flush();
    return { ok: true, text: t };
  } finally { lock.releaseLock(); }
}

const PAGE = String.raw`<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><base target="_top">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;700;800&display=swap">
<style>
*{box-sizing:border-box;min-width:0}
[hidden]{display:none!important}
body{margin:0;height:100vh;height:100dvh;display:flex;flex-direction:column;background:#fff;color:#0c2740;font:400 17px/1.6 "Nanum Gothic","Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:break-word}
header{display:flex;flex-wrap:wrap;align-items:end;gap:8px 16px;padding:12px 20px;background:#17133b;color:#fff}
h1{margin:0 8px 0 0;font-size:21px;line-height:44px;font-weight:800}
label{font-size:14px}
select,input,textarea,button{font:inherit;color:inherit}
select,input[type=url]{display:block;min-height:44px;padding:0 10px;border:1.5px solid #71879b;border-radius:6px;background:#fff;color:#0c2740;font-size:16px}
.views{display:flex;margin-left:auto}
.views button{min-height:44px;padding:0 18px;border:1.5px solid #8f87cf;background:none;color:#fff;font-weight:700;cursor:pointer}
.views button:first-child{border-radius:6px 0 0 6px}.views button:last-child{border-radius:0 6px 6px 0;border-left:0}
.views [aria-pressed=true]{background:#ffc43d;border-color:#ffc43d;color:#331a00}
:is(button,select,textarea,input):focus-visible{outline:3px solid #1f6fd0;outline-offset:2px}
#msg{margin:0;padding:12px 20px;font-weight:700}
#msg.bad{color:#b3261e}
#setup{max-width:640px;padding:20px}
#setup input{width:100%;margin:6px 0 12px}
.go{min-height:48px;padding:0 20px;border:0;border-radius:6px;background:#17133b;color:#fff;font-weight:700;cursor:pointer}
.sub{min-height:48px;padding:0 16px;border:1.5px solid #71879b;border-radius:6px;background:#fff;font-weight:700;cursor:pointer}
button:disabled{opacity:.4;cursor:default}
#one{flex:1;min-height:0;display:flex}
#side{width:210px;flex:none;overflow-y:auto;border-right:1.5px solid #c4d0db;padding:10px}
#side p{margin:4px 8px 8px;font-size:15px}
#side button{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0 8px;width:100%;min-height:44px;padding:4px 10px;border:0;border-radius:6px;background:none;text-align:left;cursor:pointer;font-variant-numeric:tabular-nums}
#side button[aria-current]{background:#17133b;color:#fff;font-weight:700}
#side small{font-size:13px}
#paper{flex:1;min-height:0;display:flex;flex-direction:column}
#read{flex:1;overflow-y:auto;padding:20px max(24px,calc(50% - 400px)) 30px}
h2{margin:0;font-size:25px;line-height:1.3;font-weight:800}
h3{margin:24px 0 6px;font-size:16px;line-height:1.55;font-weight:700}
.txt{margin:0;white-space:pre-wrap}
.soft{margin:4px 0 0;font-size:15px;color:#40566a}
.old{margin-top:16px;padding:12px 16px;border-radius:6px;background:#eef3f7}
#write{padding:12px max(24px,calc(50% - 400px)) 16px;background:#ffe9ad;color:#331a00}
#write label{font-size:16px;font-weight:700}
#fb{display:block;width:100%;height:92px;margin:6px 0 10px;padding:10px 12px;border:1.5px solid #8a6a1f;border-radius:6px;background:#fff;color:#0c2740;resize:vertical}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
#fbMsg{flex:1 1 200px;margin:0;font-size:15px;font-weight:700}
#fbMsg.bad{color:#b3261e}
#many{flex:1;min-height:0;overflow-y:auto;padding:20px max(24px,calc(50% - 560px)) 60px}
#many select{width:100%}
#many h2{margin:22px 0 4px}
#many ul{list-style:none;margin:16px 0 0;padding:0}
#many li{padding:16px 0;border-top:1.5px solid #c4d0db;font-size:21px;line-height:1.6;white-space:pre-wrap}
@media(max-width:760px){
  header{padding:8px 12px}h1{width:100%;line-height:1.4}.views{margin-left:0;width:100%}.views button{flex:1}
  header label{flex:1 1 90px}header select{width:100%}
  #one{flex-direction:column}#side{width:auto;display:flex;align-items:center;gap:4px;overflow:auto hidden;border-right:0;border-bottom:1.5px solid #c4d0db;padding:6px}
  #side p{flex:none;white-space:nowrap}#side button{width:auto;flex:none}
  #read,#many{padding-inline:16px}#write{padding:8px 16px 10px}#fb{height:64px;margin-bottom:8px}#fbMsg{flex-basis:100%}
}
</style></head><body>
<header>
  <h1>탐구 보고서</h1>
  <label>학기<select id="term"></select></label>
  <label>실험<select id="exp"></select></label>
  <label>반<select id="cls"></select></label>
  <div class="views"><button type="button" id="vOne" aria-pressed="true">학생별로 읽기</button><button type="button" id="vMany" aria-pressed="false">질문별로 모아 보기</button></div>
</header>
<p id="msg" role="status">불러오는 중입니다.</p>
<form id="setup" hidden>
  <h2>설정 시트 연결하기</h2>
  <p>"탐구 보고서 설정" 시트를 열고 주소창의 주소를 복사해 붙여 넣어 주세요. 처음 한 번만 하면 됩니다.</p>
  <label for="url">설정 시트 주소</label><input type="url" id="url" required>
  <button class="go">연결하기</button>
</form>
<div id="one" hidden>
  <nav id="side" aria-label="학생 목록"></nav>
  <div id="paper">
    <div id="read" tabindex="-1"></div>
    <div id="write">
      <label for="fb">피드백</label>
      <textarea id="fb" maxlength="3000" aria-describedby="fbMsg"></textarea>
      <div class="row"><p id="fbMsg" role="status"></p>
        <button type="button" class="sub" id="prev">이전 학생</button><button type="button" class="sub" id="next">다음 학생</button>
        <button type="button" class="go" id="save">저장</button></div>
    </div>
  </div>
</div>
<div id="many" hidden>
  <label for="q">질문</label><select id="q"></select>
  <h2 id="qTitle"></h2><p class="soft" id="qCount"></p>
  <ul id="qList"></ul>
</div>
<script>
(function(){
  var $=function(id){return document.getElementById(id)};
  var info,data={questions:[],list:[]},view='one',cur=null,draft={},turn=0,busy=false;
  function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
  function run(name,args,ok,bad){var r=google.script.run.withSuccessHandler(ok).withFailureHandler(function(e){bad((e&&e.message)||'연결이 되지 않았습니다. 잠시 뒤 다시 해 주세요.')});r[name].apply(r,args)}
  function say(t,bad){$('msg').textContent=t;$('msg').className=bad?'bad':'';$('msg').hidden=!t}
  function fail(t){say(t,true)}
  function options(s,list){s.replaceChildren.apply(s,list.map(function(x){var o=el('option','',x[1]);o.value=x[0];return o}))}
  function room(no){return no.length>2?no.slice(0,-2):no}
  /* 1101은 1학년 1반 1번, 10101은 1학년 1반 1번, 11203은 1학년 12반 3번입니다. */
  function roomName(c){return /^[1-3][0-9]{1,2}$/.test(c)&&+c.slice(1)?c[0]+'학년 '+(+c.slice(1))+'반':c}
  function shown(){var c=$('cls').value;return data.list.filter(function(x){return !c||room(x.no)===c})}
  function dirty(x){return x.sid in draft&&draft[x.sid].trim()!==x.feedback.trim()}

  function begin(r){
    if(r.error)return fail(r.error);
    $('setup').hidden=!r.connect;
    if(r.connect)return say('');
    info=r;
    options($('term'),r.terms.map(function(t,i){return [i,t||'이름 없는 학기']}));$('term').value=r.now;
    options($('exp'),r.exps.map(function(x){return [x,x]}));
    load();
  }
  function load(){
    var my=++turn,keep=$('cls').value;
    $('one').hidden=$('many').hidden=true;say('보고서를 불러오는 중입니다. 몇 초 걸릴 수 있습니다.');
    run('reports',[info.urls[$('term').value],$('exp').value],function(r){
      if(my!==turn)return;
      data=r;cur=null;
      var c=[];r.list.forEach(function(x){if(c.indexOf(room(x.no))<0)c.push(room(x.no))});
      options($('cls'),[['','전체']].concat(c.map(function(x){return [x,roomName(x)]})));
      $('cls').value=c.indexOf(keep)<0?'':keep;
      options($('q'),r.questions.map(function(q,i){return [i,q]}));
      draw();
    },function(t){if(my===turn)fail(t)});
  }
  function draw(){
    var list=shown();
    $('vOne').setAttribute('aria-pressed',view==='one');$('vMany').setAttribute('aria-pressed',view==='many');
    $('one').hidden=view!=='one'||!list.length;$('many').hidden=view!=='many'||!list.length;
    say(list.length?'':'아직 제출한 학생이 없습니다.');
    if(!list.length)return;
    if(view==='one'){if(list.indexOf(cur)<0)cur=list[0];side();paper()}else many();
  }
  function side(){
    var list=shown(),done=list.filter(function(x){return x.feedback.trim()}).length;
    $('side').replaceChildren.apply($('side'),[el('p','',list.length+'명 중 '+done+'명 피드백')].concat(list.map(function(x){
      var b=el('button','',x.no);b.type='button';
      var s=dirty(x)?'저장 안 됨':x.feedback.trim()?'피드백 씀':'';
      if(s)b.append(el('small','',s));
      if(x===cur)b.setAttribute('aria-current','true');
      b.onclick=function(){go(x)};return b})));
  }
  function go(x){cur=x;side();paper();var b=$('side').querySelector('[aria-current]');if(b)b.scrollIntoView({block:'nearest',inline:'nearest'})}
  function paper(){
    var x=cur,list=shown(),i=list.indexOf(x),out=[el('h2','','학번 '+x.no),el('p','soft',$('exp').value+', '+x.at+' 제출')];
    if(x.before){var o=el('div','old');o.append(el('b','','고쳐 내기 전 보고서('+x.before.at+')에 쓰신 피드백'),el('p','txt',x.before.text));out.push(o)}
    data.questions.forEach(function(q,k){if(!x.answers[k].trim())return;out.push(el('h3','',q),el('p','txt',x.answers[k]))});
    if(x.records)out.push(el('h3','','기록표'),el('p','txt',x.records));
    $('read').replaceChildren.apply($('read'),out);$('read').scrollTop=0;
    $('fb').value=x.sid in draft?draft[x.sid]:x.feedback;
    $('prev').disabled=i<1;$('next').disabled=i>=list.length-1;
    note(dirty(x)?'아직 저장하지 않았습니다.':x.feedback.trim()?'저장되어 있습니다. 학생의 "내 보고서"에 보입니다.':'저장하면 학생의 "내 보고서"에 보입니다.');
  }
  function note(t,bad){$('fbMsg').textContent=t;$('fbMsg').className=bad?'bad':'';$('save').disabled=busy||!cur||!dirty(cur)}
  function save(){
    var x=cur,text=$('fb').value,was=x.feedback;
    if(busy||!dirty(x))return;
    busy=true;note('저장하는 중입니다.');
    var end=function(t,bad){busy=false;side();if(cur===x)note(t,bad);else note($('fbMsg').textContent);if(bad&&cur!==x)fail('학번 '+x.no+': '+t)};
    run('saveFeedback',[info.urls[$('term').value],$('exp').value,x.sid,text,was],function(r){
      if(r.ok){x.feedback=r.text;if(draft[x.sid]===text)delete draft[x.sid];end(text.trim()?'저장했습니다. 학생의 "내 보고서"에 보입니다.':'피드백을 지웠습니다.')}
      else if('changed' in r){x.feedback=r.changed;end('그사이 시트의 피드백이 바뀌었습니다. 시트에 있는 글: "'+r.changed+'" 지금 쓴 글로 바꾸려면 저장을 한 번 더 눌러 주세요.',true)}
      else end(r.error,true);
    },function(t){end(t,true)});
  }
  /* 누가 썼는지 짐작하지 못하도록 학번을 빼고 순서를 섞습니다. */
  function many(){
    var k=+$('q').value||0,a=shown().map(function(x){return x.answers[k].trim()}).filter(Boolean);
    for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}
    $('qTitle').textContent=data.questions[k]||'';
    $('qCount').textContent=($('cls').value?roomName($('cls').value)+', ':'전체, ')+'답 '+a.length+'개. 학번 없이 순서를 섞어 보여 줍니다.';
    $('qList').replaceChildren.apply($('qList'),a.map(function(t){return el('li','',t)}));
  }
  $('setup').onsubmit=function(e){e.preventDefault();say('연결하는 중입니다.');run('connect',[$('url').value],begin,fail)};
  $('term').onchange=$('exp').onchange=load;
  $('cls').onchange=draw;$('q').onchange=many;
  $('vOne').onclick=function(){view='one';if(info)draw()};$('vMany').onclick=function(){view='many';if(info)draw()};
  $('fb').oninput=function(){draft[cur.sid]=$('fb').value;side();note(dirty(cur)?'아직 저장하지 않았습니다.':'')};
  $('save').onclick=save;
  $('prev').onclick=function(){var l=shown();go(l[l.indexOf(cur)-1])};
  $('next').onclick=function(){var l=shown();go(l[l.indexOf(cur)+1])};
  addEventListener('beforeunload',function(e){if(data.list.some(dirty))e.preventDefault()});
  run('start',[],begin,fail);
})();
</script></body></html>`;
