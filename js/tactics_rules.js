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
  boxBad: 1 / 3,            /* xác suất một ô "?" ra hiệu ứng xấu (mỗi bạn nhiều nhất 1 ô xấu trong 2 ô mình đặt) */
  doubleStopOnFirstWrong: true, /* Nước đôi: sai câu đầu thì dừng luôn */
  minPool: 6, banPool: 11,  /* ít nhất bao nhiêu lá được bật; bao nhiêu thì mới cấm – chọn được */
  raceN: 10                 /* hết trận mà bằng điểm: số câu đấu nhanh */
};
/* kind: act = lá chủ động · react = lá phản ứng · hard = dùng câu khó · secret = chọn ô kín
   pick = những ô phải chọn TRƯỚC câu hỏi · after = hiệu ứng làm SAU khi đã đặt quân ('enemy' | 'free' | 'mycard' | 'foecard' | 'auto') */
const CARD = {
  double: { icon: '✌️', name: 'Nước đôi', kind: 'act', pick: ['free', 'apart'], short: 'Đặt 2 quân cách nhau, trả lời 2 câu.', desc: 'Đặt 2 quân ở hai ô trống không sát nhau (kể cả chéo), mỗi quân trả lời một câu. Sai câu thứ hai thì quân đầu vẫn giữ.', ask: ['Chọn ô trống thứ nhất', 'Chọn ô thứ hai, không sát ô đầu'] },
  destroy: { icon: '💥', name: 'Phá hủy', kind: 'act', hard: true, pick: ['free'], after: 'enemy', short: 'Đặt 1 quân, rồi xóa 1 quân địch.', desc: 'Đặt 1 quân. Trả lời đúng thì chọn một quân đối thủ để xóa; ô đó thành hố, không ai dùng được nữa.', ask: ['Chọn ô trống để đặt quân'], then: 'Chọn một quân đối thủ để phá' },
  block: { icon: '⛔', name: 'Phong tỏa', kind: 'act', pick: ['free'], after: 'free', short: 'Đặt 1 quân, rồi khóa 1 ô của địch 1 lượt.', desc: 'Đặt 1 quân. Sau đó khóa một ô trống: đối thủ không được chọn ô đó trong lượt kế tiếp.', ask: ['Chọn ô trống để đặt quân'], then: 'Chọn ô trống để khóa' },
  fort: { icon: '🏰', name: 'Gia cố', kind: 'act', pick: ['fortcell'], after: 'auto', short: 'Bảo vệ 1 quân cũ hoặc mới đến hết hiệp.', desc: 'Chọn quân đã đặt của bạn: gia cố quân đó rồi đặt thêm 1 quân ở ô khác. Chọn ô trống: đặt quân và gia cố luôn. Quân gia cố không thể bị Đột kích, Phá hủy, Hoán đổi hay dời đi (kể cả bạn) cho đến hết hiệp.', ask: ['Chọn quân của bạn để gia cố, hoặc ô trống để đặt', 'Chọn ô trống để đặt thêm quân'] },
  seal: { icon: '⛓️', name: 'Khóa bài', kind: 'act', pick: ['free'], after: 'auto', short: 'Đặt 1 quân, địch không dùng lá lượt tới.', desc: 'Đặt 1 quân. Đối thủ không kích hoạt được lá nào ở lượt kế tiếp, và không dùng được Lá chắn đến hết lượt sau của bạn.', ask: ['Chọn ô trống để đặt quân'] },
  recall: { icon: '♻️', name: 'Hồi bài', kind: 'act', pick: ['free'], after: 'mycard', short: 'Đặt 1 quân, rồi hồi 1 lá đã dùng.', desc: 'Đặt 1 quân. Sau đó hồi lại 1 lần dùng cho một lá khác của bạn đã dùng.', ask: ['Chọn ô trống để đặt quân'], then: 'Chọn lá muốn hồi lượt' },
  strike: { icon: '⚔️', name: 'Đột kích', kind: 'act', hard: true, pick: ['enemy'], short: 'Biến 1 quân địch thành quân mình.', desc: 'Chọn một quân đối thủ. Trả lời đúng thì quân đó đổi sang màu của bạn.', ask: ['Chọn một quân đối thủ để chiếm'] },
  swap: { icon: '🔀', name: 'Hoán đổi', kind: 'act', hard: true, pick: ['mine', 'enemy'], short: 'Đổi chủ 1 quân mình với 1 quân địch.', desc: 'Chọn một quân của mình và một quân đối thủ. Trả lời đúng thì hai quân đổi chủ cho nhau.', ask: ['Chọn một quân của bạn', 'Chọn một quân đối thủ'] },
  move: { icon: '🔄', name: 'Di chuyển', kind: 'act', pick: ['foemove', 'push', 'mymove', 'step'], short: 'Đẩy 1 quân địch, rồi nhích 1 quân mình.', desc: 'Đẩy 1 quân đối thủ sang một ô trống sát bên, rồi chuyển 1 quân của mình sang một ô trống sát bên. Làm xong cả hai mới xét thắng.', ask: ['Chọn quân đối thủ muốn đẩy', 'Đẩy sang ô trống sát bên', 'Chọn quân của bạn muốn chuyển', 'Chuyển sang ô trống sát bên'] },
  trap: { icon: '🪤', name: 'Bẫy', kind: 'act', secret: true, pick: ['free', 'apart'], short: 'Úp 2 bẫy kín, địch chọn trúng mất lượt.', desc: 'Úp 2 bẫy kín vào hai ô trống không sát nhau. Đối thủ chọn trúng thì mất nước đi; mỗi bẫy nổ một lần, còn đến hết hiệp.', ask: ['Chọn ô úp bẫy thứ nhất', 'Chọn ô úp bẫy thứ hai, không sát ô đầu'] },
  seize: { icon: '🕵️', name: 'Tịch thu', kind: 'act', pick: [], after: 'foecard', short: 'Đối thủ đưa 2 lá, bạn lấy 1 lượt. 3 lần (hiệp 5: 1).', desc: 'Không đặt quân. Trả lời đúng thì đối thủ đưa ra 2 lá, bạn chọn 1 lá trong đó để lấy 1 lượt dùng.', ask: [], then: 'Chọn một lá của đối thủ để tịch thu' },
  shield: { icon: '🛡️', name: 'Lá chắn', kind: 'react', short: 'Đỡ Đột kích, Hoán đổi, Phá hủy. Không tốn lượt.', desc: 'Khi đối thủ dùng Đột kích, Hoán đổi hoặc Phá hủy vào quân bạn, bạn được hỏi và có vài giây để quyết định dùng Lá chắn. Không mất lượt.', ask: [] },
  second: { icon: '🔁', name: 'Cơ hội thứ hai', kind: 'react', short: 'Trả lời sai được làm câu khác. Không tốn lượt.', desc: 'Sau khi trả lời sai, máy hỏi bạn có dùng lá này để nhận câu khác không. Không mất lượt.', ask: [] },
  counter: { icon: '🪞', name: 'Phản đòn', kind: 'react', short: 'Đỡ Đột kích, Phá hủy, địch mất 1 quân.', desc: 'Khi đối thủ dùng Đột kích hoặc Phá hủy vào quân bạn: quân bạn được giữ, đối thủ phải bỏ 1 quân do họ tự chọn. Không đỡ được Hoán đổi.', ask: [], then: 'Chọn 1 quân của BẠN phải bỏ (Phản đòn)' },
  mystery: { icon: '🎲', name: 'Ô bí mật', kind: 'act', pick: ['free'], after: 'box', short: 'Hết bài chặn? Thử vận may!', desc: 'Biến 1 ô trống thành ô "?" và đặt quân vào ngay. Trả lời đúng câu khó thì quay hiệu ứng, có thể tốt hoặc xấu.', ask: ['Chọn ô trống để thử vận may'] }
};
/* hiệu ứng của ô "?" (hiệp 4 và lá Ô bí mật). then: câu nhắc khi phải chọn mục tiêu */
const BOXFX = {
  recall: { icon: '♻️', name: 'Hồi lá', good: true, text: 'Hồi 1 lượt cho một lá đã dùng.', then: 'Chọn lá muốn hồi lượt' },
  armor: { icon: '🏰', name: 'Giáp', good: true, text: 'Quân vừa đặt được gia cố đến hết hiệp.' },
  extra: { icon: '🎁', name: 'Thêm quân', good: true, text: 'Đặt thêm 1 quân (không sát quân vừa đặt, không tạo thành 4).', then: 'Chọn ô đặt quân được tặng' },
  blast: { icon: '💥', name: 'Phá', good: true, text: 'Phá 1 quân đối thủ.', then: 'Chọn một quân đối thủ để phá' },
  freeze: { icon: '🧊', name: 'Đóng băng', good: true, text: 'Lượt kế đối thủ không dùng được lá chủ động.' },
  boom: { icon: '💣', name: 'Nổ', good: false, text: 'Mất quân vừa đặt (Giáp đỡ được).' },
  stuck: { icon: '⛓️', name: 'Kẹt tay', good: false, text: 'Lượt kế bạn không dùng được lá chủ động.' }
};
/* mô tả chi tiết khi bấm vào lá; phần giữa ** ** được tô đậm */
const MORE = {
  double: '**Đặt 2 quân** vào hai ô trống **không sát nhau** (kể cả chéo). Trả lời **2 câu**, mỗi câu đặt 1 quân. Sai câu đầu thì **dừng luôn**; sai câu sau thì **quân đầu vẫn giữ**.',
  destroy: '**Đặt 1 quân**. Trả lời đúng thì **xóa 1 quân đối thủ**, ô đó **thành hố** không ai dùng được. Đặt quân đủ 4 thì **thắng luôn**. Bị **Lá chắn** đỡ thì quân vừa đặt **vẫn giữ**.',
  block: '**Đặt 1 quân**, rồi **khóa 1 ô trống**: đối thủ **không chọn được ô đó trong lượt kế tiếp**.',
  fort: 'Chọn **quân đã đặt**: gia cố quân đó rồi **đặt thêm 1 quân**. Chọn **ô trống**: đặt và gia cố luôn. Quân gia cố **không ai** đánh, đổi hay dời được (**kể cả bạn**) đến hết hiệp.',
  seal: '**Đặt 1 quân**. Đối thủ **không kích hoạt được lá nào** ở lượt kế tiếp, và **không dùng được Lá chắn** đến hết lượt sau của bạn.',
  recall: '**Đặt 1 quân**, rồi chọn **1 lá khác đã dùng** để **hồi 1 lần dùng**. Lá được hồi **dùng lại được ngay trong hiệp này**.',
  strike: 'Chọn **1 quân đối thủ**, trả lời đúng thì nó **đổi thành quân bạn**. **Không đặt thêm quân**. Lá chắn đỡ được.',
  swap: 'Chọn **1 quân mình** và **1 quân đối thủ**, trả lời đúng thì hai quân **đổi chủ cho nhau**. **Không đặt thêm quân**. Lá chắn đỡ được.',
  move: '**Đẩy 1 quân đối thủ** sang ô trống sát bên, rồi **chuyển 1 quân mình** sang ô trống sát bên. Làm xong cả hai **mới xét thắng**. **Lá chắn không đỡ được**.',
  trap: '**Úp 2 bẫy kín** vào hai ô trống không sát nhau. Đối thủ chọn trúng thì **mất nước đi**. Mỗi bẫy **nổ 1 lần**, còn đến **hết hiệp**.',
  counter: 'Lá phản ứng, **không tốn lượt**. Khi đối thủ dùng **Đột kích** hoặc **Phá hủy** vào quân bạn: **quân bạn được giữ**, đối thủ phải **bỏ 1 quân do họ tự chọn**. **Không đỡ được Hoán đổi**.',
  mystery: 'Chỉ có ở **hiệp 5**, dùng **1 lần**. Biến 1 ô trống thành **ô "?"** và đặt quân vào ngay (**câu khó**, tốn 1 lượt đặt). Đúng thì quay hiệu ứng, **có thể xấu**. **Không gì khóa, chặn hay tịch thu được** lá này.',
  seize: '**Không đặt quân**. Trả lời đúng thì đối thủ **tự đưa ra 2 lá** còn lượt, bạn **chọn 1 trong 2**: lá đó **mất 1 lần dùng** và **không dùng được trong lượt tới**. Tịch thu có **3 lần dùng** (hiệp 5: chỉ **1 lần**, 2 nếu là lá "át").',
  shield: 'Lá phản ứng, **không tốn lượt**. Khi đối thủ dùng **Đột kích, Hoán đổi** hoặc **Phá hủy** vào quân bạn, máy **hỏi bạn** và bạn có **vài giây** để quyết định đỡ. Không bấm là **không đỡ**.',
  second: 'Lá phản ứng, **không tốn lượt**. **Trả lời sai** thì máy hỏi bạn có muốn **làm câu khác** không.'
};
Object.keys(MORE).forEach(id => { CARD[id].more = MORE[id]; });
/* 14 lá chọn được; lá 'mystery' chỉ được tặng ở hiệp 5 nên không nằm trong danh sách */
const IDS = ['double', 'destroy', 'block', 'fort', 'seal', 'recall', 'strike', 'swap', 'move', 'trap', 'seize', 'shield', 'second', 'counter'];
/* chia nhóm để dễ chọn bài */
const GROUPS = [
  { key: 'place', name: '🧱 Đặt quân', cards: ['double', 'destroy', 'block', 'fort', 'seal', 'recall'] },
  { key: 'react', name: '🛡️ Phản ứng', cards: ['shield', 'counter', 'second'] },
  { key: 'attack', name: '⚔️ Đánh và dời quân', cards: ['strike', 'swap', 'move'] },
  { key: 'trick', name: '🪤 Bẫy và phá bài', cards: ['trap', 'seize'] }
];
const PRESET = [
  { name: '⚔️ Tấn công', cards: ['strike', 'destroy', 'double', 'seize'] },
  { name: '🛡️ Phòng thủ', cards: ['shield', 'fort', 'trap', 'second'] },
  { name: '🎯 Linh hoạt', cards: ['move', 'block', 'swap', 'recall'] }
];
const maxUses = id => (id === 'mystery' ? 1 : id === 'seize' ? RULE.seizeUses : RULE.uses);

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
/* hết giờ hoặc kín bàn: hơn quân -> chuỗi dài hơn -> -1 (hiệp hòa) */
function judge(b) {
  const q = [count(b, 0), count(b, 1)], l = [longest(b, 0), longest(b, 1)];
  if (q[0] !== q[1]) return { winner: q[0] > q[1] ? 0 : 1, by: 'count', count: q, chain: l };
  if (l[0] !== l[1]) return { winner: l[0] > l[1] ? 0 : 1, by: 'chain', count: q, chain: l };
  return { winner: -1, by: 'draw', count: q, chain: l };
}
/* ô trống đội t được chọn (trừ ô đang bị đối thủ phong tỏa). Bẫy KHÔNG lộ ở đây. */
const freeFor = (S, t) => S.board.map((v, i) => (v === EMPTY && !S.locks.some(k => k.cell === i && k.foe === t) ? i : -1)).filter(i => i >= 0);
const isBox = (S, i) => !!(S.boxes && S.boxes.some(b => b.cell === i));
/* lượt đầu của mỗi bạn trong hiệp chưa được đặt quân vào ô "?" */
const firstTurn = (S, t) => !!(S.turns && S.turns[t] <= 1);
/* ô đội t đặt quân được lúc này */
const placeFor = (S, t) => (firstTurn(S, t) ? freeFor(S, t).filter(i => !isBox(S, i)) : freeFor(S, t));
const cellsOf = (S, v) => S.board.map((x, i) => (x === v ? i : -1)).filter(i => i >= 0);
/* quân đối thủ còn đánh được (không tính quân đã gia cố) */
const foes = (S, t) => cellsOf(S, 1 - t).filter(i => !S.forts.includes(i));

