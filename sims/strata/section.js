/* 지질 단면도 엔진. 1차시(strata)와 2차시(rockage)가 함께 씁니다.
   사건 목록을 순서대로 적용해 단면도를 계산합니다. 화면의 한 점에서 사건을 거꾸로 되돌리며 어떤 암석인지 찾습니다.
   사건: {t:'dep',id,rock} 퇴적, {t:'tilt'} 기울어짐, {t:'fold'} 습곡, {t:'ero'} 융기와 침식, {t:'int',id,cx,s} 관입, {t:'fault',rev} 단층(rev면 역단층). 길이 단위는 화면 폭 = 100 */
const Section = (() => {
  const TH = 9, RAD = Math.PI / 180;
  const ROCK = {
    sand: { n: '사암', c: [236, 205, 143] }, shale: { n: '셰일', c: [150, 165, 184] }, lime: { n: '석회암', c: [204, 224, 234] },
    cong: { n: '역암', c: [203, 168, 134] }, tuff: { n: '응회암', c: [116, 108, 134] }, base: { n: '기반암', c: [190, 170, 186] }, ign: { n: '화성암', c: [226, 140, 118] }
  };
  const wave = x => .7 * Math.sin(x * .33) + .45 * Math.sin(x * .81 + 1);
  const surf = f => x => f.wavy ? f.L + wave(x) : f.L;

  function build(events) {
    const ops = [{ t: 'start', L: 0, wavy: false }];
    let flat = ops[0], water = true;
    const top = x => { for (let y = flat.L + 45; y > flat.L - 60; y -= .25) if (at(ops, x, y).kind !== 'air') return y; return flat.L - 60; };
    for (const e of events) {
      const o = { ...e };
      if (e.t === 'dep') { o.prev = flat; o.L = flat.L + TH; o.wavy = false; flat = o; water = true; }
      if (e.t === 'ero') { let m = Infinity; for (let x = 0; x <= 100; x += 4) m = Math.min(m, top(x)); o.L = Math.min(m - 1.5, flat.L - 6); o.wavy = true; flat = o; water = false; }
      if (e.t === 'tilt') { o.a = (e.a || 14) * RAD; o.y0 = flat.L; water = false; }
      if (e.t === 'fold') { o.A = 7; o.k = 2 * Math.PI / 66; o.xc = 28; water = false; }
      if (e.t === 'int') { o.s = e.s ?? .25; o.top = top(e.cx) - 4; }
      if (e.t === 'fault') { const dip = (e.rev ? 50 : 62) * RAD; o.x0 = e.x0 ?? (e.rev ? 30 : 58); o.y0 = flat.L; o.dx = Math.cos(dip); o.dy = -Math.sin(dip); o.d = e.rev ? -8 : 8; water = false; }
      ops.push(o);
    }
    let hi = -Infinity; for (let x = 0; x <= 100; x += 5) hi = Math.max(hi, top(x));
    return { ops, water, hi };
  }

  function at(ops, x, y) {
    let meta = false, side = '';            // side: 지나온 단층마다 어느 쪽인지. 단층선을 그릴 때 씁니다.
    for (let i = ops.length - 1; i >= 0; i--) {
      const o = ops[i];
      if (o.t === 'start') return y > o.L ? { kind: 'air' } : { kind: 'rock', id: 'base', rock: 'base', u: x, v: y, meta, side };
      if (o.t === 'dep') { if (y > o.L) return { kind: 'air' }; if (y > surf(o.prev)(x)) return { kind: 'rock', id: o.id, rock: o.rock, u: x, v: y - o.L, meta, side }; }
      else if (o.t === 'ero') { if (y > surf(o)(x)) return { kind: 'air' }; }
      else if (o.t === 'tilt') { const X = x - 50, Y = y - o.y0, c = Math.cos(o.a), s = Math.sin(o.a); x = 50 + X * c + Y * s; y = o.y0 - X * s + Y * c; }
      else if (o.t === 'fault') { if ((x - o.x0) * -o.dy + (y - o.y0) * o.dx > 0) { x -= o.dx * o.d; y -= o.dy * o.d; side += 'a'; } else side += 'b'; }
      else if (o.t === 'fold') y -= o.A * Math.cos(o.k * (x - o.xc));
      else if (o.t === 'int') {
        const w = 3 + Math.max(0, o.top - 30 - y) * .5, d = Math.abs(x - (o.cx + o.s * (y - o.top))) - w, e = Math.hypot(Math.max(0, d), Math.max(0, y - o.top));
        if (d <= 0 && y <= o.top) return { kind: 'rock', id: o.id, rock: 'ign', u: x, v: y, meta: false, side };
        if (e < 1.7) meta = true;
      }
    }
    return { kind: 'air' };
  }

  const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const mod = (a, b) => ((a % b) + b) % b;
  function ink(rock, u, v) {               // 암석 무늬의 진하기 (0이면 바탕색)
    if (rock === 'sand') { const a = Math.floor(u / 1.3), b = Math.floor(v / 1.3); return Math.hypot(mod(u, 1.3) - .35 - .6 * hash(a, b), mod(v, 1.3) - .35 - .6 * hash(b, a)) < .24 ? .38 : 0; }
    if (rock === 'shale') return mod(v, 1.5) < .28 && hash(Math.floor(u / 3), Math.floor(v / 1.5)) > .14 ? .34 : 0;
    if (rock === 'lime') { const r = Math.floor(v / 2.6); return mod(v, 2.6) < .26 || mod(u + (r & 1) * 2.4, 4.8) < .26 ? .34 : 0; }
    if (rock === 'cong') { const a = Math.floor(u / 2.6), b = Math.floor(v / 2.6), r = .6 + .55 * hash(a, b), d = Math.hypot(mod(u, 2.6) - 1.3, (mod(v, 2.6) - 1.3) * 1.25); return Math.abs(d - r) < .15 ? .5 : d < r ? -.35 : 0; }
    if (rock === 'tuff') { const a = Math.floor(u / 1.7), b = Math.floor(v / 1.7), X = mod(u, 1.7) - .85, Y = mod(v, 1.7) - .5; return hash(a, b) > .35 && Y > 0 && Y < .7 - Math.abs(X) * 1.6 ? -.6 : 0; }
    if (rock === 'base') return mod(v + .9 * Math.sin(u * .45), 2.2) < .3 ? .3 : 0;
    const X = Math.abs(mod(u + (Math.floor(v / 2.4) & 1) * 1.2, 2.4) - 1.2), Y = Math.abs(mod(v, 2.4) - 1.2);
    return (X < .16 && Y < .6) || (Y < .16 && X < .6) ? .5 : 0;
  }

  /* 그리기. labels: {id: 글자}. 돌려주는 값: 암석마다 보이는지, 이름표 자리, 관입한 암석의 열을 받은 지층 */
  function draw(cv, events, labels = {}) {
    const b = cv.getBoundingClientRect(); if (!b.width) return null;
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(b.width * dpr), H = Math.round(b.height * dpr), S = build(events), k = W / 100;
    const top = S.hi + 5, x = cv.getContext('2d'); cv.width = W; cv.height = H;
    const img = x.createImageData(W, H), D = img.data, ids = new Array(W * H), side = new Array(W * H), sky = S.water ? [150, 197, 226] : [226, 238, 246];
    for (let j = 0, p = 0; j < H; j++) for (let i = 0; i < W; i++, p++) {
      const r = at(S.ops, (i + .5) / k, top - (j + .5) / k); let c = sky;
      ids[p] = r.kind === 'air' ? '' : r.id; side[p] = r.side || '';
      if (r.kind !== 'air') {
        c = ROCK[r.rock].c; const q = ink(r.rock, r.u, r.v), to = q > 0 ? 25 : 255, a = Math.abs(q);
        c = c.map(z => z + (to - z) * a);
        if (r.meta) c = [c[0] * .72 + 34, c[1] * .5, c[2] * .5];
      }
      D[p * 4] = c[0]; D[p * 4 + 1] = c[1]; D[p * 4 + 2] = c[2]; D[p * 4 + 3] = 255;
    }
    const t = Math.max(1, Math.round(dpr));
    for (let j = 0; j < H - t; j++) for (let i = 0; i < W - t; i++) { const p = j * W + i; if (ids[p] !== ids[p + t] || ids[p] !== ids[p + t * W]) { D[p * 4] = 34; D[p * 4 + 1] = 26; D[p * 4 + 2] = 48; } }
    // 단층선: 같은 단층을 겪은 두 점이 서로 다른 쪽에 있는 경계
    const cut = (a, b) => { const s = side[a], q = side[b], n = Math.min(s.length, q.length); return n && s.slice(0, n) !== q.slice(0, n); }, f = Math.max(1, Math.round(dpr * 1.2));
    for (let j = f; j < H - f; j++) for (let i = f; i < W - f; i++) { const p = j * W + i; if (cut(p - f, p + f) || cut(p - f * W, p + f * W)) { D[p * 4] = 34; D[p * 4 + 1] = 26; D[p * 4 + 2] = 48; } }
    x.putImageData(img, 0, 0);
    const best = {}, step = Math.max(2, Math.round(W / 200)), seen = {};
    for (let j = step; j < H; j += step) { let s = 0; for (let i = step; i <= W; i += step) { const a = ids[j * W + i - step], c = i + step <= W ? ids[j * W + i] : null; if (a) seen[a] = (seen[a] || 0) + 1; if (a !== c) { if (a) (best[a] ||= []).push([i - s, (s + i - step) / 2, j]); s = i; } } }
    const pos = {}; x.font = `900 ${15 * dpr}px "EarthLab Symbols","Nanum Gothic","Malgun Gothic",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const id in labels) if (best[id]) {
      const mx = Math.max(...best[id].map(r => r[0])), good = best[id].filter(r => r[0] >= mx * .8), m = good[good.length >> 1]; pos[id] = m;
      const w = x.measureText(labels[id]).width + 12 * dpr, h = 22 * dpr, X = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, m[1])), Y = Math.max(h / 2 + 2, Math.min(H - h / 2 - 2, m[2]));
      x.fillStyle = '#fff'; x.strokeStyle = '#17133b'; x.lineWidth = 1.5 * dpr; x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, 5 * dpr); x.fill(); x.stroke(); x.fillStyle = '#17133b'; x.fillText(labels[id], X, Y + dpr);
    }
    return { seen, pos, pick: (cx, cy) => { const r = cv.getBoundingClientRect(); return ids[Math.min(H - 1, Math.max(0, Math.floor((cy - r.top) * H / r.height))) * W + Math.min(W - 1, Math.max(0, Math.floor((cx - r.left) * W / r.width)))]; } };
  }

  /* 단면도에서 읽히는 사실: 남아 있는 지층, 관입암마다 열을 받은 지층, 부정합면 수 */
  function facts(events) {
    const S = build(events), layers = new Set(), heat = new Set();
    for (let y = S.hi; y > S.hi - 70; y -= .5) for (let x = 0; x <= 100; x += .5) { const r = at(S.ops, x, y); if (r.kind === 'rock' && r.rock !== 'ign') { layers.add(r.id); if (r.meta) heat.add(r.id); } }
    let gap = false, un = 0; for (const e of events) { if (e.t === 'ero') gap = true; if (e.t === 'dep') { if (gap) un++; gap = false; } }
    return { layers, heat, un };
  }
  /* 기울어지거나 휘거나 단층이 생긴 땅은 침식된 뒤에야 다시 수평으로 쌓입니다. */
  function valid(events) { let rough = false; for (const e of events) { if (e.t === 'tilt' || e.t === 'fold' || e.t === 'fault') rough = true; if (e.t === 'ero') rough = false; if (e.t === 'dep' && rough) return false; } return true; }
  return { build, at, draw, facts, valid, ink, ROCK };
})();
