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
    sec('🎯 Cách chơi', ul(['Mỗi lượt, chọn một ô trống (chạm lại để chốt) rồi trả lời câu hỏi. Đúng thì đặt quân, sai thì mất lượt.', 'Nối 4 quân liền nhau theo hàng, cột hoặc đường chéo thì thắng hiệp ngay.', 'Chơi đủ 3 hiệp, mỗi hiệp tối đa 4 phút. Ai thắng nhiều hiệp hơn thì thắng trận.', 'Hết giờ hoặc kín bàn: so số quân, rồi so chuỗi dài nhất, rồi đến câu hỏi quyết định. Không có hòa.'])),
    sec('🎴 Lá chức năng', h('div', {}, h('p', {}, 'Mỗi bạn chọn 4 lá trong 8 lá. Mỗi lá chỉ dùng một lần trong cả trận. Chọn lá trước khi xem câu hỏi; trả lời sai thì lá vẫn mất.'), h('div', { class: 'tgcards' }, T.IDS.map(id => h('div', { class: 'tgcard' }, img(id), h('div', {}, h('b', {}, CARD[id].icon + ' ' + CARD[id].name), h('p', {}, CARD[id].desc))))))),
    sec('🔢 Bài úp đánh số (tùy chọn)', ul(['4 lá nằm úp, mang số 1–4 theo thứ tự bạn chọn. Tự nhớ số nào là lá gì, không xem lại được.', 'Đến lượt, bấm một số để lật. Lật nhầm lá chưa dùng được thì lá không mất, nhưng từ đó nằm ngửa.', 'Khi bị tấn công hoặc trả lời sai câu thường, máy hỏi "lật lá nào?" dù bạn có Lá chắn / Cơ hội thứ hai hay không.'])),
    sec('⏱️ Thời gian', ul(['Chọn ô hoặc lá: 10, 15 hoặc 20 giây (chọn lúc bắt đầu). Đồng hồ hiệp đứng khi máy hỏi đối thủ có đỡ đòn không. Câu thường: 15 giây. Câu khó (Đột kích, Phá hủy): 20 giây.', 'Hết giờ chọn thì mất lượt. Hết giờ trả lời thì tính là sai.'])));
};