/* ---------- Kho lá: số lần còn lại, lá bị khóa ---------- */
/* hiệp 5: mọi lá 1 lượt, lá "át" 2 lượt và dùng được cả 2 lần trong hiệp */
const isAce = (S, t, id) => !!(S.final && S.ace && S.ace[t] === id);
const capOf = (S, t, id) => (S.final ? (isAce(S, t, id) ? 2 : 1) : maxUses(id));
const leftOf = (S, t, id) => (S.left[t][id] === undefined ? capOf(S, t, id) : S.left[t][id]);
const spentNow = (S, t, id) => !!(S.spent && S.spent[t].filter(c => c === id).length >= (isAce(S, t, id) ? 2 : 1));
/* lá đang cầm: 4 lá (hiệp 5: 3 lá) cộng lá được tặng */
const handOf = (S, t) => S.decks[t].concat((S.extra && S.extra[t]) || []);
const hasCard = (S, t, id) => handOf(S, t).includes(id) && leftOf(S, t, id) > 0 && !spentNow(S, t, id);
/* id '*' khóa mọi lá, 'active' chỉ khóa lá chủ động. Lá Ô bí mật không gì khóa được */
const barred = (S, t, id) => id !== 'mystery' && S.bans.some(b => b.t === t && (b.id === '*' || b.id === id || (b.id === 'active' && CARD[id].kind === 'act')));
/* bài úp đánh số: các lá còn dùng được thì úp, hết lượt thì ngửa */
const faceDown = (S, t) => S.decks[t].filter(id => leftOf(S, t, id) > 0);

