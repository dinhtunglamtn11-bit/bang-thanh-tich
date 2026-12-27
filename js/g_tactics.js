/* ===== GAME 7: CHIẾM Ô CHIẾN THUẬT — giao diện (luật ở tactics_rules.js, hình ở tactics_art.js) ===== */
(function () {
'use strict';
const NS = window.PG, h = NS.h, T = NS.TAC, A = NS.TACART, CARD = T.CARD, RULE = T.RULE;
NS.games = NS.games || [];
const PAD = 12, BUF = A.C * T.N + PAD * 2, UP = 3; /* bàn cờ vẽ ở 312 điểm rồi phóng 3 lần cho nét đều */
const img = (id, cls) => h('img', { class: cls || '', src: A.cardURL(id), alt: id === 'back' ? 'Lá úp' : CARD[id].name, draggable: 'false' });
/* quân cờ cố định theo hiệp; hiệp 4 và 5 dùng hai quân còn lại với nền mới */
const SKINS = ['tower', 'pyramid', 'snowman', 'shroom', 'crystal'];
const FXK = { xrecall: 'recall', xextra: 'extra', xblast: 'blast' };
/* thông tin để hỏi mục tiêu: lá bài, hoặc hiệu ứng của ô "?" */
const INFO = id => CARD[id] || Object.assign({ after: id === 'xrecall' ? 'mycard' : '' }, T.BOXFX[FXK[id]]);

/* ---------- Hướng dẫn (mở từ hộp bắt đầu và từ menu tạm dừng) ---------- */
NS.tacticsGuide = function () {
  const sec = (t, n) => h('div', { class: 'gsec' }, h('h3', {}, t), n), ul = a => h('ul', {}, a.map(x => h('li', {}, x)));
  return h('div', { class: 'gguide' },
    sec('🎯 Cách chơi', ul(['Đầu trận tung xu: một bạn chọn Mặt Trời hoặc Mặt Trăng (hai bạn thay phiên nhau được chọn), bạn kia nhận mặt còn lại. Xu ra mặt của ai thì người đó đi trước hiệp 1; hiệp 2–4 đổi lượt, hiệp 5 tung xu lại.', 'Mỗi lượt làm một việc: chọn một ô trống (chạm lại để chốt) rồi trả lời câu hỏi, hoặc kích hoạt một lá.', 'Nối 4 quân liền nhau theo hàng, cột hoặc đường chéo thì thắng hiệp ngay.', 'Mỗi hiệp, mỗi bạn có một số lượt đặt quân (chọn lúc bắt đầu, mặc định ' + RULE.places + '). Chọn ô đặt thường tốn 1 lượt, kể cả trả lời sai hay hết giờ; dùng lá không tốn.', 'Chọn lúc bắt đầu: trận 3 hiệp hoặc 5 hiệp. Chơi đủ số hiệp. Hiệp kết thúc khi có 4 quân liền nhau, kín bàn, cả hai hết lượt đặt hoặc hết giờ hiệp (mặc định 4 phút).', '🏆 Thang điểm 10: thắng hiệp tối đa 6 điểm (3 hiệp: mỗi hiệp 2 điểm; 5 hiệp: hiệp 1–4 mỗi hiệp 1 điểm, hiệp 5 được 2 điểm) + trả lời đúng tối đa 4 điểm (đúng từ 90%: 4 · từ 75%: 3 · từ 60%: 2 · từ 40%: 1). Hiệp hòa thì chia đôi điểm của hiệp đó (hiệp đáng 1 điểm: mỗi bạn 0.5; hiệp đáng 2 điểm: mỗi bạn 1). Hết trận mà bằng điểm thì đấu nhanh (mặc định 10 câu): hai bạn cùng một câu, ai đúng trước được điểm, bấm sai thì mất quyền câu đó; còn bằng thì hỏi tiếp đến khi hơn nhau. Trên đầu màn hình chỉ hiện điểm thắng hiệp, điểm trả lời cộng khi hết trận.', 'Hết giờ hoặc kín bàn: so số quân, rồi so chuỗi dài nhất, vẫn bằng thì hiệp hòa.'])),
    sec('🎴 Lá chức năng', h('div', {}, ul(['Mỗi bạn chọn 4 lá trong ' + T.IDS.length + ' lá.', 'Trong MỘT hiệp, mỗi lá chỉ dùng được 1 lần. Cả trận dùng được 2 lần (Tịch thu 3 lần). Hiệp 1 chưa dùng thì vẫn còn đủ 2 lượt cho hiệp 2 và 3; đến hiệp 3 chỉ dùng được 1 lần, lượt dư thì bỏ.', 'Hồi bài là ngoại lệ: lá được hồi dùng lại được ngay trong hiệp đó.', 'Chạm lá rồi bấm "Kích hoạt" (nút xám là chưa dùng được). Trả lời sai thì vẫn mất 1 lần dùng.', 'Lá có đặt quân: chọn ô → trả lời đúng → quân được đặt → bảng hiệu ứng hiện ra → chọn mục tiêu. Đặt quân xong đủ 4 là thắng ngay.']), h('div', { class: 'tgcards' }, T.IDS.map(id => h('div', { class: 'tgcard' }, img(id), h('div', {}, h('b', {}, CARD[id].icon + ' ' + CARD[id].name), h('p', {}, CARD[id].desc))))))),
    sec('🔄 Đổi bài giữa các hiệp', ul(['Trước hiệp 2: được đổi 1 lá.', 'Trước hiệp 3: có 2 suất. Mỗi suất đổi 1 lá, hoặc hồi 1 lượt cho 1 lá đã hết lượt (được đổi 1 và hồi 1).', 'Trước hiệp 3 lá mới đổi vào chỉ còn 1 lượt dùng.', 'Trước hiệp 4: chỉ được hồi, tối đa 2 lá đã hết lượt. Không đổi lá.'])),
    sec('❓ Hiệp 4: Ô bí mật', h('div', {}, ul(['Trước lượt đầu, mỗi bạn đặt liền 2 ô "?" lên bàn. Không ai biết trong ô có gì.', 'Lượt đầu của mỗi bạn chưa được đặt quân vào ô "?".', 'Đặt quân vào ô "?" (bằng lượt thường hay bằng lá) thì phải trả lời câu khó. Đúng: hiệu ứng lá làm trước, rồi quay ô "?". Sai hoặc hết giờ: ô thành ô thường. Dính bẫy thì ô vẫn còn dấu "?".', 'Đặt quân đủ 4 liền nhau thì thắng ngay, không quay nữa. Trong 2 ô của một bạn nhiều nhất 1 ô ra hiệu ứng xấu.', 'Lá Di chuyển không đẩy hay nhích quân vào ô "?".', '🧊 Đóng băng và ⛓️ Kẹt tay chỉ khóa lá chủ động, lá phản ứng vẫn dùng được. 💥 Phá thì chủ quân vẫn dùng được Lá chắn hoặc Phản đòn.']), ul(Object.keys(T.BOXFX).map(k => T.BOXFX[k].icon + ' ' + T.BOXFX[k].name + (T.BOXFX[k].good ? '' : ' (xấu)') + ': ' + T.BOXFX[k].text)))),
    sec('🏟️ Hiệp 5: Cấm – chọn', ul(['Bỏ hết bài cũ. Tung xu như đầu trận: ai đoán đúng thì chọn trước, cấm trước và đi trước ở hiệp 5.', 'Mỗi bạn chọn công khai lá đầu tiên (được trùng nhau).', 'Sau đó mỗi bạn lần lượt: cấm → chọn → cấm → chọn, đủ 3 lá. Cấm là bắt buộc.', 'Lần cấm đầu được cấm cả lá đối thủ đang cầm: lá đó cả hai đều mất, ai mất được chọn lá thay ngay (bạn bị cấm chọn trước), lá thay không bị cấm nữa. Lần cấm sau chỉ cấm lá chưa ai chọn.', 'Mỗi lá 1 lượt. Mỗi bạn chọn kín 1 lá "át" được 2 lượt. Tịch thu cũng chỉ 1 lượt như lá thường.', 'Mỗi bạn được tặng thêm lá 🎲 Ô bí mật: biến 1 ô trống thành "?" và đặt quân ngay. Không gì khóa, chặn hay tịch thu được.'])),
    sec('🔢 Bài úp đánh số (tùy chọn)', ul(['4 lá nằm úp, mang số 1–4. Tự nhớ số nào là lá gì. Đổi lá thì lá mới nằm đúng số của lá cũ.', 'Đến lượt, bấm "👁 Xem bài" để ngửa cả bộ bài của mình (hiệp 5 là 3 lá) trong 10 giây rồi úp lại. Số lần xem cho cả trận chọn lúc bắt đầu.', 'Nếu bật lúc bắt đầu: đến lượt, nhấn giữ một lá úp của mình để đọc hiệu ứng bằng chữ nhỏ (lấy tay che), thả tay là mất. Lá không lật lên.', 'Đã bấm "Kích hoạt" một lá úp thì không đổi ý được.', 'Khi bị tấn công hoặc trả lời sai, máy hỏi "chọn lá nào?" dù bạn có Lá chắn / Cơ hội thứ hai hay không. Chọn nhầm thì không có tác dụng, lá không mất lượt.'])),
    sec('📲 Chơi theo lượt (tùy chọn)', ul(['Mỗi bạn cầm máy trong lượt của mình: máy nhắc "đưa máy cho bạn kia" khi đổi người.', 'Chữ không xoay ngược. Bạn đang cầm máy thấy bài của mình, bài bạn kia úp.'])),
    sec('⏱️ Thời gian', ul(['Số giây chọn ô hoặc lá và số giây trả lời do bạn tự nhập lúc bắt đầu (Đột kích, Phá hủy, Hoán đổi có ô nhập giây riêng).', 'Lá phản ứng của đối thủ: máy che kín và nhắc đưa máy cho bạn kia. Màn hình báo rõ đối thủ dùng lá gì và nhắm vào quân nào. Bạn kia bấm xác nhận đã cầm máy thì mới thấy bài của mình, và có ít giây (mặc định 10) để chọn lá; không bấm là không kích hoạt. Chọn xong thì trả máy. Khi chơi chung màn hình, có thể tắt bớt các lúc nhắc quay đi ở thẻ "🙈 Quay đi" trong cài đặt.', 'Đồng hồ hiệp đứng khi đang hỏi lá phản ứng, khi xem bài, đổi bài và chuyền máy.', 'Hết giờ chọn thì mất lượt. Hết giờ trả lời thì tính là sai.', 'Số lượt còn lại và lá đã dùng của mỗi bạn chỉ hiện khi đến lượt bạn đó. Muốn biết đối thủ còn gì thì dùng Tịch thu.', 'Xong nước đi, người vừa chơi bấm "✔ Kết thúc lượt" ở khu bài của mình thì mới sang bạn kia; trong lúc chờ, đồng hồ hiệp đứng.',
 'Nút ⛶ cạnh nút tạm dừng: bật hoặc tắt toàn màn hình.'])));
};

/* những lúc bạn kia phải quay đi khi chơi chung màn hình: [khóa, tên, mặc định theo cách giữ bài, khi nào mới có] */
const numberedDeck = o => o.deck === 'numbered';
const AWAY = [
  ['hideReact', 'Bị tấn công, chọn lá phản ứng', numberedDeck],
  ['hideDraft', 'Chọn 4 lá đầu trận', () => true],
  ['hideChange', 'Đổi hoặc hồi lá giữa các hiệp', numberedDeck],
  ['hideAce', 'Chọn kín lá "át" (hiệp 5)', () => true, o => +o.rounds === 5 && o.banPick !== false],
  ['hideTrap', 'Đặt bẫy (tắt thì bạn kia thấy chỗ đặt bẫy)', () => true],
  ['hideSeize', 'Bị Tịch thu, đưa ra 2 lá', numberedDeck, numberedDeck],
  ['hidePeek', 'Xem lại bộ bài úp', () => true, numberedDeck]
];
const isAway = (o, key) => { if (o[key] !== undefined) return !!o[key]; return AWAY.find(a => a[0] === key)[2](o); };
/* ba kiểu chơi chọn nhanh; không đụng tới cách ngồi và nguồn câu hỏi */
const EASY_OFF = ['seize', 'swap', 'move', 'counter'];
const PRESETS = [
  { name: '🌱 Làm quen', text: '3 hiệp, nhiều thời gian, ít lá khó', set: { deck: 'open', rounds: 3, places: 10, roundMin: 6, normal: 25, hard: 35, choose: 20, pickTime: 90, react: 15, cards: T.IDS.filter(id => !EASY_OFF.includes(id)), boxes: true, banPick: true } },
  { name: '⚔️ Chuẩn', text: '3 hiệp, đủ 14 lá', set: { deck: 'open', rounds: 3, places: 10, roundMin: 4, normal: 15, hard: 20, choose: 15, pickTime: 60, react: 10, cards: T.IDS.slice(), boxes: true, banPick: true } },
  { name: '👑 Cao thủ', gift: true, text: '5 hiệp, bài úp, giờ gấp', set: { deck: 'numbered', peek: 1, rounds: 5, places: 10, roundMin: 4, normal: 10, hard: 15, choose: 10, pickTime: 40, react: 7, cards: T.IDS.slice(), boxes: true, banPick: true } }
];

/* ---------- thẻ "Lá bài" trong hộp cài đặt: xếp theo nhóm, lọc, viền màu theo mức câu hỏi, chạm để xem lá to ---------- */
const LEVELS = [['hard', 'Câu khó'], ['normal', 'Câu thường'], ['none', 'Không cần câu hỏi']];
const levelOf = id => (CARD[id].kind === 'react' ? 'none' : CARD[id].hard || id === 'mystery' ? 'hard' : 'normal'); /* Ô bí mật đặt vào ô "?" nên luôn hỏi câu khó */
const levelName = id => LEVELS.find(l => l[0] === levelOf(id))[1];
const boldText = s => s.split('**').map((x, i) => (i % 2 ? h('b', {}, x) : x));
function cardPicker(opt, changed) {
  const MIN = RULE.minPool;
  opt.cards = (Array.isArray(opt.cards) ? T.IDS.filter(id => opt.cards.includes(id)) : T.IDS.slice());
  if (opt.cards.length < MIN) opt.cards = T.IDS.slice();
  let set = 'all', level = 'all';
  const tiles = {}, count = h('small', { class: 'gcount' }), pop = h('div', { class: 'cpop', hidden: true });
  const isOn = id => opt.cards.includes(id);
  const close = () => { pop.hidden = true; pop.innerHTML = ''; };
  const show = id => {
    const gift = id === 'mystery', on = isOn(id), last = on && opt.cards.length <= MIN;
    const act = h('button', { type: 'button', class: on ? 'red' : 'green', onclick: () => {
      opt.cards = on ? opt.cards.filter(x => x !== id) : T.IDS.filter(x => x === id || isOn(x));
      NS.sfx('flip'); close(); paint(); changed(); } }, on ? '✖ Bỏ lá này' : '✔ Chọn lá này');
    act.disabled = last;
    const note = gift ? (opt.boxes === false ? 'Đang tắt. Bật lại ở thẻ Trận đấu, mục Ô bí mật.' : 'Mỗi bạn được tặng ở hiệp 5 (khi có Cấm – chọn). Muốn tắt: thẻ Trận đấu, mục Ô bí mật.') : last ? 'Đang dùng. Phải giữ ít nhất ' + MIN + ' lá.' : on ? 'Đang được dùng trong trận.' : 'Đang tắt.';
    pop.innerHTML = ''; pop.hidden = false;
    pop.append(h('div', { class: 'cbig lv-' + levelOf(id), role: 'dialog', 'aria-label': CARD[id].name },
      h('img', { src: A.cardURL(id), alt: '' }),
      h('div', { class: 'cdesc' },
        h('h3', {}, CARD[id].icon + ' ' + CARD[id].name),
        h('div', { class: 'ctags' }, h('span', { class: 'ctag' }, levelName(id)), h('span', {}, gift ? '🎁 Lá tặng ở hiệp 5' : T.GROUPS.find(gr => gr.cards.includes(id)).name)),
        h('p', {}, boldText(CARD[id].more)),
        h('p', { class: 'cstate' }, note),
        gift ? h('button', { type: 'button', onclick: close }, '◀ Đóng') : act)));
  };
  pop.addEventListener('click', e => { if (e.target === pop) close(); }); /* chạm ra ngoài lá to thì đóng */
  const groups = T.GROUPS.map(gr => {
    const list = gr.cards.map(id => (tiles[id] = h('button', { type: 'button', class: 'ctile lv-' + levelOf(id), 'aria-label': CARD[id].name, onclick: () => { NS.sfx('flip'); show(id); } }, h('img', { src: A.cardURL(id), alt: '' }), h('span', {}, CARD[id].name))));
    return { ids: gr.cards, el: h('section', { class: 'cgroup' }, h('h4', {}, gr.name), h('div', {}, list)) };
  });
  const giftTile = h('button', { type: 'button', class: 'ctile lv-hard', 'aria-label': CARD.mystery.name, onclick: () => { NS.sfx('flip'); show('mystery'); } }, h('img', { src: A.cardURL('mystery'), alt: '' }), h('span', {}, CARD.mystery.name), h('em', {}, 'Tặng ở hiệp 5'));
  const giftGroup = h('section', { class: 'cgroup' }, h('h4', {}, '🎁 Lá tặng'), h('div', {}, giftTile));
  const inSet = id => set === 'all' || PRESETS[set].set.cards.includes(id);
  const paint = () => {
    T.IDS.forEach(id => { const x = tiles[id]; x.classList.toggle('off', !isOn(id)); x.setAttribute('aria-pressed', isOn(id)); x.hidden = !(inSet(id) && (level === 'all' || levelOf(id) === level)); });
    groups.forEach(gr => { gr.el.hidden = gr.ids.every(id => tiles[id].hidden); });
    giftTile.classList.toggle('off', opt.boxes === false);
    giftGroup.hidden = !(set !== 'all' && PRESETS[set].gift && (level === 'all' || level === 'hard'));
    count.textContent = 'Đang bật ' + opt.cards.length + '/' + T.IDS.length + ' lá';
    rows.forEach(([chips, value]) => chips.forEach(([v, b]) => { b.classList.toggle('act', v === value()); b.setAttribute('aria-pressed', v === value()); }));
  };
  const rows = [];
  const row = (label, choices, value, pick) => {
    const chips = choices.map(([v, name, cls]) => [v, h('button', { type: 'button', class: cls || '', onclick: () => { pick(v); paint(); } }, name)]);
    rows.push([chips, value]);
    return h('div', { class: 'cfilter' }, h('b', {}, label), chips.map(c => c[1]));
  };
  const el = h('div', { class: 'cpicker' },
    row('Bộ:', [['all', 'Tất cả']].concat(PRESETS.map((p, i) => [i, p.name + ' (' + p.set.cards.length + ')'])), () => set, v => { set = v; }),
    row('Viền:', [['all', 'Tất cả']].concat(LEVELS.map(([v, name]) => [v, name, 'lv-' + v])), () => level, v => { level = v; }),
    h('small', { class: 'chint' }, 'Chạm một lá để xem hiệu ứng và chọn hoặc bỏ lá.'),
    groups.map(x => x.el), giftGroup, count, pop);
  paint();
  return el;
}

NS.games.push({
  id: 'tactics', name: 'Đại Chiến Vương Quyền', icon: '👑', guideNode: () => NS.tacticsGuide(),
  vip: () => h('span', { class: 'vipart', 'aria-hidden': 'true' }, h('span', { class: 'vipfan' }, ['trap', 'strike', 'shield'].map(id => h('img', { src: A.cardURL(id), alt: '' })))),
  /* điểm trận theo thang 10 */
  desc: 'Trả lời đúng để đóng quân, nối liền 4 quân là thắng hiệp. Mang theo những lá bài bí ẩn, bày chiến thuật của riêng bạn, tiến công và giành lấy ngôi vương!',
  theme: 'royal', presets: PRESETS,
  options: [
    { type: 'tab', label: '👫 Người chơi' },
    { key: 'seat', type: 'cards', def: 'both', choices: [['both', '👫 Cùng nhìn màn hình', 'Ngồi đối diện hoặc cạnh nhau'], ['turn', '📲 Mỗi lượt một bạn cầm máy', 'Chuyền máy, chữ không xoay']] },
    { type: 'note', label: 'Đến lượt ai người đó cầm máy và thấy bài của mình, bài bạn kia tự úp.', show: o => o.seat === 'turn' },
    { key: 'deck', type: 'cards', label: 'Giữ bài thế nào?', def: 'open', show: o => o.seat === 'both', choices: [['open', '🎴 Bài ngửa', 'Cả hai thấy lá của nhau'], ['numbered', '🔢 Bài úp đánh số', 'Tự nhớ số nào là lá gì']] },
    { key: 'peek', type: 'cards', label: '👁 Số lần ngửa cả bộ bài để xem lại (mỗi lần 10 giây)', def: 2, show: o => o.seat === 'both' && o.deck === 'numbered', choices: [[1, '1 lần'], [2, '2 lần'], [3, '3 lần']] },
    { key: 'hold', type: 'toggle', label: '✋ Nhấn giữ lá úp của mình để đọc hiệu ứng (chữ nhỏ, thả tay là mất)', def: false, show: o => o.seat === 'both' && o.deck === 'numbered' },
    { type: 'tab', label: '❓ Câu hỏi' },
    { key: 'qset', label: 'Bộ câu hỏi', type: 'select', choices: [['mix', '🔀 Cả hai: ngữ pháp HK1 + từ vựng'], ['e5', '📘 Ngữ pháp HK1'], ['vocab', '📚 Kho từ vựng']], def: 'mix' },
    { key: 'kind', label: 'Hỏi kiểu nào khi đặt quân?', type: 'select', choices: [['listen', '🎧 Nghe, chọn nghĩa'], ['read', '👀 Đọc từ, chọn nghĩa'], ['type', '⌨️ Nhìn nghĩa, gõ từ'], ['mix', '🎲 Trộn cả ba kiểu']], def: 'listen' },
    { key: 'normal', label: 'Số giây trả lời (5–180)', type: 'number', min: 5, max: 180, def: 15 },
    { key: 'hard', label: 'Số giây cho Đột kích, Phá hủy, Hoán đổi: đọc mô tả tiếng Anh, chọn từ (5–180)', type: 'number', min: 5, max: 180, def: 20 },
    { type: 'tab', label: '🏆 Trận đấu' },
    { key: 'rounds', type: 'cards', label: 'Số hiệp', def: 3, choices: [[3, '3 hiệp', 'Nhanh gọn'], [5, '5 hiệp', 'Thêm Ô bí mật và Cấm – chọn, khoảng 30 phút']] },
    { key: 'roundMin', label: 'Số phút mỗi hiệp (1–20)', type: 'number', min: 1, max: 20, def: 4 },
    { key: 'places', label: 'Số lượt đặt quân mỗi bạn trong một hiệp (3–30, dùng lá không tính)', type: 'number', min: 3, max: 30, def: 10 },
    { key: 'choose', label: 'Số giây chọn ô hoặc lá (5–120)', type: 'number', min: 5, max: 120, def: 15 },
    { key: 'pickTime', label: 'Số giây chọn bài, đổi lá, cấm – chọn (10–300, ghi 0 là không giới hạn)', type: 'number', min: 0, max: 300, def: 60 },
    { key: 'react', label: 'Số giây quyết định lá phản ứng (3–60)', type: 'number', min: 3, max: 60, def: 10 },
    { key: 'raceN', label: 'Hòa chung cuộc thì đấu nhanh mấy câu (3–30)', type: 'number', min: 3, max: 30, def: 10 },
    { key: 'coin', label: 'Tung xu xem ai đi trước (tắt thì máy tự bốc)', type: 'toggle', def: true },
    { key: 'autoEnd', label: 'Tự chuyển lượt, không cần bấm "Kết thúc lượt"', type: 'toggle', def: false },
    { key: 'boxes', label: 'Trận 5 hiệp: có Ô bí mật', type: 'toggle', def: true, show: o => +o.rounds === 5 },
    { key: 'banPick', label: 'Trận 5 hiệp: hiệp cuối Cấm – chọn (cần bật ít nhất 11 lá)', type: 'toggle', def: true, show: o => +o.rounds === 5 },
    { key: 'confirm', label: 'Chạm 2 lần mới chốt ô (đỡ bấm nhầm)', type: 'toggle', def: true },
    { key: 'fx', label: 'Hiệu ứng động (tắt nếu tablet chạy chậm)', type: 'toggle', def: true },
    { type: 'tab', label: '🙈 Quay đi', show: o => o.seat === 'both' },
    { type: 'note', label: 'Tick vào lúc nào thì máy nhắc bạn kia quay đi. Bỏ tick thì chơi luôn, đỡ mất thời gian.', show: o => o.seat === 'both' },
    ...AWAY.map(([key, label, auto, when]) => ({ key, label, type: 'toggle', auto, show: o => o.seat === 'both' && (!when || when(o)) })),
    { type: 'tab', label: '🃏 Lá bài' },
    { key: 'cards', type: 'custom', def: T.IDS.slice(), render: cardPicker }
  ],
  start(ctx) {
    const o = ctx.opt;
    const openGuide = () => { const was = sh.paused; sh.paused = true; const close = () => { sh.closeOverlay(); if (was) sh.openPause(); else sh.paused = false; }; sh.overlay(h('div', { class: 'gdlg wide' }, h('h2', {}, '📖 Hướng dẫn'), NS.tacticsGuide(), h('button', { class: 'green', type: 'button', onclick: close }, '◀ Đã hiểu, quay lại'))); sh._backFn = close; };
    const sh = NS.shell(ctx.root, { title: '👑 Đại Chiến Vương Quyền', fullscreen: true, onRestart: ctx.restart, onExit: () => { NS.fullscreen.exit(); ctx.exit(); }, onGuide: openGuide, guideLabel: '📖 Luật chơi và các lá bài', synth: true });
    sh.el.classList.add('slim'); /* thanh tên thu gọn, nhường chỗ cho bàn chơi */
    const turnMode = o.seat === 'turn', numbered = !turnMode && o.deck === 'numbered', ROUNDS = +o.rounds === 5 ? 5 : 3;
    const chooseMs = (+o.choose || RULE.chooseMs / 1000) * 1000, confirmTap = o.confirm !== false;
    const normalMs = (+o.normal || RULE.normalMs / 1000) * 1000, hardMs = (+o.hard || RULE.hardMs / 1000) * 1000;
    const peeks = [+o.peek || 2, +o.peek || 2], PEEK_MS = 10000;
    const roundMs = (+o.roundMin || RULE.roundMs / 60000) * 60000, reactMs = (+o.react || RULE.reactMs / 1000) * 1000, raceN = +o.raceN || RULE.raceN;
    const pool = Array.isArray(o.cards) && o.cards.filter(id => T.IDS.includes(id)).length >= RULE.minPool ? T.IDS.filter(id => o.cards.includes(id)) : T.IDS;
    const boxesOn = o.boxes !== false;
    const pickSec = o.pickTime == null || o.pickTime === '' ? 60 : +o.pickTime, pickMs = pickSec > 0 ? Math.max(10, pickSec) * 1000 : 0;
    const away = key => isAway(o, key);
    let holder = -1; /* chơi theo lượt: ai đang cầm máy */
    let boxBlast = false; /* đòn đang tới là từ ô "?" */
    /* lá úp: hình mặt sau kèm số */
    const backNum = n => h('span', { class: 'tback' }, img('back'), h('b', {}, String(n)));
    const names = NS.cfg.teams, ic = t => NS.TEAM_ICON[t], who = t => ic(t) + ' ' + names[t], split = !turnMode && sh.split;
    const calm = !o.fx || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
    const stats = [{ right: 0, wrong: 0 }, { right: 0, wrong: 0 }], wrongWords = new Map();
    const wait = ms => sh.sleep(ms);

    /* ---------- khung màn hình ---------- */
    const bg = h('canvas', { class: 'tbg', width: 384, height: 240 }), cv = h('canvas', { class: 'tcv', width: BUF * UP, height: BUF * UP });
    const grid = h('div', { class: 'tgrid6' }), cells = [], bwrap = h('div', { class: 'tboard' }, cv, grid);
    const panel = [0, 1].map(t => { const st = h('div', { class: 'tpst' }), cards = h('div', { class: 'tpcards' }), msg = h('div', { class: 'tpmsg' }); return { el: h('div', { class: 'tpanel t' + t + (split && t === 1 ? ' flip' : '') }, st, cards, msg), st, cards, msg }; });
    const layer = h('div', { class: 'tlayer' }), full = h('div', { class: 'tfull' });
    const box = h('div', { class: 'tac' + (calm ? ' calm' : '') }, bg, panel[0].el, bwrap, panel[1].el, layer, full);
    sh.plainView().append(box); sh.area.classList.add('tacarea');
    for (let i = 0; i < 36; i++) { const b = h('button', { type: 'button', class: 'tcell6', 'aria-label': 'Hàng ' + ((i / 6 | 0) + 1) + ', cột ' + (i % 6 + 1) }); NS.tap(b, () => { if (!sh.paused && tapCell) tapCell(i); }); cells.push(b); grid.append(b); }
    let tapCell = null;
    const flash = () => { V.flashT = performance.now(); };
    const layout = () => {
      const W = sh.area.clientWidth, H = sh.area.clientHeight; if (!W || !H) return;
      const land = W / H > 1.12; box.classList.toggle('land', land); box.classList.toggle('port', !land);
      const bs = Math.floor(land ? Math.min(H - 8, W - 2 * Math.min(210, W * 0.26)) : Math.min(W - 8, H - 2 * Math.min(240, H * 0.24)));
      const pw = land ? (W - bs) / 2 - 10 : W - 8, ph = land ? H - 8 : (H - bs) / 2 - 8;
      const cw = Math.floor(land ? Math.min((pw - 30) / 2, (ph - 44 - Math.min(170, ph * 0.36)) / 3 - 6) : Math.min((pw * 0.62) / 4 - 8, (ph - 52) / 1.5));
      const dw = Math.floor(land ? Math.min((W - 40) / 7 - 9, ((H - 270) / 2 - 66) / 1.5, 160) : Math.min((W - 30) / 5 - 10, ((H - 290) / 3 - 66) / 1.5, 170));
      const sw = Math.floor(land ? Math.min((W - 40) / 9 - 9, ((H - 340) / 2 - 66) / 1.5, 140) : Math.min((W - 30) / 5 - 10, ((H - 340) / 3 - 66) / 1.5, 140)); /* màn đổi bài */
      const rw = Math.floor(Math.min((W - 80) / 4 - 10, (H / 2 - 100) / 1.5, 200));
      setTimeout(() => fit(box.querySelector('.tfull .tdraft')), 0);
      for (const [k, v] of [['--bs', bs], ['--pw', Math.floor(pw)], ['--ph', Math.floor(ph)], ['--cw', Math.max(40, cw)], ['--dw', Math.max(56, dw)], ['--rw', Math.max(50, rw)], ['--sw', Math.max(56, sw)]]) box.style.setProperty(k, v + 'px');
    };
    /* màn chọn bài: thu lá cho đến khi mọi thứ (kể cả phần giải thích và nút chốt) nằm gọn trong màn hình; chật quá mới bỏ dòng chữ dưới lá */
    const fit = host => {
      if (!host || !host.querySelector('.tgroups')) return;
      const over = () => host.scrollHeight > host.clientHeight + 1 || host.scrollWidth > host.clientWidth + 1;
      host.style.removeProperty('--gw'); host.classList.remove('nocap');
      const card = host.querySelector('.tgroups .tdcard'); if (!card || !card.offsetWidth) return;
      const shrink = min => { let w = card.offsetWidth; while (over() && w > min) { w -= 2; host.style.setProperty('--gw', w + 'px'); } };
      shrink(82);
      if (over()) { host.style.removeProperty('--gw'); host.classList.add('nocap'); shrink(40); }
    };
    const ro = window.ResizeObserver ? new ResizeObserver(layout) : null; if (ro) ro.observe(sh.area); layout();

    /* ---------- vẽ bàn cờ ---------- */
    const buf = document.createElement('canvas'); buf.width = buf.height = BUF; const g = buf.getContext('2d'), out = cv.getContext('2d'); out.imageSmoothingEnabled = false;
    const V = { skin: ['tower', 'tower'], board: T.newBoard(), locks: [], forts: [], boxes: [], dim: false, flashT: 0, scene: 0, pick: null, picked: [], win: null, winT: 0, hide: new Set(), team: 0, fx: [], parts: [], shake: 0 };
    const pos = i => [PAD + (i % 6) * A.C, PAD + (i / 6 | 0) * A.C];
    const frames = {};
    const frame = r => frames[r] || (frames[r] = (() => {
      const c = document.createElement('canvas'); c.width = c.height = BUF; const q = c.getContext('2d'), p = A.THEME[r].frame;
      [['#0c0e1a', 0], [p[3], 1], [p[2], 3], [p[1], 6], ['#ffd85c', 9], ['#0c0e1a', 10]].forEach(([col, m]) => { q.fillStyle = col; q.fillRect(m, m, BUF - 2 * m, BUF - 2 * m); });
      q.fillStyle = p[0]; for (let i = 12; i < BUF - 12; i += 12) { q.fillRect(i, 5, 6, 2); q.fillRect(i, BUF - 7, 6, 2); q.fillRect(5, i, 2, 6); q.fillRect(BUF - 7, i, 2, 6); }
      for (const [x, y] of [[0, 0], [BUF - 14, 0], [0, BUF - 14], [BUF - 14, BUF - 14]]) { q.fillStyle = '#0c0e1a'; q.fillRect(x, y, 14, 14); q.fillStyle = '#b87818'; q.fillRect(x + 1, y + 1, 12, 12); q.fillStyle = '#ffd85c'; q.fillRect(x + 1, y + 1, 10, 10); q.fillStyle = '#c8901c'; q.fillRect(x + 4, y + 4, 6, 6); q.fillStyle = '#fff4b0'; q.fillRect(x + 4, y + 4, 3, 3); }
      return c;
    })());
    const px = (x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, hh); };
    const ring = (x, y, m, c, w) => { g.fillStyle = c; const s = A.C - 2 * m; g.fillRect(x + m, y + m, s, w); g.fillRect(x + m, y + m + s - w, s, w); g.fillRect(x + m, y + m, w, s); g.fillRect(x + m + s - w, y + m, w, s); };
    const ease = p => 1 - (1 - p) ** 3;
    const piece = t => A.piece(V.skin[t], t);
    function tower(i, t, dy, now) {
      const [x, y] = pos(i); g.drawImage(piece(t), x, Math.round(y + (dy || 0)));
      if (dy || V.skin[t] !== 'tower') return; const c = A.TEAM[t].base, f = calm ? 0 : Math.floor(now / 160 + i * 1.7) % 4, tx = x + 24, ty = y + (t ? 2 : 3);
      px(tx, ty - 2, 1, 5, '#3a1808'); for (let k = 0; k < 8; k++) { const w = [0, 0, 1, 1, 0, 0, 1, 1][(k + f * 2) % 8]; px(tx + 1 + k, ty - 2 + w, 1, 4 - (k > 5 ? 1 : 0), k % 3 === 2 ? c[1] : c[3]); }
    }
    function draw(now) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(frame(V.scene), 0, 0);
      if (V.shake > now) g.translate(Math.round(Math.sin(now / 18) * 2), Math.round(Math.cos(now / 23) * 2));
      const blink = calm ? 0.7 : 0.55 + 0.45 * Math.sin(now / 190);
      for (let i = 0; i < 36; i++) {
        const [x, y] = pos(i), v = V.board[i];
        if (v === T.HOLE) { g.drawImage(A.hole(), x, y); if (!calm && (now / 260 + i * 3 | 0) % 7 === 0) px(x + 16 + (i * 7) % 16, y + 14, 1, 2, '#ff9040'); continue; }
        g.drawImage(A.tile(V.scene, v, (i + (i / 6 | 0)) % 2, i * 5 + (i / 6 | 0)), x, y);
        if (V.locks.includes(i)) g.drawImage(A.lock(), x, y);
        if (v === T.EMPTY && V.boxes.includes(i)) { g.globalAlpha = calm ? 1 : 0.7 + 0.3 * Math.sin(now / 240 + i); g.drawImage(A.q(), x, y - (calm ? 0 : Math.round(Math.sin(now / 320 + i) * 2))); g.globalAlpha = 1; }
      }
      if (V.pick) { /* ô chọn được: viền sáng, nháy một đợt ngắn lúc bắt đầu rồi đứng yên; đang dùng lá thì ô không chọn được tối đi */
        const on = !calm && now - V.flashT < 900, a = on ? 0.5 + 0.5 * Math.abs(Math.sin((now - V.flashT) / 140)) : V.dim ? 0.95 : 0.45;
        for (let i = 0; i < 36; i++) { const [x, y] = pos(i); if (V.pick.includes(i)) { g.globalAlpha = a; ring(x, y, 2, '#fff4b0', V.dim ? 3 : 2); } else if (V.dim && !V.picked.includes(i)) { g.globalAlpha = 0.55; px(x, y, A.C, A.C, '#05060f'); } g.globalAlpha = 1; }
      }
      for (let i = 0; i < 36; i++) if (V.board[i] >= 0 && V.board[i] < 2 && !V.hide.has(i)) tower(i, V.board[i], 0, now);
      for (const i of V.forts) { const [x, y] = pos(i); ring(x, y, 2, '#ffd85c', 2); px(x + 32, y + 30, 12, 9, '#0c0e1a'); px(x + 33, y + 31, 10, 4, '#ffd85c'); px(x + 34, y + 35, 8, 2, '#ffd85c'); px(x + 36, y + 37, 4, 1, '#ffd85c'); px(x + 37, y + 31, 2, 6, '#3478d0'); }
      for (const i of V.picked) { const [x, y] = pos(i); ring(x, y, 1, '#ffffff', 3); ring(x, y, 4, '#38b764', 2); }
      if (V.win) V.win.forEach((i, k) => { const [x, y] = pos(i), on = calm || (Math.floor((now - V.winT) / 110) - k) % 6 < 3; ring(x, y, 1, on ? '#ffffff' : '#ffd85c', 3); ring(x, y, 4, '#ff8c28', 1); });
      V.fx = V.fx.filter(f => { const p = (now - f.t0) / f.dur; if (p >= 1) { f.done(); return false; } if (p >= 0) f.draw(p, now); return true; });
      V.parts = V.parts.filter(p => { const q = (now - p.t0) / p.life; if (q >= 1) return false; if (q >= 0) { const s = q * p.life / 1000; px(p.x + p.vx * s, p.y + p.vy * s + 60 * p.g * s * s, p.s, p.s, q > 0.7 ? p.c2 : p.c); } return true; });
      out.drawImage(buf, 0, 0, BUF * UP, BUF * UP);
    }
    const fx = (dur, d) => new Promise(res => { const ms = calm ? 260 : dur; V.fx.push({ t0: performance.now(), dur: ms, draw: d, done: res }); });
    const burst = (x, y, n, cols, sp, gr) => { if (calm) n = Math.min(n, 6); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (0.35 + Math.random() * 0.65) * (sp || 60); V.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: gr == null ? 1 : gr, s: Math.random() > 0.6 ? 3 : 2, c: cols[i % cols.length], c2: cols[cols.length - 1], t0: performance.now(), life: 350 + Math.random() * 500 }); } };

    /* nền: mây trôi, sao nhấp nháy, vẽ thưa cho nhẹ máy */
    const bctx = bg.getContext('2d'); bctx.imageSmoothingEnabled = false;
    function drawBg(now) {
      bctx.drawImage(A.scene(V.scene), 0, 0); const c = A.cloud(V.scene);
      for (let k = 0; k < 5; k++) { const sp = 3 + k * 1.3, x = ((now / 1000 * sp + k * 101) % 500) - 100; bctx.globalAlpha = 0.9; bctx.drawImage(c, Math.round(x), 8 + k * 17); } bctx.globalAlpha = 1;
      const n = now / 1000;
      if (V.scene === 3) for (let i = 0; i < 34; i++) { const x = (A.hash(i, 1) * 384 + Math.sin(n * 0.7 + i) * 14 + 384) % 384, y = 90 + A.hash(i, 4) * 146 + Math.cos(n + i * 2) * 7; if (Math.sin(n * 2.2 + i * 1.7) > -0.2) { bctx.fillStyle = ['#c0ffe0', '#fff4a0', '#e0b0ff'][i % 3]; bctx.fillRect(x | 0, y | 0, 2, 2); } }
      else if (V.scene === 4) for (let i = 0; i < 40; i++) { const y = 240 - (A.hash(i, 1) * 240 + n * (12 + A.hash(i, 2) * 20)) % 240, x = (A.hash(i, 3) * 384 + Math.sin(n + i) * 6 + 384) % 384; bctx.fillStyle = ['#ffb050', '#ffe890', '#ff8c9c'][i % 3]; bctx.fillRect(x | 0, y | 0, i % 4 ? 1 : 2, 2); }
      else if (V.scene === 2) for (let i = 0; i < 46; i++) { const y = (A.hash(i, 1) * 240 + n * (9 + A.hash(i, 2) * 14)) % 240, x = (A.hash(i, 3) * 384 + Math.sin(n + i) * 5 + 384) % 384; bctx.fillStyle = '#ffffff'; bctx.fillRect(x | 0, y | 0, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
      else for (let i = 0; i < 26; i++) { const x = (A.hash(i, 1) * 384 + n * (V.scene ? 26 : 9) * (0.5 + A.hash(i, 2))) % 384, y = 120 + A.hash(i, 4) * 118 + Math.sin(n * 1.4 + i) * 5; bctx.fillStyle = V.scene ? '#ffd890' : ['#ffe8f0', '#fff4a0'][i % 2]; bctx.fillRect(x | 0, y | 0, 2, 1); }
    }
    let lastDraw = 0, lastBg = -1e9, wasPaused = null;
    const loop = now => {
      if (sh.dead) { if (ro) ro.disconnect(); return; }
      requestAnimationFrame(loop);
      if (sh.paused !== wasPaused) { wasPaused = sh.paused; box.classList.toggle('tpaused', sh.paused); } /* tạm dừng thì che câu hỏi, tránh xem đề khi đồng hồ đứng */
      if (now - lastBg > (calm ? 60000 : 110) || V.newScene) { lastBg = now; V.newScene = false; drawBg(now); }
      if (now - lastDraw > 33) { lastDraw = now; draw(now); }
    };
    requestAnimationFrame(loop);

    /* ---------- bảng hai bên ---------- */
    let ST = null, onCard = null, turnOf = -1; /* turnOf: đang là lượt của ai (-1 = chưa vào lượt) */
    const upd = S => {
      ST = S; V.board = S.board.slice(); V.locks = S.locks.map(k => k.cell); V.forts = S.forts.slice(); V.boxes = (S.boxes || []).map(b => b.cell);
      [0, 1].forEach(t => {
        const p = panel[t], tr = S.traps.filter(x => x.owner === t).length;
        const pts = S.pts[t]; if (sh.scores[t] !== pts) sh.setScore(t, pts);
        p.st.innerHTML = ''; p.st.append(...[h('span', { class: 'tplace' + (S.places[t] <= 2 ? ' low' : '') }, '🧩 còn ', h('b', {}, String(S.places[t])), ' lượt đặt'), h('span', {}, h('img', { src: A.pieceURL(V.skin[t], t), alt: '' }), h('b', {}, String(T.count(S.board, t))), ' quân'), h('span', {}, '🔗 chuỗi ', h('b', {}, String(T.longest(S.board, t)))), tr ? h('span', { class: 'ttrap' }, '🪤 ' + tr + ' bẫy') : null, S.bans.some(b => b.t === t && b.id === '*') ? h('span', {}, '⛓️ bị khóa bài') : S.bans.some(b => b.t === t && b.id === 'active') ? h('span', {}, '🧊 khóa lá chủ động') : null].filter(Boolean));
        drawCards(t);
      });
    };
    /* nhấn giữ lá úp của mình: hiện hiệu ứng bằng chữ nhỏ cạnh lá, thả tay là mất. Chạm nhanh vẫn là chọn lá */
    const holdRead = numbered && !!o.hold;
    let hint = null;
    const dropHint = () => { if (hint) hint.remove(); hint = null; };
    const showHint = (el, t, id) => {
      dropHint(); const p = panel[t].el, w = Math.min(200, p.clientWidth - 8), x = Math.max(4, Math.min(p.clientWidth - w - 4, el.offsetLeft + el.offsetWidth / 2 - w / 2));
      hint = h('div', { class: 'thint', style: 'width:' + w + 'px;left:' + x + 'px' }, h('b', {}, CARD[id].name + ': '), CARD[id].desc); p.append(hint);
      /* luôn nằm trong khung của bạn đó: trên lá, không đủ chỗ thì dưới lá, vẫn không đủ thì sang bên cạnh */
      const hh = hint.offsetHeight, above = el.offsetTop - hh - 4, below = el.offsetTop + el.offsetHeight + 4;
      if (above >= 2) hint.style.top = above + 'px';
      else if (below + hh <= p.clientHeight - 2) hint.style.top = below + 'px';
      else { const right = el.offsetLeft + el.offsetWidth + 6; hint.style.left = Math.max(4, right + w <= p.clientWidth - 4 ? right : el.offsetLeft - w - 6) + 'px'; hint.style.top = Math.max(2, Math.min(el.offsetTop, p.clientHeight - hh - 2)) + 'px'; }
    };
    const holdCard = (el, t, id, press) => {
      el.classList.add('thold'); el.addEventListener('contextmenu', e => e.preventDefault());
      el.addEventListener('pointerdown', e => {
        e.preventDefault(); if (sh.paused) return; let shown = false;
        const tm = setTimeout(() => { shown = true; showHint(el, t, id); }, 350);
        const up = ev => { if (ev.pointerId !== e.pointerId) return; clearTimeout(tm); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); dropHint(); if (!shown && ev.type === 'pointerup') press(); };
        addEventListener('pointerup', up); addEventListener('pointercancel', up);
      });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); } });
    };
    const drawCards = t => {
      const p = panel[t], S = ST; p.cards.innerHTML = '';
      T.handOf(S, t).forEach(id => {
        const n = S.decks[t].indexOf(id) + 1, left = T.leftOf(S, t, id), used = left <= 0, act = onCard && onCard.t === t, gift = n === 0;
        const hidden = turnMode && holder !== t; /* chơi theo lượt: bài của người không cầm máy thì úp */
        /* còn mấy lượt, đã dùng hay chưa: chỉ hiện khi đang là lượt của chính chủ. Đối thủ muốn biết thì phải dùng Tịch thu */
        const mine = turnOf === t && !hidden;
        const down = hidden || (numbered && !gift && !(mine && used) && !(act && onCard.open === id)); /* lá được tặng thì ai cũng biết, khỏi úp */
        const rest = mine && !used && T.spentNow(S, t, id); /* đã dùng trong hiệp này */
        const can = act && !used && (down || T.canPlay(S, t, id)), sel = act && onCard.sel === id; /* lá úp sáng như nhau để không lộ bài */
        const el = h('button', { type: 'button', class: 'tcard' + (mine && (used || (!down && T.spentNow(S, t, id))) ? ' used' : '') + (can ? ' can' : '') + (sel ? ' sel' : '') + (act && !can && !used ? ' cant' : ''), 'aria-label': hidden ? 'Lá úp' : down ? 'Lá úp số ' + n : CARD[id].name + (!mine ? '' : used ? ' (hết lượt)' : ' (còn ' + left + ' lượt)') },
          hidden ? img('back') : down ? backNum(n) : img(id), numbered && !down && !gift ? h('em', {}, String(n)) : null, mine && !down && !used ? h('u', { class: T.isAce(S, t, id) ? 'ace' : '' }, (T.isAce(S, t, id) ? '★' : '×') + left) : null, mine && used ? h('i', {}, 'HẾT LƯỢT') : null, !down && rest ? h('i', {}, 'ĐÃ DÙNG') : mine && !down && !used && T.barred(S, t, id) ? h('i', {}, 'BỊ KHÓA') : null);
        const press = () => {
          if (sh.paused) return;
          const c = CARD[id];
          if (hidden) { tell(t, '🙈 Bài của bạn kia.', 1500); return; }
          if (!mine) { tell(t, down ? '🔢 Lá số ' + n + ' đang úp.' : c.icon + ' ' + c.name + ': ' + (c.kind === 'react' ? c.desc : c.short), 3200); return; }
          if (used) { tell(t, c.icon + ' ' + c.name + ': đã hết lượt dùng.', 2000); return; }
          if (onCard && onCard.t === t) { onCard.fn(id); return; } /* chạm lá chỉ mở bảng hỏi, chưa dùng */
          tell(t, down ? '🔢 Lá số ' + n + ' đang úp.' : c.icon + ' ' + c.name + ' (còn ' + left + '): ' + (c.kind === 'react' ? c.desc : c.short), 3200);
        };
        if (holdRead && mine && down) holdCard(el, t, id, press); else NS.tap(el, press);
        p.cards.append(el);
      });
    };
    const say = (t, ...kids) => { panel[t].msg.innerHTML = ''; panel[t].msg.append(...kids.filter(Boolean)); };
    /* lời nhắn ngắn ngay trong bảng của bạn đó, đúng chiều bạn đó ngồi */
    const tell = (t, m, ms) => { NS.sfx('nope'); panel[t].el.querySelectorAll('.ttell').forEach(e => e.remove()); const e = h('div', { class: 'ttell' }, m); panel[t].el.append(e); setTimeout(() => e.remove(), ms || 2000); };
    const idle = t => say(t, h('div', { class: 'tidle' }, '⏳ Đến lượt ' + who(1 - t)));
    const bar = () => { const i = h('i', {}), n = h('b', {}); const el = h('div', { class: 'ttime' }, h('div', { class: 'tbar' }, i), n); return { el, set(l, all) { i.style.width = Math.max(0, l / all * 100) + '%'; n.textContent = Math.max(0, Math.ceil(l / 1000)); el.classList.toggle('low', l <= 4000); } }; };

    /* ---------- lớp giữa bàn: biểu ngữ, câu hỏi, hỏi lá phản ứng ---------- */
    const clearLayer = () => { layer.className = 'tlayer'; layer.innerHTML = ''; };
    /* cùng một nội dung cho cả hai bạn: khi chia đôi thì nửa trên xoay ngược */
    const both = (mk, cls) => { clearLayer(); layer.className = 'tlayer show ' + (cls || ''); if (split) { const a = mk(1), b = mk(0); a.classList.add('flip'); layer.append(a, b); } else layer.append(mk(0)); };
    const banner = async (ms, text, cls, sub) => { both(() => h('div', { class: 'tban ' + (cls || '') }, h('b', {}, text), sub ? h('small', {}, sub) : null), 'ban'); if (!(await wait(ms))) return; clearLayer(); };
    /* lá bài bay ra giữa bàn */
    const showCard = async (t, id, sub) => {
      clearLayer(); layer.className = 'tlayer show cine'; NS.sfx(id === 'double' || id === 'counter' || id === 'second' ? id : 'pow');
      layer.append(h('div', { class: 'tcine t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'trays' }), img(id), h('div', { class: 'tcap' }, who(t) + ' ' + (sub || 'dùng ' + CARD[id].name) + '!')));
      if (await wait(calm ? 1800 : 2200)) clearLayer(); /* dừng đủ lâu để cả hai kịp đọc */
    };
    /* vòng quay dọc của ô "?": các thẻ hiệu ứng lướt qua rồi dừng ở hiệu ứng nhận được */
    const reel = async (t, fx) => {
      const keys = Object.keys(T.BOXFX), F = T.BOXFX[fx], n = calm ? 3 : 24;
      const items = []; for (let i = 0; i < n; i++) items.push(keys[(i * 3 + t) % keys.length]); items[n - 1] = keys[(keys.indexOf(fx) + 3) % keys.length]; items.push(fx, keys[(keys.indexOf(fx) + 2) % keys.length]); /* hai thẻ kề bên khác thẻ trúng */
      const strip = h('div', { class: 'tstrip' }, items.map(k => h('div', { class: 'titem' + (T.BOXFX[k].good ? '' : ' bad') }, h('i', {}, T.BOXFX[k].icon), h('b', {}, T.BOXFX[k].name))));
      const note = h('div', { class: 'tcap treelnote' }, who(t) + ' mở ô bí mật...');
      clearLayer(); layer.className = 'tlayer show cine';
      layer.append(h('div', { class: 'tcine' + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'treel' }, strip), note));
      const step = 84, dur = calm ? 300 : 2600;
      strip.style.transform = 'translateY(' + step + 'px)';
      if (!(await wait(60))) return;
      strip.style.transition = 'transform ' + dur + 'ms cubic-bezier(.12,.7,.18,1)'; strip.style.transform = 'translateY(' + (step - step * n) + 'px)';
      const ticks = calm ? 1 : 16, gaps = Array.from({ length: ticks }, (_, k) => 1 + k * k / 24), sum = gaps.reduce((a, b) => a + b, 0); /* tiếng tạch thưa dần theo vòng quay */
      for (const gap of gaps) { NS.sfx('spin'); if (!(await wait(dur * gap / sum))) return; }
      strip.style.transition = 'none'; strip.style.transform = 'translateY(' + (step - step * n) + 'px)'; strip.children[n].classList.add('hit'); /* chốt đúng giữa khung dù hiệu ứng trượt còn trễ */ NS.sfx(fx === 'extra' ? 'extra' : F.good ? 'ok' : 'nope'); note.textContent = F.icon + ' ' + F.name + ': ' + F.text;
      if (await wait(2200)) clearLayer();
    };
    const yesNo = (t, id, title, sub, yes, no) => new Promise(res => {
      clearLayer(); layer.className = 'tlayer show dim'; const b = bar(); let done = false;
      const end = v => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); clearLayer(); res(v); };
      clock.hold++; /* đồng hồ hiệp đứng trong lúc bạn kia suy nghĩ */
      layer.append(h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tyn' }, img(id), h('div', {}, h('div', { class: 'tqh t' + t }, title), h('p', {}, sub), b.el, h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, yes), () => end(true)), NS.tap(h('button', { type: 'button' }, no), () => end(false)))))));
      const tm = NS.timer(reactMs, l => b.set(l, reactMs), () => end(false)); b.set(reactMs, reactMs);
    });

    /* bài úp: "chọn lá nào?" — trả về lá được chọn hoặc null. Chỉ hiện số của các lá chưa dùng */
    const pickNum = (t, title, sub) => new Promise(res => {
      clearLayer(); layer.className = 'tlayer show dim'; const b = bar(); let done = false;
      const end = v => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); clearLayer(); res(v); };
      clock.hold++; /* đồng hồ hiệp đứng trong lúc bạn kia suy nghĩ */
      const btns = T.faceDown(ST, t).map(id => { const n = ST.decks[t].indexOf(id) + 1; return NS.tap(h('button', { type: 'button', class: 'tnum', 'aria-label': 'Chọn lá số ' + n }, backNum(n)), () => end(id)); });
      layer.append(h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tyn' }, h('div', {}, h('div', { class: 'tqh t' + t }, title), h('p', {}, sub), b.el, h('div', { class: 'tnums' }, btns), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button' }, 'Không dùng'), () => end(null)))))));
      const tm = NS.timer(reactMs, l => b.set(l, reactMs), () => end(null)); b.set(reactMs, reactMs);
    });

    /* ---------- lá phản ứng của đối thủ: đưa máy, che hết bài và nước đi, quyết trong đúng 10 giây ---------- */
    /* màn che kín để chuyển máy cho `to`: chỉ người nhận bấm xác nhận thì mới đi tiếp. Không lộ gì của ván đấu */
    const passTo = (to, sub, sound) => new Promise(res => {
      NS.sfx(sound || 'handover');
      const from = 1 - to; clock.hold++; if (turnMode) { holder = -1; redraw(); }
      const go = () => { if (sh.paused) return; clock.hold--; if (turnMode) holder = to; setFull(null); redraw(); res(); };
      const card = h('div', { class: 'tcov t' + to }, h('b', {}, '📲 Đưa máy cho ' + who(to)), h('p', {}, sub), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, names[to] + ' đã cầm máy ▶'), go)));
      let nodes = [card];
      if (split) { const other = h('div', { class: 'tcov t' + from }, h('b', {}, who(from)), h('p', { class: 'big' }, '📲 Đưa máy cho ' + names[to]), h('p', {}, 'Đừng nhìn màn hình cho đến khi được trả máy.')); (to === 1 ? card : other).classList.add('flip'); nodes = to === 1 ? [card, other] : [other, card]; }
      setFull(nodes, 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
    });
    /* chỉ hiện bài của người phản ứng. Trả về mã lá được chọn hoặc null (hết giờ = không kích hoạt) */
    const reactPick = (t, wants, attack, cell) => new Promise(res => {
      /* nguyên nhân: đối thủ dùng lá gì, nhắm vào quân nào (bàn cờ thu nhỏ, quân bị nhắm viền đỏ) */
      const foe = 1 - t, deed = { strike: 'CHIẾM một quân của bạn', swap: 'ĐỔI CHỦ một quân của bạn', destroy: 'PHÁ HỦY một quân của bạn' }[attack];
      const why = h('div', { class: 'twhy' }, h('strong', {}, boxBlast ? '⚠️ ' + names[foe] + ' mở ô "?" được 💥 Phá' : '⚠️ ' + names[foe] + ' trả lời đúng lá ' + CARD[attack].icon + ' ' + CARD[attack].name), h('span', {}, 'và sắp ' + deed + ' (quân viền đỏ trên bàn cờ).'));
      const mini = h('div', { class: 'tmini' }, ST.board.map((v, i) => h('i', { class: (v === T.HOLE ? 'hole' : v >= 0 ? 'p' + v : '') + (i === cell ? ' hit' : '') }, v === 0 || v === 1 ? h('img', { src: A.pieceURL(V.skin[v], v), alt: '' }) : null)));
      const b = bar(), all = reactMs; let done = false;
      const end = v => { if (done || sh.paused) return; done = true; tm.stop(); clock.hold--; setFull(null); res(v); };
      clock.hold++;
      const cards = ST.decks[t].map((id, i) => {
        const gone = !T.leftOf(ST, t, id), can = !gone && (numbered || (wants.includes(id) && T.hasCard(ST, t, id) && !T.barred(ST, t, id)));
        const x = h('button', { type: 'button', class: 'tnum' + (can ? '' : ' off'), 'aria-label': numbered ? 'Chọn lá số ' + (i + 1) : CARD[id].name }, numbered && !gone ? backNum(i + 1) : img(id), numbered ? null : h('u', {}, '×' + T.leftOf(ST, t, id)));
        x.disabled = !can; return NS.tap(x, () => { if (can) end(id); });
      });
      setFull(h('div', { class: 'tcov treact t' + t + (split && t === 1 ? ' flip' : '') }, h('b', {}, who(t) + ' · lá phản ứng'), why, mini, h('p', {}, 'Muốn đỡ thì bấm ' + (numbered ? 'số của ' : '') + wants.map(w => CARD[w].name).join(' hoặc ') + '.'), b.el, h('div', { class: 'tnums' }, cards), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button' }, 'Không kích hoạt'), () => end(null)))), 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
      const tm = NS.timer(all, l => { b.set(l, all); if (l > 0 && l <= 3000 && l % 1000 === 0) NS.sfx('tick'); }, () => end(null)); b.set(all, all);
    });

    /* ---------- câu hỏi ---------- */
    const toRead = q => { if (q && q.listen) { q.listen = false; const w = q.say || (q.word && q.word.text); if (w) { q.stem = 'Nghĩa của "' + w + '" là gì?'; q.sub = q.word && q.word.ipa ? '/' + q.word.ipa + '/' : ''; } } return q; };
    /* nguồn câu: ngữ pháp HK1, kho từ vựng, hoặc trộn (mỗi câu chọn ngẫu nhiên một bên, bên kia dự phòng) */
    const fromSet = (lv, custom) => {
      const own = NS.customTacticsQ && NS.customTacticsQ(custom); if (own) return own;
      const set = o.qset || 'mix', bank = () => set !== 'vocab' && NS.bankQ ? NS.bankQ(lv) : null;
      const first = set === 'e5' || (set === 'mix' && NS.rand() < 0.5);
      return (first && bank()) || NS.levelQ(lv) || NS.nextMC({ level: 2 }) || bank();
    };
    const makeQ = hard => {
      let kind = o.kind || 'listen'; if (kind === 'mix') kind = NS.pick(['listen', 'read', 'type']);
      const lv = hard ? 2 : kind === 'type' ? 0 : 1;
      let q = fromSet(lv, lv);
      if (q && q.kind === 'mc' && (hard || kind === 'read' || !NS.hasTTS())) q = toRead(q);
      return q;
    };
    /* vẽ một câu vào host, trả về đúng/sai */
    const askIn = (host, t, q, limit, o2) => new Promise(res => {
      o2 = o2 || {}; let done = false; const b = bar(), all = Math.min(limit, q.timeLimit ? q.timeLimit * 1000 : limit);
      const listening = !!q.listen; if (listening) NS.music.hold(true); /* câu nghe: nhạc nhỏ dần đến khi làm xong */
      const foot = h('div', { class: 'tqfoot' }), el = h('div', { class: 'tq' + (q.long ? ' tqlong' : '') }, h('div', { class: 'tqh t' + t }, h('span', {}, o2.title || ''), b.el), h('div', { class: 'tqs' }, q.stem), q.sub ? h('div', { class: q.dir === 'def' ? 'adef' : 'aipa' }, q.sub) : null);
      const fin = (ok, late) => {
        done = true; tm.stop(); stats[t][ok ? 'right' : 'wrong']++; NS.sfx(ok ? 'ok' : 'bad'); NS.vibe(ok ? 30 : 80);
        const w = q.word || q.review; if (!ok && w) { if (q.word) NS.markWrong(q.word); wrongWords.set(w.id, w); }
        foot.innerHTML = ''; foot.append(h('div', { class: 'tqa ' + (ok ? 'ok' : 'no') }, (ok ? '✅ Đúng! ' : late ? '⏰ Hết giờ! ' : '❌ Sai rồi! ') + (q.explanation || (q.kind === 'type' ? q.text : q.options[q.answer]))));
        const freeze = !ok && !o2.hold; if (freeze) clock.hold++; /* đọc đáp án không mất giờ hiệp */
        wait(o2.hold || (ok ? 1500 : 3500)).then(v => { if (freeze) clock.hold--; if (listening) NS.music.hold(false); if (v) res(ok); });
      };
      let late;
      if (q.kind === 'type') {
        const L = [...q.text].filter(c => /[A-Za-z]/.test(c)).map(c => c.toUpperCase()), buff = Array(L.length).fill(''), slots = [], row = h('div', { class: 'tcells' }); let k = 0;
        q.text.split(' ').forEach(wd => { const g = h('span', { class: 'tword' }); [...wd].forEach(ch => { if (/[A-Za-z]/.test(ch)) { const e = h('span', { class: 'tcell' }); slots[k++] = e; g.append(e); } else g.append(h('span', { class: 'agap' }, ch)); }); row.append(g); }); /* má»i tá»« má»t nhÃ³m Äá» khÃ´ng xuá»ng dÃ²ng giá»¯a tá»« */
        const paint = () => buff.forEach((c, i) => { slots[i].textContent = c; }), stop = () => done || sh.paused;
        const show = ok => slots.forEach((e, i) => { e.classList.add(ok ? 'okc' : 'badc'); e.textContent = L[i]; });
        const kb = NS.kbd(ch => { if (stop() || ch === ' ') return; const i = buff.findIndex(c => !c); if (i >= 0) { buff[i] = ch; paint(); } }, () => { if (stop()) return; for (let i = buff.length - 1; i >= 0; i--) if (buff[i]) { buff[i] = ''; break; } paint(); },
          () => { if (stop()) return; if (buff.some(c => !c)) { sh.toast('Hãy điền đủ ' + buff.length + ' chữ cái'); return; } const ok = buff.join('') === L.join(''); show(ok); fin(ok); }, { enter: '✔ Trả lời' });
        kb.classList.add('compact'); el.append(row, kb, foot); late = () => { show(false); fin(false, true); };
      } else {
        const bs = q.options.map((tx, i) => NS.tap(h('button', { type: 'button', class: 'lopt' }, tx), () => pick(i))), pick = i => {
          if (done || (i >= 0 && sh.paused)) return; const ok = i === q.answer;
          bs.forEach((x, k) => { x.classList.add('locked'); if (k === q.answer) x.classList.add('right'); else if (k === i) x.classList.add('wrong'); }); fin(ok, i < 0);
        };
        if (q.listen) {
          let left = 4; const rb = h('button', { type: 'button', class: 'small green' }, '🔊 Bấm để nghe (4)'), slow = h('button', { type: 'button', class: 'small' }, '🐢 Chậm'), w = q.say || (q.word && q.word.text) || '';
          const again = r => { if (left <= 0 || done || sh.paused) return; left--; rb.textContent = '🔊 Nghe lại (' + left + ')'; rb.classList.remove('green'); NS.speak(w, { rate: r }); }; NS.tap(rb, () => again(0.9)); NS.tap(slow, () => again(0.6)); el.append(h('div', { class: 'lbtns' }, rb, slow));
        }
        const long = Math.max(...q.options.map(x => String(x).length)); el.append(h('div', { class: 'aqo' + (long > 26 ? ' one' : '') }, bs), foot); late = () => pick(-1);
      }
      host.append(el);
      const tm = NS.timer(all, l => { b.set(l, all); if (l > 0 && l <= 3000 && l % 1000 === 0) NS.sfx('tick'); }, () => { if (!done) late(); }); b.set(all, all);
    });

    /* ---------- màn che kín ---------- */
    const setFull = (node, cls) => { full.innerHTML = ''; full.style.backgroundImage = ''; full.className = 'tfull' + (node ? ' show ' + (cls || '') : ''); if (node) { full.append(...[].concat(node)); if (!Array.isArray(node) && node.classList.contains('tdraft')) fit(node); } };
    /* t = bạn đang giữ máy. back = true: gọi bạn kia quay lại */
    const cover = (t, back, sub, btn, cancel, away) => new Promise(res => {
      clock.hold++; const end = v => { if (sh.paused) return; clock.hold--; setFull(null); res(v); };
      const mine = h('div', { class: 'tcov t' + t }, h('b', {}, who(t)), h('p', {}, sub), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, btn), () => end(true)), cancel ? NS.tap(h('button', { type: 'button' }, cancel), () => end(false)) : null));
      const foe = h('div', { class: 'tcov t' + (1 - t) }, h('b', {}, who(1 - t)), h('p', { class: 'big' }, back ? '👀 Quay lại được rồi!' : away ? '🙈 Quay ra chỗ khác nhé!' : '🙈 Bạn quay đi nhé!'), h('p', {}, back ? 'Trận đấu tiếp tục.' : away || 'Đừng nhìn màn hình cho đến khi được gọi.'));
      if (split) (t === 1 ? mine : foe).classList.add('flip');
      setFull(split ? (t === 1 ? [mine, foe] : [foe, mine]) : [foe, mine], 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
    });

    const redraw = () => { if (ST) [0, 1].forEach(drawCards); };
    /* chơi theo lượt: che màn hình cho đến khi đúng người cầm máy */
    const handover = (t, sub) => new Promise(res => {
      if (!turnMode || holder === t) { res(); return; }
      holder = -1; redraw(); clock.hold++; NS.sfx('handover');
      const go = () => { if (sh.paused) return; clock.hold--; holder = t; setFull(null); redraw(); res(); };
      setFull(h('div', { class: 'tcov t' + t }, h('b', {}, '📲 Đưa máy cho ' + who(t)), h('p', {}, sub), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, 'Mình là ' + names[t] + ' ▶'), go))), 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
    });
    /* dùng một lần xem bài: ngửa cả bộ bài trong 10 giây rồi úp lại */
    const showHand = t => new Promise(res => {
      clock.hold++; const b = bar(); let done = false, tm = null;
      const end = () => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); setFull(null); res(); };
      const hand = ST.decks[t].map((id, i) => h('div', { class: 'tpk' + (T.leftOf(ST, t, id) ? '' : ' used') }, img(id), h('b', {}, String(i + 1)), h('small', {}, CARD[id].name + ' · còn ' + T.leftOf(ST, t, id) + (T.spentNow(ST, t, id) ? ' (đã dùng hiệp này)' : ''))));
      setFull(h('div', { class: 'tcov tpeek t' + t + (split && t === 1 ? ' flip' : '') }, h('b', {}, who(t) + ' · bài của bạn'), h('div', { class: 'tpkrow' }, hand), b.el, h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, 'Úp bài lại ▶'), end))), 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
      tm = NS.timer(PEEK_MS, l => b.set(l, PEEK_MS), end); b.set(PEEK_MS, PEEK_MS);
    });

    /* ---------- chọn bộ bài: lá được xếp theo nhóm công dụng ---------- */
    const rich = s => s.split('**').map((x, i) => (i % 2 ? h('b', {}, x) : x));
    /* dòng giải thích chi tiết dưới toàn bộ hàng bài */
    const detail = (box, id, hint) => { box.innerHTML = ''; box.append(h('span', {}, id ? [h('strong', {}, CARD[id].icon + ' ' + CARD[id].name + ': '), rich(CARD[id].more)] : rich(hint))); };
    /* mk(id) vẽ một lá trong danh sách ids; nhóm không còn lá nào thì ẩn */
    const grouped = (ids, mk) => h('div', { class: 'tgroups' }, T.GROUPS.map(gr => { const list = gr.cards.filter(id => ids.includes(id)); return list.length ? h('section', { class: 'tgroup g-' + gr.key }, h('h3', {}, gr.name), h('div', {}, list.map(mk))) : null; }).filter(Boolean));
    const screen = (t, cls) => h('div', { class: 'tdraft ' + cls + ' t' + t + (split && t === 1 ? ' flip' : '') });
    /* đếm ngược khi chọn bài. el = null nếu không giới hạn */
    const countdown = onEnd => {
      if (!pickMs) return { el: null, stop() {} };
      const el = h('div', { class: 'tclock', role: 'timer' }), set = l => { el.textContent = '⏱ ' + Math.max(0, Math.ceil(l / 1000)); el.classList.toggle('low', l <= 10000); };
      const tm = NS.timer(pickMs, l => { set(l); if (l > 0 && l <= 3000 && l % 1000 === 0) NS.sfx('tick'); }, onEnd);
      set(pickMs); return { el, stop: tm.stop };
    };
    const draftOne = t => new Promise(res => {
      const sel = [], els = {}, info = h('div', { class: 'tdinfo tdmore' }), slots = h('div', { class: 'tdslots' }), okb = h('button', { type: 'button', class: 'green' });
      const show = id => detail(info, id, numbered ? 'Thứ tự bạn chọn là **số 1 đến 4**. Nhớ kỹ số nào là lá gì, vào trận bài sẽ úp!' : 'Bấm vào lá để xem và chọn. Mỗi hiệp **mỗi lá chỉ dùng 1 lần**; ' + (ROUNDS === 5 ? '3 hiệp đầu' : 'cả trận') + ' được 2 lần (Tịch thu 3 lần).');
      const paint = () => { pool.forEach(id => { const k = sel.indexOf(id); els[id].classList.toggle('sel', k >= 0); els[id].querySelector('i').textContent = k >= 0 ? String(k + 1) : ''; }); okb.textContent = sel.length === RULE.deck ? '✔ Chốt bộ bài' : 'Đã chọn ' + sel.length + '/4'; okb.disabled = sel.length !== RULE.deck; slots.innerHTML = ''; for (let i = 0; i < RULE.deck; i++) { const e = sel[i] ? img(sel[i]) : h('span', {}, String(i + 1)); slots.append(numbered ? h('div', { class: 'tnslot' }, e, h('b', {}, String(i + 1))) : e); } };
      const cards = grouped(pool, id => (els[id] = NS.tap(h('button', { type: 'button', class: 'tdcard', 'aria-label': CARD[id].name }, img(id), h('i', {}), h('small', {}, CARD[id].short)), () => { if (sh.paused) return; const k = sel.indexOf(id); show(id); if (k >= 0) sel.splice(k, 1); else if (sel.length < RULE.deck) sel.push(id); else { detail(info, null, '**Đã đủ 4 lá.** Bỏ một lá trước nhé.'); NS.sfx('nope'); return; } NS.sfx('flip'); paint(); })));
      const pre = h('div', { class: 'tdpre' }, h('span', {}, 'Bộ gợi ý:'), T.PRESET.filter(p => p.cards.every(c => pool.includes(c))).map(p => NS.tap(h('button', { type: 'button', class: 'small' }, p.name), () => { if (sh.paused) return; sel.length = 0; sel.push(...p.cards); NS.sfx('flip'); show(null); paint(); })));
      const done = () => { time.stop(); setFull(null); res(sel.slice()); };
      NS.tap(okb, () => { if (sh.paused || sel.length !== RULE.deck) return; done(); });
      const time = countdown(() => { sel.push(...NS.shuffle(pool.filter(id => !sel.includes(id))).slice(0, RULE.deck - sel.length)); sh.toast('⏱ Hết giờ: máy chọn giúp cho đủ 4 lá'); done(); });
      const host = screen(t, 'tsel'); host.append(h('h2', {}, who(t) + ' · chọn 4 lá'), cards, info, h('div', { class: 'tdbot' }, slots, pre, okb), time.el || '');
      setFull(host, 'draft'); show(null); paint();
    });

    /* ---------- hiệp 5: cấm – chọn công khai ---------- */
    let draftNotes = [];
    const draftStep = (t, d) => new Promise(res => {
      const ban = d.kind === 'ban';
      const title = { first: 'CHỌN lá đầu tiên', pick: 'CHỌN 1 lá', ban: 'CẤM 1 lá', replace: 'CHỌN lá thay thế' }[d.kind];
      const hint = { first: 'Hai bạn được chọn trùng nhau.', pick: 'Không được trùng lá bạn kia đang cầm.', ban: 'Lá bị cấm thì cả hai không dùng được nữa.', replace: 'Lá chọn thay sẽ không bị cấm nữa.' }[d.kind];
      let sel = null; const els = {}, info = h('div', { class: 'tdinfo tdmore' });
      const okb = h('button', { type: 'button', class: ban ? 'tban-ok' : 'green' }, ban ? '✖ CẤM lá này' : '✔ Chọn lá này'); okb.disabled = true;
      const hand = p => h('div', { class: 'thnd t' + p + (p === t ? ' on' : '') }, h('b', {}, who(p)), h('div', {}, [0, 1, 2].map(i => (d.hands[p][i] ? img(d.hands[p][i]) : h('span', {}, String(i + 1))))));
      const cards = grouped(pool, id => {
        const can = d.list.includes(id), out = d.banned.includes(id), own = [0, 1].filter(p => d.hands[p].includes(id));
        const x = h('button', { type: 'button', class: 'tdcard' + (out ? ' out' : can ? '' : ' off'), 'aria-label': CARD[id].name }, img(id), h('i', {}), out ? h('em', { class: 'ttag bad' }, 'ĐÃ CẤM') : null, own.length ? h('span', { class: 'towner' }, own.map(ic).join('')) : null, h('small', {}, CARD[id].short));
        els[id] = x;
        return NS.tap(x, () => { if (sh.paused) return; detail(info, id); NS.sfx('flip'); sel = can ? id : null; pool.forEach(k => els[k] && els[k].classList.toggle('sel', k === sel)); okb.disabled = !sel; });
      });
      const done = id => { time.stop(); setFull(null); res(id); };
      NS.tap(okb, () => { if (sh.paused || !sel) return; done(sel); });
      const time = countdown(() => { sh.toast('⏱ Hết giờ: máy chọn giúp'); done(sel || NS.shuffle(d.list.slice())[0]); });
      const step = d.kind === 'first' ? 0 : ban || d.kind === 'replace' ? (d.banned.length > 2 ? 3 : 1) : d.banned.length > 2 ? 4 : 2;
      detail(info, null, hint);
      const host = screen(t, 'tsel tban-pick' + (ban ? ' banning' : ''));
      host.append(h('h2', {}, who(t) + ' · ' + title), h('div', { class: 'tprog' }, ['Lá đầu', 'Cấm 1', 'Chọn 2', 'Cấm 2', 'Chọn 3'].map((n, i) => h('span', { class: i === step ? 'on' : i < step ? 'done' : '' }, n))), h('div', { class: 'tnote' }, draftNotes.slice(-2).map(x => h('span', {}, x))), h('div', { class: 'thands' }, hand(0), hand(1)), cards, info, h('div', { class: 'tdbot' }, okb), time.el || '');
      setFull(host, 'draft');
    });
    /* mỗi bạn chọn kín 1 lá "át" được 2 lượt */
    const acePick = (t, hand) => new Promise(res => {
      let sel = null; const info = h('div', { class: 'tdinfo tdmore' }), okb = h('button', { type: 'button', class: 'green' }, '✔ Chốt lá át'); okb.disabled = true;
      const els = hand.map(id => NS.tap(h('button', { type: 'button', class: 'tdcard', 'aria-label': CARD[id].name }, img(id), h('i', {}), h('small', {}, CARD[id].short)), () => { if (sh.paused) return; sel = id; NS.sfx('flip'); detail(info, id); els.forEach((x, i) => { x.classList.toggle('sel', hand[i] === id); x.querySelector('i').textContent = hand[i] === id ? '★' : ''; }); okb.disabled = false; }));
      const done = id => { time.stop(); setFull(null); res(id); };
      NS.tap(okb, () => { if (sh.paused || !sel) return; done(sel); });
      const time = countdown(() => { sh.toast('⏱ Hết giờ: máy chọn giúp lá át'); done(sel || NS.shuffle(hand.slice())[0]); });
      detail(info, null, 'Lá át được **dùng 2 lần**, các lá còn lại **1 lần**. ' + (boxesOn ? 'Bạn còn được tặng thêm lá **🎲 Ô bí mật**.' : ''));
      const host = screen(t, 'tsel tace'); host.append(h('h2', {}, who(t) + ' · chọn lá "át"'), h('div', { class: 'tchand' }, els), info, h('div', { class: 'tdbot' }, okb), time.el || '');
      setFull(host, 'draft');
    });
    const reveal = decks => new Promise(res => {
      const row = t => { const r = h('div', { class: 'trev t' + t + (split && t === 1 ? ' flip' : '') }, h('b', {}, who(t)), h('div', {}, decks[t].map((id, i) => h('span', { class: 'tflip', style: '--d:' + (0.25 + i * 0.18) + 's' }, numbered ? backNum(i + 1) : [img('back', 'bk'), img(id, 'fr')])))); return r; };
      const go = NS.tap(h('button', { type: 'button', class: 'green' }, '⚔️ VÀO TRẬN'), () => { if (sh.paused) return; setFull(null); res(); });
      setFull([row(1), h('div', { class: 'trevmid' }, h('span', {}, numbered ? 'BÀI ĐÃ ÚP!' : 'LẬT BÀI!'), go), row(0)], 'reveal'); NS.sfx('pick');
    });

    /* hiệu ứng chọn lá (Hồi bài: lá của mình · Tịch thu: lá đối thủ). Bài không được xem thì chỉ hiện số */
    const pickCard = (t, id, owner, list) => new Promise(res => {
      const info = INFO(id);
      clearLayer(); layer.className = 'tlayer show dim'; const b = bar(); let done = false;
      const end = v => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); clearLayer(); res(v); };
      clock.hold++;
      /* chỉ dùng để hồi lá của mình: bài úp thì hiện số */
      const btns = list.map(c => {
        const n = ST.decks[owner].indexOf(c) + 1;
        const x = h('button', { type: 'button', class: 'tnum', 'aria-label': numbered ? 'Chọn lá số ' + n : CARD[c].name }, numbered ? backNum(n) : img(c), numbered ? null : h('u', {}, '×' + T.leftOf(ST, owner, c)));
        return NS.tap(x, () => end(c));
      });
      layer.append(h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tyn' }, h('div', {}, h('div', { class: 'tqh t' + t }, info.icon + ' ' + info.name), h('p', {}, info.then), b.el, h('div', { class: 'tnums' }, btns)))));
      const tm = NS.timer(chooseMs, l => b.set(l, chooseMs), () => end(null)); b.set(chooseMs, chooseMs);
    });
    /* lá bị tịch thu bay đi / được hồi sáng lên. Bài úp thì chỉ hiện số, không lộ lá */
    const cardFx = async (owner, id, kind, text, sub) => {
      clearLayer(); layer.className = 'tlayer show cine';
      const n = ST.decks[owner].indexOf(id) + 1, blind = numbered || turnMode;
      layer.append(h('div', { class: 'tcine tfx-' + kind + (split && owner === 1 ? ' flip' : '') }, h('div', { class: 'tfxc' }, blind ? backNum(n) : img(id), h('span', {}, kind === 'seize' ? '✋' : '♻️')), h('div', { class: 'tcap' }, text), sub ? h('div', { class: 'tcap' }, sub) : null));
      if (await wait(calm ? 1800 : 2400)) clearLayer();
    };

    /* ---------- thông báo giữa màn hình: chơi chung thì mỗi bạn một bản quay về phía mình ---------- */
    const announce = async (ms, cls, mk) => {
      const one = flip => h('div', { class: 'tann ' + cls + (flip ? ' flip' : '') }, mk());
      setFull(split ? [one(true), one(false)] : [one(false)], 'ann');
      if (await wait(calm ? ms * 0.7 : ms)) setFull(null);
    };
    const pickFx = (t, kind, id) => { NS.sfx('pick'); return announce(1900, 'pick t' + t, () => [h('b', {}, who(t) + (kind === 'replace' ? ' chọn lá thay' : ' chọn')), h('div', { class: 'tannc' }, img(id)), h('strong', {}, CARD[id].icon + ' ' + CARD[id].name)]); };
    const banFx = (t, id, owners) => { NS.sfx('ban'); NS.vibe(60); return announce(owners.length ? 3000 : 2300, 'ban t' + t, () => [h('b', {}, who(t) + ' CẤM'), h('div', { class: 'tannc' }, img(id), h('em', {}, 'CẤM')), h('strong', {}, CARD[id].icon + ' ' + CARD[id].name), h('small', {}, owners.length ? owners.map(p => who(p)).join(' và ') + ' mất lá này và được chọn lá thay' : 'Cả hai không dùng được lá này nữa')]); };
    const seizeFx = (t, id) => {
      const foe = 1 - t, left = T.leftOf(ST, foe, id); NS.sfx('seize'); NS.vibe(60);
      return announce(3400, 'seize t' + t, () => [h('b', {}, '🕵️ ' + who(t) + ' tịch thu'), h('div', { class: 'tannc' }, img(id), h('em', {}, '✋')), h('strong', {}, CARD[id].icon + ' ' + CARD[id].name + ' của ' + names[foe]), h('small', {}, names[foe] + ' mất 1 lượt, ' + (left ? 'còn ' + left + ' lượt' : 'lá này đã HẾT LƯỢT')), left ? h('small', {}, CARD[id].kind === 'react' ? 'Chưa dùng được cho đến hết lượt sau của ' + names[t] : names[foe] + ' không dùng được ở lượt tới') : null]);
    };

    /* ---------- Tịch thu ---------- */
    /* màn chọn lá có đếm giờ. need lá trong list thì bấm chốt được; hết giờ trả về null */
    const chooseCards = (who_, t, o2) => new Promise(res => {
      const sel = [], b = bar(), all = Math.max(chooseMs, 15000); let done = false, tm = null;
      const okb = h('button', { type: 'button', class: 'green' });
      const end = v => { if (done || sh.paused) return; done = true; tm.stop(); clock.hold--; setFull(null); res(v); };
      const paint = () => { els.forEach(([id, x]) => { x.classList.toggle('sel', sel.includes(id)); x.querySelector('i').textContent = sel.includes(id) ? '✔' : ''; }); okb.disabled = sel.length !== o2.need; okb.textContent = sel.length === o2.need ? o2.ok : 'Chọn ' + (o2.need - sel.length) + ' lá'; };
      const els = o2.cards.map(id => {
        const can = o2.list.includes(id), left = T.leftOf(ST, o2.owner, id);
        const x = h('button', { type: 'button', class: 'tdcard' + (can ? '' : ' off'), 'aria-label': CARD[id].name }, img(id), h('i', {}), can ? null : h('em', { class: 'ttag bad' }, id === 'mystery' ? 'KHÔNG TƯỚC ĐƯỢC' : 'HẾT LƯỢT'), h('small', {}, h('strong', {}, id === 'mystery' ? 'Lá được tặng' : 'còn ' + left + ' lượt'), h('br'), CARD[id].short));
        x.disabled = !can;
        return [id, NS.tap(x, () => { if (sh.paused || !can) return; const k = sel.indexOf(id); NS.sfx('flip'); if (k >= 0) sel.splice(k, 1); else { if (sel.length === o2.need) sel.shift(); sel.push(id); } paint(); })];
      });
      NS.tap(okb, () => { if (sel.length === o2.need) end(sel.slice()); });
      const host = screen(who_, 'tsel tseize');
      host.append(h('h2', {}, o2.title), h('div', { class: 'tnote' }, o2.lines.map(x => h('span', {}, x))), h('div', { class: 'tchand' }, els.map(e => e[1])), b.el, h('div', { class: 'tdbot' }, okb));
      clock.hold++; setFull(host, 'draft'); paint();
      tm = NS.timer(all, l => b.set(l, all), () => { done = false; end(null); }); b.set(all, all);
    });
    /* đối thủ (t) tự đưa ra 2 lá. Bài úp hoặc chuyền máy thì che kín trước khi hiện mặt bài */
    const offerCards = async (t, S, list) => {
      const from = 1 - t, secret = turnMode || (numbered && away('hideSeize')); ST = S; clearLayer(); V.picked = []; [0, 1].forEach(i => say(i));
      if (secret) await passTo(t, '🕵️ ' + names[from] + ' dùng Tịch thu. Bạn sắp chọn 2 lá để đưa ra, đừng để bạn kia thấy bài.');
      else await announce(2200, 'seize t' + from, () => [h('b', {}, '🕵️ ' + who(from) + ' dùng Tịch thu'), h('strong', {}, who(t) + ' chọn 2 lá để đưa ra')]);
      if (sh.dead) return null;
      const two = await chooseCards(t, t, { owner: t, cards: T.handOf(S, t), list, need: 2, ok: '✔ Đưa 2 lá này ra', title: who(t) + ' · đưa ra 2 lá', lines: [names[from] + ' sẽ lấy 1 lượt của 1 trong 2 lá bạn chọn.', 'Lá màu xám không tước được.'] }); if (sh.dead) return null;
      if (secret) await passTo(from, two ? 'Đã chọn xong 2 lá. Trả máy để ' + names[from] + ' lấy 1 lá.' : 'Hết giờ: máy chọn giúp 2 lá. Trả máy để ' + names[from] + ' lấy 1 lá.');
      sh.setActive(from); return two;
    };
    const seizePick = async (t, S, list) => {
      const foe = 1 - t, offered = list.length === 2;
      const x = await chooseCards(t, t, { owner: foe, cards: list, list, need: 1, ok: '✋ Tịch thu lá này', title: who(t) + ' · tịch thu 1 lá', lines: [offered ? names[foe] + ' đưa ra 2 lá này. Chọn 1 lá để lấy 1 lượt dùng.' : names[foe] + ' chỉ còn ' + list.length + ' lá tước được.', 'Lá bị lấy sẽ không dùng được ở lượt tới.'] });
      return x ? x[0] : null;
    };

    /* ---------- đổi bài trước hiệp 2 và 3 ---------- */
    const changeOne = (t, r, S) => new Promise(res => {
      const limit = T.swapLimit(r), deck = S.decks[t], canRestore = r >= 3, canSwap = r < 4;
      /* pairs: lá bỏ đi và lá lấy về · back: lá được hồi 1 lượt. Mỗi cái tốn 1 suất */
      const pairs = [], back = []; let seen = null;
      const host = screen(t, 'tchange');
      const done = change => { if (sh.paused) return; time.stop(); setFull(null); res(change); };
      const time = countdown(() => { sh.toast('⏱ Hết giờ: giữ nguyên bài'); done(null); });
      const left = id => T.leftOf(S, t, id);
      const card = (id, cls, badge, label, tag, onTap) => NS.tap(h('button', { type: 'button', class: 'tdcard ' + cls, 'aria-label': CARD[id].name }, img(id), h('i', {}, badge), tag ? h('em', { class: 'ttag ' + tag[0] }, tag[1]) : null, h('small', {}, label)), () => { if (sh.paused) return; NS.sfx('flip'); seen = id; onTap(); paint(); });
      const uses = id => h('strong', {}, left(id) ? 'còn ' + left(id) + ' lượt' : 'HẾT LƯỢT');
      const act = (cls, label, off, onTap) => { const x = h('button', { type: 'button', class: 'small ' + cls }, label); x.disabled = off; return NS.tap(x, () => { if (sh.paused) return; NS.sfx('flip'); onTap(); paint(); }); };
      const paint = () => {
        const free = limit - pairs.length - back.length, waiting = pairs.some(p => !p.inn);
        const hand = deck.map((id, i) => {
          const pair = pairs.find(p => p.out === id), k = pairs.indexOf(pair), on = back.includes(id);
          const unswap = () => pairs.splice(pairs.indexOf(pair), 1), unrestore = () => back.splice(back.indexOf(id), 1);
          return h('div', { class: 'tcol' },
            card(id, pair ? 'out' : on ? 'sel' : '', String(i + 1), on ? h('strong', {}, left(id) + ' → ' + (left(id) + 1) + ' lượt') : uses(id), pair ? ['bad', '✖ BỎ' + (limit > 1 ? ' ' + (k + 1) : '')] : on ? ['good', '+1 LƯỢT'] : null, () => {}),
            h('div', { class: 'tbtns' },
              !canSwap ? null : act(pair ? 'pickbad' : '', pair ? 'Thôi đổi' : '🔄 Đổi', !pair && !on && !free, () => { seen = id; if (pair) unswap(); else { if (on) unrestore(); pairs.push({ out: id, inn: null }); } }),
              canRestore ? act(on ? 'green' : '', on ? 'Thôi hồi' : '♻️ Hồi', !on && (left(id) > 0 || (!pair && !free)), () => { seen = id; if (on) unrestore(); else { if (pair) unswap(); back.push(id); } }) : null));
        });
        const others = !canSwap ? null : grouped(pool.filter(id => !deck.includes(id)), id => {
          const pair = pairs.find(p => p.inn === id), k = pairs.indexOf(pair);
          return card(id, pair ? 'sel' : pairs.length ? '' : 'wait', '', CARD[id].short, pair ? ['good', '✔ LẤY' + (limit > 1 ? ' ' + (k + 1) : '')] : null, () => {
            if (pair) pair.inn = null; else if (pairs.length) (pairs.find(p => !p.inn) || pairs[pairs.length - 1]).inn = id; });
        });
        const sum = pairs.map(p => 'Bỏ ' + CARD[p.out].name + ' → ' + (p.inn ? 'Lấy ' + CARD[p.inn].name : 'chưa chọn lá mới')).concat(back.map(id => '+1 lượt ' + CARD[id].name)).join('     ') || (canSwap ? 'Chưa thay đổi gì.' : 'Chưa hồi lá nào.');
        const n = pairs.length + back.length, ok = h('button', { type: 'button', class: 'green' }, !n ? 'Giữ nguyên bài ▶' : waiting ? 'Chọn lá mới đã' : '✔ Xác nhận'); ok.disabled = waiting;
        const info = h('div', { class: 'tdinfo tdmore' });
        detail(info, seen, !canSwap ? 'Hiệp này **không được đổi lá**. Chỉ hồi lá đã **hết sạch lượt**, mỗi lá thêm 1 lượt.' : canRestore ? '**Đổi:** lá mới chỉ có **1 lượt**. **Hồi:** lá đã hết được thêm 1 lượt.' : 'Chạm một lá để xem nó làm gì.');
        host.innerHTML = '';
        host.append(h('h2', {}, who(t) + ' · trước hiệp ' + r),
          h('div', { class: 'tstep on' }, h('span', {}, !canSwap ? 'Chỉ hồi lá: tối đa 2 lá đã hết lượt' : canRestore ? 'Bạn có ' + limit + ' suất: đổi hoặc hồi, trộn được' : 'Bạn được đổi 1 lá'), canRestore ? h('b', {}, '· còn ' + free) : null),
          h('div', { class: 'tchand' }, hand),
          canSwap ? h('div', { class: 'tstep' + (waiting ? ' on' : '') }, h('span', {}, waiting ? '👇 Chạm lá MỚI muốn lấy' : 'Các lá khác (bấm "Đổi" ở trên rồi chọn)')) : null,
          others, h('div', { class: 'tsum' }, sum), info,
          h('div', { class: 'tdbot' }, NS.tap(ok, () => { if (!waiting) done(n ? { swap: pairs.map(p => [p.out, p.inn]), restore: back.slice() } : null); })), time.el || '');
        if (host.isConnected) fit(host);
      };
      setFull(host, 'draft'); paint();
    });

    /* ---------- đồng hồ hiệp ---------- */
    const clock = { hold: 0, up: false, tm: null };
    const mmss = l => Math.floor(Math.max(0, l) / 60000) + ':' + String(Math.ceil(Math.max(0, l) / 1000) % 60).padStart(2, '0');
    const label = l => sh.setInfo('Hiệp ' + clock.round + '/' + ROUNDS + ' · ⏱ ' + mmss(Math.ceil(l / 1000) * 1000));
    const startClock = r => { if (clock.tm) clock.tm.stop(); clock.hold = 0; clock.up = false; clock.round = r; const tm = clock.tm = NS.timer(roundMs, l => { if (clock.hold) { tm.add(100); return; } label(l); if (l === 30000) NS.sfx('warn'), sh.toast('⏱ Còn 30 giây!', 1600); }, () => { clock.up = true; label(0); NS.sfx('whistle'); sh.toast('⏰ Hết giờ! Làm xong nước này rồi tính điểm.', 2200); }); label(roundMs); };

    /* ---------- nối luật với màn hình ---------- */
    const centre = i => { const [x, y] = pos(i); return [x + 24, y + 24]; };
    const FX = {
      async race() {},
      async place({ t, cell }) { const [x, y] = centre(cell); V.hide.add(cell); V.board[cell] = t; NS.sfx('flip'); await fx(380, p => { const q = p * p; tower(cell, t, -Math.max(6, y - 20) * (1 - q), 0); }); V.hide.delete(cell); NS.sfx('place'); burst(x, y + 14, 14, ['#fff4d0', '#d8c0a0', '#a08870'], 55, 0.5); await wait(900); },
      async miss({ t }) { await banner(1400, '❌ ' + names[t] + ' mất lượt', 'bad'); },
      async timeout({ t }) { NS.sfx('timeout'); await banner(1600, '⏰ Hết giờ chọn!', 'bad', who(t) + ' mất lượt'); },
      async stuck({ t }) { await banner(1800, 'Không còn nước đi', 'bad', who(t) + ' bỏ lượt này'); },
      async card({ t, card, targets }) { boxBlast = false; V.picked = targets || []; await showCard(t, card); },
      async counter({ t }) { await showCard(t, 'counter', 'phản đòn'); },
      async lost({ t, cell }) { const [x, y] = centre(cell); NS.sfx('boom'); burst(x, y, 34, ['#ffffff', '#ffd0ff', '#d070e0'], 90); V.board[cell] = T.EMPTY; await banner(1500, '🪞 Phản đòn!', 'bad', who(t) + ' mất 1 quân'); },
      async boxset({ cell }) { const [x, y] = centre(cell); V.boxes = V.boxes.concat(cell); NS.sfx('boxset'); burst(x, y, 22, ['#ffffff', '#fff4a0', '#ffd050'], 60, 0.2); await wait(500); },
      async boxlost() { boxBlast = false; await banner(1400, '💨 Ô "?" tan biến', '', 'Ô đó thành ô thường'); },
      async box({ t, fx }) { boxBlast = fx === 'blast'; await reel(t, fx); },
      async boom({ cell }) { const [x, y] = centre(cell); NS.sfx('bomb'); await wait(470); V.shake = performance.now() + (calm ? 0 : 420); burst(x, y, 50, ['#fff6c0', '#ffd850', '#ff7820', '#5c2828'], 120); V.board[cell] = T.EMPTY; await wait(1100); },
      async boomblock({ cell }) { const [x, y] = centre(cell); NS.sfx('fort'); burst(x, y, 30, ['#ffffff', '#ffe27a', '#e8ac2c'], 80, 0.1); await banner(1700, '🏰 Giáp đỡ được Nổ!', ''); },
      async freeze({ t }) { NS.sfx('freeze'); await banner(1900, '🧊 Đóng băng!', 'trap', who(1 - t) + ' không dùng được lá chủ động ở lượt tới'); },
      async jam({ t }) { NS.sfx('jam'); await banner(1900, '⛓️ Kẹt tay!', 'bad', who(t) + ' không dùng được lá chủ động ở lượt tới'); },
      async draft({ t, kind, card }) { draftNotes.push(who(t) + (kind === 'replace' ? ' chọn lá thay: ' : ' chọn: ') + CARD[card].name); await pickFx(t, kind, card); },
      async ban({ t, card, owners }) { draftNotes.push(who(t) + ' CẤM ' + CARD[card].name + (owners.length ? ' · ' + owners.map(p => names[p]).join(' và ') + ' mất lá, chọn lá thay' : '')); await banFx(t, card, owners); },
      async second({ t }) { await showCard(t, 'second', 'dùng Cơ hội thứ hai'); },
      async flip({ t }) { NS.sfx('nope'); await banner(1800, '❌ Chọn nhầm lá', 'bad', who(t) + ': lá không có tác dụng, không mất lượt dùng'); },
      async seize({ t, card }) { await seizeFx(t, card); },
      async recall({ t, card }) { NS.sfx('recall'); await cardFx(t, card, 'recall', '♻️ Hồi bài!', 'Một lá của ' + names[t] + ' được thêm 1 lượt'); },
      async changed() {},
      async pass() {},
      async swap({ t, from, cell }) {
        const [x0, y0] = pos(from), [x1, y1] = pos(cell); V.board[from] = T.EMPTY; V.board[cell] = T.EMPTY; V.forts = V.forts.filter(i => i !== from); NS.sfx('swap');
        await fx(700, p => { const q = ease(p), up = Math.sin(q * Math.PI) * 30; g.drawImage(piece(t), Math.round(x0 + (x1 - x0) * q), Math.round(y0 + (y1 - y0) * q - up)); g.drawImage(piece(1 - t), Math.round(x1 + (x0 - x1) * q), Math.round(y1 + (y0 - y1) * q + up)); });
        V.board[from] = 1 - t; V.board[cell] = t; NS.sfx('place'); burst(x0 + 24, y0 + 30, 14, ['#ffffff', '#e0b0ff', '#a878e0'], 60, 0.3); burst(x1 + 24, y1 + 30, 14, ['#ffffff', '#e0b0ff', '#a878e0'], 60, 0.3); await wait(1100);
      },
      async fort({ t, cell }) { const [x, y] = centre(cell); V.forts = V.forts.concat(cell); NS.sfx('fort'); burst(x, y, 26, ['#ffffff', '#ffe27a', '#e8ac2c'], 75, 0.1); await banner(1800, '🏰 Gia cố!', '', 'Một quân của ' + names[t] + ' được bảo vệ đến hết hiệp'); },
      async seal({ t }) { NS.sfx('seal'); await banner(1900, '⛓️ Khóa bài!', 'bad', who(1 - t) + ' không kích hoạt được lá ở lượt tới'); },
      async strike({ t, cell }) {
        const [x, y] = centre(cell), c = A.TEAM[t].base; NS.sfx('strike');
        await fx(420, p => { for (let k = 0; k < 22; k++) { const a = -2.4 + (p * 3.6 - k * 0.07), r = 22; if (a < -2.4 || a > 0.9) continue; const w = 4 - k * 0.17; px(x + Math.cos(a) * r - w / 2, y + Math.sin(a) * r - w / 2, Math.max(1, w | 0), Math.max(1, w | 0), k < 6 ? '#ffffff' : k < 13 ? '#ffe27a' : c[3]); } });
        V.shake = performance.now() + (calm ? 0 : 200); burst(x, y, 30, ['#ffffff', '#ffe27a', c[3], c[1]], 95); V.board[cell] = t; NS.sfx('place'); await wait(1200);
      },
      async destroy({ cell }) {
        const [x, y] = centre(cell); NS.sfx('destroy'); V.shake = performance.now() + (calm ? 0 : 520);
        burst(x, y, 60, ['#fff6c0', '#ffd850', '#ff7820', '#5c2828'], 130); V.board[cell] = T.HOLE;
        await fx(620, p => { const R = 8 + ease(p) * 30; for (let k = 0; k < 90; k++) { const a = k * 0.42, r = R * (0.35 + 0.65 * A.hash(k, 3)); if (A.hash(k, 7) < p * 1.1 - 0.1) continue; const s = 7 - p * 5 | 0; px(x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r - s / 2, s + 1, s + 1, ['#fff6c0', '#ffd850', '#ff9c2c', '#e04c18', '#5c2828'][Math.min(4, (p * 3 + r / 24) | 0)]); } }); await wait(350);
      },
      async shield({ t, cell }) {
        boxBlast = false;
        const [x, y] = centre(cell); await showCard(t, 'shield', 'chặn đòn bằng Lá chắn'); NS.sfx('shield');
        burst(x, y, 24, ['#ffffff', '#a8f0ff', '#48b8e8'], 80, 0);
        await fx(800, p => { const R = 14 + ease(Math.min(1, p * 2)) * 12; for (let k = 0; k < 64; k++) { const a = k * Math.PI / 32; if (p > 0.6 && (k + (p * 20 | 0)) % 3) continue; px(x + Math.cos(a) * R, y + Math.sin(a) * R, 2, 2, k % 8 < 3 ? '#ffffff' : '#5cd0f0'); px(x + Math.cos(a) * (R - 3), y + Math.sin(a) * (R - 3), 1, 1, '#a8f0ff'); } });
      },
      async move({ moves }) {
        for (const { team, from, cell } of moves) {
          const [x0, y0] = pos(from), [x1, y1] = pos(cell); V.board[from] = T.EMPTY; NS.sfx('move');
          await fx(520, p => { const q = ease(p), x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 18; for (let k = 0; k < 8; k++) { const w = Math.max(0, q - k * 0.05), a = x0 + (x1 - x0) * w + 24, b = y0 + (y1 - y0) * w + 36; px(a, b, 3, 3, k % 2 ? '#ffffff' : '#98f0b8'); } g.drawImage(piece(team), Math.round(x), Math.round(y)); });
          V.board[cell] = team; NS.sfx('place'); burst(x1 + 24, y1 + 38, 16, ['#ffffff', '#98f0b8', '#44c888'], 60, 0.4); await wait(700);
        }
      },
      async trapset({ t }) { NS.sfx('trapset'); await banner(1900, '🪤 Đã úp 2 bẫy!', 'trap', 'Hai ô trống nào đó có bẫy của ' + names[t] + '…'); },
      async trapped({ t, cell }) {
        const [x, y] = pos(cell); V.picked = [cell]; NS.sfx('trapped'); NS.vibe(120);
        await fx(900, p => { const shut = p > 0.3; if (shut && !V._sn) { V._sn = true; V.shake = performance.now() + (calm ? 0 : 260); burst(x + 24, y + 28, 30, ['#ffffff', '#c0d0e4', '#7cc45c', '#c8682c'], 90); } g.drawImage(A.trap(!shut), x, y + (shut && !calm ? Math.round(Math.sin(p * 60)) : 0)); }); V._sn = false; V.picked = [];
        await banner(1900, '🪤 Dính bẫy!', 'bad', who(t) + ' bị hủy nước đi');
      },
      async block({ cell }) {
        const [x, y] = pos(cell); NS.sfx('block'); await fx(520, p => { g.globalAlpha = Math.min(1, p * 1.6); const k = 1 + (1 - ease(p)) * 0.9, s = Math.round(48 * k); g.drawImage(A.lock(), Math.round(x + 24 - s / 2), Math.round(y + 24 - s / 2), s, s); g.globalAlpha = 1; }); V.locks = V.locks.concat(cell); burst(x + 24, y + 24, 20, ['#ffffff', '#a8f0ff', '#44ccdc'], 70, 0.2); await wait(250);
      },
    };

    /* ---------- tung xu: một bạn chọn mặt, bạn kia nhận mặt còn lại, đoán trúng thì đi trước ---------- */
    const SIDE = ['☀️ Mặt Trời', '🌙 Mặt Trăng'];
    /* hai bạn thay phiên nhau được chọn mặt, nhớ qua các trận */
    const chooser = () => { const t = +NS.LS.get('pg-coin-turn', 0) === 1 ? 1 : 0; NS.LS.set('pg-coin-turn', 1 - t); return t; };
    /* xu bay lên, lộn nhiều vòng, rơi xuống, nảy hai cái rồi lắc cho đến khi nằm yên ở mặt res. Tạm dừng thì xu đứng yên */
    const spin = (cw, cn, sd, res) => new Promise(ok => {
      const T1 = calm ? 300 : 1700, B1 = calm ? 0 : 420, B2 = calm ? 0 : 260, W = calm ? 0 : 800, to = 360 * (calm ? 1 : 6) + res * 180;
      let d = 0, last = performance.now(), hit = 0;
      const pose = (y, rx, ry, tilt) => { const k = 1 - Math.min(y / 1.5, 1) * 0.55; cw.style.transform = 'translateY(calc(var(--cs) * ' + (-y).toFixed(3) + ')) rotateX(' + (-tilt) + 'deg)'; cn.style.transform = 'rotateY(' + ry + 'deg) rotateX(' + rx + 'deg)'; sd.style.transform = 'scale(' + k + ')'; sd.style.opacity = 0.5 * k; };
      const frame = now => {
        if (sh.dead) { ok(false); return; }
        if (!sh.paused) d += Math.max(0, Math.min(100, now - last));
        last = now;
        const n = d >= T1 + B1 + B2 ? 3 : d >= T1 + B1 ? 2 : d >= T1 ? 1 : 0; if (n > hit) { hit = n; NS.sfx('place'); NS.vibe(20); }
        if (d < T1) { const p = d / T1, e = p * (2 - p) * 0.35 + p * 0.65; pose(4 * p * (1 - p) * 1.1, (to - 35) * e, Math.sin(p * Math.PI * 2) * 18, Math.sin(p * Math.PI) * 12); }
        else if (d < T1 + B1) { const q = (d - T1) / B1; pose(4 * q * (1 - q) * 0.3, to - 35 + 55 * q, 0, 0); }
        else if (d < T1 + B1 + B2) { const u = (d - T1 - B1) / B2; pose(4 * u * (1 - u) * 0.1, to + 20 - 30 * u, 0, 0); }
        else if (d < T1 + B1 + B2 + W) { const w = (d - T1 - B1 - B2) / W, a = (1 - w) ** 2; pose(0, to - 10 * a * Math.cos(w * 20), Math.sin(w * 20) * 9 * a, 0); }
        else { pose(0, to, 0, 0); ok(true); return; }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    const toss = async () => {
      const c = chooser(), coinEl = h('div', { class: 'tc3' }), sd = h('i', { class: 'tcsh' });
      for (let z = -5; z <= 5; z++) coinEl.append(h('b', { class: 'tce', style: 'transform:translateZ(' + z + 'px);background:' + (z % 2 ? '#8a6a20' : '#c9a64a') }));
      [0, 1].forEach(side => coinEl.append(h('img', { class: 'tcf f' + side, src: A.coinURL(side), alt: '' })));
      const wrap = h('div', { class: 'tcw' }, coinEl), stage = h('div', { class: 'tcstage' }, sd, wrap);
      const top = h('p', { class: 'big flip' }), msg = h('p', { class: 'big' }), ctl = h('div', { class: 'tynb' });
      const card = h('div', { class: 'tcov tcoin t' + c }, split ? top : null, stage, msg, ctl);
      const say2 = text => { msg.textContent = text; top.textContent = text; };
      clearLayer(); if (turnMode) { holder = -1; redraw(); } /* màn chung: sau đó ai cầm máy thì nhắc đưa lại */
      setFull(card, 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
      say2(who(c) + ' chọn mặt xu');
      if (split) { top.style.visibility = 'hidden'; if (c === 1) card.classList.add('flip'); } /* lúc chọn thì cả khung quay về phía bạn được chọn */
      const face = await new Promise(ok => {
        SIDE.forEach((name, side) => ctl.append(NS.tap(h('button', { type: 'button', class: 'tcpick' }, h('img', { src: A.coinURL(side), alt: '' }), name.slice(name.indexOf(' ') + 1)), () => { if (!sh.paused) ok(side); })));
      });
      if (sh.dead) return null;
      ctl.innerHTML = ''; card.classList.remove('flip'); top.style.visibility = '';
      const faceOf = t => SIDE[t === c ? face : 1 - face];
      say2(who(0) + ': ' + faceOf(0) + '\n' + who(1) + ': ' + faceOf(1));
      NS.sfx('pow');
      const res = Math.random() < 0.5 ? 0 : 1, win = res === face ? c : 1 - c;
      if (!(await spin(wrap, coinEl, sd, res))) return null;
      NS.sfx('pick'); card.classList.remove('t0', 't1'); card.classList.add('t' + win);
      say2(SIDE[res] + '!\n' + who(win) + ' đi trước!');
      if (!(await wait(calm ? 1500 : 2400))) return null;
      setFull(null); return win;
    };

    const ui = {
      dead: () => sh.dead, timeUp: () => clock.up, toss,
      updated: S => { if (!sh.dead) upd(S); },
      event: async (k, d, S) => { if (k !== 'place' && k !== 'miss') NS.vibe(20); if (FX[k]) await FX[k](d, S); if (['destroy', 'block', 'shield', 'strike'].includes(k)) await wait(700); if (k === 'destroy') boxBlast = false; if (!['card', 'second', 'flip'].includes(k)) V.picked = []; },
      draft: async () => {
        const d = [];
        for (const t of [0, 1]) {
          if (turnMode) await handover(t, 'Chọn 4 lá cho cả trận.'); else if (away('hideDraft')) await cover(t, false, 'Chọn 4 lá cho cả trận. Chỉ mình bạn xem.', 'Bạn ấy quay đi rồi ▶'); else await wait(400); if (sh.dead) return d;
          d[t] = await draftOne(t); if (sh.dead) return d;
        }
        if (turnMode) return d; /* theo lượt: bài của ai người nấy xem, không lật chung */
        if (away('hideDraft')) await cover(1, true, 'Hai bộ bài đã chốt!', '🎴 Lật bài'); else await wait(400); if (sh.dead) return d;
        await reveal(d); return d;
      },
      changeCards: async (t, r, S) => {
        V.pick = null; V.dim = false; ST = S; clearLayer(); sh.setInfo('Trước hiệp ' + r + '/' + ROUNDS);
        const what = r >= 4 ? 'Hồi lá' : 'Đổi bài';
        if (r >= 4 && S.decks[t].every(id => T.leftOf(S, t, id))) { await banner(1800, who(t), 'turn t' + t, 'Chưa có lá nào hết lượt, không cần hồi'); return null; }
        if (turnMode) await handover(t, what + ' trước hiệp ' + r + '.'); else if (!away('hideChange')) await wait(400); else await cover(t, false, what + ' trước hiệp ' + r + '. Chỉ mình bạn xem.', 'Bạn ấy quay đi rồi ▶');
        if (sh.dead) return null;
        const change = await changeOne(t, r, S); if (sh.dead) return null;
        if (t === 1 && !turnMode && away('hideChange')) await cover(1, true, 'Hai bạn đã chọn xong!', 'Vào hiệp ' + r + ' ▶');
        return change;
      },
      roundStart: async (r, first, S) => {
        V.scene = r - 1; V.skin = [SKINS[r - 1], SKINS[r - 1]]; V.newScene = true; if (NS.synth) NS.synth.select(r - 1); V.win = null; V.board = T.newBoard(); V.locks = []; V.forts = []; V.boxes = []; boxBlast = false; turnOf = -1; ST = S; upd(S); sh.setActive(-1); [0, 1].forEach(t => say(t)); clock.round = r; label(roundMs);
        await banner(r >= 4 ? 2300 : 1500, 'HIỆP ' + r, 'round', A.THEME[V.scene].name + (r === 4 && boxesOn ? ' · ô bí mật' : r === 5 ? ' · chung kết' : '')); if (sh.dead) return;
        await banner(900, who(first) + ' đi trước!', 'turn t' + first); startClock(r);
      },
      turnStart: async t => { turnOf = t; sh.setActive(t); [0, 1].forEach(i => panel[i].el.classList.toggle('on', i === t)); idle(1 - t); redraw(); await handover(t, 'Đến lượt của bạn.'); NS.sfx('turn' + t); },
      /* xong nước đi thì dừng lại: người đang chơi tự bấm mới chuyển lượt. Đồng hồ hiệp đứng trong lúc này */
      endTurn: t => o.autoEnd ? wait(1200) : new Promise(res => {
        sh.setActive(t); [0, 1].forEach(i => panel[i].el.classList.toggle('on', i === t)); clock.hold++; V.picked = [];
        /* dùng click: bấm kiểu pointerdown thì cú chạm có thể lọt xuống nút của màn chuyền máy kế tiếp */
        say(t, h('div', { class: 'tph t' + t }, 'Xong lượt!'), h('p', {}, 'Xem lại bàn cờ rồi bấm nút.'),
          h('button', { type: 'button', class: 'small tact tend', onclick: () => { if (sh.paused) return; clock.hold--; say(t); res(); } }, '✔ Kết thúc lượt'));
      }),
      chooseAction: (t, S) => new Promise(res => {

        let sel = null, got = [], pend = null, ask = null, done = false, tm = null, bonus = false, secret = false; const b = bar();
        const stop = () => { tapCell = null; V.pick = null; V.dim = false; V.picked = []; };
        const end = a => { if (done) return; done = true; if (tm) tm.stop(); stop(); onCard = null; drawCards(t); say(t); res(a); };
        const run = ms => { if (tm) tm.stop(); const all = chooseMs; tm = NS.timer(ms, l => { b.set(l, all); if (l > 0 && l <= 3000 && l % 1000 === 0) NS.sfx('tick'); }, async () => { if (secret) { done = true; stop(); await cover(t, true, 'Hết giờ chọn ô đặt bẫy.', 'Tiếp tục ▶'); done = false; } end(null); }); b.set(ms, all); };
        const paint = () => {
          const c = sel && CARD[sel]; V.pick = c ? T.pickTargets(S, t, sel, got) : S.places[t] ? T.placeFor(S, t) : []; V.dim = !!c; V.picked = (secret ? [] : got.slice()).concat(pend == null ? [] : [pend]);
          onCard = secret ? null : { t, sel: ask || sel, open: sel, fn: choose }; drawCards(t);
          if (ask) { confirmCard(); return; }
          const hint = pend != null ? 'Chạm lại ô đó hoặc bấm Chốt. Muốn đổi thì chạm ô khác.' : c ? c.ask[got.length] : !S.places[t] ? 'Hết lượt đặt. Chạm một lá để dùng, hoặc bỏ lượt.' : holdRead ? 'Chọn ô trống hoặc chạm lá. Giữ lá để đọc.' : numbered || T.handOf(S, t).some(id => T.canPlay(S, t, id)) ? 'Chọn một ô trống, hoặc chạm một lá bài để dùng.' : 'Chọn một ô trống trên bàn cờ.';
          say(t, h('div', { class: 'tph t' + t }, c ? c.icon + ' ' + c.name : 'Lượt của bạn!'), b.el, h('p', {}, hint), c && !secret && pend == null ? h('small', {}, c.short) : null,
            h('div', { class: 'tynb' },
              pend != null ? NS.tap(h('button', { type: 'button', class: 'small green' }, '✔ Chốt ô'), () => { if (!sh.paused && !done && pend != null) onTap(pend); }) : null,
              c && !secret && !numbered ? NS.tap(h('button', { type: 'button', class: 'small' }, '◀ Đổi ý'), () => { if (sh.paused || done) return; sel = null; got = []; pend = null; flash(); paint(); }) : null,
              numbered && !sel && pend == null ? peekBtn() : null,
              !S.places[t] && !sel ? NS.tap(h('button', { type: 'button', class: 'small' }, '⏭ Bỏ lượt'), () => { if (!sh.paused && !done) end({ type: 'pass' }); }) : null));
        };
        const peekBtn = () => { const x = h('button', { type: 'button', class: 'small tpeekb' }, '👁 Xem bài (còn ' + peeks[t] + ')'); x.disabled = peeks[t] <= 0; return NS.tap(x, peek); };
        /* bảng hỏi "kích hoạt?": nút sáng khi dùng được, xám và không bấm được khi chưa dùng được */
        const confirmCard = () => {
          const id = ask, c = CARD[id], n = S.decks[t].indexOf(id) + 1, ok = T.canPlay(S, t, id), gift = n === 0;
          const why = T.spentNow(S, t, id) ? '⏳ Lá này đã dùng trong hiệp này. Hiệp sau dùng tiếp được.' : T.barred(S, t, id) ? '⛓️ Lá này đang bị khóa trong lượt này.' : numbered && !gift ? (ok ? 'Kích hoạt lá này?' : 'Lá này chưa kích hoạt được lúc này.') : ok ? c.short : c.kind === 'react' ? 'Máy sẽ tự hỏi khi cần. ' + c.short : 'Chưa có mục tiêu hợp lệ. ' + c.short;
          const yes = h('button', { type: 'button', class: 'small tact' }, '✨ Kích hoạt'); yes.disabled = !ok;
          say(t, h('div', { class: 'tph t' + t }, numbered && !gift ? 'Lá số ' + n : c.icon + ' ' + c.name), b.el, h('p', {}, why),
            h('div', { class: 'tynb' }, NS.tap(yes, () => { if (!sh.paused && !done && ok && ask === id) activate(id); }), NS.tap(h('button', { type: 'button', class: 'small' }, '✖ Thôi'), () => { if (sh.paused || done) return; ask = null; paint(); })));
        };
        const choose = id => {
          if (done) return;
          if (sel && numbered) { if (id !== sel) tell(t, 'Bạn đã kích hoạt một lá rồi, không đổi được.'); return; }
          pend = null; if (sel === id) { sel = null; got = []; ask = null; flash(); paint(); return; }
          ask = ask === id ? null : id; NS.sfx('tick'); paint();
        };
        const activate = async id => {
          ask = null; pend = null; const c = CARD[id];
          if (c.secret && !turnMode && away('hideTrap')) {
            tm.stop(); const left = tm.left; tapCell = null; done = true;
            const go = await cover(t, false, '🪤 Bảo ' + names[1 - t] + ' quay ra chỗ khác để bạn đặt bẫy, rồi hãy bấm.', names[1 - t] + ' quay đi rồi ▶', numbered ? null : '◀ Đổi ý', '🪤 ' + names[t] + ' đang đặt bẫy. Đừng nhìn cho đến khi được gọi.'); if (sh.dead) return; done = false; tapCell = onTap;
            if (!go) { sel = null; got = []; paint(); run(left); return; }
            sel = id; got = []; secret = true; flash(); paint(); run(chooseMs); return;
          }
          if (!c.pick.length) { end({ type: 'card', card: id, targets: [] }); return; } /* Tịch thu: trả lời trước, chọn lá sau */
          NS.sfx('flip'); sel = id; got = []; flash(); paint(); if (!bonus) { bonus = true; run(chooseMs); } /* thêm thời gian chọn mục tiêu, chỉ một lần mỗi lượt */
        };
        const peek = async () => {
          if (done || sh.paused || peeks[t] <= 0) return;
          tm.stop(); const left = tm.left; tapCell = null; done = true;
          const hide = away('hidePeek'), go = hide ? await cover(t, false, 'Bạn sắp xem lại ' + S.decks[t].length + ' lá của mình trong 10 giây.', 'Bạn ấy quay đi rồi ▶', '◀ Thôi') : true; if (sh.dead) return;
          if (go) { peeks[t]--; await showHand(t); if (sh.dead) return; if (hide) await cover(t, true, 'Bài đã úp lại.', 'Chơi tiếp ▶'); if (sh.dead) return; }
          done = false; tapCell = onTap; paint(); run(left);
        };
        const onTap = async i => {
          if (done) return;
          if (ask) { ask = null; paint(); }
          if (!V.pick.includes(i)) { if (S.locks.some(k => k.cell === i && k.foe === t)) tell(t, '⛔ Ô này đang bị phong tỏa trong lượt này'); else if (S.board[i] === T.HOLE) tell(t, '🕳️ Ô này là hố, không dùng được'); else if (T.isBox(S, i) && S.turns[t] <= 1) tell(t, '❓ Lượt đầu chưa được vào ô "?"'); else if (sel && S.forts.includes(i)) tell(t, '🏰 Quân này đã được gia cố'); else if (sel) tell(t, 'Ô tối thì không chọn được'); return; }
          if (confirmTap && pend !== i) { pend = i; NS.sfx('tick'); paint(); return; }
          pend = null;
          if (!sel) { end({ type: 'cell', cell: i }); return; }
          got.push(i); const c = CARD[sel]; if (!secret) NS.sfx('tick'); if (got.length < T.picks(S, t, sel, got).length) { paint(); return; }
          const a = { type: 'card', card: sel, targets: got.slice() };
          if (secret) { done = true; tm.stop(); stop(); await cover(t, true, 'Đã chọn xong ô đặt bẫy. Trả lời đúng thì bẫy mới được úp.', 'Vào câu hỏi ▶'); if (sh.dead) return; done = false; }
          end(a);
        };
        flash(); tapCell = onTap; paint(); run(chooseMs);
      }),
      /* bảng hiệu ứng hiện ra sau khi đã đặt quân: chọn ô trên bàn hoặc chọn một lá */
      chooseEffect: async (t, id, S, list) => {
        const c = INFO(id); sh.setActive(t); [0, 1].forEach(i => panel[i].el.classList.toggle('on', i === t));
        await banner(1100, c.icon + ' Hiệu ứng ' + c.name, 'turn t' + t, c.then); if (sh.dead) return null;
        if (c.after === 'foecard') return seizePick(t, S, list);
        if (c.after === 'mycard') return pickCard(t, id, t, list);
        return new Promise(res => {
          let pend = null, done = false, tm = null; const b = bar();
          const end = x => { if (done) return; done = true; tm.stop(); tapCell = null; V.pick = null; V.dim = false; V.picked = []; say(t); res(x); };
          const paint = () => { V.picked = pend == null ? [] : [pend]; say(t, h('div', { class: 'tph t' + t }, '✨ ' + c.name), b.el, h('p', {}, pend != null ? 'Chạm lại ô đó hoặc bấm Chốt.' : c.then), pend != null ? NS.tap(h('button', { type: 'button', class: 'small green' }, '✔ Chốt ô'), () => { if (!sh.paused) end(pend); }) : null); };
          V.pick = list; V.dim = true; flash();
          tapCell = i => { if (done) return; if (!list.includes(i)) { tell(t, 'Ô tối thì không chọn được'); return; } if (confirmTap && pend !== i) { pend = i; NS.sfx('tick'); paint(); return; } end(i); };
          tm = NS.timer(chooseMs, l => b.set(l, chooseMs), () => end(null)); paint(); b.set(chooseMs, chooseMs);
        });
      },
      chooseBox: async (t, S, list, k) => {
        turnOf = t; sh.setActive(t); [0, 1].forEach(i => { panel[i].el.classList.toggle('on', i === t); say(i); }); idle(1 - t); redraw();
        await handover(t, 'Đặt 2 ô "?" lên bàn.'); if (sh.dead) return null;
        return new Promise(res => {
          let pend = null, done = false, tm = null; const b = bar(); clock.hold++;
          const end = x => { if (done) return; done = true; clock.hold--; tm.stop(); tapCell = null; V.pick = null; V.picked = []; say(t); res(x); };
          const paint = () => { V.picked = pend == null ? [] : [pend]; say(t, h('div', { class: 'tph t' + t }, '❓ Đặt ô bí mật ' + (k + 1) + '/2'), b.el, h('p', {}, pend != null ? 'Chạm lại ô đó hoặc bấm Chốt.' : 'Chọn một ô trống để giấu điều bất ngờ.'), pend != null ? NS.tap(h('button', { type: 'button', class: 'small green' }, '✔ Chốt ô'), () => { if (!sh.paused) end(pend); }) : null); };
          V.pick = list; flash();
          tapCell = i => { if (done) return; if (!list.includes(i)) { tell(t, 'Ô này đã có dấu "?"'); return; } if (confirmTap && pend !== i) { pend = i; NS.sfx('tick'); paint(); return; } end(i); };
          tm = NS.timer(chooseMs, l => b.set(l, chooseMs), () => end(pend)); paint(); b.set(chooseMs, chooseMs);
        });
      },
      offerCards,
      /* cấm – chọn là màn chung, máy chuyền qua lại mà không ghi nhận: quên người đang cầm để lá "át" luôn nhắc đưa máy */
      draftMove: (t, d) => { if (turnMode) holder = -1; sh.setInfo('Hiệp ' + ROUNDS + '/' + ROUNDS + ' · cấm – chọn'); return draftStep(t, d); },
      pickAce: async (t, hand) => {
        if (turnMode) await handover(t, 'Chọn kín lá "át" của bạn.'); else if (!away('hideAce')) await wait(400); else await cover(t, false, 'Chọn kín lá "át". Chỉ mình bạn xem.', 'Bạn ấy quay đi rồi ▶'); if (sh.dead) return hand[0];
        const x = await acePick(t, hand); if (sh.dead) return x;
        if (!turnMode && away('hideAce')) await cover(t, true, 'Đã chọn xong lá "át".', 'Tiếp tục ▶');
        return x;
      },
      ask: async (t, q) => {
        const x = makeQ(q.hard); if (!x) { sh.toast('Không tạo được câu hỏi: hãy kiểm tra kho từ vựng.'); return true; }
        if (q.cell != null) V.picked = [q.cell];
        clearLayer(); layer.className = 'tlayer show dim'; const host = h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') + (q.hard ? ' hard' : '') }); layer.append(host);
        say(t, h('div', { class: 'tph t' + t }, '✍️ Đang trả lời'), h('p', {}, q.box ? '❓ Ô bí mật: câu khó!' : q.card ? CARD[q.card].icon + ' ' + CARD[q.card].name + (q.step ? ' · câu ' + q.step + '/2' : '') : 'Đúng thì đặt được quân!'));
        const ok = await askIn(host, t, x, q.hard ? hardMs : normalMs, { title: ic(t) + ' ' + 'Câu hỏi' + (q.card ? ' · ' + CARD[q.card].name + (q.step ? ' ' + q.step + '/2' : '') : '') + (q.box ? ' · ❓ Ô bí mật' : '') + (q.again ? ' · 🔁 lần hai' : '') });
        clearLayer(); say(t); return ok;
      },
      askSecond: t => numbered ? pickNum(t, '🔁 Sai rồi! Chọn lá nào để thử lại?', 'Nhớ số của Cơ hội thứ hai thì bấm, không có thì chọn "Không dùng".') : yesNo(t, 'second', '🔁 Dùng Cơ hội thứ hai?', 'Bạn vừa trả lời sai. Dùng lá này để nhận một câu khác?', '🔁 Dùng lá', 'Không dùng'),
      askShield: async (t, card, cell) => {
        const from = 1 - t; V.picked = []; [0, 1].forEach(i => say(i));
        const hide = turnMode || away('hideReact');
        if (hide) await passTo(t, '⚠️ Quân của bạn đang bị tấn công! Bạn có ' + reactMs / 1000 + ' giây sau khi bấm.', 'attacked'); else { NS.sfx('attacked'); await wait(400); } if (sh.dead) return false;
        const pick = await reactPick(t, card === 'swap' ? ['shield'] : ['shield', 'counter'], card, cell); if (sh.dead) return false;
        if (hide) await passTo(from, 'Đã quyết định xong. Trả máy để chơi tiếp.'); if (sh.dead) return false;
        sh.setActive(from); return pick;
      },
      /* ---------- đấu nhanh khi bằng điểm: hai bạn cùng một câu, ai đúng trước được điểm ---------- */
      race: async (k, S, score) => {
        if (k === 1) {
          if (clock.tm) clock.tm.stop(); sh.setActive(-1); clearLayer(); NS.sfx('race');
          await new Promise(ok => setFull(h('div', { class: 'tcov' }, h('b', {}, '🤝 BẰNG ĐIỂM!'), h('p', { class: 'big' }, '⚡ Đấu nhanh ' + raceN + ' câu'), h('p', {}, 'Hai bạn cùng một câu. Ai bấm đúng trước được 1 điểm.'), h('p', {}, 'Bấm sai thì mất quyền trả lời câu đó.'), h('p', {}, 'Ai nhiều điểm hơn thắng chung cuộc.'), h('div', { class: 'tynb' }, h('button', { type: 'button', class: 'green', onclick: () => { if (!sh.paused) ok(); } }, 'Cả hai sẵn sàng ▶'))), 'gate')); if (sh.dead) return -1;
          for (const n of [3, 2, 1]) { NS.sfx('tick'); await announce(900, 'count', () => [h('b', {}, 'Chuẩn bị...'), h('strong', { class: 'tnum3' }, String(n))]); if (sh.dead) return -1; }
        }
        let x = null; for (let i = 0; i < 12 && !(x && x.kind === 'mc'); i++) x = toRead(fromSet(1, 1));
        if (!x || x.kind !== 'mc') { sh.toast('Không tạo được câu hỏi: hãy kiểm tra kho từ vựng.'); return k % 2; }
        return new Promise(res => {
          const locked = [false, false], head = (k <= raceN ? 'Câu ' + k + '/' + raceN : 'Câu quyết định') + ' · tỉ số ' + score[0] + ' – ' + score[1]; let done = false, tm = null;
          const side = [0, 1].map(t => {
            const b = bar(), note = h('div', { class: 'trnote' });
            const bs = x.options.map((tx, i) => NS.tap(h('button', { type: 'button', class: 'lopt' }, tx), () => pick(t, i)));
            const el = h('div', { class: 'tqbox duel t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tq' + (x.long ? ' tqlong' : '') }, h('div', { class: 'tqh t' + t }, h('span', {}, who(t) + ' · ' + head), b.el), h('div', { class: 'tqs' }, x.stem), x.sub ? h('div', { class: x.dir === 'def' ? 'adef' : 'aipa' }, x.sub) : null, h('div', { class: 'aqo' + (Math.max(...x.options.map(o2 => String(o2).length)) > 26 ? ' one' : '') }, bs), note));
            return { b, bs, el, note };
          });
          const finish = w => {
            done = true; tm.stop();
            side.forEach((s, t) => { s.bs.forEach((y, i) => { y.classList.add('locked'); if (i === x.answer) y.classList.add('right'); }); s.note.textContent = w < 0 ? '⏰ Không ai được điểm' : w === t ? '⚡ Bạn nhanh hơn! +1 điểm' : names[w] + ' nhanh hơn'; });
            wait(2200).then(v => { setFull(null); if (v) res(w); });
          };
          const pick = (t, i) => {
            if (done || locked[t] || sh.paused) return;
            const ok = i === x.answer; stats[t][ok ? 'right' : 'wrong']++; NS.sfx(ok ? 'ok' : 'bad');
            if (ok) { finish(t); return; }
            locked[t] = true; side[t].bs.forEach((y, j) => { y.classList.add('locked'); if (j === i) y.classList.add('wrong'); }); side[t].note.textContent = '❌ Sai rồi, chờ bạn kia';
            if (x.word) { NS.markWrong(x.word); wrongWords.set(x.word.id, x.word); }
            if (locked[0] && locked[1]) finish(-1);
          };
          const nodes = side.map(s => s.el), stack = split || !box.classList.contains('land');
          setFull(split ? [nodes[1], nodes[0]] : nodes, 'duelv' + (stack ? '' : ' side'));
          const all = normalMs; tm = NS.timer(all, l => side.forEach(s => s.b.set(l, all)), () => { if (!done) finish(-1); }); side.forEach(s => s.b.set(all, all));
        });
      },
      roundEnd: async (r, res, S) => {
        turnOf = -1; if (clock.tm) clock.tm.stop(); sh.setActive(-1); [0, 1].forEach(t => { say(t); panel[t].el.classList.remove('on'); }); upd(S);
        const w = res.winner; if (res.by === 'line') { V.win = res.cells; V.winT = performance.now(); res.cells.forEach((c, k) => { const [x, y] = centre(c); burst(x, y, 10, ['#fff4b0', '#ffd85c', '#ff8c28'], 70); }); }
        NS.sfx(w < 0 ? 'draw' : 'roundwin'); if (!(await wait(res.by === 'line' ? 2600 : 1800))) return;
        const draw = w < 0, why = res.by === 'line' ? 'Nối được ' + RULE.line + ' ô liền nhau!' : (res.end === 'full' ? 'Kín bàn cờ. ' : res.end === 'turns' ? 'Hết lượt đặt. ' : 'Hết giờ. ') + (res.by === 'count' ? 'Nhiều quân hơn: ' + res.count[w] + ' so với ' + res.count[1 - w] : res.by === 'chain' ? 'Bằng quân, chuỗi dài hơn: ' + res.chain[w] + ' so với ' + res.chain[1 - w] : 'Bằng quân, bằng chuỗi');
        const bonusTxt = ' · +' + res.pts + (draw ? ' điểm mỗi bạn' : ' điểm');
        await new Promise(ok => both(() => h('div', { class: 'tban end' + (draw ? '' : ' t' + w) }, h('b', {}, draw ? '🤝 Hiệp ' + r + ' hòa!' : who(w) + ' thắng hiệp ' + r), h('small', {}, why + bonusTxt), h('div', { class: 'tsc' }, h('span', { class: 't0' }, ic(0) + ' ' + S.wins[0]), ' : ', h('span', { class: 't1' }, S.wins[1] + ' ' + ic(1))), h('button', { type: 'button', class: 'green', onclick: () => { if (!sh.paused) ok(); } }, r < ROUNDS ? 'Hiệp ' + (r + 1) + ' ▶' : '🏆 Xem kết quả')), 'ban hold')); /* dùng click: bấm kiểu pointerdown thì cú chạm lọt xuống nút của bảng kết quả và tự thoát */
        clearLayer(); V.win = null;
      }
    };
    NS.tacticsRun(ui, { numbered, places: +o.places || RULE.places, rounds: ROUNDS, cards: pool, boxes: boxesOn, banPick: o.banPick !== false, coin: o.coin !== false, raceN }).then(r => {
      if (sh.dead || !r) return;
      sh.result({ sfx: 'matchwin', scores: r.points, tie: r.winner === 0 ? [1, 0] : [0, 1], detail: [0, 1].map(t => 'Thang 10 · thắng hiệp: ' + r.roundPts[t] + ' · đúng ' + r.right[t] + '/' + r.asked[t] + ' (' + Math.round(r.asked[t] ? r.right[t] * 100 / r.asked[t] : 0) + '%): ' + r.grades[t] + (r.race ? ' · đấu nhanh: ' + r.race[t] : '')), stats, wrong: [...wrongWords.values()] });

      const d = sh.el.querySelector('.govl .gdlg'); if (d) d.prepend(h('img', { class: 'tcup', src: A.cupURL(r.winner), alt: 'Cúp vô địch' }));
    }).catch(e => { if (!sh.dead) console.error(e); });
  }
});
})();
