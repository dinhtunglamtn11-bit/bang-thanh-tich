/* ===== CHIẾM Ô CHIẾN THUẬT · LUẬT CHƠI (không dính giao diện, kiểm thử bằng tests/run.html) =====
   Ô: 0..35 (hàng*6 + cột). Giá trị ô: -1 trống · 0 đội Cam · 1 đội Xanh · 2 hố.
   NS.tacticsRun(ui, opts) chạy cả trận; ui là giao diện thật hoặc máy tự chơi khi kiểm thử. */
(function () {
'use strict';
const NS = (window.PG = window.PG || {});
const N = 6, EMPTY = -1, HOLE = 2;

/* Các chỗ luật chưa nói rõ: gom về đây để đổi lại dễ (số thứ tự theo mục 2 của file luật) */
const RULE = {
  rounds: 3, roundMs: 240000, deck: 4, line: 4,
  normalMs: 15000, hardMs: 20000, chooseMs: 10000,
  trapTurns: 2,             /* #3 bẫy sống qua mấy lượt của đối thủ */
  doubleStopOnFirstWrong: true, /* Nước đôi: sai câu đầu thì dừng luôn */
  duelHard: true            /* câu quyết định dùng câu khó (đọc, không có tiếng) để hai máy đọc không chồng nhau */
};
/* kind: act = lá chủ động (chọn trước khi xem câu hỏi) · react = lá phản ứng · hard = dùng câu khó · pick = các ô phải chọn */
const CARD = {
  strike: { icon: '⚔️', name: 'Đột kích', kind: 'act', hard: true, pick: ['enemy'], short: 'Đổi 1 ô của đối thủ sang màu mình (câu khó).', desc: 'Chọn một ô đối thủ đang giữ. Trả lời đúng CÂU KHÓ thì ô đó đổi sang màu của bạn.', ask: ['Chọn một ô của đối thủ để chiếm'] },
  shield: { icon: '🛡️', name: 'Lá chắn', kind: 'react', short: 'Hủy đòn Đột kích hoặc Phá hủy vào quân mình.', desc: 'Khi đối thủ dùng Đột kích hoặc Phá hủy vào quân của bạn, máy sẽ hỏi bạn có dùng Lá chắn để hủy đòn không. Quân vẫn là của bạn.', ask: [] },
  move: { icon: '🔄', name: 'Di chuyển', kind: 'act', pick: ['mine', 'free'], short: 'Chuyển 1 quân của mình sang ô trống.', desc: 'Chọn một quân của mình và một ô trống. Trả lời đúng thì quân chuyển sang ô mới; ô cũ thành ô trống.', ask: ['Chọn quân của bạn muốn chuyển', 'Chọn ô trống để chuyển tới'] },
  double: { icon: '✌️', name: 'Nước đôi', kind: 'act', pick: ['free', 'free'], short: 'Đặt 2 quân, trả lời 2 câu.', desc: 'Chọn hai ô trống rồi trả lời hai câu lần lượt để đặt hai quân. Sai câu thứ hai thì quân đầu vẫn giữ.', ask: ['Chọn ô trống thứ nhất', 'Chọn ô trống thứ hai'] },
  trap: { icon: '🪤', name: 'Bẫy', kind: 'act', secret: true, pick: ['free'], short: 'Úp bẫy vào 1 ô trống, đối thủ chọn trúng là mất lượt.', desc: 'Úp bẫy kín vào một ô trống (thay cho đặt quân). Trong 2 lượt tới, nếu đối thủ chọn ô đó thì nước đi bị hủy.', ask: ['Chọn ô trống để úp bẫy'] },
  destroy: { icon: '💥', name: 'Phá hủy', kind: 'act', hard: true, pick: ['enemy'], short: 'Xóa 1 quân đối thủ, ô thành hố (câu khó).', desc: 'Chọn một quân đối thủ. Trả lời đúng CÂU KHÓ thì quân đó bị xóa; ô thành hố, cả hai không dùng lại được.', ask: ['Chọn một quân đối thủ để phá'] },
  second: { icon: '🔁', name: 'Cơ hội thứ hai', kind: 'react', short: 'Sai câu thường thì được trả lời câu khác.', desc: 'Sau khi trả lời sai một câu thường, máy sẽ hỏi bạn có dùng lá này để nhận câu khác không. (Không dùng được với câu khó.)', ask: [] },
  block: { icon: '⛔', name: 'Phong tỏa', kind: 'act', pick: ['free'], short: 'Khóa 1 ô trống trong lượt tới của đối thủ.', desc: 'Chọn một ô trống. Trả lời đúng thì đối thủ không được chọn ô đó trong lượt kế tiếp; bạn vẫn chọn được ở lượt sau.', ask: ['Chọn ô trống để khóa'] }
};
const IDS = ['strike', 'shield', 'move', 'double', 'trap', 'destroy', 'second', 'block'];
const PRESET = [
  { name: '⚔️ Tấn công', cards: ['strike', 'destroy', 'double', 'block'] },
  { name: '🛡️ Phòng thủ', cards: ['shield', 'move', 'trap', 'second'] },
  { name: '🎯 Linh hoạt', cards: ['strike', 'shield', 'move', 'double'] }
];

/* ---------- Hàm thuần trên bàn cờ ---------- */
const DIR = [[0, 1], [1, 0], [1, 1], [1, -1]];
const inb = (r, c) => r >= 0 && c >= 0 && r < N && c < N;
const newBoard = () => Array(N * N).fill(EMPTY);
/* mọi chuỗi liền của đội t: [[ô, ô, ...], ...] */
function runs(b, t) {
  const out = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (b[r * N + c] !== t) continue;
    for (const [dr, dc] of DIR) {
      if (inb(r - dr, c - dc) && b[(r - dr) * N + c - dc] === t) continue; /* không phải đầu chuỗi */
      const cells = []; let y = r, x = c; while (inb(y, x) && b[y * N + x] === t) { cells.push(y * N + x); y += dr; x += dc; }
      out.push(cells);
    }
  }
  return out;
}
const longest = (b, t) => runs(b, t).reduce((m, a) => Math.max(m, a.length), 0);
const lineOf = (b, t) => { const w = runs(b, t).filter(a => a.length >= RULE.line); return w.length ? [...new Set(w.flat())] : null; };
const count = (b, t) => b.reduce((n, v) => n + (v === t ? 1 : 0), 0);
const isFull = b => !b.includes(EMPTY);
/* hết giờ hoặc kín bàn: hơn quân -> chuỗi dài hơn -> -1 (phải hỏi câu quyết định) */
function judge(b) {
  const q = [count(b, 0), count(b, 1)], l = [longest(b, 0), longest(b, 1)];
  if (q[0] !== q[1]) return { winner: q[0] > q[1] ? 0 : 1, by: 'count', count: q, chain: l };
  if (l[0] !== l[1]) return { winner: l[0] > l[1] ? 0 : 1, by: 'chain', count: q, chain: l };
  return { winner: -1, by: 'duel', count: q, chain: l };
}
/* ô trống đội t được chọn (trừ ô đang bị đối thủ phong tỏa). Bẫy KHÔNG lộ ở đây. */
const freeFor = (S, t) => S.board.map((v, i) => (v === EMPTY && !S.locks.some(k => k.cell === i && k.foe === t) ? i : -1)).filter(i => i >= 0);
const cellsOf = (S, v) => S.board.map((x, i) => (x === v ? i : -1)).filter(i => i >= 0);
function targets(S, t, what, chosen) { const a = what === 'enemy' ? cellsOf(S, 1 - t) : what === 'mine' ? cellsOf(S, t) : freeFor(S, t); return a.filter(i => !(chosen || []).includes(i)); }
const hasCard = (S, t, id) => S.decks[t].includes(id) && !S.used[t].includes(id);
/* bài úp đánh số: các lá còn đang úp, và lật ngửa một lá */
const faceDown = (S, t) => S.decks[t].filter(id => !S.used[t].includes(id) && !(S.shown && S.shown[t].includes(id)));
const flip = (S, t, id) => { if (S.shown && !S.shown[t].includes(id)) S.shown[t].push(id); };
/* lá chủ động bấm được lúc này: chưa dùng và có đủ mục tiêu */
function canPlay(S, t, id) {
  const c = CARD[id]; if (!hasCard(S, t, id) || c.kind !== 'act') return false;
  const need = {}; c.pick.forEach(w => { need[w] = (need[w] || 0) + 1; });
  return Object.keys(need).every(w => targets(S, t, w).length >= need[w]);
}
function validAction(S, t, a) {
  if (!a) return false;
  if (a.type === 'cell') return freeFor(S, t).includes(a.cell);
  if (a.type !== 'card' || !canPlay(S, t, a.card)) return false;
  const p = CARD[a.card].pick, g = a.targets || [];
  return g.length === p.length && new Set(g).size === g.length && g.every((x, i) => targets(S, t, p[i]).includes(x));
}
const validDeck = d => Array.isArray(d) && d.length === RULE.deck && new Set(d).size === RULE.deck && d.every(x => CARD[x]);

NS.TAC = { N, EMPTY, HOLE, RULE, CARD, IDS, PRESET, newBoard, runs, longest, lineOf, count, isFull, judge, freeFor, targets, hasCard, faceDown, flip, canPlay, validAction, validDeck };

/* ---------- Chạy cả trận ----------
   ui cần có: draft() -> [4 lá, 4 lá] · chooseAction(t,S) -> {type:'cell',cell} | {type:'card',card,targets} | null (hết giờ)
   ask(t,{hard,card,step}) -> true/false · askShield(t,card,cell) · askSecond(t) -> true/false · askBoth(k) -> [bool,bool]
   timeUp() -> hết 4 phút chưa. Tùy chọn: roundStart, turnStart, turnEnd, event(loại, dữ liệu, S), roundEnd, updated, dead()
   o.numbered (bài úp đánh số): askShield / askSecond trả về LÁ được lật (hoặc null) thay vì true/false. S.shown = lá đã lật ngửa. */
NS.tacticsRun = async function (ui, o) {
  o = o || {}; const rnd = o.rnd || NS.rand, call = async (f, ...a) => (ui[f] ? ui[f](...a) : undefined), dead = () => !!(ui.dead && ui.dead());
  const S = { board: newBoard(), traps: [], locks: [], decks: [[], []], used: [[], []], shown: [[], []], wins: [0, 0], round: 0, turnNo: 0, first: 0, log: [], results: [] };
  S.decks = await ui.draft(); if (dead()) return null;
  if (!validDeck(S.decks[0]) || !validDeck(S.decks[1])) throw new Error('Mỗi bạn phải có đúng 4 lá khác nhau');
  const ev = async (k, d) => { S.log.push(Object.assign({ k, round: S.round, turn: S.turnNo }, d)); await call('event', k, d || {}, S); };
  const upd = () => call('updated', S);
  const spend = (t, id) => { if (!hasCard(S, t, id)) throw new Error('Lá ' + id + ' không còn'); S.used[t].push(id); flip(S, t, id); };
  /* hỏi dùng lá phản ứng (Lá chắn, Cơ hội thứ hai). Bài úp: còn lá úp là vẫn hỏi, để câu hỏi không làm lộ mình có lá đó hay không;
     lật nhầm lá khác thì lá không mất nhưng từ đó nằm ngửa. */
  async function react(t, id, ask) {
    if (!hasCard(S, t, id) && !(o.numbered && faceDown(S, t).length)) return false;
    const pick = await ask(); if (dead() || !pick) return false;
    if (!o.numbered) return true;
    if (!S.decks[t].includes(pick) || S.used[t].includes(pick)) return false;
    flip(S, t, pick); await upd();
    if (pick !== id) { await ev('flip', { t, card: pick }); return false; }
    return true;
  }

  /* hỏi một câu; câu thường sai thì được hỏi dùng Cơ hội thứ hai */
  async function question(t, q) {
    let ok = !!(await ui.ask(t, q)); if (dead()) return false;
    if (!ok && !q.hard) {
      const use = await react(t, 'second', () => ui.askSecond(t, S)); if (dead()) return false;
      if (use) { spend(t, 'second'); await ev('second', { t }); ok = !!(await ui.ask(t, Object.assign({}, q, { again: true }))); }
    }
    return ok && !dead();
  }
  /* đối thủ chọn trúng bẫy: hủy ngay trước khi hiện câu hỏi. Chủ bẫy chọn lại ô đó: bẫy tự biến mất. */
  async function trapCheck(t, cells) {
    const hit = S.traps.find(p => p.owner !== t && cells.includes(p.cell));
    S.traps = S.traps.filter(p => !(p.owner === t && cells.includes(p.cell)));
    if (!hit) return false;
    S.traps = S.traps.filter(p => p !== hit); await ev('trapped', { t, cell: hit.cell }); return true;
  }
  async function place(t, cell) { S.board[cell] = t; await ev('place', { t, cell }); await upd(); }

  async function doTurn(t) {
    const foe = 1 - t; S.turnNo++;
    if (!freeFor(S, t).length && !S.decks[t].some(id => canPlay(S, t, id))) { await ev('stuck', { t }); return; }
    await call('turnStart', t, S); if (dead()) return;
    const a = await ui.chooseAction(t, S); if (dead()) return;
    if (!a) { await ev('timeout', { t }); return; }
    if (!validAction(S, t, a)) throw new Error('Nước đi không hợp lệ: ' + JSON.stringify(a));
    if (a.type === 'cell') {
      if (await trapCheck(t, [a.cell])) return;
      if (await question(t, { hard: false, card: null, cell: a.cell })) await place(t, a.cell); else if (!dead()) await ev('miss', { t });
      return;
    }
    const id = a.card, c = CARD[id], g = a.targets;
    spend(t, id); await upd(); await ev('card', { t, card: id, targets: c.secret ? null : g }); if (dead()) return;
    const landing = g.filter((x, i) => c.pick[i] === 'free');
    if (await trapCheck(t, landing)) return;
    if (id === 'double') {
      const ok1 = await question(t, { hard: false, card: id, step: 1, cell: g[0] }); if (dead()) return;
      if (ok1) { await place(t, g[0]); if (lineOf(S.board, t)) return; } else { await ev('miss', { t }); if (RULE.doubleStopOnFirstWrong) return; }
      const ok2 = await question(t, { hard: false, card: id, step: 2, cell: g[1] }); if (dead()) return;
      if (ok2) await place(t, g[1]); else await ev('miss', { t });
      return;
    }
    const ask = () => question(t, { hard: !!c.hard, card: id, cell: c.secret ? null : g[g.length - 1] });
    if (c.hard) { /* Đột kích, Phá hủy */
      if (!(await ask())) { if (!dead()) await ev('miss', { t }); return; }
      const use = await react(foe, 'shield', () => ui.askShield(foe, id, g[0], S)); if (dead()) return;
      if (use) { spend(foe, 'shield'); await upd(); await ev('shield', { t: foe, cell: g[0], card: id }); return; }
      if (id === 'strike') { S.board[g[0]] = t; await ev('strike', { t, cell: g[0] }); } else { S.board[g[0]] = HOLE; await ev('destroy', { t, cell: g[0] }); }
      await upd(); return;
    }
    if (!(await ask())) { if (!dead()) await ev('miss', { t }); return; }
    if (id === 'move') { S.board[g[0]] = EMPTY; S.board[g[1]] = t; await ev('move', { t, from: g[0], cell: g[1] }); }
    else if (id === 'trap') { S.traps.push({ cell: g[0], owner: t, left: RULE.trapTurns, born: S.turnNo }); await ev('trapset', { t }); }
    else if (id === 'block') { S.locks.push({ cell: g[0], by: t, foe, born: S.turnNo }); await ev('block', { t, cell: g[0] }); }
    await upd();
  }
  /* hết lượt của đội t: phong tỏa nhắm vào t mở ra, bẫy của đối thủ bớt một lượt */
  async function afterTurn(t) {
    S.locks = S.locks.filter(k => k.foe !== t);
    const gone = []; S.traps.forEach(p => { if (p.owner !== t && --p.left <= 0) gone.push(p); });
    if (gone.length) { S.traps = S.traps.filter(p => !gone.includes(p)); await ev('trapgone', { t: 1 - t }); }
    await upd();
  }
  async function duel() {
    for (let k = 1; ; k++) { const r = await ui.askBoth(k, S); if (dead()) return -1; await ev('duel', { k, r }); if (!!r[0] !== !!r[1]) return r[0] ? 0 : 1; }
  }

  S.first = rnd() < 0.5 ? 0 : 1;
  for (S.round = 1; S.round <= RULE.rounds; S.round++) {
    S.board = newBoard(); S.traps = []; S.locks = []; S.turnNo = 0;
    let t = (S.first + S.round - 1) % 2, res = null;
    await call('roundStart', S.round, t, S); if (dead()) return null; await upd();
    while (!res) {
      await doTurn(t); if (dead()) return null;
      for (const p of [t, 1 - t]) { const L = lineOf(S.board, p); if (L) { res = { winner: p, by: 'line', cells: L, count: [count(S.board, 0), count(S.board, 1)], chain: [longest(S.board, 0), longest(S.board, 1)] }; break; } }
      if (res) break;
      await afterTurn(t); if (dead()) return null;
      const full = isFull(S.board), up = !!ui.timeUp();
      if (full || up) { res = judge(S.board); res.end = full ? 'full' : 'time'; if (res.winner < 0) { await call('duelStart', res, S); if (dead()) return null; res.winner = await duel(); if (dead()) return null; } break; }
      t = 1 - t;
    }
    S.wins[res.winner]++; S.results.push(res); await call('roundEnd', S.round, res, S); if (dead()) return null;
  }
  S.round = RULE.rounds;
  return { winner: S.wins[0] > S.wins[1] ? 0 : 1, wins: S.wins.slice(), results: S.results, S };
};
})();