NS.games.push({
  id: 'tactics', name: 'Chiếm Ô Chiến Thuật', icon: '♟️', guideNode: () => NS.tacticsGuide(),
  desc: 'Trả lời đúng để chiếm ô, nối 4 quân liền nhau là thắng hiệp. Mỗi bạn chọn 4 lá chức năng: đột kích, đặt bẫy, phá hủy... 3 hiệp!',
  options: [
    { key: 'deck', label: 'Cách giữ bài', type: 'select', choices: [['open', '🎴 Bài ngửa: cả hai thấy lá của nhau'], ['numbered', '🔢 Bài úp đánh số: tự nhớ số nào là lá gì']], def: 'open' },
    { key: 'kind', label: 'Câu thường (15 giây) hỏi kiểu nào? Câu khó (20 giây) luôn là đọc mô tả tiếng Anh, chọn từ', type: 'select', choices: [['listen', '🎧 Nghe, chọn nghĩa'], ['read', '👀 Đọc từ, chọn nghĩa'], ['type', '⌨️ Nhìn nghĩa, gõ từ'], ['mix', '🎲 Trộn cả ba kiểu']], def: 'listen' },
    { key: 'choose', label: 'Thời gian chọn ô hoặc lá', type: 'select', choices: [[10, '10 giây'], [15, '15 giây'], [20, '20 giây']], def: 15 },
    { key: 'confirm', label: 'Chạm 2 lần mới chốt ô (đỡ bấm nhầm)', type: 'toggle', def: true },
    { key: 'fx', label: 'Hiệu ứng động (tắt nếu tablet chạy chậm)', type: 'toggle', def: true }
  ],
  start(ctx) {
    const o = ctx.opt;
    const openGuide = () => { const was = sh.paused; sh.paused = true; const close = () => { sh.closeOverlay(); if (was) sh.openPause(); else sh.paused = false; }; sh.overlay(h('div', { class: 'gdlg wide' }, h('h2', {}, '📖 Hướng dẫn'), NS.tacticsGuide(), h('button', { class: 'green', type: 'button', onclick: close }, '◀ Đã hiểu, quay lại'))); sh._backFn = close; };
    const sh = NS.shell(ctx.root, { title: '♟️ Chiếm Ô Chiến Thuật', onRestart: ctx.restart, onExit: ctx.exit, onGuide: openGuide, guideLabel: '📖 Luật chơi và 8 lá bài', synth: true });
    const numbered = o.deck === 'numbered';
    const chooseMs = (+o.choose || RULE.chooseMs / 1000) * 1000, confirmTap = o.confirm !== false;
    /* lá úp: hình mặt sau kèm số */
    const backNum = n => h('span', { class: 'tback' }, img('back'), h('b', {}, String(n)));
    const names = NS.cfg.teams, ic = t => NS.TEAM_ICON[t], who = t => ic(t) + ' ' + names[t], split = sh.split;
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
    const layout = () => {
      const W = sh.area.clientWidth, H = sh.area.clientHeight; if (!W || !H) return;
      const land = W / H > 1.12; box.classList.toggle('land', land); box.classList.toggle('port', !land);
      const bs = Math.floor(land ? Math.min(H - 8, W - 2 * Math.min(210, W * 0.26)) : Math.min(W - 8, H - 2 * Math.min(240, H * 0.24)));
      const pw = land ? (W - bs) / 2 - 10 : W - 8, ph = land ? H - 8 : (H - bs) / 2 - 8;
      const cw = Math.floor(land ? Math.min((pw - 30) / 2, (ph - 44 - Math.min(170, ph * 0.36)) / 3 - 6) : Math.min((pw * 0.62) / 4 - 8, (ph - 52) / 1.5));
      const dw = Math.floor(land ? Math.min((W - 60) / 8 - 8, (H - 330) / 1.5, 190) : Math.min((W - 60) / 4 - 10, (H - 480) / 3.2, 210));
      const rw = Math.floor(Math.min((W - 80) / 4 - 10, (H / 2 - 100) / 1.5, 200));
      for (const [k, v] of [['--bs', bs], ['--pw', Math.floor(pw)], ['--ph', Math.floor(ph)], ['--cw', Math.max(40, cw)], ['--dw', Math.max(56, dw)], ['--rw', Math.max(50, rw)]]) box.style.setProperty(k, v + 'px');
    };
    const ro = window.ResizeObserver ? new ResizeObserver(layout) : null; if (ro) ro.observe(sh.area); layout();

    /* ---------- vẽ bàn cờ ---------- */
    const buf = document.createElement('canvas'); buf.width = buf.height = BUF; const g = buf.getContext('2d'), out = cv.getContext('2d'); out.imageSmoothingEnabled = false;
    const V = { board: T.newBoard(), locks: [], scene: 0, pick: null, picked: [], win: null, winT: 0, hide: new Set(), team: 0, fx: [], parts: [], shake: 0 };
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
    function tower(i, t, dy, now) {
      const [x, y] = pos(i); g.drawImage(A.tower(t), x, Math.round(y + (dy || 0)));
      if (dy) return; const c = A.TEAM[t].base, f = calm ? 0 : Math.floor(now / 160 + i * 1.7) % 4, tx = x + 24, ty = y + (t ? 2 : 3);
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
      if (V.pick) for (const i of V.pick) { const [x, y] = pos(i); g.globalAlpha = blink; ring(x, y, 2, '#fff4b0', 2); g.globalAlpha = blink * 0.22; px(x + 3, y + 3, 42, 42, '#fff4b0'); g.globalAlpha = 1; }
      for (let i = 0; i < 36; i++) if (V.board[i] >= 0 && V.board[i] < 2 && !V.hide.has(i)) tower(i, V.board[i], 0, now);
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
    let ST = null, onCard = null;
    const upd = S => {
      ST = S; V.board = S.board.slice(); V.locks = S.locks.map(k => k.cell);
      [0, 1].forEach(t => {
        const p = panel[t], tr = S.traps.find(x => x.owner === t);
        p.st.innerHTML = ''; p.st.append(...[h('span', {}, h('img', { src: A.towerURL(t), alt: '' }), h('b', {}, String(T.count(S.board, t))), ' quân'), h('span', {}, '🔗 chuỗi ', h('b', {}, String(T.longest(S.board, t)))), tr ? h('span', { class: 'ttrap' }, '🪤 còn ' + tr.left + ' lượt') : null].filter(Boolean));
        drawCards(t);
      });
    };
    const drawCards = t => {
      const p = panel[t], S = ST; p.cards.innerHTML = '';
      S.decks[t].forEach(id => {
        const n = S.decks[t].indexOf(id) + 1, used = S.used[t].includes(id), down = numbered && !used && !S.shown[t].includes(id);
        const act = onCard && onCard.t === t, can = act && (down || T.canPlay(S, t, id)), sel = act && onCard.sel === id; /* lá úp sáng như nhau để không lộ bài */
        const el = h('button', { type: 'button', class: 'tcard' + (used ? ' used' : '') + (can ? ' can' : '') + (sel ? ' sel' : '') + (act && !can && !used ? ' cant' : ''), 'aria-label': down ? 'Lá úp số ' + n : CARD[id].name + (used ? ' (đã dùng)' : '') }, down ? backNum(n) : img(id), numbered && !down ? h('em', {}, String(n)) : null, used ? h('i', {}, 'ĐÃ DÙNG') : null);
        NS.tap(el, () => {
          if (sh.paused) return;
          if (down) {
            if (!(onCard && onCard.t === t)) { tell(t, '🔢 Lá số ' + n + ' đang úp.', 1800); return; }
            T.flip(ST, t, id); NS.sfx('flip');
            if (T.canPlay(ST, t, id)) onCard.fn(id); else { drawCards(t); tell(t, 'Số ' + n + ' là ' + CARD[id].name + ': chưa dùng được lúc này. Lá không mất, từ giờ nằm ngửa.', 3500); }
            return;
          }
          if (onCard && onCard.t === t && !used && T.canPlay(ST, t, id)) { onCard.fn(id); return; }
          const c = CARD[id]; tell(t, c.icon + ' ' + c.name + ': ' + (used ? 'đã dùng rồi.' : c.kind === 'react' ? c.desc : (onCard && onCard.t === t ? 'chưa có mục tiêu hợp lệ. ' : '') + c.short), 3200);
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
      if (await wait(calm ? 900 : 1150)) clearLayer();
    };
    const yesNo = (t, id, title, sub, yes, no) => new Promise(res => {
      clearLayer(); layer.className = 'tlayer show dim'; const b = bar(); let done = false;
      const end = v => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); clearLayer(); res(v); };
      clock.hold++; /* đồng hồ hiệp đứng trong lúc bạn kia suy nghĩ */
      layer.append(h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tyn' }, img(id), h('div', {}, h('div', { class: 'tqh t' + t }, title), h('p', {}, sub), b.el, h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button', class: 'green' }, yes), () => end(true)), NS.tap(h('button', { type: 'button' }, no), () => end(false)))))));
      const tm = NS.timer(chooseMs, l => b.set(l, chooseMs), () => end(false)); b.set(chooseMs, chooseMs);
    });

    /* bài úp: "lật lá nào?" — trả về lá được lật hoặc null. Chỉ hiện lá đang úp (và lá cần tìm nếu đã nằm ngửa) */
    const pickNum = (t, want, title, sub) => new Promise(res => {
      clearLayer(); layer.className = 'tlayer show dim'; const b = bar(); let done = false;
      const end = v => { if (done || sh.paused) return; done = true; clock.hold--; tm.stop(); clearLayer(); res(v); };
      clock.hold++; /* đồng hồ hiệp đứng trong lúc bạn kia suy nghĩ */
      const down = T.faceDown(ST, t);
      const list = ST.decks[t].filter(id => down.includes(id) || (id === want && T.hasCard(ST, t, id)));
      const btns = list.map(id => { const n = ST.decks[t].indexOf(id) + 1; return NS.tap(h('button', { type: 'button', class: 'tnum', 'aria-label': down.includes(id) ? 'Lật lá số ' + n : 'Dùng ' + CARD[id].name }, down.includes(id) ? backNum(n) : img(id)), () => end(id)); });
      layer.append(h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') }, h('div', { class: 'tyn' }, h('div', {}, h('div', { class: 'tqh t' + t }, title), h('p', {}, sub), b.el, h('div', { class: 'tnums' }, btns), h('div', { class: 'tynb' }, NS.tap(h('button', { type: 'button' }, 'Không dùng'), () => end(null)))))));
      const tm = NS.timer(chooseMs, l => b.set(l, chooseMs), () => end(null)); b.set(chooseMs, chooseMs);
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
        wait(o2.hold || (ok ? 850 : 3500)).then(v => { if (freeze) clock.hold--; if (listening) NS.music.hold(false); if (v) res(ok); });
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
          let left = 3; const rb = h('button', { type: 'button', class: 'small' }, '🔊 Nghe lại (3)'), slow = h('button', { type: 'button', class: 'small' }, '🐢 Chậm'), w = q.say || (q.word && q.word.text) || '';
          const again = r => { if (left <= 0 || done || sh.paused) return; left--; rb.textContent = '🔊 Nghe lại (' + left + ')'; NS.speak(w, { rate: r }); }; NS.tap(rb, () => again(0.9)); NS.tap(slow, () => again(0.6)); el.append(h('div', { class: 'lbtns' }, rb, slow));
          wait(200).then(v => { if (v && !done) NS.speak(w, { rate: 0.9 }); });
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

    /* ---------- chọn bộ bài ---------- */
    const draftOne = t => new Promise(res => {
      const sel = [], els = {}, info = h('div', { class: 'tdinfo' }), slots = h('div', { class: 'tdslots' }), okb = h('button', { type: 'button', class: 'green' });
      const show = id => { info.innerHTML = ''; info.append(id ? h('span', {}, h('b', {}, CARD[id].icon + ' ' + CARD[id].name + ': '), CARD[id].desc) : h('span', {}, numbered ? 'Thứ tự bạn chọn là số 1 đến 4. Nhớ kỹ số nào là lá gì, vào trận bài sẽ úp!' : 'Bấm vào lá để chọn hoặc bỏ chọn. Mỗi lá dùng một lần trong cả trận 3 hiệp.')); };
      const paint = () => { T.IDS.forEach(id => els[id].classList.toggle('sel', sel.includes(id))); okb.textContent = sel.length === RULE.deck ? '✔ Chốt bộ bài' : 'Đã chọn ' + sel.length + '/4'; okb.disabled = sel.length !== RULE.deck; slots.innerHTML = ''; for (let i = 0; i < RULE.deck; i++) { const e = sel[i] ? img(sel[i]) : h('span', {}, String(i + 1)); slots.append(numbered ? h('div', { class: 'tnslot' }, e, h('b', {}, String(i + 1))) : e); } };
      const cards = h('div', { class: 'tdcards' }, T.IDS.map(id => (els[id] = NS.tap(h('button', { type: 'button', class: 'tdcard', 'aria-label': CARD[id].name }, img(id), h('small', {}, CARD[id].short)), () => { if (sh.paused) return; const k = sel.indexOf(id); show(id); if (k >= 0) sel.splice(k, 1); else if (sel.length < RULE.deck) sel.push(id); else { info.innerHTML = ''; info.append(h('b', {}, 'Đã đủ 4 lá. Bỏ một lá trước nhé.')); NS.sfx('bad'); return; } NS.sfx('flip'); paint(); }))));
      const pre = h('div', { class: 'tdpre' }, h('span', {}, 'Bộ gợi ý:'), T.PRESET.map(p => NS.tap(h('button', { type: 'button', class: 'small' }, p.name), () => { if (sh.paused) return; sel.length = 0; sel.push(...p.cards); NS.sfx('flip'); show(null); paint(); })));
      NS.tap(okb, () => { if (sh.paused || sel.length !== RULE.deck) return; setFull(null); res(sel.slice()); });
      setFull(h('div', { class: 'tdraft t' + t + (split && t === 1 ? ' flip' : '') }, h('h2', {}, who(t) + ' · chọn 4 lá'), cards, info, h('div', { class: 'tdbot' }, slots, pre, okb)), 'draft'); show(null); paint();
    });
    const reveal = decks => new Promise(res => {
      const row = t => { const r = h('div', { class: 'trev t' + t + (split && t === 1 ? ' flip' : '') }, h('b', {}, who(t)), h('div', {}, decks[t].map((id, i) => h('span', { class: 'tflip', style: '--d:' + (0.25 + i * 0.18) + 's' }, numbered ? backNum(i + 1) : [img('back', 'bk'), img(id, 'fr')])))); return r; };
      const go = NS.tap(h('button', { type: 'button', class: 'green' }, '⚔️ VÀO TRẬN'), () => { if (sh.paused) return; setFull(null); res(); });
      setFull([row(1), h('div', { class: 'trevmid' }, h('span', {}, numbered ? 'BÀI ĐÃ ÚP!' : 'LẬT BÀI!'), go), row(0)], 'reveal'); NS.sfx('win');
    });

    /* ---------- đồng hồ hiệp ---------- */
    const clock = { hold: 0, up: false, tm: null };
    const mmss = l => Math.floor(Math.max(0, l) / 60000) + ':' + String(Math.ceil(Math.max(0, l) / 1000) % 60).padStart(2, '0');
    const label = l => sh.setInfo('Hiệp ' + clock.round + '/' + RULE.rounds + ' · ⏱ ' + mmss(Math.ceil(l / 1000) * 1000));
    const startClock = r => { if (clock.tm) clock.tm.stop(); clock.up = false; clock.round = r; const tm = clock.tm = NS.timer(RULE.roundMs, l => { if (clock.hold) { tm.add(100); return; } label(l); if (l === 30000) sh.toast('⏱ Còn 30 giây!', 1600); }, () => { clock.up = true; label(0); sh.toast('⏰ Hết giờ! Làm xong nước này rồi tính điểm.', 2200); }); label(RULE.roundMs); };

    /* ---------- nối luật với màn hình ---------- */
    const centre = i => { const [x, y] = pos(i); return [x + 24, y + 24]; };
    const FX = {
      async place({ t, cell }) { const [x, y] = centre(cell); V.hide.add(cell); V.board[cell] = t; NS.sfx('flip'); await fx(380, p => { const q = p * p; tower(cell, t, -Math.max(6, y - 20) * (1 - q), 0); }); V.hide.delete(cell); NS.sfx('place'); burst(x, y + 14, 14, ['#fff4d0', '#d8c0a0', '#a08870'], 55, 0.5); await wait(180); },
      async miss({ t }) { await banner(650, '❌ ' + names[t] + ' mất lượt', 'bad'); },
      async timeout({ t }) { NS.sfx('bad'); await banner(1000, '⏰ Hết giờ chọn!', 'bad', who(t) + ' mất lượt'); },
      async stuck({ t }) { await banner(1200, 'Không còn nước đi', 'bad', who(t) + ' bỏ lượt này'); },
      async card({ t, card, targets }) { V.picked = targets || []; await showCard(t, card); },
      async second({ t }) { await showCard(t, 'second', 'dùng Cơ hội thứ hai'); },
      async flip({ t, card }) { await showCard(t, card, 'lật nhầm ' + CARD[card].name + ', lá vẫn còn nhưng nằm ngửa'); },
      async strike({ t, cell }) {
        const [x, y] = centre(cell), c = A.TEAM[t].base; NS.sfx('slash');
        await fx(420, p => { for (let k = 0; k < 22; k++) { const a = -2.4 + (p * 3.6 - k * 0.07), r = 22; if (a < -2.4 || a > 0.9) continue; const w = 4 - k * 0.17; px(x + Math.cos(a) * r - w / 2, y + Math.sin(a) * r - w / 2, Math.max(1, w | 0), Math.max(1, w | 0), k < 6 ? '#ffffff' : k < 13 ? '#ffe27a' : c[3]); } });
        V.shake = performance.now() + (calm ? 0 : 200); burst(x, y, 30, ['#ffffff', '#ffe27a', c[3], c[1]], 95); V.board[cell] = t; NS.sfx('place'); await wait(550);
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
      async move({ t, from, cell }) {
        const [x0, y0] = pos(from), [x1, y1] = pos(cell); V.board[from] = T.EMPTY; NS.sfx('pow');
        await fx(620, p => { const q = ease(p), x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 30; for (let k = 0; k < 8; k++) { const w = Math.max(0, q - k * 0.05), a = x0 + (x1 - x0) * w + 24, b = y0 + (y1 - y0) * w - Math.sin(w * Math.PI) * 30 + 36; px(a, b, 3, 3, k % 2 ? '#ffffff' : '#98f0b8'); } px(x + 14, y0 + (y1 - y0) * q + 40, 20, 3, '#141828'); g.drawImage(A.tower(t), Math.round(x), Math.round(y)); });
        V.board[cell] = t; NS.sfx('place'); burst(x1 + 24, y1 + 38, 16, ['#ffffff', '#98f0b8', '#44c888'], 60, 0.4); await wait(250);
      },
      async trapset({ t }) { await banner(1300, '🪤 Bẫy đã được úp!', 'trap', 'Một ô trống nào đó có bẫy của ' + names[t] + '…'); },
      async trapgone({ t }) { await banner(1000, '🪤 Bẫy hết hạn', 'trap', 'Bẫy của ' + names[t] + ' đã biến mất'); },
      async trapped({ t, cell }) {
        const [x, y] = pos(cell); V.picked = [cell]; NS.sfx('trap'); NS.vibe(120);
        await fx(900, p => { const shut = p > 0.3; if (shut && !V._sn) { V._sn = true; V.shake = performance.now() + (calm ? 0 : 260); burst(x + 24, y + 28, 30, ['#ffffff', '#c0d0e4', '#7cc45c', '#c8682c'], 90); } g.drawImage(A.trap(!shut), x, y + (shut && !calm ? Math.round(Math.sin(p * 60)) : 0)); }); V._sn = false; V.picked = [];
        await banner(1400, '🪤 Dính bẫy!', 'bad', who(t) + ' bị hủy nước đi');
      },
      async block({ cell }) {
        const [x, y] = pos(cell); NS.sfx('clang'); await fx(520, p => { g.globalAlpha = Math.min(1, p * 1.6); const k = 1 + (1 - ease(p)) * 0.9, s = Math.round(48 * k); g.drawImage(A.lock(), Math.round(x + 24 - s / 2), Math.round(y + 24 - s / 2), s, s); g.globalAlpha = 1; }); V.locks = V.locks.concat(cell); burst(x + 24, y + 24, 20, ['#ffffff', '#a8f0ff', '#44ccdc'], 70, 0.2); await wait(250);
      },
      async duel({ r }) { if (r[0] === r[1]) await banner(1300, r[0] ? 'Cả hai cùng đúng!' : 'Cả hai cùng sai!', '', 'Thêm một câu quyết định nữa'); }
    };

    const ui = {
      dead: () => sh.dead, timeUp: () => clock.up,
      updated: S => { if (!sh.dead) upd(S); },
      event: async (k, d, S) => { if (k !== 'place' && k !== 'miss') NS.vibe(20); if (FX[k]) await FX[k](d, S); if (!['card', 'second', 'flip'].includes(k)) V.picked = []; },
      draft: async () => {
        const d = [];
        for (const t of [0, 1]) {
          await cover(t, false, 'Chỉ mình bạn được xem. Chọn 4 lá cho cả trận.', 'Bạn ấy quay đi rồi ▶'); if (sh.dead) return d;
          d[t] = await draftOne(t); if (sh.dead) return d;
        }
        await cover(1, true, 'Hai bộ bài đã chốt!', '🎴 Lật bài'); if (sh.dead) return d;
        await reveal(d); return d;
      },
      roundStart: async (r, first, S) => {
        V.scene = (r - 1) % 3; V.newScene = true; if (NS.synth) NS.synth.select(r - 1); V.win = null; V.board = T.newBoard(); V.locks = []; ST = S; upd(S); sh.setActive(-1); [0, 1].forEach(t => say(t)); clock.round = r; label(RULE.roundMs);
        await banner(1500, 'HIỆP ' + r, 'round', A.THEME[V.scene].name); if (sh.dead) return;
        if (r === 1) { let el; both(() => { const e = h('div', { class: 'tban round' }, h('small', {}, 'Ai đi trước?'), h('b', { class: 'toss' })); el = (el || []).concat(e.lastChild); return e; }, 'ban'); const n = calm ? 1 : 10 + first; for (let i = first ? (n % 2 ? 0 : 1) : (n % 2 ? 1 : 0), k = 0; k < n; k++, i = 1 - i) { el.forEach(x => { x.textContent = who(i); }); NS.sfx('tick'); if (!(await wait(70 + k * 14))) return; } el.forEach(x => { x.textContent = who(first); }); NS.sfx('ok'); if (!(await wait(700))) return; clearLayer(); }
        await banner(900, who(first) + ' đi trước!', 'turn t' + first); startClock(r);
      },
      turnStart: async t => { sh.setActive(t); NS.sfx('tick'); [0, 1].forEach(i => panel[i].el.classList.toggle('on', i === t)); idle(1 - t); },
      chooseAction: (t, S) => new Promise(res => {
        let sel = null, got = [], pend = null, done = false, tm = null, bonus = false, secret = false; const b = bar();
        const end = a => { if (done) return; done = true; if (tm) tm.stop(); tapCell = null; onCard = null; V.pick = null; V.picked = []; drawCards(t); say(t); res(a); };
        const run = ms => { if (tm) tm.stop(); const all = chooseMs; tm = NS.timer(ms, l => { b.set(l, all); if (l > 0 && l <= 3000 && l % 1000 === 0) NS.sfx('tick'); }, async () => { if (secret) { done = true; tapCell = null; V.pick = null; await cover(t, true, 'Hết giờ chọn ô đặt bẫy.', 'Tiếp tục ▶'); done = false; } end(null); }); b.set(ms, all); };
        const paint = () => {
          const c = sel && CARD[sel]; V.pick = c ? T.targets(S, t, c.pick[got.length], got) : T.freeFor(S, t); V.picked = (secret ? [] : got.slice()).concat(pend == null ? [] : [pend]);
          onCard = secret ? null : { t, sel, fn: choose }; drawCards(t);
          say(t, h('div', { class: 'tph t' + t }, c ? c.icon + ' ' + c.name : 'Lượt của bạn!'), b.el, h('p', {}, pend != null ? 'Chạm lại ô đó hoặc bấm Chốt. Muốn đổi thì chạm ô khác.' : c ? c.ask[got.length] : numbered && T.faceDown(S, t).length ? 'Chọn một ô trống, hoặc bấm một lá số để lật và dùng.' : T.IDS.some(id => T.canPlay(S, t, id)) ? 'Chọn một ô trống, hoặc bấm một lá sáng viền để dùng.' : 'Chọn một ô trống trên bàn cờ.'), c && !secret && pend == null ? h('small', {}, c.short) : null, pend != null ? NS.tap(h('button', { type: 'button', class: 'small green' }, '✔ Chốt ô'), () => { if (!sh.paused && !done && pend != null) onTap(pend); }) : null, c && !secret ? NS.tap(h('button', { type: 'button', class: 'small' }, '◀ Đổi ý'), () => { if (sh.paused || done) return; sel = null; got = []; pend = null; paint(); }) : null);
        };
        const choose = async id => {
          if (done) return; pend = null; if (sel === id) { sel = null; got = []; paint(); return; }
          if (CARD[id].secret) {
            tm.stop(); const left = tm.left; tapCell = null; done = true;
            const go = await cover(t, false, 'Bạn sắp chọn ô để úp bẫy. Đợi bạn kia quay đi rồi hãy bấm.', 'Bạn ấy quay đi rồi ▶', '◀ Đổi ý'); if (sh.dead) return; done = false; tapCell = onTap;
            if (!go) { sel = null; got = []; paint(); run(left); return; }
            sel = id; got = []; secret = true; paint(); run(chooseMs); return;
          }
          NS.sfx('flip'); sel = id; got = []; paint(); if (!bonus) { bonus = true; run(chooseMs); } /* thêm thời gian chọn mục tiêu, chỉ một lần mỗi lượt */
        };
        const onTap = async i => {
          if (done) return;
          if (!V.pick.includes(i)) { if (S.locks.some(k => k.cell === i && k.foe === t)) tell(t, '⛔ Ô này đang bị phong tỏa trong lượt này'); else if (S.board[i] === T.HOLE) tell(t, '🕳️ Ô này là hố, không dùng được'); return; }
          if (confirmTap && pend !== i) { pend = i; NS.sfx('tick'); paint(); return; }
          pend = null;
          if (!sel) { end({ type: 'cell', cell: i }); return; }
          got.push(i); const c = CARD[sel]; if (!secret) NS.sfx('tick'); if (got.length < c.pick.length) { paint(); return; }
          const a = { type: 'card', card: sel, targets: got.slice() };
          if (secret) { done = true; tm.stop(); tapCell = null; V.pick = null; await cover(t, true, 'Đã chọn xong ô đặt bẫy. Trả lời đúng thì bẫy mới được úp.', 'Vào câu hỏi ▶'); if (sh.dead) return; done = false; }
          end(a);
        };
        tapCell = onTap; paint(); run(chooseMs);
      }),
      ask: async (t, q) => {
        const x = makeQ(q.hard); if (!x) { sh.toast('Không tạo được câu hỏi: hãy kiểm tra kho từ vựng.'); return true; }
        if (q.cell != null) V.picked = [q.cell];
        clearLayer(); layer.className = 'tlayer show dim'; const host = h('div', { class: 'tqbox t' + t + (split && t === 1 ? ' flip' : '') + (q.hard ? ' hard' : '') }); layer.append(host);
        say(t, h('div', { class: 'tph t' + t }, '✍️ Đang trả lời'), h('p', {}, q.card ? CARD[q.card].icon + ' ' + CARD[q.card].name + (q.step ? ' · câu ' + q.step + '/2' : '') : 'Đúng thì đặt được quân!'));
        const ok = await askIn(host, t, x, q.hard ? RULE.hardMs : RULE.normalMs, { title: ic(t) + ' ' + (q.hard ? '🔥 CÂU KHÓ' : 'Câu hỏi') + (q.card ? ' · ' + CARD[q.card].name + (q.step ? ' ' + q.step + '/2' : '') : '') + (q.again ? ' · 🔁 lần hai' : '') });
        clearLayer(); say(t); return ok;
      },
      askSecond: t => numbered ? pickNum(t, 'second', '🔁 Sai rồi! Lật lá nào để thử lại?', 'Nhớ số của Cơ hội thứ hai thì bấm, không có thì chọn "Không dùng".') : yesNo(t, 'second', '🔁 Dùng Cơ hội thứ hai?', 'Bạn vừa trả lời sai. Dùng lá này để nhận một câu khác?', '🔁 Dùng lá', 'Không dùng'),
      askShield: async (t, card, cell) => {
        sh.setActive(t); V.picked = [cell]; const what = names[1 - t] + ' trả lời đúng và đang ' + (card === 'strike' ? 'chiếm' : 'phá') + ' một quân của bạn!';
        const r = await (numbered ? pickNum(t, 'shield', '🛡️ Bị tấn công! Lật lá nào để đỡ?', what) : yesNo(t, 'shield', '🛡️ Dùng Lá chắn?', what, '🛡️ Chặn đòn', 'Không dùng')); sh.setActive(1 - t); return r;
      },
      duelStart: async res => { if (clock.tm) clock.tm.stop(); sh.setActive(-1); await banner(2200, '⚔️ BẰNG NHAU!', 'round', res.count[0] + ' quân, chuỗi dài ' + res.chain[0] + '. Đến câu hỏi quyết định!'); },
      askBoth: async () => {
        const hs = [0, 1].map(t => h('div', { class: 'tqbox duel t' + t + (split && t === 1 ? ' flip' : '') })), qs = [makeQ(RULE.duelHard), makeQ(RULE.duelHard)].map(toRead);
        setFull(split ? [hs[1], hs[0]] : hs, 'duelv' + (split ? '' : ' side'));
        const r = await Promise.all([0, 1].map(t => (qs[t] ? askIn(hs[t], t, qs[t], RULE.duelHard ? RULE.hardMs : RULE.normalMs, { title: who(t) + ' · ⚔️ Quyết định', hold: 1500 }) : true)));
        setFull(null); return r;
      },
      roundEnd: async (r, res, S) => {
        if (clock.tm) clock.tm.stop(); sh.setActive(-1); [0, 1].forEach(t => { say(t); panel[t].el.classList.remove('on'); }); upd(S);
        const w = res.winner; if (res.by === 'line') { V.win = res.cells; V.winT = performance.now(); res.cells.forEach((c, k) => { const [x, y] = centre(c); burst(x, y, 10, ['#fff4b0', '#ffd85c', '#ff8c28'], 70); }); }
        NS.sfx('win'); sh.addScore(w, 1); if (!(await wait(res.by === 'line' ? 2000 : 500))) return;
        const why = res.by === 'line' ? 'Nối được ' + RULE.line + ' ô liền nhau!' : (res.end === 'full' ? 'Kín bàn cờ. ' : 'Hết giờ. ') + (res.by === 'count' ? 'Nhiều quân hơn: ' + res.count[w] + ' so với ' + res.count[1 - w] : res.by === 'chain' ? 'Bằng quân, chuỗi dài hơn: ' + res.chain[w] + ' so với ' + res.chain[1 - w] : 'Thắng câu hỏi quyết định');
        await new Promise(ok => both(() => h('div', { class: 'tban end t' + w }, h('b', {}, who(w) + ' thắng hiệp ' + r), h('small', {}, why), h('div', { class: 'tsc' }, h('span', { class: 't0' }, ic(0) + ' ' + S.wins[0]), ' : ', h('span', { class: 't1' }, S.wins[1] + ' ' + ic(1))), NS.tap(h('button', { type: 'button', class: 'green' }, r < RULE.rounds ? 'Hiệp ' + (r + 1) + ' ▶' : '🏆 Xem kết quả'), () => { if (!sh.paused) ok(); })), 'ban hold'));
        clearLayer(); V.win = null;
      }
    };
    NS.tacticsRun(ui, { numbered }).then(r => {
      if (sh.dead || !r) return;
      sh.result({ scores: r.wins, stats, wrong: [...wrongWords.values()] });
      const d = sh.el.querySelector('.govl .gdlg'); if (d) d.prepend(h('img', { class: 'tcup', src: A.cupURL(r.winner), alt: 'Cúp vô địch' }));
    }).catch(e => { if (!sh.dead) console.error(e); });
  }
});
})();