/* ---------- Chọn mục tiêu ---------- */
/* các bước chọn ô của lá. Gia cố: chọn quân cũ của mình thì phải chọn thêm ô để đặt quân mới */
const picks = (S, t, id, chosen) => (id === 'fort' && chosen && chosen.length && S.board[chosen[0]] === t ? ['fortcell', 'free'] : CARD[id].pick);
/* danh sách thô cho ô thứ chosen.length của lá id */
function rawTargets(S, t, id, chosen) {
  const what = picks(S, t, id, chosen)[chosen.length], free = freeFor(S, t);
  /* bẫy không đặt quân nên úp được lên ô "?" ngay cả ở lượt đầu */
  const spots = CARD[id].secret ? free : placeFor(S, t);
  if (id === 'mystery') return spots.filter(i => !isBox(S, i));
  if (what === 'free') return spots.filter(i => !chosen.includes(i));
  if (what === 'fortcell') return spots.concat(cellsOf(S, t).filter(i => !S.forts.includes(i)));
  if (what === 'apart') return spots.filter(i => chosen.every(c => c !== i && !near(c, i)));
  if (what === 'enemy') return foes(S, t).filter(i => !chosen.includes(i));
  if (what === 'mine') return cellsOf(S, t).filter(i => !chosen.includes(i) && !S.forts.includes(i)); /* quân gia cố thì cả chủ cũng không đổi hay dời */
  /* Di chuyển: quân không được đẩy hay nhích vào ô "?" */
  const plain = free.filter(i => !isBox(S, i));
  if (what === 'foemove') return foes(S, t).filter(i => plain.some(f => near(i, f)));
  if (what === 'push') return plain.filter(i => near(chosen[0], i));
  /* sau khi đẩy: ô cũ của quân đối thủ trống ra, ô mới thì đã có quân */
  const open = plain.filter(i => i !== chosen[1]).concat(chosen[0]);
  if (what === 'mymove') return cellsOf(S, t).filter(i => !S.forts.includes(i) && open.some(f => near(i, f)));
  return open.filter(i => near(chosen[2], i));
}
/* còn chọn nốt được cho đủ không */
function completable(S, t, id, chosen) { return chosen.length >= picks(S, t, id, chosen).length || rawTargets(S, t, id, chosen).some(x => completable(S, t, id, chosen.concat(x))); }
/* những ô bấm được ở bước này (bỏ các ô dẫn vào ngõ cụt) */
const pickTargets = (S, t, id, chosen) => rawTargets(S, t, id, chosen || []).filter(x => completable(S, t, id, (chosen || []).concat(x)));
/* mục tiêu của hiệu ứng làm sau câu hỏi: ô trên bàn, hoặc mã lá bài */
function effectTargets(S, t, id) {
  const k = CARD[id].after;
  if (k === 'enemy') return foes(S, t);
  if (k === 'free') return freeFor(S, t);
  /* hiệp cuối: chỉ đáng hồi lá đã dùng trong hiệp này hoặc đã hết lượt. Lá Ô bí mật không hồi được */
  if (k === 'mycard') return S.decks[t].filter(c => c !== id && (spentNow(S, t, c) || (leftOf(S, t, c) < capOf(S, t, c) && (S.round < (S.rounds || RULE.rounds) || !leftOf(S, t, c)))));
  if (k === 'foecard') return S.decks[1 - t].filter(c => leftOf(S, 1 - t, c) > 0);
  return [];
}
/* lá chủ động bấm được lúc này: còn lượt, không bị khóa và có đủ mục tiêu */
function canPlay(S, t, id) {
  const c = CARD[id]; if (!hasCard(S, t, id) || c.kind !== 'act' || barred(S, t, id)) return false;
  if (id === 'mystery' && S.places && !S.places[t]) return false; /* đặt quân ngay nên tốn 1 lượt đặt */
  if (!completable(S, t, id, [])) return false;
  if (c.after === 'enemy' || c.after === 'mycard' || c.after === 'foecard') return effectTargets(S, t, id).length > 0;
  if (c.after === 'free') return freeFor(S, t).length > 1;
  return true;
}
function validAction(S, t, a) {
  if (!a) return false;
  if (a.type === 'cell') return S.places[t] > 0 && placeFor(S, t).includes(a.cell);
  if (a.type === 'pass') return !S.places[t] || !placeFor(S, t).length; /* hết lượt đặt, không muốn dùng lá */
  if (a.type !== 'card' || !canPlay(S, t, a.card)) return false;
  const g = a.targets || [], p = picks(S, t, a.card, g);
  return g.length === p.length && g.every((x, i) => pickTargets(S, t, a.card, g.slice(0, i)).includes(x));
}
const validDeck = d => Array.isArray(d) && d.length === RULE.deck && new Set(d).size === RULE.deck && d.every(x => IDS.includes(x));

