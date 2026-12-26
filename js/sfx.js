/* ===== Âm thanh riêng cho Chiếm Ô: tạo bằng code (8-bit), không cần file, chơi được khi mất mạng ===== */
(function () {
'use strict';
const NS = window.PG;
/* t = một nốt: tần số, lúc bắt đầu, độ dài (giây), kiểu sóng, độ to, tần số trượt tới
   n = tiếng ồn qua bộ lọc (nổ, chém, gió): lúc bắt đầu, độ dài, tần số lọc, độ to, kiểu lọc, tần số trượt tới */
const t = (f, at, d, type, v, to) => ({ f, at, d, type: type || 'square', v: v || 0.08, to });
const n = (at, d, f, v, filter, to) => ({ noise: true, at, d, f, v: v || 0.14, filter: filter || 'lowpass', to });
/* các nốt nối nhau, mỗi nốt dài d */
const run = (fs, d, type, v, at) => fs.map((f, i) => t(f, (at || 0) + i * d, d * 1.3, type, v));

NS.SFX = {
  /* ---- lá bài ---- */
  double: [t(190, 0, .09, 'square', .1, 90), t(230, .2, .09, 'square', .1, 110)],
  destroy: [n(0, .55, 1800, .22, 'lowpass', 90), t(120, 0, .45, 'sawtooth', .1, 35), n(.12, .06, 3500, .09, 'highpass'), n(.24, .05, 2800, .07, 'highpass'), n(.36, .04, 4200, .05, 'highpass')],
  block: [t(900, 0, .03, 'square', .07), n(0, .03, 2500, .1, 'highpass'), t(320, .09, .09, 'square', .1, 200), n(.09, .05, 900, .12)],
  fort: [t(330, 0, .06, 'square', .1, 160), t(1320, 0, .3, 'triangle', .09), t(360, .18, .06, 'square', .1, 170), t(1568, .18, .55, 'triangle', .1)],
  seal: [0, .06, .11, .19, .24, .33].flatMap((a, i) => [t(1700 - (i % 3) * 350, a, .045, 'square', .045), n(a, .04, 3200, .07, 'bandpass')]),
  recall: [...run([523, 698, 880, 1175, 1397], .065, 'triangle', .1), t(2093, .34, .25, 'sine', .06)],
  strike: [n(0, .16, 600, .2, 'bandpass', 5000), t(1800, .15, .3, 'triangle', .09), t(2400, .15, .2, 'square', .03)],
  swap: [t(300, 0, .2, 'triangle', .11, 900), t(900, .22, .2, 'triangle', .11, 300), t(300, .44, .2, 'triangle', .11, 900)],
  move: [n(0, .3, 400, .13, 'bandpass', 2600), t(250, 0, .28, 'sine', .07, 520)],
  trapset: [t(1200, 0, .025, 'square', .03), n(.05, .02, 3000, .04, 'highpass')],
  trapped: [n(0, .08, 4000, .2, 'highpass'), t(160, 0, .12, 'square', .11, 60), t(520, .18, .5, 'sawtooth', .07, 130)],
  seize: [t(196, 0, .07, 'triangle', .11), t(233, .13, .07, 'triangle', .11), t(277, .26, .07, 'triangle', .11), t(400, .45, .12, 'square', .09, 1100)],
  shield: [t(740, 0, .4, 'triangle', .12), t(1109, 0, .35, 'triangle', .07), t(1480, .02, .25, 'square', .025), n(0, .07, 2200, .12, 'bandpass')],
  counter: [t(880, 0, .12, 'square', .07, 220), t(220, .13, .28, 'square', .08, 1400), n(.13, .1, 1500, .08, 'bandpass', 4000)],
  second: [t(1047, 0, .28, 'sine', .14), t(1319, .2, .4, 'sine', .14)],
  /* ---- ô bí mật ---- */
  boxset: [t(311, 0, .14, 'triangle', .1), t(370, .13, .14, 'triangle', .1), t(466, .26, .14, 'triangle', .1), t(622, .39, .35, 'triangle', .1, 600)],
  spin: [t(760, 0, .03, 'square', .07), n(0, .02, 3000, .05, 'highpass')],
  extra: [n(0, .1, 1200, .1, 'bandpass', 3000), ...run([659, 784, 1047, 1319], .07, 'square', .06, .1)],
  freeze: [t(2637, 0, .12, 'sine', .08), t(2093, .08, .12, 'sine', .08), t(3136, .16, .15, 'sine', .07), t(1760, .26, .45, 'sine', .08, 1500), n(0, .6, 6000, .05, 'highpass')],
  bomb: [n(0, .45, 5000, .07, 'highpass'), t(400, 0, .45, 'sawtooth', .025, 900), n(.47, .5, 1200, .24, 'lowpass', 80), t(100, .47, .45, 'square', .1, 30)],
  jam: [t(233, 0, .18, 'sawtooth', .09, 220), t(233, .24, .18, 'sawtooth', .09, 220), t(208, .48, .4, 'sawtooth', .09, 98)],
  /* ---- thông báo ---- */
  turn0: [t(523, 0, .14, 'triangle', .14), t(784, .14, .3, 'triangle', .14)],
  turn1: [t(698, 0, .14, 'triangle', .14), t(1047, .14, .3, 'triangle', .14)],
  handover: [t(880, 0, .28, 'sine', .12), t(659, .22, .4, 'sine', .12)],
  attacked: [0, .24, .48].flatMap(a => [t(880, a, .11, 'square', .08), t(587, a + .11, .11, 'square', .08)]),
  warn: [0, .2, .4, .6].flatMap(a => [t(1320, a, .05, 'square', .08), t(990, a + .1, .05, 'square', .07)]),
  whistle: [t(2100, 0, .18, 'square', .045), t(2350, 0, .18, 'square', .035), t(2100, .25, .55, 'square', .045), t(2350, .25, .55, 'square', .035)],
  timeout: [t(440, 0, .16, 'square', .08), t(349, .19, .16, 'square', .08), t(262, .38, .4, 'square', .08, 180)],
  nope: [t(180, 0, .07, 'square', .06), t(150, .09, .08, 'square', .06)],
  roundwin: [...run([523, 659, 784], .09, 'square', .07), t(1047, .3, .35, 'square', .08), t(523, .3, .35, 'triangle', .1)],
  draw: [t(440, 0, .22, 'triangle', .13), t(440, .28, .4, 'triangle', .13)],
  matchwin: [...run([523, 523, 523], .11, 'square', .07), t(698, .36, .28, 'square', .08), t(880, .66, .16, 'square', .08), t(1047, .84, .7, 'square', .09), t(523, .84, .7, 'triangle', .11),
    ...[1.2, 1.5, 1.75].flatMap((a, i) => [n(a, .22, 3500 - i * 500, .13, 'bandpass', 900), t(1600 + i * 300, a, .18, 'sine', .04, 500)])],
  race: [...Array.from({ length: 16 }, (_, i) => n(i * .055, .05, 500, .06 + i * .01)), t(110, .9, .3, 'square', .1, 55), n(.9, .3, 2000, .14, 'lowpass', 200)],
  ban: [t(140, 0, .25, 'square', .12, 45), n(0, .18, 900, .22, 'lowpass', 150)],
  pick: [t(587, 0, .08, 'square', .07), t(880, .09, .08, 'square', .07), t(1175, .18, .2, 'triangle', .11)]
};

let noiseBuf = null;
const noise = c => {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
};
NS.sfxPlay = function (name, c) {
  const t0 = c.currentTime + .005;
  (NS.SFX[name] || []).forEach(x => {
    const g = c.createGain(), at = t0 + x.at, end = at + x.d; let src;
    g.gain.setValueAtTime(x.v, at); g.gain.exponentialRampToValueAtTime(.001, end); g.connect(c.destination);
    if (x.noise) {
      src = c.createBufferSource(); src.buffer = noise(c); src.loop = true;
      const fl = c.createBiquadFilter(); fl.type = x.filter; fl.frequency.setValueAtTime(x.f, at); if (x.to) fl.frequency.exponentialRampToValueAtTime(x.to, end);
      src.connect(fl); fl.connect(g);
    } else {
      src = c.createOscillator(); src.type = x.type; src.frequency.setValueAtTime(x.f, at); if (x.to) src.frequency.exponentialRampToValueAtTime(x.to, end);
      src.connect(g);
    }
    src.start(at); src.stop(end);
  });
};
})();
