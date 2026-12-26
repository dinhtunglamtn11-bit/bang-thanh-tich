/* ===== Bộ câu hỏi ôn tập HK1 Tiếng Anh 5 (Global Success), soạn theo đề cương Tiểu học Nhân Chính =====
   level 0: nhìn nghĩa gõ từ · level 1: câu thường · level 2: câu khó */
(function () {
'use strict';
const NS = (window.PG = window.PG || {});
const list = [], seen = new Set();
const add = (level, cat, stem, sub, correct, wrong, extra) => {
  const key = level + '|' + stem + '|' + sub + '|' + correct + (cat === 'odd' ? '|' + wrong.join() : ''); if (seen.has(key)) return; seen.add(key);
  list.push(Object.assign({ level, cat, stem, sub, correct, wrong: [...new Set(wrong)].filter(w => w !== correct).slice(0, 3) }, extra || {}));
};
const rows = s => s.trim().split('\n').map(l => l.split('|').map(x => x.trim()));
/* lấy n đáp án nhiễu cạnh vị trí i (cố định, không ngẫu nhiên) */
const near = (arr, i, n) => { const out = []; for (let k = 1; out.length < n && k < arr.length; k++) { const v = arr[(i + k * 3 + (k > 2 ? k : 0)) % arr.length]; if (v !== arr[i] && !out.includes(v)) out.push(v); } for (let k = 1; out.length < n && k < arr.length; k++) { const v = arr[(i + k) % arr.length]; if (v !== arr[i] && !out.includes(v)) out.push(v); } return out; };
const FILL = 'Chọn từ điền vào chỗ trống';

/* ---------- Từ vựng theo chủ đề ---------- */
const TOPICS = {
  nationality: 'Vietnamese|người Việt Nam\nJapanese|người Nhật Bản\nMalaysian|người Ma-lai-xi-a\nThai|người Thái Lan\nAustralian|người Úc\nCanadian|người Ca-na-đa\nAmerican|người Mỹ\nEnglish|người Anh',
  country: 'Viet Nam|nước Việt Nam\nJapan|nước Nhật Bản\nMalaysia|nước Ma-lai-xi-a\nThailand|nước Thái Lan\nAustralia|nước Úc\nCanada|nước Ca-na-đa\nAmerica|nước Mỹ\nEngland|nước Anh',
  home: 'address|địa chỉ\nstreet|phố\nroad|con đường\ntower|tòa tháp\nbuilding|tòa nhà\nflat|căn hộ\nhouse|ngôi nhà\nfloor|tầng\nfirst|thứ nhất\nsecond|thứ hai\nthird|thứ ba\nfourth|thứ tư\nfifth|thứ năm\nsixth|thứ sáu',
  free: 'listen to music|nghe nhạc\nplay table tennis|chơi bóng bàn\ngo for a walk|đi dạo\nsurf the Internet|lướt mạng\nwater the flowers|tưới hoa\ncook|nấu ăn\nplay the violin|chơi đàn vi-ô-lông\nread comics|đọc truyện tranh\ngo fishing|đi câu cá\ngo shopping|đi mua sắm\nplay the piano|chơi đàn pi-a-nô\nplay badminton|chơi cầu lông\nplay chess|chơi cờ vua\nwatch TV|xem ti vi',
  school: 'do projects|làm dự án\nread books|đọc sách\npaint pictures|vẽ tranh\nsing|hát\nplay sports|chơi thể thao\nlibrary|thư viện\ngym|phòng thể dục\nmusic room|phòng nhạc\ncomputer room|phòng máy tính\nart room|phòng mỹ thuật',
  job: 'pilot|phi công\nfirefighter|lính cứu hỏa\ndoctor|bác sĩ\nnurse|y tá\nfarmer|nông dân\ngardener|người làm vườn\nwriter|nhà văn\nteacher|giáo viên\ndriver|tài xế',
  past: 'yesterday|hôm qua\nlast week|tuần trước\nlast month|tháng trước\nlast summer|mùa hè trước\ntwo days ago|hai ngày trước\nlast weekend|cuối tuần trước\ngo camping|đi cắm trại\nvisit|đi thăm\ntake photos|chụp ảnh\nplay games|chơi trò chơi\nhappy|vui vẻ\ntired|mệt mỏi',
  way: 'go straight|đi thẳng\nturn left|rẽ trái\nturn right|rẽ phải\ngo along|đi dọc theo\nnext to|bên cạnh\nopposite|đối diện\nbetween|ở giữa\nbehind|phía sau\nin front of|phía trước\nabove|phía trên',
  place: 'bookshop|hiệu sách\nmuseum|bảo tàng\nbank|ngân hàng\ncinema|rạp chiếu phim\nbakery|tiệm bánh\npark|công viên\nzoo|sở thú\nbeach|bãi biển\ncountryside|vùng quê\nmountains|vùng núi',
  like: 'favourite|yêu thích nhất\nfood|món ăn\nanimal|con vật\nsubject|môn học\nclever|thông minh\nfunny|hài hước\nfriendly|thân thiện\ndelicious|ngon\nhealthy|tốt cho sức khỏe\ncute|dễ thương\ndolphin|cá heo\nelephant|con voi\npanda|gấu trúc\nnoodles|mì\nseafood|hải sản'
};
Object.keys(TOPICS).forEach(name => {
  const t = rows(TOPICS[name]), en = t.map(x => x[0]), vi = t.map(x => x[1]);
  t.forEach(([w, m], i) => {
    const rv = { review: { id: 'e5-' + w, text: w, meaning: m } };
    add(1, 'vocab', 'Nghĩa của "' + w + '" là gì?', '', m, near(vi, i, 3), Object.assign({ say: w, listen: true, explanation: w + ' = ' + m }, rv));
    add(1, 'vocab2', '"' + m + '" tiếng Anh là gì?', '', w, near(en, i, 3), Object.assign({ explanation: m + ' = ' + w }, rv));
    if (w.replace(/[^A-Za-z]/g, '').length >= 3 && w.replace(/[^A-Za-z]/g, '').length <= 16) add(0, 'type', 'Gõ từ tiếng Anh cho:', '“' + m + '”', w, [], Object.assign({ kind: 'type', explanation: w + ' = ' + m }, rv));
  });
});

/* ---------- Quốc tịch ---------- */
const NAT = [['Viet Nam', 'Vietnamese'], ['Japan', 'Japanese'], ['Malaysia', 'Malaysian'], ['Thailand', 'Thai'], ['Australia', 'Australian'], ['Canada', 'Canadian'], ['America', 'American'], ['England', 'English']];
const HS = [['He', 'he', 'his'], ['She', 'she', 'her']];
NAT.forEach(([c, n], i) => {
  const cs = NAT.map(x => x[0]), ns = NAT.map(x => x[1]);
  add(1, 'nat', 'Người từ ' + c + ' có quốc tịch gì?', '', n, near(ns, i, 3), { explanation: c + ' → ' + n });
  add(1, 'nat', n + ' là quốc tịch của nước nào?', '', c, near(cs, i, 3), { explanation: c + ' → ' + n });
  HS.forEach(([S, s]) => {
    add(2, 'nat', S + "'s from " + c + '. ' + S + "'s ______.", FILL, n, [c].concat(near(ns, i, 2)));
    add(2, 'nat', S + "'s " + n + '. ' + S + "'s from ______.", FILL, c, [n].concat(near(cs, i, 2)));
    add(2, 'natq', 'What nationality is ' + s + '?', '(' + S + ' is from ' + c + ')', S + "'s " + n + '.', [S + "'s " + c + '.', S + "'s from " + n + '.', S + ' lives in ' + c + '.']);
    add(2, 'natq', 'Where is ' + s + ' from?', '(' + S + ' is ' + n + ')', S + "'s from " + c + '.', ['Yes, ' + s + ' is.', S + "'s a teacher.", S + "'s from " + n + '.']);
  });
});

/* ---------- Hiện tại đơn, V-ing ---------- */
/* [nguyên mẫu, ngôi 3, V-ing, phần sau] */
const ACT = rows(`play|plays|playing|the violin
play|plays|playing|table tennis
play|plays|playing|badminton
play|plays|playing|chess
listen|listens|listening|to music
read|reads|reading|comics
read|reads|reading|books
go|goes|going|fishing
go|goes|going|shopping
go|goes|going|for a walk
water|waters|watering|the flowers
cook|cooks|cooking|dinner
watch|watches|watching|TV
paint|paints|painting|pictures
surf|surfs|surfing|the Internet
do|does|doing|projects
sing|sings|singing|songs
swim|swims|swimming|in the pool`);
const ONE = ['He', 'She', 'My brother', 'My sister', 'My father', 'My mother', 'Nam', 'Mai'];
const MANY = ['I', 'We', 'They', 'My friends', 'Tom and Linda'];
const SUBJ = ONE.map(s => [s, true]).concat(MANY.map(s => [s, false]));
const WHEN = ['every day', 'on Sundays', 'after school', 'every evening', 'on Saturdays', 'in the morning'];
const cap = s => s[0].toUpperCase() + s.slice(1);
const low = s => (/^(He|She|They|We|You|My )/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
ACT.forEach(([v, v3, ing, rest], a) => {
  for (let k = 0; k < 6; k++) { /* câu khẳng định */
    const [s, one] = SUBJ[(a * 5 + k * 2 + (k > 3 ? 1 : 0)) % SUBJ.length], when = WHEN[(a + k) % WHEN.length];
    add(k % 2 ? 2 : 1, 'present', s + ' ______ ' + rest + ' ' + when + '.', FILL, one ? v3 : v, [one ? v : v3, ing], { explanation: s + ' ' + (one ? v3 : v) + ' ' + rest + ' ' + when + '.' });
  }
  for (let k = 0; k < 3; k++) { /* phủ định */
    const [s, one] = SUBJ[(a * 3 + k * 5 + 1) % SUBJ.length];
    add(2, 'neg', s + ' ______ ' + v + ' ' + rest + '.', FILL, one ? "doesn't" : "don't", [one ? "don't" : "doesn't", "isn't", "aren't"], { explanation: s + ' ' + (one ? "doesn't" : "don't") + ' ' + v + ' ' + rest + '.' });
  }
  for (let k = 0; k < 2; k++) { /* sau doesn't / Does dùng nguyên mẫu */
    const s = ONE[(a + k * 3) % ONE.length];
    if (k) add(2, 'base', 'Does ' + low(s) + ' ______ ' + rest + '?', FILL, v, [v3, ing]);
    else add(2, 'base', s + " doesn't ______ " + rest + '.', FILL, v, [v3, ing]);
  }
  for (let k = 0; k < 5; k++) { /* enjoy / like / love + V-ing */
    const [s, one] = SUBJ[(a * 2 + k * 3 + 2) % SUBJ.length], lv = ['enjoy', 'like', 'love'][(a + k) % 3], f = lv + (one ? 's' : '');
    add(k % 2 ? 2 : 1, 'ving', s + ' ' + f + ' ______ ' + rest + '.', FILL, ing, [v, v3], { explanation: lv + ' + V-ing: ' + s + ' ' + f + ' ' + ing + ' ' + rest + '.' });
  }
});
SUBJ.concat([['You', false]]).forEach(([s, one], i) => ACT.forEach(([v, , , rest], a) => {
  if ((a + i) % 4) return; const x = low(s), aux = one ? 'Does' : 'Do';
  add(1, 'aux', '______ ' + x + ' ' + v + ' ' + rest + ' ' + WHEN[(a + i) % WHEN.length] + '?', FILL, aux, [one ? 'Do' : 'Does', 'Is', 'Are']);
}));

/* ---------- Quá khứ đơn ---------- */
/* [nguyên mẫu, quá khứ, phần sau, ngôi 3, V-ing] */
const PAST = rows(`go|went|to the beach|goes|going
go|went|to Ha Long Bay|goes|going
go|went|camping|goes|going
see|saw|many animals|sees|seeing
see|saw|a film|sees|seeing
eat|ate|seafood|eats|eating
eat|ate|delicious noodles|eats|eating
have|had|a picnic|has|having
do|did|a project|does|doing
make|made|a cake|makes|making
take|took|many photos|takes|taking
swim|swam|in the sea|swims|swimming
visit|visited|the museum|visits|visiting
visit|visited|the zoo|visits|visiting
play|played|football|plays|playing
play|played|games|plays|playing
watch|watched|TV|watches|watching
paint|painted|a picture|paints|painting
water|watered|the flowers|waters|watering
cook|cooked|lunch|cooks|cooking
listen|listened|to music|listens|listening
study|studied|English|studies|studying
like|liked|the trip|likes|liking
stay|stayed|at home|stays|staying`);
const PWHO = ['I', 'We', 'They', 'He', 'She', 'Nam', 'Mai', 'My family', 'My friends', 'My class'];
const AGO = ['yesterday', 'last week', 'last month', 'last summer', 'two days ago', 'last weekend', 'last Sunday'];
PAST.forEach(([v, p, rest, v3, ing], a) => {
  for (let k = 0; k < 5; k++) {
    const s = PWHO[(a + k * 3) % PWHO.length], when = AGO[(a + k * 2) % AGO.length];
    add(k % 2 ? 2 : 1, 'past', s + ' ______ ' + rest + ' ' + when + '.', FILL, p, [v, v3, ing], { explanation: s + ' ' + p + ' ' + rest + ' ' + when + '.' });
  }
  for (let k = 0; k < 2; k++) {
    const s = PWHO[(a + k * 4 + 1) % PWHO.length], when = AGO[(a + k * 3 + 1) % AGO.length];
    add(2, 'didnt', s + " didn't ______ " + rest + ' ' + when + '.', FILL, v, [p, v3, ing], { explanation: "Sau didn't dùng động từ nguyên mẫu: " + v });
    add(2, 'didq', 'Did ' + (k || s === 'I' ? 'you' : s === 'We' ? 'they' : low(s)) + ' ______ ' + rest + ' ' + when + '?', FILL, v, [p, v3, ing], { explanation: 'Sau Did dùng động từ nguyên mẫu: ' + v });
  }
  add(1, 'pform', 'Quá khứ của "' + v + '" là gì?', '', p, [/[^a-z]/.test(v) || p === v + 'ed' || p === v + 'd' ? v3 : v.endsWith('e') ? v + 'd' : v + 'ed', v, ing], { explanation: v + ' → ' + p });
  add(1, 'pform2', '"' + p + '" là quá khứ của động từ nào?', '', v, near(['go', 'see', 'eat', 'have', 'do', 'make', 'take', 'swim', 'visit', 'play', 'watch', 'paint', 'water', 'cook', 'listen', 'study', 'like', 'stay'], ['go', 'see', 'eat', 'have', 'do', 'make', 'take', 'swim', 'visit', 'play', 'watch', 'paint', 'water', 'cook', 'listen', 'study', 'like', 'stay'].indexOf(v), 3), { explanation: v + ' → ' + p });
});

/* ---------- Trả lời Yes / No ---------- */
const WHO = [['you', 'I'], ['your brother', 'he'], ['your sister', 'she'], ['Nam', 'he'], ['Mai', 'she'], ['your friends', 'they'], ['he', 'he'], ['she', 'she'], ['they', 'they']];
const ASK = [['like cooking', 'enjoy swimming', 'live in a tower', 'play chess', 'go fishing', 'read comics'], ['go to the park yesterday', 'visit the zoo last week', 'take photos yesterday', 'go camping last summer', 'play games last Sunday', 'see a film last weekend']];
WHO.forEach(([who, pr], i) => ASK.forEach((set, past) => set.forEach((act, a) => {
  if ((a + i) % 3 === 2) return; const yes = (a + i) % 2 === 0, third = pr === 'he' || pr === 'she', aux = past ? 'did' : third ? 'does' : 'do';
  const neg = aux === 'did' ? "didn't" : aux === 'does' ? "doesn't" : "don't", ans = x => (yes ? 'Yes, ' + pr + ' ' + x[0] : 'No, ' + pr + ' ' + x[1]) + '.';
  const all = [['do', "don't"], ['does', "doesn't"], ['did', "didn't"]].filter(x => x[0] !== aux).map(ans);
  add(past ? 2 : 1, 'yesno', cap(aux) + ' ' + who + ' ' + act + '?', yes ? 'Trả lời CÓ, chọn câu đúng' : 'Trả lời KHÔNG, chọn câu đúng', ans([aux, neg]), all.concat((yes ? 'Yes, ' : 'No, ') + pr + (yes ? (pr === 'I' ? ' am.' : pr === 'they' ? ' are.' : ' is.') : (pr === 'I' ? ' am not.' : pr === 'they' ? " aren't." : " isn't."))));
})));
['a library', 'a gym', 'a music room', 'a computer room', 'an art room'].forEach(p => {
  add(1, 'there', 'Is there ' + p + ' at your school?', 'Trả lời CÓ, chọn câu đúng', 'Yes, there is.', ['Yes, it does.', 'Yes, I do.', 'Yes, there are.']);
  add(1, 'there', 'Is there ' + p + ' at your school?', 'Trả lời KHÔNG, chọn câu đúng', "No, there isn't.", ["No, it doesn't.", "No, I don't.", "No, there aren't."]);
});
['a park', 'a museum', 'a bookshop', 'a bank', 'a cinema', 'a bakery'].forEach(p => {
  add(1, 'there', 'Is there ' + p + ' near your house?', 'Trả lời CÓ, chọn câu đúng', 'Yes, there is.', ['Yes, it does.', 'Yes, I do.', 'Yes, there are.']);
  add(1, 'there', 'Is there ' + p + ' near your house?', 'Trả lời KHÔNG, chọn câu đúng', "No, there isn't.", ["No, it doesn't.", "No, I don't.", "No, there aren't."]);
});

const WHYBAD = {
  pilot: ['Because I like fly.', 'Because I likes flying.', "Because I'd like to fly a kite."],
  firefighter: ['Because I want to fighting fires.', 'Because I want fight fires.', 'Because I saw a fire yesterday.'],
  doctor: ['Because I want help sick people.', 'Because I want to helps sick people.', 'Because I was sick yesterday.'],
  nurse: ['Because I want to looking after patients.', 'Because I want to look patients after.', 'Because my mother is a nurse.'],
  farmer: ['Because I loves animals.', 'Because I love animal.', "Because I'd like to see animals at the zoo."],
  gardener: ['Because I loving flowers.', 'Because I loves flowers.', 'Because I see flowers in the park.'],
  writer: ['Because I love write stories.', 'Because I loves stories.', 'Because I listened to a story yesterday.'],
  teacher: ['Because I love childs.', 'Because I loves children.', 'Because I am a child.'],
  driver: ['Because I like drive.', 'Because I likes driving.', 'Because I go to school by car.'],
  cook: ['Because I love cook.', 'Because I loves cooking.', 'Because I like eating.']
};

/* ---------- Nghề nghiệp, because ---------- */
const JOB = [['pilot', 'I like flying'], ['firefighter', 'I want to fight fires'], ['doctor', 'I want to help sick people'], ['nurse', 'I want to look after patients'], ['farmer', 'I love animals'], ['gardener', 'I love flowers'], ['writer', 'I love stories'], ['teacher', 'I love children'], ['driver', 'I like driving'], ['cook', 'I love cooking']];
const WL = [["I'd", 'I', 'you'], ["He'd", 'He', 'he'], ["She'd", 'She', 'she'], ['Nam would', 'Nam', 'Nam'], ['Mai would', 'Mai', 'Mai']];
JOB.forEach(([j, why], i) => {
  const js = JOB.map(x => x[0]);
  WL.forEach(([w, s, o], k) => {
    const kind = (i + k) % 4;
    if (kind === 0) add(1, 'wl', w + ' like ______ a ' + j + '.', FILL, 'to be', ['be', 'being', 'is']);
    else if (kind === 1) add(2, 'wl', w + ' ______ to be a ' + j + '.', FILL, 'like', ['likes', 'liking', 'to like'], { explanation: 'would like to be … : ' + w + ' like to be a ' + j + '.' });
    else if (kind === 2) add(2, 'wlq', 'What would ' + o + ' like to be?', '(Ước mơ: ' + ['phi công', 'lính cứu hỏa', 'bác sĩ', 'y tá', 'nông dân', 'người làm vườn', 'nhà văn', 'giáo viên', 'tài xế', 'đầu bếp'][i] + ')', w + ' like to be a ' + j + '.', [w + ' like be a ' + j + '.', s + (s === 'I' ? ' am' : ' is') + ' like a ' + j + '.', w + ' like to a ' + j + '.']);
    else add(2, 'wl', w + ' like to ______ a ' + j + '.', FILL, 'be', ['is', 'being', 'am']);
  });
  add(1, 'why', 'Why would you like to be a ' + j + '?', 'Chọn lý do đúng', 'Because ' + why + '.', WHYBAD[j]);
  add(2, 'why', 'Because ' + why + ", I'd like to be a ______.", FILL, j, near(js, i, 3));
  add(2, 'why', "I'd like to be a " + j + ' ______ ' + why + '.', FILL, 'because', ['but', 'or', 'so'], { explanation: 'because = bởi vì (nói lý do)' });
});
[['dolphins', 'clever'], ['pandas', 'friendly'], ['cats', 'cute'], ['monkeys', 'funny'], ['apples', 'healthy'], ['noodles', 'delicious'], ['rabbits', 'cute'], ['dogs', 'friendly'], ['elephants', 'clever'], ['bananas', 'healthy']].forEach(([a, adj]) => {
  add(1, 'fav', 'Why do you like ' + a + '?', 'Chọn câu trả lời đúng', "Because they're " + adj + '.', ["Because it's " + adj + '.', 'Because they ' + adj + '.', 'Yes, I like them.']);
  add(1, 'fav', 'I like ' + a + " ______ they're " + adj + '.', FILL, 'because', ['but', 'or', 'so']);
  add(2, 'fav', 'I like ' + a + " because ______ " + adj + '.', FILL, "they're", ["it's", "he's", "I'm"]);
});

/* ---------- Giới từ at / on / in, số thứ tự ---------- */
const STREETS = ['Rose Street', 'Green Street', 'Park Street', 'Lake Street', 'Lotus Street', 'Queen Street', 'Hill Street', 'Sun Street'];
const NUMS = [25, 12, 54, 20, 9, 18, 30, 7];
const LIVE = [['I live', 'Mình'], ['He lives', 'Anh ấy'], ['She lives', 'Cô ấy'], ['We live', 'Chúng mình'], ['My friend lives', 'Bạn mình']];
STREETS.forEach((st, i) => { for (let k = 0; k < 3; k++) { const w = LIVE[(i + k * 2) % LIVE.length][0]; add(k === 2 ? 2 : 1, 'prep', w + ' ______ ' + NUMS[(i + k) % NUMS.length] + ' ' + st + '.', FILL, 'at', ['in', 'on', 'of'], { explanation: 'Số nhà + phố dùng at' }); } });
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const CARDN = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
ORD.forEach((o, i) => {
  add(1, 'ord', 'Tầng ' + (i + 1) + ' là "the ______ floor"', FILL, o, [CARDN[i]].concat(near(ORD, i, 2)), { explanation: 'tầng ' + (i + 1) + ' = the ' + o + ' floor' });
  add(1, 'ord', '"the ' + o + ' floor" là tầng mấy?', '', 'tầng ' + (i + 1), near(ORD.map((_, k) => 'tầng ' + (k + 1)), i, 3));
  ['My flat is', 'The library is', 'His room is', 'The gym is'].forEach((s, k) => { if ((i + k) % 2) return; add(k > 1 ? 2 : 1, 'prep', s + ' ______ the ' + o + ' floor.', FILL, 'on', ['in', 'at', 'of'], { explanation: 'Tầng dùng on' }); });
});
['Sun Tower', 'Rose Tower', 'Blue Tower', 'Moon Tower', 'Green Tower', 'Sky Tower', 'Star Tower', 'Ha Noi', 'Hue', 'Da Nang', 'Hai Phong'].forEach((p, i) => [0, 2].forEach(k => add(k ? 2 : 1, 'prep', LIVE[(i + k) % LIVE.length][0] + ' ______ ' + p + '.', FILL, 'in', ['on', 'of', 'to'], { explanation: 'Tòa nhà, thành phố dùng in' })));
['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'].forEach((d, i) => { [['I go swimming', 1], ['She goes fishing', 2]].forEach(([s, lv]) => add(lv, 'prep', s + ' ______ ' + d + '.', FILL, 'on', ['in', 'at', 'of'], { explanation: 'Thứ trong tuần dùng on' })); });
['morning', 'afternoon', 'evening'].forEach(t => ['I read books', 'We play games', 'He waters the flowers', 'She cooks'].forEach((s, k) => add(k % 2 ? 2 : 1, 'prep', s + ' ______ the ' + t + '.', FILL, 'in', ['on', 'at', 'of'], { explanation: 'Buổi trong ngày dùng in' })));

/* ---------- Vị trí và chỉ đường ---------- */
const POS = [['next to', 'bên cạnh'], ['opposite', 'đối diện'], ['behind', 'phía sau'], ['in front of', 'phía trước'], ['above', 'phía trên']];
const PAIR = [['The gym', 'the library', 'Phòng thể dục', 'thư viện'], ['The bank', 'the school', 'Ngân hàng', 'trường học'], ['The park', 'the museum', 'Công viên', 'bảo tàng'], ['The cinema', 'the bakery', 'Rạp phim', 'tiệm bánh'], ['The bookshop', 'the zoo', 'Hiệu sách', 'sở thú'], ['The tree', 'the house', 'Cái cây', 'ngôi nhà'], ['The art room', 'the music room', 'Phòng mỹ thuật', 'phòng nhạc'], ['The flat', 'the tower', 'Căn hộ', 'tòa tháp']];
POS.forEach(([en, vi], i) => PAIR.forEach(([a, b, va, vb], k) => {
  if (en === 'above') return;
  if ((i + k) % 2) add(1, 'pos', va + ' ở ' + vi + ' ' + vb + '.', 'Chọn câu tiếng Anh đúng', a + ' is ' + en + ' ' + b + '.', near(POS.map(x => a + ' is ' + x[0] + ' ' + b + '.'), i, 3));
  else add(2, 'pos', a + ' is ' + en + ' ' + b + '.', 'Câu này nghĩa là gì?', va + ' ở ' + vi + ' ' + vb, near(POS.map(x => va + ' ở ' + x[1] + ' ' + vb), i, 3));
}));
[['The lamp', 'the table', 'Cái đèn', 'cái bàn'], ['The picture', 'the door', 'Bức tranh', 'cửa ra vào'], ['The clock', 'the board', 'Đồng hồ', 'cái bảng'], ['The fan', 'the bed', 'Cái quạt', 'cái giường']].forEach(([a, b, va, vb]) => {
  add(1, 'pos', va + ' ở phía trên ' + vb + '.', 'Chọn câu tiếng Anh đúng', a + ' is above ' + b + '.', [a + ' is behind ' + b + '.', a + ' is next to ' + b + '.', a + ' is in front of ' + b + '.']);
  add(2, 'pos', a + ' is above ' + b + '.', 'Câu này nghĩa là gì?', va + ' ở phía trên ' + vb, [va + ' ở phía sau ' + vb, va + ' ở bên cạnh ' + vb, va + ' ở phía trước ' + vb]);
});
[['The library', 'the gym', 'the music room'], ['The bookshop', 'the bank', 'the school'], ['The zoo', 'the park', 'the museum'], ['The bakery', 'the school', 'the cinema'], ['The museum', 'the park', 'the zoo'], ['The bank', 'the bakery', 'the bookshop'], ['The art room', 'the library', 'the computer room'], ['The cinema', 'the park', 'the school']].forEach(([a, b, c]) => add(2, 'pos', a + ' is ______ ' + b + ' and ' + c + '.', FILL, 'between', ['turn', 'straight', 'along'], { explanation: 'between A and B = ở giữa A và B' }));
[['library', 'go straight', 'thư viện', ['Go straightly.', 'Going straight.', 'I go straight to school.']], ['museum', 'turn left', 'bảo tàng', ['Turn to left hand.', 'Turning left.', "It's my left hand."]], ['bank', 'turn right', 'ngân hàng', ['Turns right.', 'Turn to right hand.', "Yes, that's right."]], ['cinema', 'go along this street', 'rạp chiếu phim', ['Go along with this street.', 'Going along this street.', 'I live in this street.']], ['bookshop', 'go straight and turn left', 'hiệu sách', ['Go straight and left turn.', 'Go straight and turning left.', 'I went straight and turned left.']], ['bakery', 'go straight and turn right', 'tiệm bánh', ['Go straight and right turn.', 'Going straight and turn right.', 'He goes straight and turns right.']], ['zoo', 'go along this road', 'sở thú', ['Go along in this road.', 'Goes along this road.', 'I often walk on this road.']]].forEach(([p, d, vn, bad]) => {
  add(2, 'way', 'Could you tell me the way to the ' + p + ', please?', 'Chọn câu chỉ đường đúng', cap(d) + '.', bad);
  add(1, 'way', 'Muốn hỏi đường đến ' + vn + ', em nói gì?', '', 'Could you tell me the way to the ' + p + ', please?', ['Could you tell me way to the ' + p + ', please?', 'Could you to tell me the way to the ' + p + ', please?', 'Is there a ' + p + ' near here?']);
});

/* ---------- Hỏi và đáp: chọn câu đáp đúng cho câu hỏi, hoặc câu hỏi đúng cho câu đáp ----------
   Đáp án nhiễu gài bẫy, viết tay: sai ngữ pháp, sai ngôi / sai thì, hoặc hỏi gần giống nhưng không đúng ý.
   Mỗi cụm: câu hỏi | câu đáp, rồi 4 câu HỎI bẫy, rồi 4 câu ĐÁP bẫy (2 câu đầu sai ngữ pháp, 2 câu sau lạc ý) */
const QA = `What's your address?|I live at 54 Queen Street.
What your address is?|Where's your address at live?|Where are you from?|Do you live in Queen Street?
I live in 54 Queen Street.|I lives at 54 Queen Street.|I'm at school on Queen Street.|I'm from Viet Nam.

Where does she live?|She lives in Rose Tower.
Where do she live?|Where does she lives?|Where is she from?|Where did she go?
She live in Rose Tower.|She lives on Rose Tower.|She is from England.|Her school is near Rose Tower.

Where does he live?|He lives at 9 Park Street.
Where does he lives?|Where he does live?|Where did he go last weekend?|Where is he from?
He lives in 9 Park Street.|He live at 9 Park Street.|He goes to the park on Sundays.|He is at the park.

Where do you live?|I live in a flat in Blue Tower.
Where does you live?|Where you live?|Where are you from?|Do you live in a house?
I lives in a flat in Blue Tower.|I live on a flat in Blue Tower.|I'm going to Blue Tower.|I'd like a flat in Blue Tower.

What would you like to be?|I'd like to be a pilot.
What would you like be?|What do you would like to be?|What do you like doing?|What would you like to eat?
I'd like be a pilot.|I like to being a pilot.|My father is a pilot.|I like planes.

What would she like to be?|She'd like to be a nurse.
What would she likes to be?|What does she would like to be?|What does she do?|What would she like to do on Sunday?
She'd like be a nurse.|She'd likes to be a nurse.|She is a nurse.|Her mother is a nurse.

What would he like to be?|He'd like to be a firefighter.
What would he like be?|What he would like to be?|What does he like doing?|Why would he like to be a firefighter?
He'd like to a firefighter.|He would likes to be a firefighter.|His father is a firefighter.|He likes firefighters.

What do you do in your free time?|I enjoy cooking.
What do you in your free time?|What does you do in your free time?|What did you do yesterday?|What would you like to be?
I enjoy cook.|I enjoys cooking.|I enjoyed cooking yesterday.|I'd like to be a cook.

What does he do on Sundays?|He goes fishing.
What do he do on Sundays?|What does he does on Sundays?|What did he do last Sunday?|Where does he go to school?
He go fishing.|He goes fish.|He went fishing last Sunday.|He would like to go fishing.

What does she do on Saturdays?|She goes shopping.
What does she on Saturdays?|What do she do on Saturdays?|What did she do last Saturday?|Where does she live?
She go shopping.|She goes to shopping.|She went shopping last Saturday.|She would like to go shopping.

What school activity do you like?|I like doing projects.
What school activity you like?|What school activity does you like?|What school subject do you like?|What do you do at weekends?
I like do projects.|I likes doing projects.|I like Maths.|I did a project yesterday.

What did you do there?|I swam in the sea.
What did you did there?|What do you did there?|What do you do in your free time?|Where did you go?
I swimmed in the sea.|I did swam in the sea.|I swim in the sea every day.|I went there by bus.

What did you do yesterday?|I played games.
What did you did yesterday?|What you did yesterday?|What do you do every day?|What will you do tomorrow?
I play games yesterday.|I did played games.|I play games every day.|Yes, I did.

Where did you go last summer?|I went to Ha Long Bay.
Where did you went last summer?|Where do you went last summer?|When did you go to Ha Long Bay?|Who did you go with last summer?
I go to Ha Long Bay last summer.|I goed to Ha Long Bay.|I visit Ha Long Bay every summer.|I want to go to Ha Long Bay.

Where did you go last weekend?|We went to the zoo.
Where did you went last weekend?|Where you went last weekend?|Where do you go at weekends?|Who did you go to the zoo with?
We go to the zoo last weekend.|We were go to the zoo.|We go to the zoo every weekend.|We saw many animals.

Where did you go last month?|I went to Hue.
Where did you go in last month?|Where do you go last month?|When did you go to Hue?|Where are you from?
I did went to Hue.|I was go to Hue.|I'm from Hue.|I live in Hue.

Who did you go with?|I went with my family.
Who did you went with?|Who you did go with?|Who do you live with?|Where did you go?
I went for my family.|I go with my family.|I live with my family.|I like my family.

What's your favourite animal?|Dolphins.
What your favourite animal is?|What's you favourite animal?|What's your favourite food?|What can dolphins do?
Yes, I like dolphins.|It's dolphin.|Because they're clever.|Seafood.

What's your favourite subject?|It's English.
What's you favourite subject?|What your favourite subject?|What nationality are you?|What school activity do you like?
It's in English.|They're English.|I'm English.|It's England.

What's your favourite food?|My favourite food is noodles.
What your favourite food is?|What are your favourite food?|What did you eat yesterday?|Do you like noodles?
My favourite food are noodles.|My favourite foods is noodles.|I ate noodles yesterday.|Yes, I do.

Why do you like dolphins?|Because they're clever.
Why you like dolphins?|Why does you like dolphins?|Do you like dolphins?|What animal do you like?
Because it's clever.|Because they clever.|Yes, I like them.|I like clever animals.

Why do you like cats?|Because they're cute.
Why are you like cats?|Why you do like cats?|Do you like cats?|What pet do you have?
Because it's cute.|Because they cute.|Yes, I do.|I have a cute cat.

Why would you like to be a writer?|Because I love stories.
Why would you like be a writer?|Why you would like to be a writer?|What would you like to be?|What do you like reading?
Because I love write stories.|Because I loves stories.|I'd like to be a writer.|I read stories every day.

What nationality is she?|She's Thai.
What nationality she is?|What nationality does she?|Where is she from?|Where does she live?
She's Thailand.|She's from Thai.|She lives in Thailand.|She speaks Thai.

What nationality is he?|He's Malaysian.
What's nationality he is?|What nationality are he?|Where is he from?|What city is he from?
He's Malaysia.|He's from Malaysian.|He is in Malaysia.|His friend is Malaysian.

What nationality are you?|I'm Vietnamese.
What nationality you are?|What nationality is you?|Where are you from?|Where do you live?
I'm Viet Nam.|I'm from Vietnamese.|I live in Viet Nam.|I like Vietnamese food.

Where is he from?|He's from Japan.
Where is he come from?|Where he is from?|What nationality is he?|Where is he now?
He's from Japanese.|He from Japan.|He likes Japanese food.|He went to Japan last year.

Where is she from?|She's from Australia.
Where does she from?|Where she is from?|Where does she live?|What nationality is she?
She's from Australian.|She comes Australia.|She lives in Australia Street.|She is going to Australia.

Where are you from?|I'm from Viet Nam.
Where do you from?|Where you are from?|Where do you live?|What nationality are you?
I'm from Vietnamese.|I from Viet Nam.|I'm in the Viet Nam Museum.|I love Viet Nam.

Do you live in a tower?|No, I don't. I live in a house.
Are you live in a tower?|Do you lives in a tower?|Where do you live?|Is there a tower near your house?
No, I'm not. I live in a house.|No, I doesn't. I live in a house.|Yes, I do. I live in a house.|No, there isn't.

Is there a library at your school?|Yes, there is. It's on the second floor.
Is there library at your school?|Are there a library at your school?|Where is your school?|Do you like reading in the library?
Yes, it is. It's on the second floor.|Yes, there are. It's on the second floor.|Yes, there is. It's in the second floor.|Yes, I do. I like the library.

Is there a gym at your school?|No, there isn't.
Is there gym at your school?|Does there a gym at your school?|Are there any classrooms at your school?|Do you go to the gym after school?
No, it isn't.|No, there aren't.|No, there doesn't.|No, I don't.

Did you go to the park yesterday?|Yes, I did.
Did you went to the park yesterday?|Do you went to the park yesterday?|Do you often go to the park?|Where did you go yesterday?
Yes, I do.|Yes, I do go.|Yes, I was.|Yes, I did go to the park tomorrow.

Does your brother enjoy swimming?|Yes, he does.
Does your brother enjoys swimming?|Do your brother enjoy swimming?|Does your sister enjoy swimming?|What does your brother enjoy?
Yes, he is.|Yes, he do.|Yes, she does.|Yes, he did.

Does your sister like cooking?|No, she doesn't.
Do your sister like cooking?|Does your sister likes cooking?|Does your brother like cooking?|What does your sister like?
No, she isn't.|No, she don't.|No, he doesn't.|No, she didn't.

Did they visit the museum last week?|No, they didn't.
Did they visited the museum last week?|Do they visited the museum last week?|Do they often visit the museum?|Did he visit the museum last week?
No, they don't.|No, they weren't.|No, they doesn't.|No, he didn't.

Could you tell me the way to the bank, please?|Go straight and turn right.
Could you tell me way to the bank, please?|Could you to tell me the way to the bank, please?|Is there a bank near here?|What time does the bank open?
Go straight and turn to right hand.|Going straight and turn right.|I often go to the bank.|The bank opens at 8 o'clock.

Could you tell me the way to the museum, please?|Go along this street. It's on your left.
Could you told me the way to the museum, please?|Could you telling me the way to the museum, please?|Did you visit the museum yesterday?|Do you like the museum?
Go along this street. It's in your left.|Go along this street. It on your left.|I went to the museum along this street.|Yes, there is a museum.`.split('\n\n').map(b => b.split('\n').map(l => l.split('|')));
QA.forEach(([[q, a], wq, wa]) => {
  add(1, 'qa', q, 'Chọn câu trả lời đúng', a, [wa[2], wa[0], wa[3]]);
  add(2, 'qa', q, 'Trả lời thế nào cho đúng?', a, [wa[0], wa[1], wa[2]]);
  add(1, 'aq', a, 'Chọn câu hỏi đúng', q, [wq[2], wq[0], wq[3]]);
  add(2, 'aq', a, 'Câu này trả lời cho câu hỏi nào?', q, [wq[0], wq[1], wq[2]]);
});

/* ---------- Xếp câu ---------- */
const SENT = `My friend lives in Canada.
What school activity do you like?
What would you like to be?
I live on Lotus Street.
He enjoys cooking in his free time.
Could you tell me the way to the museum, please?
Go straight and turn left.
Do you live in a tower?
We went swimming last summer.
Where did you go last weekend?
What did you do yesterday?
I'd like to be a doctor because I want to help people.
My cousin lives in Australia.
What's your favourite subject?
I live at 20 Green Street.
Do you live in a flat?
She enjoys listening to music in her free time.
Go straight and turn right.
Is there a gym at your school?
We went camping last month.
I'd like to be a pilot because I like flying.
My sister lives in Malaysia.
What do you do in your free time?
What's your address?
I live on Rose Street.
He enjoys playing the piano in his free time.
We took many photos last month.
What did you do last Sunday?
She'd like to be a teacher because she loves children.
My uncle lives in Thailand.
What's your favourite animal?
What would she like to be?
I live at 54 Queen Street.
Go along this street and turn right.
I went camping last weekend.
What did you do there?
Did you take photos yesterday?
He'd like to be a gardener because he loves flowers.
My friend lives in England.
Where does she live?
He enjoys surfing the Internet in his free time.
We visited our grandparents last month.`.split('\n');
SENT.forEach((s, i) => {
  const end = s.slice(-1), w = s.slice(0, -1).split(' '), bad = [];
  const swaps = [[0, 1], [w.length - 2, w.length - 1], [1, 2], [2, 3], [1, w.length - 1]];
  for (let k = 0; bad.length < 3 && k < swaps.length; k++) {
    const [a, b] = swaps[(k + i) % swaps.length], x = w.slice(); if (a < 0 || b < 0 || a >= x.length || b >= x.length || a === b) continue;
    const t = x[a]; x[a] = x[b]; x[b] = t; const y = x.join(' ') + end; if (y !== s && !bad.includes(y) && !SENT.includes(y)) bad.push(y);
  }
  const mix = w.slice().sort((p, q) => (p.toLowerCase() < q.toLowerCase() ? -1 : 1)).join(' / ');
  add(2, 'order', mix, 'Chọn câu xếp đúng', s, bad, { long: true });
});

/* ---------- Tìm câu đúng (lỗi hay gặp) ---------- */
const RIGHT = 'Câu nào viết đúng?';
ACT.forEach(([v, v3, ing, rest], a) => {
  const s = ONE[a % ONE.length], p = MANY[a % MANY.length];
  add(2, 'fix', RIGHT, rest ? '(' + v + ' ' + rest + ')' : '', s + ' ' + v3 + ' ' + rest + '.', [s + ' ' + v + ' ' + rest + '.', s + ' ' + ing + ' ' + rest + '.', s + " don't " + v + ' ' + rest + '.'], { long: true });
  add(2, 'fix', RIGHT, 'enjoy + ' + v + ' ' + rest, p + ' enjoy ' + ing + ' ' + rest + '.', [p + ' enjoy ' + v + ' ' + rest + '.', p + ' enjoys ' + ing + ' ' + rest + '.', p + ' enjoy to ' + v + ' ' + rest + '.'], { long: true });
  add(2, 'fix', RIGHT, 'Câu hỏi: ' + v + ' ' + rest, 'Does ' + low(s) + ' ' + v + ' ' + rest + '?', ['Does ' + low(s) + ' ' + v3 + ' ' + rest + '?', 'Do ' + low(s) + ' ' + v + ' ' + rest + '?', 'Is ' + low(s) + ' ' + v + ' ' + rest + '?'], { long: true });
});

/* ---------- Tìm từ khác loại (đáp án viết đầu) ---------- */
rows(`Thailand|Thai|Vietnamese|Canadian
violin|street|tower|floor
cooking|nurse|gardener|writer
play|went|saw|ate
violin|library|music room|gym
every day|yesterday|last week|two days ago
dolphin|delicious|clever|friendly
Japanese|above|next to|between
gardener|chess|table tennis|badminton
painting|pilot|driver|teacher
went|enjoy|like|love
go for a walk|turn left|go straight|turn right
Australia|Japanese|Canadian|English
swimming|road|flat|building
reading|doctor|farmer|driver
go|visited|ate|made
panda|gym|computer room|art room
tomorrow|last summer|yesterday|last month
elephant|funny|healthy|friendly
Malaysian|behind|in front of|opposite
writer|cooking|painting|singing
library|teacher|nurse|pilot
had|like|enjoy|love
dolphin|address|street|road
swimming|pilot|teacher|farmer
visit|went|ate|did
dolphin|library|gym|art room
today|last week|last summer|yesterday
subject|delicious|healthy|clever
nurse|tennis|badminton|football
singing|writer|driver|gardener
saw|enjoy|love|like
play games|go along|turn left|go straight
Canada|Japanese|Thai|English
listening|driver|farmer|nurse
see|went|ate|made
American|Australia|Canada|England
surf the Internet|turn right|go straight|go along
cook|address|street|road
fishing|gardener|nurse|farmer
now|last month|yesterday|two days ago
Canada|delicious|funny|healthy
water the flowers|doctor|nurse|firefighter
read comics|turn left|go along|turn right`).forEach(([a, b, c, d]) => add(2, 'odd', 'Từ nào KHÁC loại?', '', a, [b, c, d]));

/* ---------- Rút câu: mỗi mức trộn theo dạng bài để không hỏi dồn một kiểu; hết bộ mới lặp lại ---------- */
let bags = {};
const fill = level => {
  const by = {}; list.filter(x => x.level === level).forEach(x => (by[x.cat] = by[x.cat] || []).push(x));
  const groups = NS.shuffle(Object.keys(by).map(k => NS.shuffle(by[k]))), out = [];
  /* dạng nhiều câu được rút thường hơn, rải đều */
  groups.forEach(g => g.forEach((x, i) => out.push([(i + NS.rand()) / g.length, x])));
  return out.sort((a, b) => b[0] - a[0]).map(x => x[1]);
};
NS.bank = list;
NS.bankReset = () => { bags = {}; };
NS.bankQ = function (lv) {
  if (!bags[lv] || !bags[lv].length) bags[lv] = fill(lv);
  const it = bags[lv].pop(); if (!it) return null;
  const q = { bank: true, hand: true, word: null, stem: it.stem, sub: it.sub, review: it.review, long: it.long, explanation: it.explanation || '' };
  if (it.kind === 'type') return Object.assign(q, { kind: 'type', text: it.correct });
  const options = NS.shuffle([it.correct].concat(it.wrong));
  if (!q.explanation) q.explanation = it.stem.includes('______') ? it.stem.replace('______', it.correct) : it.correct;
  return Object.assign(q, { kind: 'mc', options, answer: options.indexOf(it.correct), listen: !!it.listen, say: it.say });
};
})();