/* trước hiệp 2: đổi tối đa 1 lá. Trước hiệp 3: có 2 suất đổi hoặc hồi (trộn được), lá đổi vào chỉ còn 1 lượt.
   Trước hiệp 4: chỉ hồi, tối đa 2 lá đã hết lượt. change = { swap: [[lá cũ, lá mới], ...], restore: [lá, ...] } | null */
const swapLimit = r => (r === 2 ? 1 : 2);
function applyChange(S, t, r, change) {
  if (!change) return false;
  const swap = change.swap || [], restore = change.restore || [];
  if (r >= 4 && swap.length) throw new Error('Trước hiệp 4 không được đổi lá');
  if (swap.length + restore.length > swapLimit(r)) throw new Error('Đổi quá số lá cho phép');
  if (restore.length && (r < 3 || restore.length > 2 || new Set(restore).size !== restore.length)) throw new Error('Hồi lượt không hợp lệ');
  if (r >= 4 && restore.some(id => leftOf(S, t, id) > 0)) throw new Error('Hồi lượt không hợp lệ: chỉ hồi lá đã hết lượt');
  const deck = S.decks[t].slice();
  for (const [from, to] of swap) { const i = deck.indexOf(from); if (i < 0 || !IDS.includes(to) || S.decks[t].includes(to)) throw new Error('Đổi lá không hợp lệ'); deck[i] = to; }
  if (!validDeck(deck)) throw new Error('Đổi lá không hợp lệ');
  S.decks[t] = deck; /* lá mới nằm đúng số của lá cũ; lá đã từng giữ thì giữ nguyên số lượt còn lại */
  if (r >= 3) for (const [, to] of swap) S.left[t][to] = Math.min(1, leftOf(S, t, to));
  for (const id of restore) { if (!deck.includes(id)) throw new Error('Không có lá để hồi'); S.left[t][id] = Math.min(capOf(S, t, id), leftOf(S, t, id) + 1); }
  return !!(swap.length || restore.length);
}

