/* ===== GAME 7: CHIẾM Ô CHIẾN THUẬT — giao diện (luật ở tactics_rules.js, hình ở tactics_art.js) ===== */
(function () {
'use strict';
const NS = window.PG, h = NS.h, T = NS.TAC, A = NS.TACART, CARD = T.CARD, RULE = T.RULE;
NS.games = NS.games || [];
const PAD = 12, BUF = A.C * T.N + PAD * 2, UP = 3; /* bàn cờ vẽ ở 312 điểm rồi phóng 3 lần cho nét đều */
const img = (id, cls) => h('img', { class: cls || '', src: A.cardURL(id), alt: id === 'back' ? 'Lá úp' : CARD[id].name, draggable: 'false' });

/* ---------- Hướng dẫn (mở từ hộp bắt đầu và từ menu tạm dừng) ---------- */
NS.tacticsGuide = function () {
  const sec = (t, n) => h('div', { class: 'gsec' }, h('h3', {}, t), n), ul = a => h('ul', {}, a.map(x => h('li', {}, x)));
  return h('div', { class: 'gguide' },
    sec('🎯 Cách chơi', ul(['Mỗi lượt làm một việc: chọn một ô trống (chạm lại để chốt) rồi trả lời câu hỏi, hoặc kích hoạt một lá.', 'Nối 4 quân liền nhau theo hàng, cột hoặc đường chéo thì thắng hiệp ngay.', 'Mỗi hiệp, mỗi bạn có một số lượt đặt quân (chọn lúc bắt đầu, mặc định ' + RULE.places + '). Chọn ô đặt thường tốn 1 lượt, kể cả trả lời sai hay hết giờ; dùng lá không tốn.', 'Chơi đủ 3 hiệp. Hiệp kết thúc khi có 4 quân liền nhau, kín bàn, cả hai hết lượt đặt hoặc hết 4 phút.', '🏆 Tính điểm: mỗi câu đúng 1 điểm, thắng một hiệp thêm ' + RULE.winPts + ' điểm. Hết 3 hiệp ai nhiều điểm hơn thì thắng trận (bằng điểm thì ai thắng nhiều hiệp hơn).', 'Hết giờ hoặc kín bàn: so số quân, rồi so chuỗi dài nhất, rồi đến câu hỏi quyết định. Không có hòa.'])),
    sec('🎴 Lá chức năng', h('div', {}, ul(['Mỗi bạn chọn 4 lá trong ' + T.IDS.length + ' lá.', 'Trong MỘT hiệp, mỗi lá chỉ dùng được 1 lần. Cả trận dùng được 2 lần (Tịch thu 3 lần). Hiệp 1 chưa dùng thì vẫn còn đủ 2 lượt cho hiệp 2 và 3; đến hiệp 3 chỉ dùng được 1 lần, lượt dư thì bỏ.', 'Hồi bài là ngoại lệ: lá được hồi dùng lại được ngay trong hiệp đó.', 'Chạm lá rồi bấm "Kích hoạt" (nút xám là chưa dùng được). Trả lời sai thì vẫn mất 1 lần dùng.', 'Lá có đặt quân: chọn ô → trả lời đúng → quân được đặt → bảng hiệu ứng hiện ra → chọn mục tiêu. Đặt quân xong đủ 4 là thắng ngay.']), h('div', { class: 'tgcards' }, T.IDS.map(id => h('div', { class: 'tgcard' }, img(id), h('div', {}, h('b', {}, CARD[id].icon + ' ' + CARD[id].name), h('p', {}, CARD[id].desc))))))),
    sec('🔄 Đổi bài giữa các hiệp', ul(['Trước hiệp 2: được đổi 1 lá.', 'Trước hiệp 3: đổi tối đa 2 lá, HOẶC hồi 1 lượt cho tối đa 2 lá đã hết lượt.', 'Trước mỗi hiệp, mỗi bạn chọn 1 trong 2 kiểu quân cờ của hiệp đó.'])),
    sec('🔢 Bài úp đánh số (tùy chọn)', ul(['4 lá nằm úp, mang số 1–4. Tự nhớ số nào là lá gì. Đổi lá thì lá mới nằm đúng số của lá cũ.', 'Đến lượt, bấm "👁 Xem bài" để ngửa cả 4 lá của mình trong 10 giây rồi úp lại. Số lần xem cho cả trận chọn lúc bắt đầu.', 'Đã bấm "Kích hoạt" một lá úp thì không đổi ý được.', 'Khi bị tấn công hoặc trả lời sai, máy hỏi "chọn lá nào?" dù bạn có Lá chắn / Cơ hội thứ hai hay không. Chọn nhầm thì không có tác dụng, lá không mất lượt.'])),
    sec('📲 Chơi theo lượt (tùy chọn)', ul(['Mỗi bạn cầm máy trong lượt của mình: máy nhắc "đưa máy cho bạn kia" khi đổi người.', 'Chữ không xoay ngược. Bạn đang cầm máy thấy bài của mình, bài bạn kia úp.'])),
    sec('⏱️ Thời gian', ul(['Số giây chọn ô hoặc lá và số giây trả lời do bạn tự nhập lúc bắt đầu (Đột kích, Phá hủy, Hoán đổi có ô nhập giây riêng).', 'Lá phản ứng của đối thủ: máy che kín và nhắc đưa máy cho bạn kia. Màn hình báo rõ đối thủ dùng lá gì và nhắm vào quân nào. Bạn kia bấm xác nhận đã cầm máy thì mới thấy bài của mình, và có đúng 10 giây để chọn lá; không bấm là không kích hoạt. Chọn xong thì trả máy.', 'Đồng hồ hiệp đứng khi đang hỏi lá phản ứng, khi xem bài, đổi bài và chuyền máy.', 'Hết giờ chọn thì mất lượt. Hết giờ trả lời thì tính là sai.', 'Số lượt còn lại và lá đã dùng của mỗi bạn chỉ hiện khi đến lượt bạn đó. Muốn biết đối thủ còn gì thì dùng Tịch thu.', 'Xong nước đi, người vừa chơi bấm "✔ Kết thúc lượt" ở khu bài của mình thì mới sang bạn kia; trong lúc chờ, đồng hồ hiệp đứng.',
 'Nút ⛶ cạnh nút tạm dừng: bật hoặc tắt toàn màn hình.'])));
};

NS.games.push({
  id: 'tactics', name: 'Chiếm Ô Chiến Thuật', icon: '♟️', guideNode: () => NS.tacticsGuide(),
  desc: 'Trả lời đúng để chiếm ô, nối 4 quân liền nhau là thắng hiệp. Mỗi bạn chọn 4 lá chức năng: đột kích, đặt bẫy, phá hủy... 3 hiệp!',
  options: [
    { key: 'seat', label: 'Cách ngồi chơi', type: 'select', choices: [['both', '👫 Cả hai cùng nhìn màn hình'], ['turn', '📲 Chơi theo lượt: chuyền máy, chữ không xoay']], def: 'both' },
    { key: 'deck', label: 'Cách giữ bài (khi cả hai cùng nhìn)', type: 'select', choices: [['open', '🎴 Bài ngửa: cả hai thấy lá của nhau'], ['numbered', '🔢 Bài úp đánh số: tự nhớ số nào là lá gì']], def: 'open' },
    { key: 'peek', label: 'Số lần mỗi bạn được xem lại bài úp (mỗi lần 10 giây)', type: 'select', choices: [[1, '1 lần'], [2, '2 lần'], [3, '3 lần']], def: 2 },
    { key: 'kind', label: 'Câu thường hỏi kiểu nào? (Câu khó luôn là đọc mô tả tiếng Anh, chọn từ)', type: 'select', choices: [['listen', '🎧 Nghe, chọn nghĩa'], ['read', '👀 Đọc từ, chọn nghĩa'], ['type', '⌨️ Nhìn nghĩa, gõ từ'], ['mix', '🎲 Trộn cả ba kiểu']], def: 'listen' },
    { key: 'places', label: 'Số lượt đặt quân mỗi bạn trong một hiệp (3–30, dùng lá không tính)', type: 'number', min: 3, max: 30, def: 10 },
    { key: 'choose', label: 'Số giây chọn ô hoặc lá (5–120)', type: 'number', min: 5, max: 120, def: 15 },
    { key: 'normal', label: 'Số giây trả lời câu thường (5–180)', type: 'number', min: 5, max: 180, def: 15 },
    { key: 'hard', label: 'Số giây trả lời câu khó (5–180)', type: 'number', min: 5, max: 180, def: 20 },
    { key: 'confirm', label: 'Chạm 2 lần mới chốt ô (đỡ bấm nhầm)', type: 'toggle', def: true },
    { key: 'fx', label: 'Hiệu ứng động (tắt nếu tablet chạy chậm)', type: 'toggle', def: true }
  ],
  start(ctx) {
    const o = ctx.opt;
    const openGuide = () => { const was = sh.paused; sh.paused = true; const close = () => { sh.closeOverlay(); if (was) sh.openPause(); else sh.paused = false; }; sh.overlay(h('div', { class: 'gdlg wide' }, h('h2', {}, '📖 Hướng dẫn'), NS.tacticsGuide(), h('button', { class: 'green', type: 'button', onclick: close }, '◀ Đã hiểu, quay lại'))); sh._backFn = close; };
    const sh = NS.shell(ctx.root, { title: '♟️ Chiếm Ô Chiến Thuật', fullscreen: true, onRestart: ctx.restart, onExit: () => { NS.fullscreen.exit(); ctx.exit(); }, onGuide: openGuide, guideLabel: '📖 Luật chơi và các lá bài', synth: true });
    const turnMode = o.seat === 'turn', numbered = !turnMode && o.deck === 'numbered';
    const chooseMs = (+o.choose || RULE.chooseMs / 1000) * 1000, confirmTap = o.confirm !== false;
    const normalMs = (+o.normal || RULE.normalMs / 1000) * 1000, hardMs = (+o.hard || RULE.hardMs / 1000) * 1000;
    const peeks = [+o.peek || 2, +o.peek || 2], PEEK_MS = 10000;
    let holder = -1; /* chơi theo lượt: ai đang cầm máy */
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
      for (const [k, v] of [['--bs', bs], ['--pw', Math.floor(pw)], ['--ph', Math.floor(ph)], ['--cw', Math.max(40, cw)], ['--dw', Math.max(56, dw)], ['--rw', Math.max(50, rw)], ['--sw', Math.max(56, sw)]]) box.style.setProperty(k, v + 'px');
    };
    const ro = window.ResizeObserver ? new ResizeObserver(layout) : null; if (ro) ro.observe(sh.area); layout();

    /* ---------- vẽ bàn cờ ---------- */
    const buf = document.createElement('canvas'); buf.width = buf.height = BUF; const g = buf.getContext('2d'), out = cv.getContext('2d'); out.imageSmoothingEnabled = false;
    const V = { skin: ['tower', 'tower'], board: T.newBoard(), locks: [], forts: [], dim: false, flashT: 0, scene: 0, pick: null, picked: [], win: null, winT: 0, hide: new Set(), team: 0, fx: [], parts: [], shake: 0 };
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
      if (V.scene === 2) for (let i = 0; i < 46; i++) { const y = (A.hash(i, 1) * 240 + n * (9 + A.hash(i, 2) * 14)) % 240, x = (A.hash(i, 3) * 384 + Math.sin(n + i) * 5 + 384) % 384; bctx.fillStyle = '#ffffff'; bctx.fillRect(x | 0, y | 0, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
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
      ST = S; V.board = S.board.slice(); V.locks = S.locks.map(k => k.cell); V.forts = S.forts.slice();
      [0, 1].forEach(t => {
        const p = panel[t], tr = S.traps.filter(x => x.owner === t).length;
        const pts = S.right[t] + RULE.winPts * S.wins[t]; if (sh.scores[t] !== pts) sh.setScore(t, pts);
        p.st.innerHTML = ''; p.st.append(...[h('span', { class: 'tplace' + (S.places[t] <= 2 ? ' low' : '') }, '🧩 còn ', h('b', {}, String(S.places[t])), ' lượt đặt'), h('span', {}, h('img', { src: A.pieceURL(V.skin[t], t), alt: '' }), h('b', {}, String(T.count(S.board, t))), ' quân'), h('span', {}, '🔗 chuỗi ', h('b', {}, String(T.longest(S.board, t)))), tr ? h('span', { class: 'ttrap' }, '🪤 ' + tr + ' bẫy') : null, S.bans.some(b => b.t === t && b.id === '*') ? h('span', {}, '⛓️ bị khóa bài') : null].filter(Boolean));
        drawCards(t);
      });
    };
    const drawCards = t => {
      const p = panel[t], S = ST; p.cards.innerHTML = '';
      S.decks[t].forEach(id => {
        const n = S.decks[t].indexOf(id) + 1, left = T.leftOf(S, t, id), used = left <= 0, act = onCard && onCard.t === t;
        const hidden = turnMode && holder !== t; /* chơi theo lượt: bài của người không cầm máy thì úp */
        /* còn mấy lượt, đã dùng hay chưa: chỉ hiện khi đang là lượt của chính chủ. Đối thủ muốn biết thì phải dùng Tịch thu */
        const mine = turnOf === t && !hidden;
        const down = hidden || (numbered && !(mine && used) && !(act && onCard.open === id));
        const rest = mine && !used && T.spentNow(S, t, id); /* đã dùng trong hiệp này */
        const can = act && !used && (down || T.canPlay(S, t, id)), sel = act && onCard.sel === id; /* lá úp sáng như nhau để không lộ bài */
        const el = h('button', { type: 'button', class: 'tcard' + (mine && (used || (!down && T.spentNow(S, t, id))) ? ' used' : '') + (can ? ' can' : '') + (sel ? ' sel' : '') + (act && !can && !used ? ' cant' : ''), 'aria-label': hidden ? 'Lá úp' : down ? 'Lá úp số ' + n : CARD[id].name + (!mine ? '' : used ? ' (hết lượt)' : ' (còn ' + left + ' lượt)') },
          hidden ? img('back') : down ? backNum(n) : img(id), numbered && !down ? h('em', {}, String(n)) : null, mine && !down && !used ? h('u', {}, '×' + left) : null, mine && used ? h('i', {}, 'HẾT LƯỢT') : null, !down && rest ? h('i', {}, 'ĐÃ DÙNG') : mine && !down && !used && T.barred(S, t, id) ? h('i', {}, 'BỊ KHÓA') : null);
        NS.tap(el, () => {
          if (sh.paused) return;
          const c = CARD[id];
          if (hidden) { tell(t, '🙈 Bài của bạn kia.', 1500); return; }
          if (!mine) { tell(t, down ? '🔢 Lá số ' + n + ' đang úp.' : c.icon + ' ' + c.name + ': ' + (c.kind === 'react' ? c.desc : c.short), 3200); return; }
          if (used) { tell(t, c.icon + ' ' + c.name + ': đã hết lượt dùng.', 2000); return; }
          if (onCard && onCard.t === t) { onCard.fn(id); return; } /* chạm lá chỉ mở bảng hỏi, chưa dùng */
          tell(t, down ? '🔢 Lá số ' + n + ' đang úp.' : c.icon + ' ' + c.name + ' (còn ' + left + '): ' + (c.kind === 'react' ? c.desc : c.short), 3200);
        });
        p.cards.append(el);
      });
    };
    const say = (t, ...kids) => { panel[t].msg.innerHTML = ''; panel[t].msg.append(...kids.filter(Boolean)); };
    /* lời nhắn ngắn ngay trong bảng của bạn đó, đúng chiều bạn đó ngồi */
    const tell = (t, m, ms) => { panel[t].el.querySelectorAll('.ttell').forEach(e => e.remove()); const e = h('div', { class: 'ttell' }, m); panel[t].el.append(e); setTimeout(() => e.remove(), ms || 2000); };
    const idle = t => say(t, h('div', { class: 'tidle' }, '⏳ Đến lượt ' + who(1 - t)));
    const bar = () => { const i = h('i', {}), n = h('b', {}); const el = h('div', { class: 'ttime' }, h('div', { class: 'tbar' }, i), n); return { el, set(l, all) { i.style.width = Math.max(0, l / all * 100) + '%'; n.textContent = Math.max(0, Math.ceil(l / 1000)); el.classList.toggle('low', l <= 4000); } }; };

    /* ---------- lớp giữa bàn: biểu ngữ, câu hỏi, hỏi lá phản ứng ---------- */
    const clearLayer = () => { layer.className = 'tlayer'; layer.innerHTML = ''; };
    /* cùng một nội dung cho cả hai bạn: khi chia đôi thì nửa trên xoay ngược */
    const both = (mk, cls) => { clearLayer(); layer.className = 'tlayer show ' + (cls || ''); if (split) { const a = mk(1), b = mk(0); a.classList.add('flip'); layer.append(a, b); } else layer.append(mk(0)); };
    const banner = async (ms, text, cls, sub) => { both(() => h('div', { class: 'tban ' + (cls || '') }, h('b', {}, text), sub ? h('small', {}, sub) : null), 'ban'); if (!(await wait(ms))) return; clearLayer(); };
    /* lá bài bay ra giữa bàn */
    const showCard = async (t, id, sub) => {
      clearLayer(); layer.className = 'tlayer show cine'; NS.sfx('pow');
      layer.append(h('div', { class: 'tcine t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'trays' }), img(id), h('div', { class: 'tcap' }, who(t) + ' ' + (sub || 'dùng ' + CARD[id].name) + '!')));
      if (await wait(calm ? 1800 : 2200)) clearLayer(); /* dừng đủ lâu để cả hai kịp đọc */
    };
    const yesNo = (t, id, title, sub, yes, no) => new Promise(res => {
      clearLayer(); layer.className = 'tlayer show dim'; const b = bar(); let done = false;
      const end = v => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); clearLayer(); res(v); };
      clock.hold++; /* đồng hồ hiệp đứng trong lúc bạn kia suy nghĩ */
      layer.append(h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tyn' }, img(id), h('div', {}, h('div', { class: 'tqh t' + t }, title), h('p', {}, sub), b.el, h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, yes), () => end(true)), NS.tap(h('button', { type: 'button' }, no), () => end(false)))))));
      const tm = NS.timer(RULE.reactMs, l => b.set(l, RULE.reactMs), () => end(false)); b.set(RULE.reactMs, RULE.reactMs);
    });

    /* bài úp: "chọn lá nào?" — trả về lá được chọn hoặc null. Chỉ hiện số của các lá chưa dùng */
    const pickNum = (t, title, sub) => new Promise(res => {
      clearLayer(); layer.className = 'tlayer show dim'; const b = bar(); let done = false;
      const end = v => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); clearLayer(); res(v); };
      clock.hold++; /* đồng hồ hiệp đứng trong lúc bạn kia suy nghĩ */
      const btns = T.faceDown(ST, t).map(id => { const n = ST.decks[t].indexOf(id) + 1; return NS.tap(h('button', { type: 'button', class: 'tnum', 'aria-label': 'Chọn lá số ' + n }, backNum(n)), () => end(id)); });
      layer.append(h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tyn' }, h('div', {}, h('div', { class: 'tqh t' + t }, title), h('p', {}, sub), b.el, h('div', { class: 'tnums' }, btns), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button' }, 'Không dùng'), () => end(null)))))));
      const tm = NS.timer(RULE.reactMs, l => b.set(l, RULE.reactMs), () => end(null)); b.set(RULE.reactMs, RULE.reactMs);
    });

    /* ---------- lá phản ứng của đối thủ: đưa máy, che hết bài và nước đi, quyết trong đúng 10 giây ---------- */
    /* màn che kín để chuyển máy cho `to`: chỉ người nhận bấm xác nhận thì mới đi tiếp. Không lộ gì của ván đấu */
    const passTo = (to, sub) => new Promise(res => {
      const from = 1 - to; clock.hold++; if (turnMode) { holder = -1; redraw(); }
      const go = () => { if (sh.paused) return; clock.hold--; if (turnMode) holder = to; setFull(null); redraw(); res(); };
      const card = h('div', { class: 'tcov t' + to }, h('b', {}, '📲 Đưa máy cho ' + who(to)), h('p', {}, sub), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, names[to] + ' đã cầm máy ▶'), go)));
      let nodes = [card];
      if (split) { const other = h('div', { class: 'tcov t' + from }, h('b', {}, who(from)), h('p', { class: 'big' }, '📲 Đưa máy cho ' + names[to]), h('p', {}, 'Đừng nhìn màn hình cho đến khi được trả máy.')); (to === 1 ? card : other).classList.add('flip'); nodes = to === 1 ? [card, other] : [other, card]; }
      setFull(nodes, 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
    });
    /* chỉ hiện bài của người phản ứng. Trả về mã lá được chọn hoặc null (hết giờ = không kích hoạt) */
    const reactPick = (t, want, attack, cell) => new Promise(res => {
      /* nguyên nhân: đối thủ dùng lá gì, nhắm vào quân nào (bàn cờ thu nhỏ, quân bị nhắm viền đỏ) */
      const foe = 1 - t, deed = { strike: 'CHIẾM một quân của bạn', swap: 'ĐỔI CHỦ một quân của bạn', destroy: 'PHÁ HỦY một quân của bạn' }[attack];
      const why = h('div', { class: 'twhy' }, h('strong', {}, '⚠️ ' + names[foe] + ' trả lời đúng lá ' + CARD[attack].icon + ' ' + CARD[attack].name), h('span', {}, 'và sắp ' + deed + ' (quân viền đỏ trên bàn cờ).'));
      const mini = h('div', { class: 'tmini' }, ST.board.map((v, i) => h('i', { class: (v === T.HOLE ? 'hole' : v >= 0 ? 'p' + v : '') + (i === cell ? ' hit' : '') }, v === 0 || v === 1 ? h('img', { src: A.pieceURL(V.skin[v], v), alt: '' }) : null)));
      const b = bar(), all = RULE.reactMs; let done = false;
      const end = v => { if (done || sh.paused) return; done = true; tm.stop(); clock.hold--; setFull(null); res(v); };
      clock.hold++;
      const cards = ST.decks[t].map((id, i) => {
        const gone = !T.leftOf(ST, t, id), can = !gone && (numbered || (id === want && T.hasCard(ST, t, id) && !T.barred(ST, t, id)));
        const x = h('button', { type: 'button', class: 'tnum' + (can ? '' : ' off'), 'aria-label': numbered ? 'Chọn lá số ' + (i + 1) : CARD[id].name }, numbered && !gone ? backNum(i + 1) : img(id), numbered ? null : h('u', {}, '×' + T.leftOf(ST, t, id)));
        x.disabled = !can; return NS.tap(x, () => { if (can) end(id); });
      });
      setFull(h('div', { class: 'tcov treact t' + t + (split && t === 1 ? ' flip' : '') }, h('b', {}, who(t) + ' · lá phản ứng'), why, mini, h('p', {}, numbered ? 'Muốn đỡ thì bấm số của Lá chắn.' : 'Muốn đỡ thì bấm Lá chắn.'), b.el, h('div', { class: 'tnums' }, cards), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button' }, 'Không kích hoạt'), () => end(null)))), 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
      const tm = NS.timer(all, l => { b.set(l, all); if (l > 0 && l <= 3000 && l % 1000 === 0) NS.sfx('tick'); }, () => end(null)); b.set(all, all);
    });

    /* ---------- câu hỏi ---------- */
    const toRead = q => { if (q && q.listen) { q.listen = false; const w = q.say || (q.word && q.word.text); if (w) { q.stem = 'Nghĩa của "' + w + '" là gì?'; q.sub = q.word && q.word.ipa ? '/' + q.word.ipa + '/' : ''; } } return q; };
    const makeQ = hard => {
      let kind = o.kind || 'listen'; if (kind === 'mix') kind = NS.pick(['listen', 'read', 'type']);
      const lv = hard ? 2 : kind === 'type' ? 0 : 1;
      let q = (NS.customTacticsQ && NS.customTacticsQ(lv)) || NS.levelQ(lv) || NS.nextMC({ level: 2 });
      if (q && q.kind === 'mc' && (hard || kind === 'read' || !NS.hasTTS())) q = toRead(q);
      return q;
    };
    /* vẽ một câu vào host, trả về đúng/sai */
    const askIn = (host, t, q, limit, o2) => new Promise(res => {
      o2 = o2 || {}; let done = false; const b = bar(), all = Math.min(limit, q.timeLimit ? q.timeLimit * 1000 : limit);
      const listening = !!q.listen; if (listening) NS.music.hold(true); /* câu nghe: nhạc nhỏ dần đến khi làm xong */
      const foot = h('div', { class: 'tqfoot' }), el = h('div', { class: 'tq' }, h('div', { class: 'tqh t' + t }, h('span', {}, o2.title || ''), b.el), h('div', { class: 'tqs' }, q.stem), q.sub ? h('div', { class: q.dir === 'def' ? 'adef' : 'aipa' }, q.sub) : null);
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
        [...q.text].forEach(ch => { if (/[A-Za-z]/.test(ch)) { const e = h('span', { class: 'tcell' }); slots[k++] = e; row.append(e); } else row.append(h('span', { class: 'agap' }, ch === ' ' ? '' : ch)); });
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
    const setFull = (node, cls) => { full.innerHTML = ''; full.style.backgroundImage = ''; full.className = 'tfull' + (node ? ' show ' + (cls || '') : ''); if (node) full.append(...[].concat(node)); };
    /* t = bạn đang giữ máy. back = true: gọi bạn kia quay lại */
    const cover = (t, back, sub, btn, cancel) => new Promise(res => {
      clock.hold++; const end = v => { if (sh.paused) return; clock.hold--; setFull(null); res(v); };
      const mine = h('div', { class: 'tcov t' + t }, h('b', {}, who(t)), h('p', {}, sub), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, btn), () => end(true)), cancel ? NS.tap(h('button', { type: 'button' }, cancel), () => end(false)) : null));
      const foe = h('div', { class: 'tcov t' + (1 - t) }, h('b', {}, who(1 - t)), h('p', { class: 'big' }, back ? '👀 Quay lại được rồi!' : '🙈 Bạn quay đi nhé!'), h('p', {}, back ? 'Trận đấu tiếp tục.' : 'Đừng nhìn màn hình cho đến khi được gọi.'));
      if (split) (t === 1 ? mine : foe).classList.add('flip');
      setFull(split ? (t === 1 ? [mine, foe] : [foe, mine]) : [foe, mine], 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
    });

    const redraw = () => { if (ST) [0, 1].forEach(drawCards); };
    /* chơi theo lượt: che màn hình cho đến khi đúng người cầm máy */
    const handover = (t, sub) => new Promise(res => {
      if (!turnMode || holder === t) { res(); return; }
      holder = -1; redraw(); clock.hold++;
      const go = () => { if (sh.paused) return; clock.hold--; holder = t; setFull(null); redraw(); res(); };
      setFull(h('div', { class: 'tcov t' + t }, h('b', {}, '📲 Đưa máy cho ' + who(t)), h('p', {}, sub), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, 'Mình là ' + names[t] + ' ▶'), go))), 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
    });
    /* dùng một lần xem bài: ngửa cả 4 lá trong 10 giây rồi úp lại */
    const showHand = t => new Promise(res => {
      clock.hold++; const b = bar(); let done = false, tm = null;
      const end = () => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); setFull(null); res(); };
      const hand = ST.decks[t].map((id, i) => h('div', { class: 'tpk' + (T.leftOf(ST, t, id) ? '' : ' used') }, img(id), h('b', {}, String(i + 1)), h('small', {}, CARD[id].name + ' · còn ' + T.leftOf(ST, t, id) + (T.spentNow(ST, t, id) ? ' (đã dùng hiệp này)' : ''))));
      setFull(h('div', { class: 'tcov tpeek t' + t + (split && t === 1 ? ' flip' : '') }, h('b', {}, who(t) + ' · bài của bạn'), h('div', { class: 'tpkrow' }, hand), b.el, h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, 'Úp bài lại ▶'), end))), 'gate'); full.style.backgroundImage = 'url(' + A.gateURL() + ')';
      tm = NS.timer(PEEK_MS, l => b.set(l, PEEK_MS), end); b.set(PEEK_MS, PEEK_MS);
    });

    /* ---------- chọn hình quân cờ cho hiệp r ---------- */
    const pickPiece = (t, r) => new Promise(res => {
      let sel = null; const k = (r - 1) % 3, list = A.PIECES[k];
      const ok = h('button', { type: 'button', class: 'green' }, '✔ Chọn quân này'); ok.disabled = true;
      const opts = list.map(p => NS.tap(h('button', { type: 'button', class: 'tpiece', 'aria-label': p.name }, h('img', { src: A.pieceURL(p.id, t), alt: '' }), h('b', {}, p.name)), () => { if (sh.paused) return; sel = p.id; NS.sfx('flip'); opts.forEach((o, i) => o.classList.toggle('sel', list[i].id === sel)); ok.disabled = false; }));
      NS.tap(ok, () => { if (sh.paused || !sel) return; V.skin[t] = sel; setFull(null); res(); });
      const host = h('div', { class: 'tdraft tpick t' + t + (split && t === 1 ? ' flip' : '') }, h('h2', {}, who(t) + ' · chọn quân cờ'), h('div', { class: 'tdinfo' }, h('span', {}, 'Hiệp ' + r + ': ', h('b', {}, A.THEME[k].name))), h('div', { class: 'tpieces' }, opts), h('div', { class: 'tdbot' }, ok));
      host.style.backgroundImage = 'url(' + A.sceneURL(k) + ')'; setFull(host, 'draft');
    });

    /* ---------- chọn bộ bài ---------- */
    const rich = s => s.split('**').map((x, i) => (i % 2 ? h('b', {}, x) : x));
    /* dòng giải thích chi tiết dưới toàn bộ hàng bài */
    const detail = (box, id, hint) => { box.innerHTML = ''; box.append(h('span', {}, id ? [h('strong', {}, CARD[id].icon + ' ' + CARD[id].name + ': '), rich(CARD[id].more)] : rich(hint))); };
    const draftOne = t => new Promise(res => {
      const sel = [], els = {}, info = h('div', { class: 'tdinfo tdmore' }), slots = h('div', { class: 'tdslots' }), okb = h('button', { type: 'button', class: 'green' });
      const show = id => detail(info, id, numbered ? 'Thứ tự bạn chọn là **số 1 đến 4**. Nhớ kỹ số nào là lá gì, vào trận bài sẽ úp!' : 'Bấm vào lá để xem và chọn. Mỗi hiệp **mỗi lá chỉ dùng 1 lần**; cả trận 2 lần (Tịch thu 3 lần).');
      const paint = () => { T.IDS.forEach(id => { const k = sel.indexOf(id); els[id].classList.toggle('sel', k >= 0); els[id].querySelector('i').textContent = k >= 0 ? String(k + 1) : ''; }); okb.textContent = sel.length === RULE.deck ? '✔ Chốt bộ bài' : 'Đã chọn ' + sel.length + '/4'; okb.disabled = sel.length !== RULE.deck; slots.innerHTML = ''; for (let i = 0; i < RULE.deck; i++) { const e = sel[i] ? img(sel[i]) : h('span', {}, String(i + 1)); slots.append(numbered ? h('div', { class: 'tnslot' }, e, h('b', {}, String(i + 1))) : e); } };
      const cards = h('div', { class: 'tdcards' }, T.IDS.map(id => (els[id] = NS.tap(h('button', { type: 'button', class: 'tdcard', 'aria-label': CARD[id].name }, img(id), h('i', {}), h('small', {}, CARD[id].short)), () => { if (sh.paused) return; const k = sel.indexOf(id); show(id); if (k >= 0) sel.splice(k, 1); else if (sel.length < RULE.deck) sel.push(id); else { detail(info, null, '**Đã đủ 4 lá.** Bỏ một lá trước nhé.'); NS.sfx('bad'); return; } NS.sfx('flip'); paint(); }))));
      const pre = h('div', { class: 'tdpre' }, h('span', {}, 'Bộ gợi ý:'), T.PRESET.map(p => NS.tap(h('button', { type: 'button', class: 'small' }, p.name), () => { if (sh.paused) return; sel.length = 0; sel.push(...p.cards); NS.sfx('flip'); show(null); paint(); })));
      NS.tap(okb, () => { if (sh.paused || sel.length !== RULE.deck) return; setFull(null); res(sel.slice()); });
      setFull(h('div', { class: 'tdraft t' + t + (split && t === 1 ? ' flip' : '') }, h('h2', {}, who(t) + ' · chọn 4 lá'), cards, info, h('div', { class: 'tdbot' }, slots, pre, okb)), 'draft'); show(null); paint();
    });
    const reveal = decks => new Promise(res => {
      const row = t => { const r = h('div', { class: 'trev t' + t + (split && t === 1 ? ' flip' : '') }, h('b', {}, who(t)), h('div', {}, decks[t].map((id, i) => h('span', { class: 'tflip', style: '--d:' + (0.25 + i * 0.18) + 's' }, numbered ? backNum(i + 1) : [img('back', 'bk'), img(id, 'fr')])))); return r; };
      const go = NS.tap(h('button', { type: 'button', class: 'green' }, '⚔️ VÀO TRẬN'), () => { if (sh.paused) return; setFull(null); res(); });
      setFull([row(1), h('div', { class: 'trevmid' }, h('span', {}, numbered ? 'BÀI ĐÃ ÚP!' : 'LẬT BÀI!'), go), row(0)], 'reveal'); NS.sfx('win');
    });

    /* hiệu ứng chọn lá (Hồi bài: lá của mình · Tịch thu: lá đối thủ). Bài không được xem thì chỉ hiện số */
    const pickCard = (t, id, owner, list) => new Promise(res => {
      clearLayer(); layer.className = 'tlayer show dim'; const b = bar(); let done = false;
      const end = v => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); clearLayer(); res(v); };
      clock.hold++;
      const blind = numbered || (turnMode && owner !== t);
      const spy = owner !== t; /* Tịch thu: được xem cả 4 lá của đối thủ còn bao nhiêu lượt */
      const btns = (spy ? ST.decks[owner] : list).map(c => {
        const n = ST.decks[owner].indexOf(c) + 1, left = T.leftOf(ST, owner, c), ok = list.includes(c);
        const x = h('button', { type: 'button', class: 'tnum', 'aria-label': blind ? 'Chọn lá số ' + n : CARD[c].name }, blind ? backNum(n) : img(c), spy || !blind ? h('u', {}, '×' + left) : null);
        x.disabled = !ok; return NS.tap(x, () => end(c));
      });
      const total = spy ? ST.decks[owner].reduce((a, c) => a + T.leftOf(ST, owner, c), 0) : 0;
      layer.append(h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tyn' }, h('div', {}, h('div', { class: 'tqh t' + t }, CARD[id].icon + ' ' + CARD[id].name), h('p', {}, CARD[id].then + (owner !== t ? ' (' + names[owner] + ')' : '')), spy ? h('p', {}, '🕵️ ' + names[owner] + ' còn ' + list.length + ' lá dùng được, tổng ' + total + ' lượt.') : null, b.el, h('div', { class: 'tnums' }, btns)))));
      const tm = NS.timer(chooseMs, l => b.set(l, chooseMs), () => end(null)); b.set(chooseMs, chooseMs);
    });
    /* lá bị tịch thu bay đi / được hồi sáng lên. Bài úp thì chỉ hiện số, không lộ lá */
    const cardFx = async (owner, id, kind, text, sub) => {
      clearLayer(); layer.className = 'tlayer show cine';
      const n = ST.decks[owner].indexOf(id) + 1, blind = numbered || turnMode;
      layer.append(h('div', { class: 'tcine tfx-' + kind + (split && owner === 1 ? ' flip' : '') }, h('div', { class: 'tfxc' }, blind ? backNum(n) : img(id), h('span', {}, kind === 'seize' ? '✋' : '♻️')), h('div', { class: 'tcap' }, text), sub ? h('div', { class: 'tcap' }, sub) : null));
      if (await wait(calm ? 1800 : 2400)) clearLayer();
    };

    /* ---------- đổi bài trước hiệp 2 và 3 ---------- */
    const changeOne = (t, r, S) => new Promise(res => {
      const limit = T.swapLimit(r), deck = S.decks[t];
      let mode = 'swap', out = [], inn = [], back = [], seen = null;
      const host = h('div', { class: 'tdraft tchange t' + t + (split && t === 1 ? ' flip' : '') });
      const done = change => { if (sh.paused) return; setFull(null); res(change); };
      const left = id => T.leftOf(S, t, id);
      const card = (id, cls, badge, label, onTap) => NS.tap(h('button', { type: 'button', class: 'tdcard ' + cls, 'aria-label': CARD[id].name }, img(id), h('i', {}, badge), h('small', {}, label)), () => { if (sh.paused) return; NS.sfx('flip'); seen = id; onTap(); paint(); });
      const toggle = (arr, id, max) => { const k = arr.indexOf(id); if (k >= 0) arr.splice(k, 1); else { if (arr.length >= max) arr.shift(); arr.push(id); } };
      const paint = () => {
        const empty = deck.filter(id => !left(id));
        const hand = deck.map((id, i) => { const k = out.indexOf(id), shown = k >= 0 && inn[k] ? inn[k] : id; const marked = mode === 'swap' ? k >= 0 : back.includes(id);
          return card(shown, marked ? 'sel' : '', String(i + 1), [h('strong', {}, 'còn ' + left(shown) + (mode === 'restore' && back.includes(id) ? ' → 1' : '') + ' lượt'), h('br'), CARD[shown].short], () => { if (mode === 'swap') { if (k >= 0) { out.splice(k, 1); inn.splice(k, 1); } else { if (out.length >= limit) { out.shift(); inn.shift(); } out.push(id); } } else if (!left(id)) toggle(back, id, 2); else NS.sfx('bad'); }); });
        const pool = mode === 'swap' ? T.IDS.filter(id => !deck.includes(id)).map(id => { const k = inn.indexOf(id); return card(id, k >= 0 ? 'sel' : '', k >= 0 ? String(deck.indexOf(out[k]) + 1) : '', CARD[id].short, () => { if (k >= 0) inn.splice(k, 1); else if (out.length) { if (inn.length < out.length) inn.push(id); else inn[inn.length - 1] = id; } else NS.sfx('bad'); }); }) : [];
        const n = mode === 'swap' ? inn.length : back.length, ready = mode === 'swap' ? out.length === inn.length : true;
        const ok = h('button', { type: 'button', class: 'green' }, n ? '✔ Xong' : 'Giữ nguyên ▶'); ok.disabled = !ready;
        const tab = (m, label) => NS.tap(h('button', { type: 'button', class: 'small' + (mode === m ? ' green' : '') }, label), () => { if (sh.paused) return; mode = m; out = []; inn = []; back = []; paint(); });
        const info = h('div', { class: 'tdinfo tdmore' });
        detail(info, seen, mode === 'restore' ? 'Chạm **lá đã hết lượt** để hồi **1 lượt** cho nó.' : out.length > inn.length ? '👇 Chọn **lá mới** ở dưới để thay vào.' : 'Chạm **lá ở trên** để bỏ ra, rồi chọn **lá mới** ở dưới.');
        host.innerHTML = '';
        host.append(...[h('h2', {}, who(t) + ' · trước hiệp ' + r), h('div', { class: 'tdinfo' }, h('span', {}, r === 2 ? 'Bạn được đổi 1 lá (hoặc giữ nguyên).' : empty.length ? 'Chọn MỘT trong hai: đổi tối đa 2 lá, hoặc hồi 1 lượt cho tối đa 2 lá đã hết.' : 'Bạn được đổi tối đa 2 lá (hoặc giữ nguyên).')),
          r >= 3 && empty.length ? h('div', { class: 'tdpre' }, tab('swap', '🔄 Đổi 2 lá'), tab('restore', '♻️ Hồi lượt')) : null,
          h('div', { class: 'tchand' }, hand), pool.length ? h('div', { class: 'tdcards' }, pool) : null, info,
          h('div', { class: 'tdbot' }, NS.tap(ok, () => { if (!ready) return; done(!n ? null : mode === 'swap' ? { swap: out.map((id, i) => [id, inn[i]]) } : { restore: back.slice() }); }))].filter(Boolean));
      };
      setFull(host, 'draft'); paint();
    });

    /* ---------- đồng hồ hiệp ---------- */
    const clock = { hold: 0, up: false, tm: null };
    const mmss = l => Math.floor(Math.max(0, l) / 60000) + ':' + String(Math.ceil(Math.max(0, l) / 1000) % 60).padStart(2, '0');
    const label = l => sh.setInfo('Hiệp ' + clock.round + '/' + RULE.rounds + ' · ⏱ ' + mmss(Math.ceil(l / 1000) * 1000));
    const startClock = r => { if (clock.tm) clock.tm.stop(); clock.up = false; clock.round = r; const tm = clock.tm = NS.timer(RULE.roundMs, l => { if (clock.hold) { tm.add(100); return; } label(l); if (l === 30000) sh.toast('⏱ Còn 30 giây!', 1600); }, () => { clock.up = true; label(0); sh.toast('⏰ Hết giờ! Làm xong nước này rồi tính điểm.', 2200); }); label(RULE.roundMs); };

    /* ---------- nối luật với màn hình ---------- */
    const centre = i => { const [x, y] = pos(i); return [x + 24, y + 24]; };
    const FX = {
      async place({ t, cell }) { const [x, y] = centre(cell); V.hide.add(cell); V.board[cell] = t; NS.sfx('flip'); await fx(380, p => { const q = p * p; tower(cell, t, -Math.max(6, y - 20) * (1 - q), 0); }); V.hide.delete(cell); NS.sfx('place'); burst(x, y + 14, 14, ['#fff4d0', '#d8c0a0', '#a08870'], 55, 0.5); await wait(900); },
      async miss({ t }) { await banner(1400, '❌ ' + names[t] + ' mất lượt', 'bad'); },
      async timeout({ t }) { NS.sfx('bad'); await banner(1600, '⏰ Hết giờ chọn!', 'bad', who(t) + ' mất lượt'); },
      async stuck({ t }) { await banner(1800, 'Không còn nước đi', 'bad', who(t) + ' bỏ lượt này'); },
      async card({ t, card, targets }) { V.picked = targets || []; await showCard(t, card); },
      async second({ t }) { await showCard(t, 'second', 'dùng Cơ hội thứ hai'); },
      async flip({ t }) { NS.sfx('bad'); await banner(1800, '❌ Chọn nhầm lá', 'bad', who(t) + ': lá không có tác dụng, không mất lượt dùng'); },
      async seize({ t, card }) { NS.sfx('slash'); await cardFx(1 - t, card, 'seize', '🕵️ Tịch thu!', names[1 - t] + ' mất 1 lần dùng'); },
      async recall({ t, card }) { NS.sfx('win'); await cardFx(t, card, 'recall', '♻️ Hồi bài!', 'Một lá của ' + names[t] + ' được thêm 1 lượt'); },
      async changed() {},
      async pass() {},
      async swap({ t, from, cell }) {
        const [x0, y0] = pos(from), [x1, y1] = pos(cell); V.board[from] = T.EMPTY; V.board[cell] = T.EMPTY; V.forts = V.forts.filter(i => i !== from); NS.sfx('pow');
        await fx(700, p => { const q = ease(p), up = Math.sin(q * Math.PI) * 30; g.drawImage(piece(t), Math.round(x0 + (x1 - x0) * q), Math.round(y0 + (y1 - y0) * q - up)); g.drawImage(piece(1 - t), Math.round(x1 + (x0 - x1) * q), Math.round(y1 + (y0 - y1) * q + up)); });
        V.board[from] = 1 - t; V.board[cell] = t; NS.sfx('place'); burst(x0 + 24, y0 + 30, 14, ['#ffffff', '#e0b0ff', '#a878e0'], 60, 0.3); burst(x1 + 24, y1 + 30, 14, ['#ffffff', '#e0b0ff', '#a878e0'], 60, 0.3); await wait(1100);
      },
      async fort({ t, cell }) { const [x, y] = centre(cell); V.forts = V.forts.concat(cell); NS.sfx('clang'); burst(x, y, 26, ['#ffffff', '#ffe27a', '#e8ac2c'], 75, 0.1); await banner(1800, '🏰 Gia cố!', '', 'Một quân của ' + names[t] + ' được bảo vệ đến hết hiệp'); },
      async seal({ t }) { NS.sfx('clang'); await banner(1900, '⛓️ Khóa bài!', 'bad', who(1 - t) + ' không kích hoạt được lá ở lượt tới'); },
      async strike({ t, cell }) {
        const [x, y] = centre(cell), c = A.TEAM[t].base; NS.sfx('slash');
        await fx(420, p => { for (let k = 0; k < 22; k++) { const a = -2.4 + (p * 3.6 - k * 0.07), r = 22; if (a < -2.4 || a > 0.9) continue; const w = 4 - k * 0.17; px(x + Math.cos(a) * r - w / 2, y + Math.sin(a) * r - w / 2, Math.max(1, w | 0), Math.max(1, w | 0), k < 6 ? '#ffffff' : k < 13 ? '#ffe27a' : c[3]); } });
        V.shake = performance.now() + (calm ? 0 : 200); burst(x, y, 30, ['#ffffff', '#ffe27a', c[3], c[1]], 95); V.board[cell] = t; NS.sfx('place'); await wait(1200);
      },
      async destroy({ cell }) {
        const [x, y] = centre(cell); NS.sfx('boom'); V.shake = performance.now() + (calm ? 0 : 520);
        burst(x, y, 60, ['#fff6c0', '#ffd850', '#ff7820', '#5c2828'], 130); V.board[cell] = T.HOLE;
        await fx(620, p => { const R = 8 + ease(p) * 30; for (let k = 0; k < 90; k++) { const a = k * 0.42, r = R * (0.35 + 0.65 * A.hash(k, 3)); if (A.hash(k, 7) < p * 1.1 - 0.1) continue; const s = 7 - p * 5 | 0; px(x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r - s / 2, s + 1, s + 1, ['#fff6c0', '#ffd850', '#ff9c2c', '#e04c18', '#5c2828'][Math.min(4, (p * 3 + r / 24) | 0)]); } }); await wait(350);
      },
      async shield({ t, cell }) {
        const [x, y] = centre(cell); await showCard(t, 'shield', 'chặn đòn bằng Lá chắn'); NS.sfx('clang');
        burst(x, y, 24, ['#ffffff', '#a8f0ff', '#48b8e8'], 80, 0);
        await fx(800, p => { const R = 14 + ease(Math.min(1, p * 2)) * 12; for (let k = 0; k < 64; k++) { const a = k * Math.PI / 32; if (p > 0.6 && (k + (p * 20 | 0)) % 3) continue; px(x + Math.cos(a) * R, y + Math.sin(a) * R, 2, 2, k % 8 < 3 ? '#ffffff' : '#5cd0f0'); px(x + Math.cos(a) * (R - 3), y + Math.sin(a) * (R - 3), 1, 1, '#a8f0ff'); } });
      },
      async move({ moves }) {
        for (const { team, from, cell } of moves) {
          const [x0, y0] = pos(from), [x1, y1] = pos(cell); V.board[from] = T.EMPTY; NS.sfx('pow');
          await fx(520, p => { const q = ease(p), x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 18; for (let k = 0; k < 8; k++) { const w = Math.max(0, q - k * 0.05), a = x0 + (x1 - x0) * w + 24, b = y0 + (y1 - y0) * w + 36; px(a, b, 3, 3, k % 2 ? '#ffffff' : '#98f0b8'); } g.drawImage(piece(team), Math.round(x), Math.round(y)); });
          V.board[cell] = team; NS.sfx('place'); burst(x1 + 24, y1 + 38, 16, ['#ffffff', '#98f0b8', '#44c888'], 60, 0.4); await wait(700);
        }
      },
      async trapset({ t }) { await banner(1900, '🪤 Đã úp 2 bẫy!', 'trap', 'Hai ô trống nào đó có bẫy của ' + names[t] + '…'); },
      async trapped({ t, cell }) {
        const [x, y] = pos(cell); V.picked = [cell]; NS.sfx('trap'); NS.vibe(120);
        await fx(900, p => { const shut = p > 0.3; if (shut && !V._sn) { V._sn = true; V.shake = performance.now() + (calm ? 0 : 260); burst(x + 24, y + 28, 30, ['#ffffff', '#c0d0e4', '#7cc45c', '#c8682c'], 90); } g.drawImage(A.trap(!shut), x, y + (shut && !calm ? Math.round(Math.sin(p * 60)) : 0)); }); V._sn = false; V.picked = [];
        await banner(1900, '🪤 Dính bẫy!', 'bad', who(t) + ' bị hủy nước đi');
      },
      async block({ cell }) {
        const [x, y] = pos(cell); NS.sfx('clang'); await fx(520, p => { g.globalAlpha = Math.min(1, p * 1.6); const k = 1 + (1 - ease(p)) * 0.9, s = Math.round(48 * k); g.drawImage(A.lock(), Math.round(x + 24 - s / 2), Math.round(y + 24 - s / 2), s, s); g.globalAlpha = 1; }); V.locks = V.locks.concat(cell); burst(x + 24, y + 24, 20, ['#ffffff', '#a8f0ff', '#44ccdc'], 70, 0.2); await wait(250);
      },
      async duel({ r }) { if (r[0] === r[1]) await banner(1300, r[0] ? 'Cả hai cùng đúng!' : 'Cả hai cùng sai!', '', 'Thêm một câu quyết định nữa'); }
    };

    const ui = {
      dead: () => sh.dead, timeUp: () => clock.up,
      updated: S => { if (!sh.dead) upd(S); },
      event: async (k, d, S) => { if (k !== 'place' && k !== 'miss') NS.vibe(20); if (FX[k]) await FX[k](d, S); if (['destroy', 'block', 'shield', 'strike'].includes(k)) await wait(700); if (!['card', 'second', 'flip'].includes(k)) V.picked = []; },
      draft: async () => {
        const d = [];
        for (const t of [0, 1]) {
          if (turnMode) await handover(t, 'Chọn quân cờ, rồi chọn 4 lá cho cả trận.'); else await cover(t, false, 'Chọn quân cờ, rồi chọn 4 lá cho cả trận. Chỉ mình bạn xem.', 'Bạn ấy quay đi rồi ▶'); if (sh.dead) return d;
          await pickPiece(t, 1); if (sh.dead) return d;
          d[t] = await draftOne(t); if (sh.dead) return d;
        }
        if (turnMode) return d; /* theo lượt: bài của ai người nấy xem, không lật chung */
        await cover(1, true, 'Hai bộ bài đã chốt!', '🎴 Lật bài'); if (sh.dead) return d;
        await reveal(d); return d;
      },
      changeCards: async (t, r, S) => {
        V.pick = null; V.dim = false; ST = S; clearLayer();
        if (turnMode) await handover(t, 'Chọn quân cờ và đổi bài trước hiệp ' + r + '.'); else await cover(t, false, 'Chọn quân cờ và đổi bài trước hiệp ' + r + '. Chỉ mình bạn xem.', 'Bạn ấy quay đi rồi ▶');
        if (sh.dead) return null;
        await pickPiece(t, r); if (sh.dead) return null;
        const change = await changeOne(t, r, S); if (sh.dead) return null;
        if (t === 1 && !turnMode) await cover(1, true, 'Hai bạn đã chọn xong!', 'Vào hiệp ' + r + ' ▶');
        return change;
      },
      roundStart: async (r, first, S) => {
        V.scene = (r - 1) % 3; V.newScene = true; if (NS.synth) NS.synth.select(r - 1); V.win = null; V.board = T.newBoard(); V.locks = []; V.forts = []; turnOf = -1; ST = S; upd(S); sh.setActive(-1); [0, 1].forEach(t => say(t)); clock.round = r; label(RULE.roundMs);
        await banner(1500, 'HIỆP ' + r, 'round', A.THEME[V.scene].name); if (sh.dead) return;
        if (r === 1) { let el; both(() => { const e = h('div', { class: 'tban round' }, h('small', {}, 'Ai đi trước?'), h('b', { class: 'toss' })); el = (el || []).concat(e.lastChild); return e; }, 'ban'); const n = calm ? 1 : 10 + first; for (let i = first ? (n % 2 ? 0 : 1) : (n % 2 ? 1 : 0), k = 0; k < n; k++, i = 1 - i) { el.forEach(x => { x.textContent = who(i); }); NS.sfx('tick'); if (!(await wait(70 + k * 14))) return; } el.forEach(x => { x.textContent = who(first); }); NS.sfx('ok'); if (!(await wait(700))) return; clearLayer(); }
        await banner(900, who(first) + ' đi trước!', 'turn t' + first); startClock(r);
      },
      turnStart: async t => { turnOf = t; sh.setActive(t); NS.sfx('tick'); [0, 1].forEach(i => panel[i].el.classList.toggle('on', i === t)); idle(1 - t); redraw(); await handover(t, 'Đến lượt của bạn.'); },
      /* xong nước đi thì dừng lại: người đang chơi tự bấm mới chuyển lượt. Đồng hồ hiệp đứng trong lúc này */
      endTurn: t => new Promise(res => {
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
          const c = sel && CARD[sel]; V.pick = c ? T.pickTargets(S, t, sel, got) : S.places[t] ? T.freeFor(S, t) : []; V.dim = !!c; V.picked = (secret ? [] : got.slice()).concat(pend == null ? [] : [pend]);
          onCard = secret ? null : { t, sel: ask || sel, open: sel, fn: choose }; drawCards(t);
          if (ask) { confirmCard(); return; }
          const hint = pend != null ? 'Chạm lại ô đó hoặc bấm Chốt. Muốn đổi thì chạm ô khác.' : c ? c.ask[got.length] : !S.places[t] ? 'Hết lượt đặt. Chạm một lá để dùng, hoặc bỏ lượt.' : numbered || T.IDS.some(id => T.canPlay(S, t, id)) ? 'Chọn một ô trống, hoặc chạm một lá bài để dùng.' : 'Chọn một ô trống trên bàn cờ.';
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
          const id = ask, c = CARD[id], n = S.decks[t].indexOf(id) + 1, ok = T.canPlay(S, t, id);
          const why = T.spentNow(S, t, id) ? '⏳ Lá này đã dùng trong hiệp này. Hiệp sau dùng tiếp được.' : T.barred(S, t, id) ? '⛓️ Lá này đang bị khóa trong lượt này.' : numbered ? (ok ? 'Kích hoạt lá này?' : 'Lá này chưa kích hoạt được lúc này.') : ok ? c.short : c.kind === 'react' ? 'Máy sẽ tự hỏi khi cần. ' + c.short : 'Chưa có mục tiêu hợp lệ. ' + c.short;
          const yes = h('button', { type: 'button', class: 'small tact' }, '✨ Kích hoạt'); yes.disabled = !ok;
          say(t, h('div', { class: 'tph t' + t }, numbered ? 'Lá số ' + n : c.icon + ' ' + c.name), b.el, h('p', {}, why),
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
          if (c.secret && !turnMode) {
            tm.stop(); const left = tm.left; tapCell = null; done = true;
            const go = await cover(t, false, 'Bạn sắp chọn ô để úp bẫy. Đợi bạn kia quay đi rồi hãy bấm.', 'Bạn ấy quay đi rồi ▶', numbered ? null : '◀ Đổi ý'); if (sh.dead) return; done = false; tapCell = onTap;
            if (!go) { sel = null; got = []; paint(); run(left); return; }
            sel = id; got = []; secret = true; flash(); paint(); run(chooseMs); return;
          }
          if (!c.pick.length) { end({ type: 'card', card: id, targets: [] }); return; } /* Tịch thu: trả lời trước, chọn lá sau */
          NS.sfx('flip'); sel = id; got = []; flash(); paint(); if (!bonus) { bonus = true; run(chooseMs); } /* thêm thời gian chọn mục tiêu, chỉ một lần mỗi lượt */
        };
        const peek = async () => {
          if (done || sh.paused || peeks[t] <= 0) return;
          tm.stop(); const left = tm.left; tapCell = null; done = true;
          const go = await cover(t, false, 'Bạn sắp xem lại 4 lá của mình trong 10 giây.', 'Bạn ấy quay đi rồi ▶', '◀ Thôi'); if (sh.dead) return;
          if (go) { peeks[t]--; await showHand(t); if (sh.dead) return; await cover(t, true, 'Bài đã úp lại.', 'Chơi tiếp ▶'); if (sh.dead) return; }
          done = false; tapCell = onTap; paint(); run(left);
        };
        const onTap = async i => {
          if (done) return;
          if (ask) { ask = null; paint(); }
          if (!V.pick.includes(i)) { if (S.locks.some(k => k.cell === i && k.foe === t)) tell(t, '⛔ Ô này đang bị phong tỏa trong lượt này'); else if (S.board[i] === T.HOLE) tell(t, '🕳️ Ô này là hố, không dùng được'); else if (sel && S.forts.includes(i)) tell(t, '🏰 Quân này đã được gia cố'); else if (sel) tell(t, 'Ô tối thì không chọn được'); return; }
          if (confirmTap && pend !== i) { pend = i; NS.sfx('tick'); paint(); return; }
          pend = null;
          if (!sel) { end({ type: 'cell', cell: i }); return; }
          got.push(i); const c = CARD[sel]; if (!secret) NS.sfx('tick'); if (got.length < c.pick.length) { paint(); return; }
          const a = { type: 'card', card: sel, targets: got.slice() };
          if (secret) { done = true; tm.stop(); stop(); await cover(t, true, 'Đã chọn xong ô đặt bẫy. Trả lời đúng thì bẫy mới được úp.', 'Vào câu hỏi ▶'); if (sh.dead) return; done = false; }
          end(a);
        };
        flash(); tapCell = onTap; paint(); run(chooseMs);
      }),
      /* bảng hiệu ứng hiện ra sau khi đã đặt quân: chọn ô trên bàn hoặc chọn một lá */
      chooseEffect: async (t, id, S, list) => {
        const c = CARD[id]; sh.setActive(t); [0, 1].forEach(i => panel[i].el.classList.toggle('on', i === t));
        await banner(1100, c.icon + ' Hiệu ứng ' + c.name, 'turn t' + t, c.then); if (sh.dead) return null;
        if (c.after === 'mycard' || c.after === 'foecard') return pickCard(t, id, c.after === 'foecard' ? 1 - t : t, list);
        return new Promise(res => {
          let pend = null, done = false, tm = null; const b = bar();
          const end = x => { if (done) return; done = true; tm.stop(); tapCell = null; V.pick = null; V.dim = false; V.picked = []; say(t); res(x); };
          const paint = () => { V.picked = pend == null ? [] : [pend]; say(t, h('div', { class: 'tph t' + t }, '✨ ' + c.name), b.el, h('p', {}, pend != null ? 'Chạm lại ô đó hoặc bấm Chốt.' : c.then), pend != null ? NS.tap(h('button', { type: 'button', class: 'small green' }, '✔ Chốt ô'), () => { if (!sh.paused) end(pend); }) : null); };
          V.pick = list; V.dim = true; flash();
          tapCell = i => { if (done) return; if (!list.includes(i)) { tell(t, 'Ô tối thì không chọn được'); return; } if (confirmTap && pend !== i) { pend = i; NS.sfx('tick'); paint(); return; } end(i); };
          tm = NS.timer(chooseMs, l => b.set(l, chooseMs), () => end(null)); paint(); b.set(chooseMs, chooseMs);
        });
      },
      ask: async (t, q) => {
        const x = makeQ(q.hard); if (!x) { sh.toast('Không tạo được câu hỏi: hãy kiểm tra kho từ vựng.'); return true; }
        if (q.cell != null) V.picked = [q.cell];
        clearLayer(); layer.className = 'tlayer show dim'; const host = h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') + (q.hard ? ' hard' : '') }); layer.append(host);
        say(t, h('div', { class: 'tph t' + t }, '✍️ Đang trả lời'), h('p', {}, q.card ? CARD[q.card].icon + ' ' + CARD[q.card].name + (q.step ? ' · câu ' + q.step + '/2' : '') : 'Đúng thì đặt được quân!'));
        const ok = await askIn(host, t, x, q.hard ? hardMs : normalMs, { title: ic(t) + ' ' + 'Câu hỏi' + (q.card ? ' · ' + CARD[q.card].name + (q.step ? ' ' + q.step + '/2' : '') : '') + (q.again ? ' · 🔁 lần hai' : '') });
        clearLayer(); say(t); return ok;
      },
      askSecond: t => numbered ? pickNum(t, '🔁 Sai rồi! Chọn lá nào để thử lại?', 'Nhớ số của Cơ hội thứ hai thì bấm, không có thì chọn "Không dùng".') : yesNo(t, 'second', '🔁 Dùng Cơ hội thứ hai?', 'Bạn vừa trả lời sai. Dùng lá này để nhận một câu khác?', '🔁 Dùng lá', 'Không dùng'),
      askShield: async (t, card, cell) => {
        const from = 1 - t; V.picked = []; [0, 1].forEach(i => say(i));
        await passTo(t, '⚠️ Quân của bạn đang bị tấn công! Bạn có ' + RULE.reactMs / 1000 + ' giây sau khi bấm.'); if (sh.dead) return false;
        const pick = await reactPick(t, 'shield', card, cell); if (sh.dead) return false;
        await passTo(from, 'Đã quyết định xong. Trả máy để chơi tiếp.'); if (sh.dead) return false;
        sh.setActive(from); return numbered ? pick : pick === 'shield';
      },
      duelStart: async res => { if (clock.tm) clock.tm.stop(); sh.setActive(-1); await banner(2200, '⚔️ BẰNG NHAU!', 'round', res.count[0] + ' quân, chuỗi dài ' + res.chain[0] + '. Đến câu hỏi quyết định!'); },
      askBoth: async () => {
        if (turnMode) { /* theo lượt: hỏi lần lượt từng bạn */
          const r = [];
          for (const t of [0, 1]) {
            holder = -1; await handover(t, '⚔️ Câu hỏi quyết định của bạn.'); if (sh.dead) return r;
            const host = h('div', { class: 'tqbox duel t' + t }), x = toRead(makeQ(RULE.duelHard)); setFull(host, 'duelv');
            r[t] = x ? await askIn(host, t, x, RULE.duelHard ? hardMs : normalMs, { title: who(t) + ' · ⚔️ Quyết định', hold: 1500 }) : true; if (sh.dead) return r; setFull(null);
          }
          return r;
        }
        const hs = [0, 1].map(t => h('div', { class: 'tqbox duel t' + t + (split && t === 1 ? ' flip' : '') })), qs = [makeQ(RULE.duelHard), makeQ(RULE.duelHard)].map(toRead);
        setFull(split ? [hs[1], hs[0]] : hs, 'duelv' + (split ? '' : ' side'));
        const r = await Promise.all([0, 1].map(t => (qs[t] ? askIn(hs[t], t, qs[t], RULE.duelHard ? hardMs : normalMs, { title: who(t) + ' · ⚔️ Quyết định', hold: 1500 }) : true)));
        setFull(null); return r;
      },
      roundEnd: async (r, res, S) => {
        turnOf = -1; if (clock.tm) clock.tm.stop(); sh.setActive(-1); [0, 1].forEach(t => { say(t); panel[t].el.classList.remove('on'); }); upd(S);
        const w = res.winner; if (res.by === 'line') { V.win = res.cells; V.winT = performance.now(); res.cells.forEach((c, k) => { const [x, y] = centre(c); burst(x, y, 10, ['#fff4b0', '#ffd85c', '#ff8c28'], 70); }); }
        NS.sfx('win'); if (!(await wait(res.by === 'line' ? 2600 : 1800))) return;
        const why = res.by === 'line' ? 'Nối được ' + RULE.line + ' ô liền nhau!' : (res.end === 'full' ? 'Kín bàn cờ. ' : res.end === 'turns' ? 'Hết lượt đặt. ' : 'Hết giờ. ') + (res.by === 'count' ? 'Nhiều quân hơn: ' + res.count[w] + ' so với ' + res.count[1 - w] : res.by === 'chain' ? 'Bằng quân, chuỗi dài hơn: ' + res.chain[w] + ' so với ' + res.chain[1 - w] : 'Thắng câu hỏi quyết định');
        const bonusTxt = ' · +' + RULE.winPts + ' điểm';
        await new Promise(ok => both(() => h('div', { class: 'tban end t' + w }, h('b', {}, who(w) + ' thắng hiệp ' + r), h('small', {}, why + bonusTxt), h('div', { class: 'tsc' }, h('span', { class: 't0' }, ic(0) + ' ' + S.wins[0]), ' : ', h('span', { class: 't1' }, S.wins[1] + ' ' + ic(1))), h('button', { type: 'button', class: 'green', onclick: () => { if (!sh.paused) ok(); } }, r < RULE.rounds ? 'Hiệp ' + (r + 1) + ' ▶' : '🏆 Xem kết quả')), 'ban hold')); /* dùng click: bấm kiểu pointerdown thì cú chạm lọt xuống nút của bảng kết quả và tự thoát */
        clearLayer(); V.win = null;
      }
    };
    NS.tacticsRun(ui, { numbered, places: +o.places || RULE.places }).then(r => {
      if (sh.dead || !r) return;
      sh.result({ scores: r.points, tie: r.wins, detail: [0, 1].map(t => r.right[t] + ' câu đúng + ' + r.wins[t] + ' hiệp thắng × ' + RULE.winPts), stats, wrong: [...wrongWords.values()] });

      const d = sh.el.querySelector('.govl .gdlg'); if (d) d.prepend(h('img', { class: 'tcup', src: A.cupURL(r.winner), alt: 'Cúp vô địch' }));
    }).catch(e => { if (!sh.dead) console.error(e); });
  }
});
})();
