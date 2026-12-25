/* ===== NHẠC NỀN TỰ TẠO (8-bit, Web Audio, không cần file) — 3 bài soạn riêng cho Chiếm Ô Chiến Thuật =====
   Mỗi ô nhịp = 8 nốt móc đơn. "-" ngân tiếp nốt trước, "." nghỉ. Mỗi hiệp một bài (0, 1, 2), mỗi bài hơn 3 phút. */
(function () {
'use strict';
const NS = window.PG;

/* Mỗi bài có 3 đoạn A, B, C (8 ô nhịp) và "form": thứ tự đoạn + cách phối để bài dài hơn 3 phút mà đỡ lặp.
   soft = êm (tiếng tròn, không rải hợp âm) · main = thường · bright = thêm tiếng cao đáp lại · drive = thêm trống, bè trầm dồn */
const part = (chords, bars) => ({ chords: chords.split(' '), bars });
const TRACKS = [
  { name: 'Thành Cổ', bpm: 112, lead: 'square', form: 'A:soft A:main B:main A:drive C:main B:bright A:soft C:drive B:drive A:bright C:soft A:drive',
    A: part('C G Am F C G F G', [
      'E5 - G5 E5 C5 - D5 E5', 'D5 - B4 - G4 - . .', 'C5 - E5 C5 A4 - B4 C5', 'A4 - C5 - F5 - E5 D5',
      'E5 - G5 - C6 - B5 A5', 'G5 - D5 - B4 - D5 -', 'F5 E5 D5 C5 A4 - C5 -', 'D5 - G5 - G4 - . .']),
    B: part('F G Em Am F G C C', [
      'A5 - - G5 F5 - A5 -', 'G5 - - F5 D5 - - .', 'G5 - B5 - G5 E5 - -', 'A5 - E5 - C5 - - .',
      'F5 - A5 - C6 - A5 F5', 'G5 - B5 - D6 - B5 G5', 'C6 - G5 - E5 - G5 -', 'C6 - - - . . . .']),
    C: part('Am Em F C Dm Am F G', [
      'E5 - . E5 A5 - E5 -', 'B4 - . B4 E5 - G5 -', 'F5 - C5 - A4 C5 F5 -', 'E5 - C5 - G4 - - .',
      'D5 - F5 - A5 - F5 D5', 'C5 - E5 - A5 - - .', 'A4 C5 F5 A5 G5 - F5 -', 'D5 - E5 - F5 - G5 -']) },
  { name: 'Hoàng Hôn', bpm: 94, lead: 'triangle', form: 'A:soft A:main B:main A:bright C:main B:soft A:drive C:bright B:drive A:soft',
    A: part('Am F C G Am Dm E Am', [
      'A4 - C5 - E5 - - D5', 'C5 - A4 - F4 - - .', 'E5 - G5 - E5 - C5 -', 'D5 - - B4 G4 - - .',
      'A5 - G5 E5 C5 - E5 -', 'F5 - E5 D5 A4 - - .', 'B4 - E5 - G#5 - F5 E5', 'A4 - - - . . . .']),
    B: part('Dm Am E Am Dm G C E', [
      'F5 - - E5 D5 - A4 -', 'C5 - - E5 A4 - - .', 'B4 - G#4 - E5 - - D5', 'C5 - B4 C5 A4 - - .',
      'D5 - F5 - A5 - G5 F5', 'G5 - D5 - B4 - D5 -', 'E5 - - G5 C6 - G5 E5', 'G#5 - - - E5 - - .']),
    C: part('F G Em Am F G E E', [
      'A4 - C5 - F5 - - .', 'B4 - D5 - G5 - - .', 'G5 - E5 - B4 - E5 -', 'C5 - - - A4 - - .',
      'F5 - A5 - C6 - A5 -', 'G5 - B5 - D6 - - .', 'E5 - G#5 - B5 - G#5 E5', 'B4 - - - . . . .']) },
  { name: 'Tuyết Trắng', bpm: 104, lead: 'square', form: 'A:soft A:main B:main A:bright C:main B:bright A:drive C:soft B:drive C:drive A:bright',
    A: part('F C Dm A# F C A# C', [
      'A4 C5 F5 - A5 - G5 F5', 'E5 - C5 - G4 - . .', 'F5 E5 D5 - A4 - D5 -', 'D5 - F5 - A#4 - . .',
      'C5 - F5 - A5 - C6 -', 'G5 - E5 - C5 - E5 G5', 'F5 - D5 - A#4 C5 D5 F5', 'E5 - G5 - C5 - . .']),
    B: part('A# C Am Dm Gm C F F', [
      'D5 - F5 - A#5 - A5 G5', 'E5 - G5 - C6 - - .', 'C5 - E5 - A5 - G5 E5', 'F5 - - E5 D5 - - .',
      'A#4 - D5 - G5 - F5 D5', 'E5 - G5 - A#5 - G5 -', 'A5 - F5 - C5 - A4 C5', 'F5 - - - . . . .']),
    C: part('Dm A# F C Dm A# Gm C', [
      'A5 - . A5 F5 - D5 -', 'A#5 - . A#5 F5 - D5 -', 'C6 - A5 - F5 - A5 -', 'G5 - - E5 C5 - - .',
      'D5 E5 F5 G5 A5 - D6 -', 'A#5 - F5 - D5 - F5 -', 'G5 - A#5 - D6 - A#5 G5', 'C6 - - - G5 - E5 C5']) }
];
const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = (name, oct) => 440 * Math.pow(2, (SEMI[name] + (oct - 4) * 12 - 9) / 12);

/* đổi bản nhạc chữ thành danh sách sự kiện theo từng bước móc đơn */
function compile(t) {
  const steps = [];
  t.form.split(' ').forEach(sec => {
    const [id, style] = sec.split(':'), p = t[id], soft = style === 'soft', drive = style === 'drive';
    const type = soft ? 'triangle' : t.lead, g = type === 'triangle' ? 0.55 : 0.22;
    p.bars.forEach((bar, b) => {
      const tok = bar.split(' '), chord = p.chords[b], minor = chord.endsWith('m'), root = minor ? chord.slice(0, -1) : chord;
      for (let i = 0; i < 8; i++) {
        const ev = [];
        if (tok[i] && tok[i] !== '.' && tok[i] !== '-') {
          let len = 1; while (tok[i + len] === '-') len++;
          const f = hz(tok[i].slice(0, -1), +tok[i].slice(-1));
          ev.push({ f, len, type, g });
          if (style === 'bright') ev.push({ f: f * 2, len: 0.8, type: 'square', g: 0.05 });
        }
        if (i % 2 === 0) { const r = hz(root, 2); ev.push({ f: i === 2 || i === 6 ? r * Math.pow(2, 7 / 12) : r, len: 1.6, type: 'triangle', g: 0.6 }); }
        else if (drive) ev.push({ f: hz(root, 3), len: 0.7, type: 'triangle', g: 0.3 });
        if (i % 2 === 1 && !soft) { const up = [0, minor ? 3 : 4, 7, 12][(i - 1) / 2]; ev.push({ f: hz(root, 4) * Math.pow(2, up / 12), len: 0.7, type: 'square', g: 0.06 }); }
        if (drive && i % 4 === 0) ev.push({ f: 55, len: 0.45, type: 'sine', g: 0.8 }); /* tiếng trống */
        steps.push(ev);
      }
    });
  });
  return steps;
}

const S = { tracks: TRACKS, compile, idx: 0, pos: 0, next: 0, timer: null, ctx: null, out: null, level: 0, playing: false };
const song = [];
function note(e, at, dur) {
  const o = S.ctx.createOscillator(), g = S.ctx.createGain();
  o.type = e.type; o.frequency.value = e.f;
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(e.g, at + 0.015); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
  o.connect(g); g.connect(S.out); o.start(at); o.stop(at + dur + 0.02);
}
function schedule() {
  const data = song[S.idx] || (song[S.idx] = compile(TRACKS[S.idx])), step = 30 / TRACKS[S.idx].bpm;
  if (S.next < S.ctx.currentTime) S.next = S.ctx.currentTime + 0.05; /* máy vừa ngủ dậy: không phát dồn */
  while (S.next < S.ctx.currentTime + 0.25) {
    data[S.pos].forEach(e => note(e, S.next, step * e.len));
    S.pos = (S.pos + 1) % data.length; S.next += step;
  }
}
/* level 0..1: chỉnh mượt trong khoảng "sec" giây */
S.setLevel = function (level, sec) {
  S.level = level; if (!S.out) return;
  const p = S.out.gain, t = S.ctx.currentTime;
  p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(Math.max(0.0001, level * 0.2), t + (sec || 0.05));
};
S.start = function (ctx) {
  if (S.playing) return;
  S.ctx = ctx; if (ctx.state === 'suspended') ctx.resume();
  S.out = ctx.createGain(); S.out.gain.value = 0.0001; S.out.connect(ctx.destination);
  S.playing = true; S.next = ctx.currentTime + 0.05; S.setLevel(S.level, 0.4); schedule(); S.timer = setInterval(schedule, 60);
};
S.stop = function () {
  if (!S.playing) return;
  clearInterval(S.timer); S.playing = false;
  const out = S.out; S.out = null; try { out.disconnect(); } catch (e) {}
};
S.select = function (i) { const n = ((i % TRACKS.length) + TRACKS.length) % TRACKS.length; if (n !== S.idx) { S.idx = n; S.pos = 0; } };
S.rewind = function () { S.pos = 0; };
NS.synth = S;
})();