/* ---------- Thang điểm 10: 6 điểm thắng hiệp + 4 điểm theo tỉ lệ trả lời đúng ---------- */
const roundPts = (rounds, r) => (rounds === 3 ? 2 : r === 5 ? 2 : 1);
const grade = (right, asked) => { if (!asked) return 0; const p = right / asked; return p >= 0.9 ? 4 : p >= 0.75 ? 3 : p >= 0.6 ? 2 : p >= 0.4 ? 1 : 0; };

NS.TAC = { picks, N, EMPTY, HOLE, RULE, CARD, BOXFX, IDS, GROUPS, PRESET, maxUses, capOf, isAce, near, newBoard, runs, longest, lineOf, count, isFull, judge, freeFor, placeFor, isBox, leftOf, spentNow, handOf, hasCard, barred, faceDown, pickTargets, effectTargets, canPlay, validAction, validDeck, swapLimit, applyChange, roundPts, grade };

/* ---------- Chạy cả trận ----------
   ui cần có: draft() -> [4 lá, 4 lá] · chooseAction(t,S) -> {type:'cell',cell} | {type:'card',card,targets} | null (hết giờ)
   chooseEffect(t,lá,S,danhSách) -> một ô / một mã lá trong danh sách, hoặc null
   ask(t,{hard,card,step,cell}) -> true/false · askShield(t,lá tấn công,cell) -> true|'shield'|'counter'|false · askSecond(t) -> true/false
   race(k,S,tỉ số) -> 0 | 1 (bạn trả lời đúng trước) | -1 (không ai đúng), chỉ dùng khi hết trận mà bằng điểm
   chooseBox(t,S,danhSách,lần) -> ô đặt dấu "?" (hiệp 4)
   Trận 5 hiệp: draftMove(t,{kind:'first'|'pick'|'ban'|'replace',list,hands,banned}) -> mã lá · pickAce(t,3 lá) -> mã lá
   timeUp() -> hết 4 phút chưa. Tùy chọn: changeCards(t,hiệp,S), roundStart, turnStart, endTurn(t), event(loại, dữ liệu, S), roundEnd, updated, dead()
   o.numbered (bài úp đánh số): askShield / askSecond trả về LÁ được chọn (hoặc null).
   o.rounds: 3 hoặc 5 · o.places: số lượt đặt mỗi bạn mỗi hiệp. */
