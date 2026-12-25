/* ===== CHIẾM Ô CHIẾN THUẬT · LUẬT CHƠI (không dính giao diện, kiểm thử bằng tests/run.html) =====
   Ô: 0..35 (hàng*6 + cột). Giá trị ô: -1 trống · 0 đội Cam · 1 đội Xanh · 2 hố.
   NS.tacticsRun(ui, opts) chạy cả trận; ui là giao diện thật hoặc máy tự chơi khi kiểm thử. */
(function () {
'use strict';
const NS = (window.PG = window.PG || {});
const N = 6, EMPTY = -1, HOLE = 2;

const RULE = {
  rounds: 3, roundMs: 240000, deck: 4, line: 4,
  normalMs: 15000, hardMs: 20000, chooseMs: 10000, reactMs: 10000, /* reactMs: thời gian quyết định lá phản ứng */
  uses: 2, seizeUses: 3,    /* số lần dùng mỗi lá cả trận; trong MỘT hiệp mỗi lá chỉ dùng được 1 lần */
  places: 10,               /* số lượt đặt thường mỗi bạn trong một hiệp; dùng lá không tính */
  winPts: 3,                /* điểm thưởng thắng một hiệp; mỗi câu đúng là 1 điểm */
  doubleStopOnFirstWrong: true, /* Nước đôi: sai câu đầu thì dừng luôn */
  duelHard: true            /* câu quyết định dùng câu khó (đọc, không có tiếng) để hai máy đọc không chồng nhau */
};
/* kind: act = lá chủ động · react = lá phản ứng · hard = dùng câu khó · secret = chọn ô kín
   pick = những ô phải chọn TRƯỚC câu hỏi · after = hiệu ứng làm SAU khi đã đặt quân ('enemy' | 'free' | 'mycard' | 'foecard' | 'auto') */
const CARD = {
  double: { icon: '✌️', name: 'Nước đôi', kind: 'act', pick: ['free', 'apart'], short: 'Đặt 2 quân cách nhau, trả lời 2 câu.', desc: 'Đặt 2 quân ở hai ô trống không sát nhau (kể cả chéo), mỗi quân trả lời một câu. Sai câu thứ hai thì quân đầu vẫn giữ.', ask: ['Chọn ô trống thứ nhất', 'Chọn ô thứ hai, không sát ô đầu'] },
  destroy: { icon: '💥', name: 'Phá hủy', kind: 'act', hard: true, pick: ['free'], after: 'enemy', short: 'Đặt 1 quân, rồi xóa 1 quân địch.', desc: 'Đặt 1 quân. Trả lời đúng thì chọn một quân đối thủ để xóa; ô đó thành hố, không ai dùng được nữa.', ask: ['Chọn ô trống để đặt quân'], then: 'Chọn một quân đối thủ để phá' },
  block: { icon: '⛔', name: 'Phong tỏa', kind: 'act', pick: ['free'], after: 'free', short: 'Đặt 1 quân, rồi khóa 1 ô của địch 1 lượt.', desc: 'Đặt 1 quân. Sau đó khóa một ô trống: đối thủ không được chọn ô đó trong lượt kế tiếp.', ask: ['Chọn ô trống để đặt quân'], then: 'Chọn ô trống để khóa' },
  fort: { icon: '🏰', name: 'Gia cố', kind: 'act', pick: ['free'], after: 'auto', short: 'Đặt 1 quân không ai đụng được cả hiệp.', desc: 'Đặt 1 quân. Quân đó không thể bị Đột kích, Phá hủy, Hoán đổi hay đẩy đi cho đến hết hiệp.', ask: ['Chọn ô trống để đặt quân được gia cố'] },
  seal: { icon: '⛓️', name: 'Khóa bài', kind: 'act', pick: ['free'], after: 'auto', short: 'Đặt 1 quân, địch không dùng lá lượt tới.', desc: 'Đặt 1 quân. Đối thủ không kích hoạt được lá nào ở lượt kế tiếp, và không dùng được Lá chắn đến hết lượt sau của bạn.', ask: ['Chọn ô trống để đặt quân'] },
  recall: { icon: '♻️', name: 'Hồi bài', kind: 'act', pick: ['free'], after: 'mycard', short: 'Đặt 1 quân, rồi hồi 1 lá đã dùng.', desc: 'Đặt 1 quân. Sau đó hồi lại 1 lần dùng cho một lá khác của bạn đã dùng.', ask: ['Chọn ô trống để đặt quân'], then: 'Chọn lá muốn hồi lượt' },
  strike: { icon: '⚔️', name: 'Đột kích', kind: 'act', hard: true, pick: ['enemy'], short: 'Biến 1 quân địch thành quân mình.', desc: 'Chọn một quân đối thủ. Trả lời đúng thì quân đó đổi sang màu của bạn.', ask: ['Chọn một quân đối thủ để chiếm'] },
  swap: { icon: '🔀', name: 'Hoán đổi', kind: 'act', hard: true, pick: ['mine', 'enemy'], short: 'Đổi chủ 1 quân mình với 1 quân địch.', desc: 'Chọn một quân của mình và một quân đối thủ. Trả lời đúng thì hai quân đổi chủ cho nhau.', ask: ['Chọn một quân của bạn', 'Chọn một quân đối thủ'] },
  move: { icon: '🔄', name: 'Di chuyển', kind: 'act', pick: ['foemove', 'push', 'mymove', 'step'], short: 'Đẩy 1 quân địch, rồi nhích 1 quân mình.', desc: 'Đẩy 1 quân đối thủ sang một ô trống sát bên, rồi chuyển 1 quân của mình sang một ô trống sát bên. Làm xong cả hai mới xét thắng.', ask: ['Chọn quân đối thủ muốn đẩy', 'Đẩy sang ô trống sát bên', 'Chọn quân của bạn muốn chuyển', 'Chuyển sang ô trống sát bên'] },
  trap: { icon: '🪤', name: 'Bẫy', kind: 'act', secret: true, pick: ['free', 'apart'], short: 'Úp 2 bẫy kín, địch chọn trúng mất lượt.', desc: 'Úp 2 bẫy kín vào hai ô trống không sát nhau. Đối thủ chọn trúng thì mất nước đi; mỗi bẫy nổ một lần, còn đến hết hiệp.', ask: ['Chọn ô úp bẫy thứ nhất', 'Chọn ô úp bẫy thứ hai, không sát ô đầu'] },
  seize: { icon: '🕵️', name: 'Tịch thu', kind: 'act', pick: [], after: 'foecard', short: 'Lấy 1 lần dùng của 1 lá địch. Có 3 lần.', desc: 'Không đặt quân. Trả lời đúng thì chọn một lá của đối thủ: lá đó mất 1 lần dùng và đối thủ không dùng được trong lượt tới.', ask: [], then: 'Chọn một lá của đối thủ để tịch thu' },
  shield: { icon: '🛡️', name: 'Lá chắn', kind: 'react', short: 'Đỡ Đột kích, Hoán đổi, Phá hủy. Không tốn lượt.', desc: 'Khi đối thủ dùng Đột kích, Hoán đổi hoặc Phá hủy vào quân bạn, bạn được đưa máy và có 10 giây để quyết định dùng Lá chắn. Không mất lượt.', ask: [] },
  second: { icon: '🔁', name: 'Cơ hội thứ hai', kind: 'react', short: 'Trả lời sai được làm câu khác. Không tốn lượt.', desc: 'Sau khi trả lời sai, máy hỏi bạn có dùng lá này để nhận câu khác không. Không mất lượt.', ask: [] }
};
/* mô tả chi tiết khi bấm vào lá; phần giữa ** ** được tô đậm */
const MORE = {
  double: '**Đặt 2 quân** vào hai ô trống **không sát nhau** (kể cả chéo). Trả lời **2 câu**, mỗi câu đặt 1 quân. Sai câu đầu thì **dừng luôn**; sai câu sau thì **quân đầu vẫn giữ**.',
  destroy: '**Đặt 1 quân**. Trả lời đúng thì **xóa 1 quân đối thủ**, ô đó **thành hố** không ai dùng được. Đặt quân đủ 4 thì **thắng luôn**. Bị **Lá chắn** đỡ thì quân vừa đặt **vẫn giữ**.',
  block: '**Đặt 1 quân**, rồi **khóa 1 ô trống**: đối thủ **không chọn được ô đó trong lượt kế tiếp**.',
  fort: '**Đặt 1 quân** được gia cố **đến hết hiệp**: **không bị** Đột kích, Phá hủy, Hoán đổi hay Di chuyển.',
  seal: '**Đặt 1 quân**. Đối thủ **không kích hoạt được lá nào** ở lượt kế tiếp, và **không dùng được Lá chắn** đến hết lượt sau của bạn.',
  recall: '**Đặt 1 quân**, rồi chọn **1 lá khác đã dùng** để **hồi 1 lần dùng**. Lá được hồi **dùng lại được ngay trong hiệp này**.',
  strike: 'Chọn **1 quân đối thủ**, trả lời đúng thì nó **đổi thành quân bạn**. **Không đặt thêm quân**. Lá chắn đỡ được.',
  swap: 'Chọn **1 quân mình** và **1 quân đối thủ**, trả lời đúng thì hai quân **đổi chủ cho nhau**. **Không đặt thêm quân**. Lá chắn đỡ được.',
  move: '**Đẩy 1 quân đối thủ** sang ô trống sát bên, rồi **chuyển 1 quân mình** sang ô trống sát bên. Làm xong cả hai **mới xét thắng**. **Lá chắn không đỡ được**.',
  trap: '**Úp 2 bẫy kín** vào hai ô trống không sát nhau. Đối thủ chọn trúng thì **mất nước đi**. Mỗi bẫy **nổ 1 lần**, còn đến **hết hiệp**.',
  seize: '**Không đặt quân**. Trả lời đúng thì chọn 1 lá của đối thủ: lá đó **mất 1 lần dùng** và **không dùng được trong lượt tới**. Tịch thu có **3 lần dùng**.',
  shield: 'Lá phản ứng, **không tốn lượt**. Khi đối thủ dùng **Đột kích, Hoán đổi** hoặc **Phá hủy** vào quân bạn, máy được **chuyển cho bạn** và bạn có **10 giây** để quyết định đỡ. Không bấm là **không đỡ**.',
  second: 'Lá phản ứng, **không tốn lượt**. **Trả lời sai** thì máy hỏi bạn có muốn **làm câu khác** không.'
};
Object.keys(MORE).forEach(id => { CARD[id].more = MORE[id]; });
const IDS = ['double', 'destroy', 'block', 'fort', 'seal', 'recall', 'strike', 'swap', 'move', 'trap', 'seize', 'shield', 'second'];
const PRESET = [
  { name: '⚔️ Tấn công', cards: ['strike', 'destroy', 'double', 'seize'] },
  { name: '🛡️ Phòng thủ', cards: ['shield', 'fort', 'trap', 'second'] },
  { name: '🎯 Linh hoạt', cards: ['move', 'block', 'swap', 'recall'] }
];
const maxUses = id => (id === 'seize' ? RULE.seizeUses : RULE.uses);

/* ---------- Hàm thuần trên bàn cờ ---------- */
const DIR = [[0, 1], [1, 0], [1, 1], [1, -1]];
const inb = (r, c) => r >= 0 && c >= 0 && r < N && c < N;
const newBoard = () => Array(N * N).fill(EMPTY);
/* hai ô sát nhau (tính cả chéo) */
const near = (a, b) => a !== b && Math.abs((a / N | 0) - (b / N | 0)) <= 1 && Math.abs(a % N - b % N) <= 1;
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
/* quân đối thủ còn đánh được (không tính quân đã gia cố) */
const foes = (S, t) => cellsOf(S, 1 - t).filter(i => !S.forts.includes(i));

/* ---------- Kho lá: số lần còn lại, lá bị khóa ---------- */
const leftOf = (S, t, id) => (S.left[t][id] === undefined ? maxUses(id) : S.left[t][id]);
const spentNow = (S, t, id) => !!(S.spent && S.spent[t].includes(id));
const hasCard = (S, t, id) => S.decks[t].includes(id) && leftOf(S, t, id) > 0 && !spentNow(S, t, id);
const barred = (S, t, id) => S.bans.some(b => b.t === t && (b.id === '*' || b.id === id));
/* bài úp đánh số: các lá còn dùng được thì úp, hết lượt thì ngửa */
const faceDown = (S, t) => S.decks[t].filter(id => leftOf(S, t, id) > 0);

/* ---------- Chọn mục tiêu ---------- */
/* danh sách thô cho ô thứ chosen.length của lá id */
function rawTargets(S, t, id, chosen) {
  const what = CARD[id].pick[chosen.length], free = freeFor(S, t);
  if (what === 'free') return free.filter(i => !chosen.includes(i));
  if (what === 'apart') return free.filter(i => chosen.every(c => c !== i && !near(c, i)));
  if (what === 'enemy') return foes(S, t).filter(i => !chosen.includes(i));
  if (what === 'mine') return cellsOf(S, t).filter(i => !chosen.includes(i));
  if (what === 'foemove') return foes(S, t).filter(i => free.some(f => near(i, f)));
  if (what === 'push') return free.filter(i => near(chosen[0], i));
  /* sau khi đẩy: ô cũ của quân đối thủ trống ra, ô mới thì đã có quân */
  const open = free.filter(i => i !== chosen[1]).concat(chosen[0]);
  if (what === 'mymove') return cellsOf(S, t).filter(i => open.some(f => near(i, f)));
  return open.filter(i => near(chosen[2], i));
}
/* còn chọn nốt được cho đủ không */
function completable(S, t, id, chosen) { return chosen.length >= CARD[id].pick.length || rawTargets(S, t, id, chosen).some(x => completable(S, t, id, chosen.concat(x))); }
/* những ô bấm được ở bước này (bỏ các ô dẫn vào ngõ cụt) */
const pickTargets = (S, t, id, chosen) => rawTargets(S, t, id, chosen || []).filter(x => completable(S, t, id, (chosen || []).concat(x)));
/* mục tiêu của hiệu ứng làm sau câu hỏi: ô trên bàn, hoặc mã lá bài */
function effectTargets(S, t, id) {
  const k = CARD[id].after;
  if (k === 'enemy') return foes(S, t);
  if (k === 'free') return freeFor(S, t);
  /* hiệp 3 không còn hiệp sau: chỉ đáng hồi lá đã dùng trong hiệp này hoặc đã hết lượt */
  if (k === 'mycard') return S.decks[t].filter(c => c !== id && (spentNow(S, t, c) || (leftOf(S, t, c) < maxUses(c) && (S.round < RULE.rounds || !leftOf(S, t, c)))));
  if (k === 'foecard') return S.decks[1 - t].filter(c => leftOf(S, 1 - t, c) > 0);
  return [];
}
/* lá chủ động bấm được lúc này: còn lượt, không bị khóa và có đủ mục tiêu */
function canPlay(S, t, id) {
  const c = CARD[id]; if (!hasCard(S, t, id) || c.kind !== 'act' || barred(S, t, id)) return false;
  if (!completable(S, t, id, [])) return false;
  if (c.after === 'enemy' || c.after === 'mycard' || c.after === 'foecard') return effectTargets(S, t, id).length > 0;
  if (c.after === 'free') return freeFor(S, t).length > 1;
  return true;
}
function validAction(S, t, a) {
  if (!a) return false;
  if (a.type === 'cell') return S.places[t] > 0 && freeFor(S, t).includes(a.cell);
  if (a.type === 'pass') return !S.places[t]; /* hết lượt đặt, không muốn dùng lá */
  if (a.type !== 'card' || !canPlay(S, t, a.card)) return false;
  const p = CARD[a.card].pick, g = a.targets || [];
  return g.length === p.length && g.every((x, i) => pickTargets(S, t, a.card, g.slice(0, i)).includes(x));
}
const validDeck = d => Array.isArray(d) && d.length === RULE.deck && new Set(d).size === RULE.deck && d.every(x => CARD[x]);

/* trước hiệp 2: đổi tối đa 1 lá. Trước hiệp 3: đổi tối đa 2 lá HOẶC hồi 1 lượt cho tối đa 2 lá.
   change = { swap: [[lá cũ, lá mới], ...] } | { restore: [lá, ...] } | null */
const swapLimit = r => (r === 2 ? 1 : 2);
function applyChange(S, t, r, change) {
  if (!change) return false;
  const swap = change.swap || [], restore = change.restore || [];
  if (swap.length && restore.length) throw new Error('Chỉ được đổi lá hoặc hồi lượt, không cả hai');
  if (swap.length > swapLimit(r)) throw new Error('Đổi quá số lá cho phép');
  if (restore.length && (r < 3 || restore.length > 2 || new Set(restore).size !== restore.length)) throw new Error('Hồi lượt không hợp lệ');
  const deck = S.decks[t].slice();
  for (const [from, to] of swap) { const i = deck.indexOf(from); if (i < 0 || !CARD[to] || S.decks[t].includes(to)) throw new Error('Đổi lá không hợp lệ'); deck[i] = to; }
  if (!validDeck(deck)) throw new Error('Đổi lá không hợp lệ');
  S.decks[t] = deck; /* lá mới nằm đúng số của lá cũ; lá đã từng giữ thì giữ nguyên số lượt còn lại */
  for (const id of restore) { if (!deck.includes(id)) throw new Error('Không có lá để hồi'); S.left[t][id] = Math.min(maxUses(id), leftOf(S, t, id) + 1); }
  return !!(swap.length || restore.length);
}

NS.TAC = { N, EMPTY, HOLE, RULE, CARD, IDS, PRESET, maxUses, near, newBoard, runs, longest, lineOf, count, isFull, judge, freeFor, leftOf, spentNow, hasCard, barred, faceDown, pickTargets, effectTargets, canPlay, validAction, validDeck, swapLimit, applyChange };

/* ---------- Chạy cả trận ----------
   ui cần có: draft() -> [4 lá, 4 lá] · chooseAction(t,S) -> {type:'cell',cell} | {type:'card',card,targets} | null (hết giờ)
   chooseEffect(t,lá,S,danhSách) -> một ô / một mã lá trong danh sách, hoặc null
   ask(t,{hard,card,step}) -> true/false · askShield(t,card,cell) · askSecond(t) -> true/false · askBoth(k) -> [bool,bool]
   timeUp() -> hết 4 phút chưa. Tùy chọn: changeCards(t,hiệp,S), roundStart, turnStart, endTurn(t), event(loại, dữ liệu, S), roundEnd, updated, dead()
   o.numbered (bài úp đánh số): askShield / askSecond trả về LÁ được chọn (hoặc null) thay vì true/false. */
NS.tacticsRun = async function (ui, o) {
  o = o || {}; const rnd = o.rnd || NS.rand, call = async (f, ...a) => (ui[f] ? ui[f](...a) : undefined), dead = () => !!(ui.dead && ui.dead());
  const S = { board: newBoard(), traps: [], locks: [], forts: [], bans: [], decks: [[], []], left: [{}, {}], spent: [[], []], places: [0, 0], right: [0, 0], wins: [0, 0], round: 0, turnNo: 0, first: 0, log: [], results: [] };
  S.decks = await ui.draft(); if (dead()) return null;
  if (!validDeck(S.decks[0]) || !validDeck(S.decks[1])) throw new Error('Mỗi bạn phải có đúng 4 lá khác nhau');
  const ev = async (k, d) => { S.log.push(Object.assign({ k, round: S.round, turn: S.turnNo }, d)); await call('event', k, d || {}, S); };
  const upd = () => call('updated', S);
  const spend = (t, id) => { if (!hasCard(S, t, id)) throw new Error('Lá ' + id + ' không còn lượt'); S.left[t][id] = leftOf(S, t, id) - 1; S.spent[t].push(id); };
  /* hỏi dùng lá phản ứng (Lá chắn, Cơ hội thứ hai). Bài úp: còn lá úp là vẫn hỏi, để câu hỏi không làm lộ mình có lá đó hay không;
     chọn nhầm lá khác thì không đỡ được, lá không mất lượt. */
  async function react(t, id, ask) {
    if (S.bans.some(b => b.t === t && b.id === '*')) return false;
    if (o.numbered ? !faceDown(S, t).length : !hasCard(S, t, id) || barred(S, t, id)) return false;
    const pick = await ask(); if (dead() || !pick) return false;
    if (!o.numbered) return true;
    if (pick !== id || !hasCard(S, t, id) || barred(S, t, id)) { await ev('flip', { t, want: id }); return false; }
    return true;
  }

  /* hỏi một câu; sai thì được hỏi dùng Cơ hội thứ hai */
  async function question(t, q) {
    let ok = !!(await ui.ask(t, q)); if (dead()) return false;
    if (!ok) {
      const use = await react(t, 'second', () => ui.askSecond(t, S)); if (dead()) return false;
      if (use) { spend(t, 'second'); await upd(); await ev('second', { t }); ok = !!(await ui.ask(t, Object.assign({}, q, { again: true }))); }
    }
    if (ok && !dead()) { S.right[t]++; await upd(); }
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
  /* đỡ đòn: true = đòn bị chặn */
  async function shielded(t, id, cell) {
    const foe = 1 - t, use = await react(foe, 'shield', () => ui.askShield(foe, id, cell, S)); if (dead()) return true;
    if (use) { spend(foe, 'shield'); await upd(); await ev('shield', { t: foe, cell, card: id }); }
    return use;
  }
  /* hiệu ứng làm sau khi đã đặt quân (hoặc của lá Tịch thu) */
  async function effect(t, id, cell) {
    const foe = 1 - t, k = CARD[id].after;
    if (id === 'fort') { S.forts.push(cell); await ev('fort', { t, cell }); return; }
    if (id === 'seal') { S.bans.push({ t: foe, id: '*', end: foe, born: S.turnNo }, { t: foe, id: 'shield', end: t, born: S.turnNo }); await ev('seal', { t }); return; }
    const list = effectTargets(S, t, id); if (!list.length) return;
    const x = await ui.chooseEffect(t, id, S, list); if (dead() || x === null || x === undefined) return;
    if (!list.includes(x)) throw new Error('Mục tiêu hiệu ứng không hợp lệ: ' + x);
    if (k === 'enemy') { if (await shielded(t, id, x) || dead()) return; S.board[x] = HOLE; await ev('destroy', { t, cell: x }); }
    else if (k === 'free') { S.locks.push({ cell: x, by: t, foe }); await ev('block', { t, cell: x }); }
    else if (k === 'mycard') { S.left[t][x] = Math.min(maxUses(x), leftOf(S, t, x) + 1); S.spent[t] = S.spent[t].filter(c => c !== x); /* lá được hồi dùng lại được ngay trong hiệp này */ await ev('recall', { t, card: x }); }
    else { S.left[foe][x] = leftOf(S, foe, x) - 1; S.bans.push({ t: foe, id: x, end: x === 'shield' ? t : foe, born: S.turnNo }); await ev('seize', { t, card: x }); }
  }

  async function doTurn(t) {
    const foe = 1 - t; S.turnNo++;
    if ((!S.places[t] || !freeFor(S, t).length) && !S.decks[t].some(id => canPlay(S, t, id))) { await ev('stuck', { t }); return 'stuck'; }
    await call('turnStart', t, S); if (dead()) return;
    const a = await ui.chooseAction(t, S); if (dead()) return;
    if (a && !validAction(S, t, a)) throw new Error('Nước đi không hợp lệ: ' + JSON.stringify(a));
    if ((!a || a.type === 'cell') && S.places[t] > 0) { S.places[t]--; await upd(); } /* đặt thường (hoặc để hết giờ) tốn 1 lượt đặt */
    if (!a) { await ev('timeout', { t }); return; }
    if (a.type === 'pass') { await ev('pass', { t }); return; }
    if (a.type === 'cell') {
      if (await trapCheck(t, [a.cell])) return;
      if (await question(t, { hard: false, card: null, cell: a.cell })) await place(t, a.cell); else if (!dead()) await ev('miss', { t });
      return;
    }
    const id = a.card, c = CARD[id], g = a.targets;
    spend(t, id); await upd(); await ev('card', { t, card: id, targets: c.secret ? null : g }); if (dead()) return;
    const landing = id === 'move' ? [g[3]] : g.filter((x, i) => c.pick[i] === 'free' || c.pick[i] === 'apart');
    if (await trapCheck(t, landing)) return;
    if (id === 'double') {
      const ok1 = await question(t, { hard: false, card: id, step: 1, cell: g[0] }); if (dead()) return;
      if (ok1) { await place(t, g[0]); if (lineOf(S.board, t)) return; } else { await ev('miss', { t }); if (RULE.doubleStopOnFirstWrong) return; }
      const ok2 = await question(t, { hard: false, card: id, step: 2, cell: g[1] }); if (dead()) return;
      if (ok2) await place(t, g[1]); else await ev('miss', { t });
      return;
    }
    const cell = c.secret || !g.length ? null : g[g.length - 1];
    if (!(await question(t, { hard: !!c.hard, card: id, cell }))) { if (!dead()) await ev('miss', { t }); return; }
    if (c.after) {
      if (c.pick.length) { await place(t, g[0]); if (dead() || lineOf(S.board, t)) return; } /* đặt quân trước; đủ 4 là thắng luôn */
      await effect(t, id, g[0]); if (dead()) return;
    } else if (id === 'strike') {
      if (await shielded(t, id, g[0])) return; S.board[g[0]] = t; await ev('strike', { t, cell: g[0] });
    } else if (id === 'swap') {
      if (await shielded(t, id, g[1])) return; S.board[g[0]] = foe; S.board[g[1]] = t; await ev('swap', { t, from: g[0], cell: g[1] });
    } else if (id === 'move') {
      S.board[g[0]] = EMPTY; S.board[g[1]] = foe; S.board[g[2]] = EMPTY; S.board[g[3]] = t;
      await ev('move', { t, moves: [{ team: foe, from: g[0], cell: g[1] }, { team: t, from: g[2], cell: g[3] }] });
    } else if (id === 'trap') {
      g.forEach(x => S.traps.push({ cell: x, owner: t })); await ev('trapset', { t });
    }
    await upd();
  }
  /* hết lượt của đội t: phong tỏa nhắm vào t mở ra, các lệnh khóa bài đến hạn được gỡ */
  async function afterTurn(t) {
    S.locks = S.locks.filter(k => k.foe !== t);
    S.bans = S.bans.filter(b => !(b.end === t && S.turnNo > b.born));
    await upd();
  }
  async function duel() {
    for (let k = 1; ; k++) { const r = await ui.askBoth(k, S); if (dead()) return -1; await ev('duel', { k, r }); [0, 1].forEach(t => { if (r[t]) S.right[t]++; }); await upd(); if (!!r[0] !== !!r[1]) return r[0] ? 0 : 1; }
  }

  S.first = rnd() < 0.5 ? 0 : 1;
  for (S.round = 1; S.round <= RULE.rounds; S.round++) {
    S.board = newBoard(); S.traps = []; S.locks = []; S.forts = []; S.bans = []; S.spent = [[], []]; S.turnNo = 0; S.places = [o.places || RULE.places, o.places || RULE.places];
    if (S.round > 1) for (const p of [0, 1]) {
      const change = await call('changeCards', p, S.round, S); if (dead()) return null;
      if (applyChange(S, p, S.round, change)) await ev('changed', { t: p });
    }
    let t = (S.first + S.round - 1) % 2, res = null;
    await call('roundStart', S.round, t, S); if (dead()) return null; await upd();
    while (!res) {
      const did = await doTurn(t); if (dead()) return null;
      for (const p of [t, 1 - t]) { const L = lineOf(S.board, p); if (L) { res = { winner: p, by: 'line', cells: L, count: [count(S.board, 0), count(S.board, 1)], chain: [longest(S.board, 0), longest(S.board, 1)] }; break; } }
      if (res) break;
      await afterTurn(t); if (dead()) return null;
      const full = isFull(S.board), up = !!ui.timeUp();
      if (full || up || (!S.places[0] && !S.places[1])) { res = judge(S.board); res.end = full ? 'full' : up ? 'time' : 'turns';if (res.winner < 0) { await call('duelStart', res, S); if (dead()) return null; res.winner = await duel(); if (dead()) return null; } break; }
      /* người vừa đi bấm "Kết thúc lượt" mới sang bạn kia (bị bỏ lượt vì hết nước thì khỏi bấm) */
      if (did !== 'stuck') { await call('endTurn', t, S); if (dead()) return null; }
      t = 1 - t;
    }

    S.wins[res.winner]++; S.results.push(res); await call('roundEnd', S.round, res, S); if (dead()) return null;
  }
  S.round = RULE.rounds;
  /* tổng điểm quyết định người thắng trận; bằng điểm thì ai thắng nhiều hiệp hơn (3 hiệp nên luôn phân được) */
  const points = [0, 1].map(t => S.right[t] + RULE.winPts * S.wins[t]);
  const winner = points[0] !== points[1] ? (points[0] > points[1] ? 0 : 1) : (S.wins[0] > S.wins[1] ? 0 : 1);
  return { winner, points, right: S.right.slice(), wins: S.wins.slice(), results: S.results, S };
};
})();