NS.tacticsRun = async function (ui, o) {
  o = o || {}; const rnd = o.rnd || NS.rand, call = async (f, ...a) => (ui[f] ? ui[f](...a) : undefined), dead = () => !!(ui.dead && ui.dead());
  /* tùy chỉnh của giáo viên: lá được dùng, ô "?", cấm – chọn, tung xu, số câu đấu nhanh */
  const pool = Array.isArray(o.cards) && o.cards.filter(id => IDS.includes(id)).length >= RULE.minPool ? IDS.filter(id => o.cards.includes(id)) : IDS;
  const boxes = o.boxes !== false, banPick = o.banPick !== false && pool.length >= RULE.banPool, raceN = o.raceN || RULE.raceN;
  const rounds = o.rounds === 5 ? 5 : 3, any = list => list[Math.min(list.length - 1, Math.floor(rnd() * list.length))];
  const S = { board: newBoard(), traps: [], locks: [], forts: [], bans: [], boxes: [], boxBad: [false, false], turns: [0, 0], extra: [[], []], ace: [null, null], final: false, decks: [[], []], left: [{}, {}], spent: [[], []], places: [0, 0], right: [0, 0], asked: [0, 0], wins: [0, 0], pts: [0, 0], rounds, round: 0, turnNo: 0, first: 0, log: [], results: [] };
  S.decks = await ui.draft(); if (dead()) return null;
  if (!validDeck(S.decks[0]) || !validDeck(S.decks[1])) throw new Error('Mỗi bạn phải có đúng 4 lá khác nhau');
  const ev = async (k, d) => { S.log.push(Object.assign({ k, round: S.round, turn: S.turnNo }, d)); await call('event', k, d || {}, S); };
  const upd = () => call('updated', S);
  const spend = (t, id) => { if (!hasCard(S, t, id)) throw new Error('Lá ' + id + ' không còn lượt'); S.left[t][id] = leftOf(S, t, id) - 1; S.spent[t].push(id); };
  /* hỏi dùng lá phản ứng. ids: những lá đỡ được tình huống này. Trả về lá dùng được, hoặc null.
     Bài úp: còn lá úp là vẫn hỏi, để câu hỏi không làm lộ mình có lá đó hay không; chọn nhầm thì không có tác dụng, lá không mất lượt. */
  async function react(t, ids, ask) {
    if (S.bans.some(b => b.t === t && b.id === '*')) return null;
    const usable = ids.filter(id => hasCard(S, t, id) && !barred(S, t, id));
    if (o.numbered ? !faceDown(S, t).length : !usable.length) return null;
    const pick = await ask(); if (dead() || !pick) return null;
    const id = pick === true ? ids[0] : pick;
    if (!usable.includes(id)) { if (!o.numbered) return null; await ev('flip', { t, want: ids[0] }); return null; }
    return id;
  }

  /* hỏi một câu; sai thì được hỏi dùng Cơ hội thứ hai */
  async function question(t, q) {
    let ok = !!(await ui.ask(t, q)); if (dead()) return false;
    if (!ok) {
      const use = await react(t, ['second'], () => ui.askSecond(t, S)); if (dead()) return false;
      if (use) { spend(t, 'second'); await upd(); await ev('second', { t }); ok = !!(await ui.ask(t, Object.assign({}, q, { again: true }))); }
    }
    S.asked[t]++; if (ok && !dead()) { S.right[t]++; await upd(); }
    return ok && !dead();
  }
  /* đối thủ chọn trúng bẫy: hủy ngay trước khi hiện câu hỏi. Chủ bẫy chọn lại ô đó: bẫy tự biến mất. */
  async function trapCheck(t, cells) {
    const hit = S.traps.find(p => p.owner !== t && cells.includes(p.cell));
    S.traps = S.traps.filter(p => !(p.owner === t && cells.includes(p.cell)));
    if (!hit) return false;
    S.traps = S.traps.filter(p => p !== hit); await ev('trapped', { t, cell: hit.cell }); return true;
  }
  /* đặt quân lên ô; nếu là ô "?" thì ghi lại để lát nữa quay hiệu ứng */
  let opened = [];
  async function place(t, cell) {
    const box = S.boxes.find(b => b.cell === cell); if (box) { S.boxes = S.boxes.filter(b => b !== box); opened.push(box); }
    S.board[cell] = t; await ev('place', { t, cell }); await upd();
  }
  /* câu hỏi để đặt quân: ô "?" luôn hỏi câu khó; sai thì ô thành ô thường */
  async function claim(t, cell, q) {
    const box = isBox(S, cell), ok = await question(t, Object.assign({}, q, { cell }, box ? { hard: true, box: true } : {}));
    if (!ok && !dead()) { if (box) { S.boxes = S.boxes.filter(b => b.cell !== cell); await upd(); await ev('boxlost', { t, cell }); } await ev('miss', { t }); }
    return ok;
  }
  async function lose(t, cell) { S.board[cell] = EMPTY; S.forts = S.forts.filter(i => i !== cell); await ev('lost', { t, cell }); await upd(); }
  /* đỡ đòn: true = đòn bị chặn. Phản đòn: kẻ tấn công còn phải tự bỏ 1 quân */
  async function shielded(t, id, cell) {
    const foe = 1 - t, use = await react(foe, id === 'swap' ? ['shield'] : ['shield', 'counter'], () => ui.askShield(foe, id, cell, S)); if (dead()) return true;
    if (!use) return false;
    spend(foe, use); await upd(); await ev(use, { t: foe, cell, card: id });
    if (use === 'counter') {
      const list = foes(S, foe); if (!list.length) return true;
      let x = await ui.chooseEffect(t, 'counter', S, list); if (dead()) return true;
      if (x === null || x === undefined) x = any(list); /* hết giờ cũng không thoát được */
      if (!list.includes(x)) throw new Error('Mục tiêu hiệu ứng không hợp lệ: ' + x);
      await lose(t, x);
    }
    return true;
  }
  function restoreCard(t, x) { S.left[t][x] = Math.min(capOf(S, t, x), leftOf(S, t, x) + 1); const i = S.spent[t].indexOf(x); if (i >= 0) S.spent[t].splice(i, 1); /* lá được hồi dùng lại được ngay trong hiệp này */ }
  async function pickEffect(t, key, list) {
    const x = await ui.chooseEffect(t, key, S, list); if (dead() || x === null || x === undefined) return null;
    if (!list.includes(x)) throw new Error('Mục tiêu hiệu ứng không hợp lệ: ' + x);
    return x;
  }
  /* hiệu ứng làm sau khi đã đặt quân (hoặc của lá Tịch thu) */
  async function effect(t, id, cell) {
    const foe = 1 - t, k = CARD[id].after;
    if (id === 'fort') { S.forts.push(cell); await ev('fort', { t, cell }); return; }
    if (id === 'seal') { S.bans.push({ t: foe, id: '*', end: foe, born: S.turnNo }, { t: foe, id: 'shield', end: t, born: S.turnNo }, { t: foe, id: 'counter', end: t, born: S.turnNo }); await ev('seal', { t }); return; }
    let list = effectTargets(S, t, id); if (!list.length) return;
    /* Tịch thu: đối thủ tự đưa ra 2 lá (khi còn hơn 2 lá tước được), bên tịch thu chỉ biết 2 lá đó và lấy 1 */
    if (k === 'foecard' && list.length > 2 && ui.offerCards) {
      let two = await ui.offerCards(foe, S, list.slice()); if (dead()) return;
      if (two === null || two === undefined) two = NS.shuffle(list, rnd).slice(0, 2); /* hết giờ: máy chọn giúp */
      if (!Array.isArray(two) || two.length !== 2 || two[0] === two[1] || !two.every(c => list.includes(c))) throw new Error('Mục tiêu hiệu ứng không hợp lệ: ' + two);
      list = list.filter(c => two.includes(c));
    }
    let x = await pickEffect(t, id, list); if (dead()) return;
    if (x === null) { if (k !== 'foecard') return; x = any(list); } /* đã đưa lá ra thì không thoát bằng cách để hết giờ */
    if (k === 'enemy') { if (await shielded(t, id, x) || dead()) return; S.board[x] = HOLE; await ev('destroy', { t, cell: x }); }
    else if (k === 'free') { S.locks.push({ cell: x, by: t, foe }); await ev('block', { t, cell: x }); }
    else if (k === 'mycard') { restoreCard(t, x); await ev('recall', { t, card: x }); }
    else { S.left[foe][x] = leftOf(S, foe, x) - 1; S.bans.push({ t: foe, id: x, end: CARD[x].kind === 'react' ? t : foe, born: S.turnNo }); await ev('seize', { t, card: x }); }
  }

  /* ---------- ô "?" ---------- */
  /* ô được tặng thêm: trống, không sát quân vừa đặt, không tạo thành 4, không phải ô "?" */
  const giftCells = (t, cell) => freeFor(S, t).filter(i => { if (isBox(S, i) || i === cell || near(i, cell)) return false; const b = S.board.slice(); b[i] = t; return !lineOf(b, t); });
  async function openBox(t, box) {
    const cell = box.cell, foe = 1 - t, cards = S.decks[t].filter(c => spentNow(S, t, c) || leftOf(S, t, c) < capOf(S, t, c)), gift = giftCells(t, cell), targets = foes(S, t);
    /* không quay ra hiệu ứng vô dụng */
    const good = ['armor', 'freeze'].concat(cards.length ? ['recall'] : [], gift.length ? ['extra'] : [], targets.length ? ['blast'] : []);
    /* lá Ô bí mật (solo) lúc nào cũng có thể xấu; ô đặt đầu hiệp 4: mỗi bạn nhiều nhất 1 ô xấu */
    const bad = (box.solo || !S.boxBad[box.by]) && rnd() < RULE.boxBad;
    const fx = bad ? any(['boom', 'stuck']) : any(good);
    if (bad && !box.solo) S.boxBad[box.by] = true;
    await ev('box', { t, cell, fx }); if (dead()) return;
    if (fx === 'armor') { if (!S.forts.includes(cell)) S.forts.push(cell); await ev('fort', { t, cell }); }
    else if (fx === 'freeze') { S.bans.push({ t: foe, id: 'active', end: foe, born: S.turnNo }); await ev('freeze', { t }); }
    else if (fx === 'stuck') { S.bans.push({ t, id: 'active', end: t, born: S.turnNo }); await ev('jam', { t }); }
    else if (fx === 'boom') { if (S.forts.includes(cell)) await ev('boomblock', { t, cell }); else { S.board[cell] = EMPTY; await ev('boom', { t, cell }); } }
    else if (fx === 'recall') { const x = await pickEffect(t, 'xrecall', cards); if (x !== null) { restoreCard(t, x); await ev('recall', { t, card: x }); } }
    else if (fx === 'extra') { const x = await pickEffect(t, 'xextra', gift); if (x !== null && !(await trapCheck(t, [x]))) await place(t, x); }
    else { const x = await pickEffect(t, 'xblast', targets); if (x !== null && !(await shielded(t, 'destroy', x)) && !dead()) { S.board[x] = HOLE; await ev('destroy', { t, cell: x }); } }
    await upd();
  }

  async function doTurn(t) {
    S.turnNo++; S.turns[t]++; opened = [];
    if ((!S.places[t] || !placeFor(S, t).length) && !handOf(S, t).some(id => canPlay(S, t, id))) { await ev('stuck', { t }); return 'stuck'; }
    await call('turnStart', t, S); if (dead()) return;
    const a = await ui.chooseAction(t, S); if (dead()) return;
    if (a && !validAction(S, t, a)) throw new Error('Nước đi không hợp lệ: ' + JSON.stringify(a));
    if ((!a || a.type === 'cell' || a.card === 'mystery') && S.places[t] > 0) { S.places[t]--; await upd(); } /* đặt thường (hoặc để hết giờ) tốn 1 lượt đặt */
    if (!a) { await ev('timeout', { t }); return; }
    if (a.type === 'pass') { await ev('pass', { t }); return; }
    if (a.type === 'cell') {
      if (await trapCheck(t, [a.cell])) return;
      if (await claim(t, a.cell, { hard: false, card: null })) await place(t, a.cell);
    } else await playCard(t, a.card, a.targets);
    /* hiệu ứng lá làm xong mới quay ô "?"; đã đủ 4 thì thắng ngay, không quay nữa */
    while (opened.length && !dead() && !lineOf(S.board, 0) && !lineOf(S.board, 1)) { const box = opened.shift(); if (S.board[box.cell] === t) await openBox(t, box); }
  }
  async function playCard(t, id, g) {
    const foe = 1 - t, c = CARD[id];
    spend(t, id); await upd(); await ev('card', { t, card: id, targets: c.secret ? null : g }); if (dead()) return;
    const landing = id === 'move' ? [g[3]] : id === 'fort' ? [g[g.length - 1]] : g.filter((x, i) => c.pick[i] === 'free' || c.pick[i] === 'apart');
    if (id === 'mystery') { S.boxes.push({ cell: g[0], by: t, solo: true }); await upd(); await ev('boxset', { t, cell: g[0] }); }
    if (await trapCheck(t, landing)) return;
    if (id === 'double') {
      const ok1 = await claim(t, g[0], { hard: false, card: id, step: 1 }); if (dead()) return;
      if (ok1) { await place(t, g[0]); if (lineOf(S.board, t)) return; } else if (RULE.doubleStopOnFirstWrong) return;
      const ok2 = await claim(t, g[1], { hard: false, card: id, step: 2 }); if (dead()) return;
      if (ok2) await place(t, g[1]);
      return;
    }
    if (id === 'fort') {
      const cell = g[g.length - 1];
      if (!(await claim(t, cell, { hard: false, card: id }))) return;
      await place(t, cell); if (dead() || lineOf(S.board, t)) return;
      await effect(t, id, g[0]); /* g[0] là quân cũ được chọn, hoặc chính ô vừa đặt */
      return;
    }
    const placing = !c.secret && g.length > 0 && c.pick[0] === 'free';
    if (placing) {
      if (!(await claim(t, g[0], { hard: !!c.hard, card: id }))) return;
      await place(t, g[0]); if (dead() || lineOf(S.board, t)) return; /* đặt quân trước; đủ 4 là thắng luôn */
      if (id !== 'mystery') await effect(t, id, g[0]);
      return;
    }
    const cell = c.secret || !g.length ? null : g[g.length - 1];
    if (!(await question(t, { hard: !!c.hard, card: id, cell }))) { if (!dead()) await ev('miss', { t }); return; }
    if (c.after) await effect(t, id, g[0]);
    else if (id === 'strike') {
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

  /* tung xu xem ai đi trước: màn hình cho một bạn chọn mặt xu rồi trả về đội đoán trúng; không có màn hình thì máy tự bốc */
  const toss = async () => { const f = o.coin === false ? null : await call('toss', S); return f === 0 || f === 1 ? f : rnd() < 0.5 ? 0 : 1; };

  /* ---------- hiệp 5: cấm – chọn ---------- */
  async function finalDraft() {
    const hands = [[], []], banned = [], safe = []; /* safe: lá chọn thay, không bị cấm tiếp */
    const move = async (t, kind, list) => {
      const x = await ui.draftMove(t, { kind, list: list.slice(), hands, banned }); if (dead()) return null;
      if (!list.includes(x)) throw new Error('Cấm chọn không hợp lệ: ' + x);
      return x;
    };
    const unused = () => pool.filter(id => !banned.includes(id) && !hands[0].includes(id) && !hands[1].includes(id));
    const take = async (t, kind) => { const x = await move(t, kind, unused()); if (x === null) return; hands[t].push(x); if (kind === 'replace') safe.push(x); await ev('draft', { t, kind, card: x }); };
    /* tung xu trước: bạn đoán đúng chọn trước, cấm trước và đi trước trên bàn ở hiệp này */
    const f = await toss(); if (dead()) return null;
    for (const t of [f, 1 - f]) { const x = await move(t, 'first', pool); if (dead()) return null; hands[t].push(x); await ev('draft', { t, kind: 'first', card: x }); }
    for (let n = 0; n < 2; n++) {
      for (const t of [f, 1 - f]) {
        /* lần cấm đầu được cấm cả lá đối thủ đang cầm; lần hai chỉ cấm lá chưa ai chọn */
        const list = n === 0 ? pool.filter(id => !banned.includes(id) && !safe.includes(id) && (hands[1 - t].includes(id) || !hands[t].includes(id))) : unused();
        const x = await move(t, 'ban', list); if (dead()) return null;
        const owners = [1 - t, t].filter(p => hands[p].includes(x)); /* bạn bị cấm chọn thay trước */
        owners.forEach(p => hands[p].splice(hands[p].indexOf(x), 1)); banned.push(x); await ev('ban', { t, card: x, owners });
        for (const p of owners) { await take(p, 'replace'); if (dead()) return null; }
      }
      for (const t of [f, 1 - f]) { await take(t, 'pick'); if (dead()) return null; }
    }
    const ace = [];
    for (const t of [0, 1]) { const x = await ui.pickAce(t, hands[t].slice()); if (dead()) return null; ace[t] = hands[t].includes(x) ? x : hands[t][0]; }
    return { hands, ace, banned, first: f };
  }

  S.first = await toss(); if (dead()) return null;
  for (S.round = 1; S.round <= rounds; S.round++) {
    S.board = newBoard(); S.traps = []; S.locks = []; S.forts = []; S.bans = []; S.boxes = []; S.boxBad = [false, false]; S.turns = [0, 0]; S.spent = [[], []]; S.turnNo = 0; S.places = [o.places || RULE.places, o.places || RULE.places];
    if (S.round > 1 && (S.round < 5 || !banPick)) for (const p of [0, 1]) {
      const change = await call('changeCards', p, S.round, S); if (dead()) return null;
      if (applyChange(S, p, S.round, change)) await ev('changed', { t: p });
    }
    let lead = null; /* hiệp 5: người thắng xu đi trước */
    if (S.round === 5 && banPick) {
      const d = await finalDraft(); if (dead() || !d) return null;
      S.final = true; S.decks = d.hands; S.ace = d.ace; S.left = [{}, {}]; S.extra = boxes ? [['mystery'], ['mystery']] : [[], []]; S.banned = d.banned; lead = d.first;
    }
    let t = lead === null ? (S.first + S.round - 1) % 2 : lead, res = null;
    await call('roundStart', S.round, t, S); if (dead()) return null; await upd();
    if (S.round === 4 && boxes) {
      /* mỗi bạn đặt liền 2 ô "?" trước lượt đầu */
      for (const p of [t, 1 - t]) for (let k = 0; k < 2; k++) {
        const list = freeFor(S, p).filter(i => !isBox(S, i));
        let x = await call('chooseBox', p, S, list, k); if (dead()) return null;
        if (x === null || x === undefined) x = any(list);
        if (!list.includes(x)) throw new Error('Ô đặt dấu hỏi không hợp lệ: ' + x);
        S.boxes.push({ cell: x, by: p }); await upd(); await ev('boxset', { t: p, cell: x });
      }
    }
    while (!res) {
      const did = await doTurn(t); if (dead()) return null;
      for (const p of [t, 1 - t]) { const L = lineOf(S.board, p); if (L) { res = { winner: p, by: 'line', cells: L, count: [count(S.board, 0), count(S.board, 1)], chain: [longest(S.board, 0), longest(S.board, 1)] }; break; } }
      if (res) break;
      await afterTurn(t); if (dead()) return null;
      const full = isFull(S.board), up = !!ui.timeUp();
      if (full || up || (!S.places[0] && !S.places[1])) { res = judge(S.board); res.end = full ? 'full' : up ? 'time' : 'turns';break; }
      /* người vừa đi bấm "Kết thúc lượt" mới sang bạn kia (bị bỏ lượt vì hết nước thì khỏi bấm) */
      if (did !== 'stuck') { await call('endTurn', t, S); if (dead()) return null; }
      t = 1 - t;
    }

    if (res.winner < 0) { res.pts = roundPts(rounds, S.round) / 2; S.pts[0] += res.pts; S.pts[1] += res.pts; }
    else { S.wins[res.winner]++; res.pts = roundPts(rounds, S.round); S.pts[res.winner] += res.pts; }
    S.results.push(res); await call('roundEnd', S.round, res, S); if (dead()) return null;
  }
  S.round = rounds;
  /* thang 10: điểm hiệp + điểm trả lời. Bằng điểm thì đấu nhanh: đủ raceN câu, còn bằng thì hỏi tiếp đến khi hơn nhau */
  const grades = [0, 1].map(t => grade(S.right[t], S.asked[t])), points = [0, 1].map(t => S.pts[t] + grades[t]);
  let winner = points[0] > points[1] ? 0 : points[1] > points[0] ? 1 : -1, race = null;
  if (winner < 0 && ui.race) {
    race = [0, 0];
    for (let k = 1; k <= raceN || race[0] === race[1]; k++) {
      const w = await ui.race(k, S, race.slice()); if (dead()) return null;
      if (w === 0 || w === 1) race[w]++;
      await ev('race', { k, w });
    }
    winner = race[0] > race[1] ? 0 : 1;
  }
  return { winner, race, points, grades, roundPts: S.pts.slice(), right: S.right.slice(), asked: S.asked.slice(), wins: S.wins.slice(), results: S.results, S };
};
})();
