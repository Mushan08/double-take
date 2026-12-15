// Scene catalogue for Double Take (rebuild). Every scene is drawn on a
// 400x300 canvas. A scene carries one shared backdrop plus nine "spots":
// places where the right-hand picture quietly disagrees with the left one.
// Each spot stores the SVG fragment for both versions and a difficulty rank
// (1 = obvious, 2 = sneaky, 3 = devious). Easy plays ranks 1, medium adds
// rank 2, hard plays all nine.

export const CANVAS_W = 400;
export const CANVAS_H = 300;

export const DIFFICULTIES = {
  easy: { key: 'easy', label: 'Easy', spots: 5, seconds: 150, maxRank: 1 },
  medium: { key: 'medium', label: 'Medium', spots: 7, seconds: 120, maxRank: 2 },
  hard: { key: 'hard', label: 'Hard', spots: 9, seconds: 100, maxRank: 3 },
};

function spot(key, x, y, rank, label, left, right) {
  return { key, x, y, r: 34, rank, label, left, right };
}

const HARBOR = {
  key: 'harbor',
  title: 'Quay at Sunrise',
  tagline: 'Sails, gulls and one sleepy buoy.',
  sky: ['#ffe6b0', '#ffb27d'],
  backdrop: [
    '<rect x="0" y="196" width="400" height="104" fill="#2e8fb0"/>',
    '<rect x="0" y="196" width="400" height="10" fill="#57b7cf"/>',
    '<path d="M16 226 q12 -7 24 0 q12 7 24 0" fill="none" stroke="#bfeaf2" stroke-width="3" stroke-linecap="round"/>',
    '<path d="M300 252 q12 -7 24 0 q12 7 24 0" fill="none" stroke="#bfeaf2" stroke-width="3" stroke-linecap="round"/>',
    '<path d="M120 272 q12 -7 24 0 q12 7 24 0" fill="none" stroke="#9fd8e8" stroke-width="3" stroke-linecap="round"/>',
    '<path d="M40 198 L96 198 L88 176 L52 176 Z" fill="#7a6a5c"/>',
    '<path d="M58 178 L63 108 L77 108 L82 178 Z" fill="#f7f3ea"/>',
    '<rect x="59" y="100" width="22" height="8" fill="#22304a"/>',
    '<path d="M59 100 L70 86 L81 100 Z" fill="#22304a"/>',
    '<rect x="65" y="158" width="10" height="20" rx="4" fill="#5a4030"/>',
    '<path d="M168 214 L232 214 L220 232 L180 232 Z" fill="#8a5a3b"/>',
    '<line x1="200" y1="214" x2="200" y2="168" stroke="#5a4030" stroke-width="3"/>',
    '<path d="M196 212 L196 176 L176 212 Z" fill="#f2e3c6"/>',
    '<path d="M286 178 L286 150 L312 150 L312 178 Z" fill="#f2e3c6"/>',
    '<path d="M282 152 L299 138 L316 152 Z" fill="#b5542d"/>',
    '<path d="M318 184 L318 160 L340 160 L340 184 Z" fill="#e8d5b5"/>',
    '<path d="M315 162 L329 150 L343 162 Z" fill="#8a5a3b"/>',
    '<rect x="24" y="278" width="70" height="7" fill="#8a5a3b"/>',
    '<rect x="30" y="285" width="6" height="15" fill="#6b4630"/>',
    '<rect x="80" y="285" width="6" height="15" fill="#6b4630"/>',
    '<path d="M150 96 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="#3d5a73" stroke-width="2.4" stroke-linecap="round"/>',
    '<ellipse cx="70" cy="34" rx="26" ry="7" fill="rgba(255,190,140,0.55)"/>',
  ].join(''),
  spots: [
    spot('cloud', 70, 46, 1, 'a cloud lost a bump',
      '<g transform="translate(70 46)"><ellipse cx="0" cy="0" rx="30" ry="13" fill="#ffffff" stroke="#f0c9a0" stroke-width="1.6"/><ellipse cx="-20" cy="4" rx="18" ry="9" fill="#ffffff"/><ellipse cx="20" cy="4" rx="19" ry="10" fill="#ffffff"/><ellipse cx="2" cy="-8" rx="18" ry="11" fill="#ffffff"/></g>',
      '<g transform="translate(70 46)"><ellipse cx="0" cy="0" rx="30" ry="13" fill="#ffffff" stroke="#f0c9a0" stroke-width="1.6"/><ellipse cx="-20" cy="4" rx="18" ry="9" fill="#ffffff"/></g>'),
    spot('gull', 200, 60, 1, 'one gull flew away',
      '<path d="M186 60 q7 -8 14 0 q7 -8 14 0" fill="none" stroke="#3d5a73" stroke-width="2.8" stroke-linecap="round"/>',
      '<path d="M188 66 q5 -5 10 0 q5 -5 10 0" fill="none" stroke="#e8a87c" stroke-width="2" stroke-linecap="round"/>'),
    spot('sun', 330, 60, 2, 'the sun cooled down',
      '<circle cx="330" cy="60" r="30" fill="rgba(255,223,107,0.35)"/><circle cx="330" cy="60" r="19" fill="#ffdf6b"/>',
      '<circle cx="330" cy="60" r="30" fill="rgba(255,170,120,0.30)"/><circle cx="330" cy="60" r="19" fill="#f4a259"/>'),
    spot('stripe', 70, 150, 1, 'a lighthouse stripe turned teal',
      '<path d="M61 138 L79 138 L80 152 L60 152 Z" fill="#e4572e"/>',
      '<path d="M61 138 L79 138 L80 152 L60 152 Z" fill="#177e89"/>'),
    spot('sail', 200, 172, 1, 'the big sail changed color',
      '<path d="M204 170 L204 212 L228 212 Z" fill="#ffffff"/>',
      '<path d="M204 170 L204 212 L228 212 Z" fill="#e4572e"/>'),
    spot('window', 330, 150, 2, 'a lit window went dark',
      '<rect x="323" y="164" width="13" height="14" fill="#ffd166"/>',
      '<rect x="323" y="164" width="13" height="14" fill="#33506e"/>'),
    spot('buoy', 70, 240, 1, 'the buoy vanished',
      '<g transform="translate(70 244)"><path d="M-10 8 L10 8 L6 -6 L-6 -6 Z" fill="#e4572e"/><rect x="-6" y="-14" width="12" height="8" fill="#f7f3ea"/><circle cx="0" cy="-18" r="4" fill="#ffd166"/></g>',
      '<path d="M58 250 q12 -6 24 0" fill="none" stroke="#bfeaf2" stroke-width="2.6" stroke-linecap="round"/>'),
    spot('fish', 200, 240, 3, 'the jumping fish shrank away',
      '<path d="M192 246 q9 -14 20 -5 q-11 2 -20 5 Z" fill="#ffd166"/><path d="M188 252 q11 5 24 2" fill="none" stroke="#bfeaf2" stroke-width="2.4" stroke-linecap="round"/>',
      '<path d="M192 252 q11 5 24 2" fill="none" stroke="#bfeaf2" stroke-width="2.4" stroke-linecap="round"/>'),
    spot('flag', 330, 240, 3, 'the little flag changed color',
      '<g transform="translate(330 240)"><line x1="0" y1="18" x2="0" y2="-18" stroke="#5a4030" stroke-width="3"/><path d="M0 -18 L16 -13 L0 -8 Z" fill="#e4572e"/><rect x="-14" y="18" width="28" height="6" fill="#8a5a3b"/></g>',
      '<g transform="translate(330 240)"><line x1="0" y1="18" x2="0" y2="-18" stroke="#5a4030" stroke-width="3"/><path d="M0 -18 L16 -13 L0 -8 Z" fill="#2e6fd8"/><rect x="-14" y="18" width="28" height="6" fill="#8a5a3b"/></g>'),
  ],
};

const FOREST = {
  key: 'forest',
  title: 'Pine Camp',
  tagline: 'A tent, a fire, and one very awake owl.',
  sky: ['#16264a', '#2c4a73'],
  backdrop: [
    '<circle cx="40" cy="40" r="2" fill="#ffe9a8"/><circle cx="130" cy="26" r="1.8" fill="#ffe9a8"/>',
    '<circle cx="250" cy="44" r="2" fill="#ffe9a8"/><circle cx="370" cy="120" r="1.8" fill="#ffe9a8"/>',
    '<circle cx="90" cy="120" r="1.6" fill="#ffe9a8"/><circle cx="300" cy="100" r="1.6" fill="#ffe9a8"/>',
    '<ellipse cx="200" cy="306" rx="260" ry="52" fill="#1d4434"/>',
    '<g transform="translate(36 268)"><rect x="-3" y="-14" width="6" height="16" fill="#5a4030"/><path d="M-22 0 L0 -40 L22 0 Z" fill="#1f5c40"/><path d="M-17 -22 L0 -56 L17 -22 Z" fill="#27754f"/><path d="M-12 -42 L0 -68 L12 -42 Z" fill="#1f5c40"/></g>',
    '<g transform="translate(368 272)"><rect x="-3" y="-14" width="6" height="16" fill="#5a4030"/><path d="M-20 0 L0 -36 L20 0 Z" fill="#1f5c40"/><path d="M-15 -20 L0 -50 L15 -20 Z" fill="#27754f"/></g>',
    '<g transform="translate(120 278)"><rect x="-3" y="-12" width="6" height="14" fill="#5a4030"/><path d="M-18 0 L0 -32 L18 0 Z" fill="#27754f"/><path d="M-13 -18 L0 -44 L13 -18 Z" fill="#1f5c40"/></g>',
    '<path d="M160 108 Q200 98 240 106" fill="none" stroke="#5a4030" stroke-width="6" stroke-linecap="round"/>',
    '<g transform="translate(268 268)"><rect x="-24" y="8" width="50" height="10" rx="5" fill="#6b4630"/></g>',
    '<ellipse cx="200" cy="286" rx="12" ry="4" fill="#7a8a7a"/><ellipse cx="232" cy="292" rx="14" ry="4.4" fill="#7a8a7a"/>',
    '<path d="M52 292 q2 -9 5 -12 M58 292 q0 -9 -3 -12 M330 290 q2 -9 5 -12" fill="none" stroke="#2c6e4a" stroke-width="2.4" stroke-linecap="round"/>',
  ].join(''),
  spots: [
    spot('star', 70, 60, 3, 'a bright star went out',
      '<path d="M70 48 L73 57 L82 60 L73 63 L70 72 L67 63 L58 60 L67 57 Z" fill="#ffe9a8"/>',
      '<circle cx="70" cy="60" r="2" fill="#8fa3b8"/>'),
    spot('owl', 200, 60, 1, 'the owl fell asleep',
      '<g transform="translate(200 84)"><ellipse cx="0" cy="0" rx="14" ry="17" fill="#8a6a4a"/><path d="M-12 -12 L-6 -21 L-2 -13 Z" fill="#8a6a4a"/><path d="M12 -12 L6 -21 L2 -13 Z" fill="#8a6a4a"/><ellipse cx="0" cy="5" rx="8" ry="10" fill="#e8d5b5"/><circle cx="-5" cy="-5" r="4.2" fill="#ffffff"/><circle cx="5" cy="-5" r="4.2" fill="#ffffff"/><circle cx="-5" cy="-5" r="2" fill="#22304a"/><circle cx="5" cy="-5" r="2" fill="#22304a"/><path d="M-2.6 0 L2.6 0 L0 3.4 Z" fill="#f2a65a"/></g>',
      '<g transform="translate(200 84)"><ellipse cx="0" cy="0" rx="14" ry="17" fill="#8a6a4a"/><path d="M-12 -12 L-6 -21 L-2 -13 Z" fill="#8a6a4a"/><path d="M12 -12 L6 -21 L2 -13 Z" fill="#8a6a4a"/><ellipse cx="0" cy="5" rx="8" ry="10" fill="#e8d5b5"/><path d="M-9 -5 q4 3 8 0 M1 -5 q4 3 8 0" fill="none" stroke="#22304a" stroke-width="2" stroke-linecap="round"/><path d="M-2.6 0 L2.6 0 L0 3.4 Z" fill="#f2a65a"/></g>'),
    spot('moon', 330, 60, 1, 'the moon thinned to a crescent',
      '<circle cx="330" cy="60" r="20" fill="#f7ecd4"/>',
      '<circle cx="330" cy="60" r="20" fill="#f7ecd4"/><circle cx="342" cy="53" r="17" fill="#1c2f52"/>'),
    spot('tent', 70, 150, 1, 'the tent door closed',
      '<g transform="translate(70 168)"><path d="M-52 28 L0 -36 L52 28 Z" fill="#e4572e"/><path d="M-52 28 L0 -36 L0 28 Z" fill="#c94a26"/><path d="M-13 28 L0 -6 L13 28 Z" fill="#3a2418"/><line x1="0" y1="-36" x2="0" y2="-48" stroke="#8a6a4a" stroke-width="3"/><path d="M0 -48 L13 -44 L0 -40 Z" fill="#ffd166"/></g>',
      '<g transform="translate(70 168)"><path d="M-52 28 L0 -36 L52 28 Z" fill="#e4572e"/><path d="M-52 28 L0 -36 L0 28 Z" fill="#c94a26"/><path d="M-13 28 L0 -6 L13 28 Z" fill="#a03d1f"/><line x1="0" y1="-36" x2="0" y2="-48" stroke="#8a6a4a" stroke-width="3"/><path d="M0 -48 L13 -44 L0 -40 Z" fill="#ffd166"/></g>'),
    spot('fire', 200, 150, 2, 'the campfire shrank',
      '<g transform="translate(200 176)"><ellipse cx="0" cy="6" rx="44" ry="10" fill="rgba(255,170,80,0.25)"/><path d="M-22 8 L22 2 M-20 2 L20 8" fill="none" stroke="#5a4030" stroke-width="6" stroke-linecap="round"/><path d="M0 -30 Q12 -10 7 3 Q0 10 -7 3 Q-12 -10 0 -30 Z" fill="#f2842e"/><path d="M0 -19 Q7 -7 4 2 Q0 6 -4 2 Q-7 -7 0 -19 Z" fill="#ffd166"/></g>',
      '<g transform="translate(200 176)"><ellipse cx="0" cy="6" rx="44" ry="10" fill="rgba(255,170,80,0.15)"/><path d="M-22 8 L22 2 M-20 2 L20 8" fill="none" stroke="#5a4030" stroke-width="6" stroke-linecap="round"/><path d="M0 -16 Q8 -6 5 3 Q0 8 -5 3 Q-8 -6 0 -16 Z" fill="#f2842e"/></g>'),
    spot('mushroom', 330, 150, 1, 'a mushroom vanished',
      '<g transform="translate(330 162)"><rect x="-3" y="0" width="6" height="11" fill="#f2e3c6"/><path d="M-12 2 A12 9 0 0 1 12 2 Z" fill="#d64545"/><circle cx="-4" cy="-3" r="2" fill="#ffffff"/><circle cx="5" cy="-5" r="1.6" fill="#ffffff"/></g>',
      '<ellipse cx="330" cy="172" rx="12" ry="3.4" fill="#2c6e4a"/>'),
    spot('backpack', 70, 240, 2, 'the backpack changed color',
      '<g transform="translate(70 248)"><rect x="-13" y="-20" width="26" height="32" rx="6" fill="#3f7d4e"/><rect x="-8" y="-7" width="16" height="13" rx="4" fill="#356b42"/><path d="M-13 -20 Q0 -31 13 -20" fill="none" stroke="#356b42" stroke-width="4"/></g>',
      '<g transform="translate(70 248)"><rect x="-13" y="-20" width="26" height="32" rx="6" fill="#7a4fa3"/><rect x="-8" y="-7" width="16" height="13" rx="4" fill="#5e3d80"/><path d="M-13 -20 Q0 -31 13 -20" fill="none" stroke="#5e3d80" stroke-width="4"/></g>'),
    spot('mug', 200, 240, 1, 'the mug changed color',
      '<g transform="translate(200 244)"><rect x="-26" y="8" width="54" height="11" rx="5" fill="#6b4630"/><rect x="6" y="-7" width="13" height="13" rx="3" fill="#d64545"/><path d="M19 -4 q7 3 0 7" fill="none" stroke="#d64545" stroke-width="2.4"/></g>',
      '<g transform="translate(200 244)"><rect x="-26" y="8" width="54" height="11" rx="5" fill="#6b4630"/><rect x="6" y="-7" width="13" height="13" rx="3" fill="#2e6fd8"/><path d="M19 -4 q7 3 0 7" fill="none" stroke="#2e6fd8" stroke-width="2.4"/></g>'),
    spot('fireflies', 330, 240, 3, 'two fireflies left',
      '<circle cx="318" cy="232" r="3" fill="#ffe97a"/><circle cx="334" cy="224" r="2.6" fill="#ffe97a"/><circle cx="342" cy="240" r="2.4" fill="#ffe97a"/><circle cx="326" cy="250" r="2.2" fill="#ffe97a"/>',
      '<circle cx="318" cy="232" r="3" fill="#ffe97a"/><circle cx="334" cy="224" r="2.6" fill="#ffe97a"/>'),
  ],
};

const MARKET = {
  key: 'market',
  title: 'Morning Market',
  tagline: 'Fruit stalls, lanterns and a smug cat.',
  sky: ['#ffe9c4', '#ffd9a0'],
  backdrop: [
    '<rect x="0" y="208" width="400" height="92" fill="#d9c39a"/>',
    '<path d="M0 244 q50 -8 100 0 q50 8 100 0 q50 -8 100 0 q50 8 100 0" fill="none" stroke="#c4a97e" stroke-width="3"/>',
    '<rect x="6" y="82" width="60" height="130" fill="#e8b07d"/>',
    '<rect x="336" y="74" width="60" height="138" fill="#d99a6c"/>',
    '<rect x="16" y="98" width="14" height="18" fill="#7a4a3a"/><rect x="40" y="98" width="14" height="18" fill="#7a4a3a"/>',
    '<rect x="348" y="92" width="14" height="18" fill="#6b4630"/><rect x="372" y="92" width="14" height="18" fill="#6b4630"/>',
    '<path d="M0 26 Q200 70 400 22" fill="none" stroke="#5a4030" stroke-width="2.2"/>',
    '<rect x="52" y="150" width="92" height="56" fill="#a9713f"/><rect x="58" y="116" width="6" height="90" fill="#7a4a3a"/><rect x="132" y="116" width="6" height="90" fill="#7a4a3a"/>',
    '<rect x="154" y="150" width="92" height="56" fill="#a9713f"/><rect x="160" y="116" width="6" height="90" fill="#7a4a3a"/><rect x="234" y="116" width="6" height="90" fill="#7a4a3a"/>',
    '<rect x="256" y="150" width="92" height="56" fill="#a9713f"/><rect x="262" y="116" width="6" height="90" fill="#7a4a3a"/><rect x="336" y="116" width="6" height="90" fill="#7a4a3a"/>',
    '<g><rect x="146" y="108" width="18" height="14" fill="#177e89"/><rect x="164" y="108" width="18" height="14" fill="#f7f3ea"/><rect x="182" y="108" width="18" height="14" fill="#177e89"/><rect x="200" y="108" width="18" height="14" fill="#f7f3ea"/><rect x="218" y="108" width="18" height="14" fill="#177e89"/><rect x="236" y="108" width="18" height="14" fill="#f7f3ea"/></g>',
    '<g><rect x="248" y="108" width="18" height="14" fill="#f2a65a"/><rect x="266" y="108" width="18" height="14" fill="#f7f3ea"/><rect x="284" y="108" width="18" height="14" fill="#f2a65a"/><rect x="302" y="108" width="18" height="14" fill="#f7f3ea"/><rect x="320" y="108" width="18" height="14" fill="#f2a65a"/><rect x="338" y="108" width="18" height="14" fill="#f7f3ea"/></g>',
    '<rect x="60" y="172" width="44" height="18" fill="#b07a45"/><rect x="162" y="172" width="44" height="18" fill="#b07a45"/><rect x="264" y="172" width="44" height="18" fill="#b07a45"/>',
    '<g transform="translate(30 244)"><path d="M-14 -18 L14 -18 L10 18 L-10 18 Z" fill="#8a5a3b"/><path d="M-13 -6 L13 -6 M-12 7 L12 7" fill="none" stroke="#6b4630" stroke-width="3"/></g>',
  ].join(''),
  spots: [
    spot('bunting', 70, 60, 2, 'a bunting flag changed color',
      '<path d="M52 40 L74 45 L62 62 Z" fill="#177e89"/>',
      '<path d="M52 40 L74 45 L62 62 Z" fill="#e4572e"/>'),
    spot('lantern', 200, 60, 1, 'a lantern went out',
      '<g transform="translate(200 62)"><line x1="0" y1="-20" x2="0" y2="-8" stroke="#5a4030" stroke-width="2"/><rect x="-8" y="-8" width="16" height="20" rx="5" fill="#ffd166"/><rect x="-8" y="-8" width="16" height="4" fill="#b5542d"/><rect x="-8" y="8" width="16" height="4" fill="#b5542d"/></g>',
      '<g transform="translate(200 62)"><line x1="0" y1="-20" x2="0" y2="-8" stroke="#5a4030" stroke-width="2"/><rect x="-8" y="-8" width="16" height="20" rx="5" fill="#c9b896"/><rect x="-8" y="-8" width="16" height="4" fill="#b5542d"/><rect x="-8" y="8" width="16" height="4" fill="#b5542d"/></g>'),
    spot('balloon', 330, 60, 1, 'a balloon floated off',
      '<g transform="translate(330 66)"><path d="M0 26 Q-4 8 -10 -2 M0 26 Q2 6 4 -8 M0 26 Q7 8 12 0" fill="none" stroke="#5a4030" stroke-width="1.5"/><ellipse cx="-12" cy="-10" rx="10" ry="13" fill="#e4572e"/><ellipse cx="4" cy="-18" rx="10" ry="13" fill="#177e89"/><ellipse cx="14" cy="-7" rx="9" ry="12" fill="#f2a65a"/></g>',
      '<g transform="translate(330 66)"><path d="M0 26 Q-4 8 -10 -2 M0 26 Q7 8 12 0" fill="none" stroke="#5a4030" stroke-width="1.5"/><ellipse cx="-12" cy="-10" rx="10" ry="13" fill="#e4572e"/><ellipse cx="14" cy="-7" rx="9" ry="12" fill="#f2a65a"/></g>'),
    spot('awning', 70, 150, 1, 'an awning turned green',
      '<g><rect x="44" y="108" width="18" height="14" fill="#e4572e"/><rect x="62" y="108" width="18" height="14" fill="#f7f3ea"/><rect x="80" y="108" width="18" height="14" fill="#e4572e"/><rect x="98" y="108" width="18" height="14" fill="#f7f3ea"/><rect x="116" y="108" width="18" height="14" fill="#e4572e"/><rect x="134" y="108" width="18" height="14" fill="#f7f3ea"/></g>',
      '<g><rect x="44" y="108" width="18" height="14" fill="#2a9d5c"/><rect x="62" y="108" width="18" height="14" fill="#f7f3ea"/><rect x="80" y="108" width="18" height="14" fill="#2a9d5c"/><rect x="98" y="108" width="18" height="14" fill="#f7f3ea"/><rect x="116" y="108" width="18" height="14" fill="#2a9d5c"/><rect x="134" y="108" width="18" height="14" fill="#f7f3ea"/></g>'),
    spot('apple', 200, 150, 1, 'an apple is missing',
      '<circle cx="176" cy="166" r="6" fill="#d64545"/><circle cx="188" cy="164" r="6" fill="#e4572e"/><circle cx="200" cy="166" r="6" fill="#d64545"/><circle cx="182" cy="156" r="5.6" fill="#c93b3b"/><circle cx="194" cy="155" r="5.6" fill="#e4572e"/>',
      '<circle cx="176" cy="166" r="6" fill="#d64545"/><circle cx="188" cy="164" r="6" fill="#e4572e"/><circle cx="182" cy="156" r="5.6" fill="#c93b3b"/><circle cx="194" cy="155" r="5.6" fill="#e4572e"/>'),
    spot('cat', 330, 150, 2, 'the cat lowered its tail',
      '<g transform="translate(320 168)"><rect x="-24" y="14" width="50" height="22" fill="#b07a45"/><ellipse cx="0" cy="6" rx="15" ry="9" fill="#4a4a5a"/><circle cx="12" cy="-2" r="8.6" fill="#4a4a5a"/><path d="M6 -8 L8 -14 L12 -9 Z" fill="#4a4a5a"/><path d="M13 -9 L17 -14 L18 -7 Z" fill="#4a4a5a"/><circle cx="10" cy="-3" r="1.5" fill="#ffd166"/><circle cx="15" cy="-3" r="1.5" fill="#ffd166"/><path d="M-13 8 Q-26 1 -23 -11" fill="none" stroke="#4a4a5a" stroke-width="4.6" stroke-linecap="round"/></g>',
      '<g transform="translate(320 168)"><rect x="-24" y="14" width="50" height="22" fill="#b07a45"/><ellipse cx="0" cy="6" rx="15" ry="9" fill="#4a4a5a"/><circle cx="12" cy="-2" r="8.6" fill="#4a4a5a"/><path d="M6 -8 L8 -14 L12 -9 Z" fill="#4a4a5a"/><path d="M13 -9 L17 -14 L18 -7 Z" fill="#4a4a5a"/><circle cx="10" cy="-3" r="1.5" fill="#ffd166"/><circle cx="15" cy="-3" r="1.5" fill="#ffd166"/><path d="M-13 8 Q-26 12 -28 20" fill="none" stroke="#4a4a5a" stroke-width="4.6" stroke-linecap="round"/></g>'),
    spot('bread', 70, 240, 1, 'a loaf of bread is gone',
      '<g transform="translate(70 242)"><rect x="-24" y="0" width="48" height="18" fill="#b07a45"/><ellipse cx="-12" cy="-3" rx="10" ry="5.8" fill="#e0a458"/><ellipse cx="8" cy="-3" rx="10" ry="5.8" fill="#d99a4a"/><ellipse cx="-2" cy="-11" rx="10" ry="5.8" fill="#e8b06a"/></g>',
      '<g transform="translate(70 242)"><rect x="-24" y="0" width="48" height="18" fill="#b07a45"/><ellipse cx="-12" cy="-3" rx="10" ry="5.8" fill="#e0a458"/><ellipse cx="-2" cy="-11" rx="10" ry="5.8" fill="#e8b06a"/></g>'),
    spot('flower', 200, 240, 3, 'the flowers changed shade',
      '<g transform="translate(200 244)"><path d="M-8 18 L-4 -4 L6 -4 L10 18 Z" fill="#177e89"/><circle cx="-7" cy="-10" r="5.4" fill="#ef7aa5"/><circle cx="2" cy="-14" r="5.8" fill="#f2a65a"/><circle cx="10" cy="-9" r="5" fill="#ef7aa5"/></g>',
      '<g transform="translate(200 244)"><path d="M-8 18 L-4 -4 L6 -4 L10 18 Z" fill="#177e89"/><circle cx="-7" cy="-10" r="5.4" fill="#b388eb"/><circle cx="2" cy="-14" r="5.8" fill="#f2a65a"/><circle cx="10" cy="-9" r="5" fill="#b388eb"/></g>'),
    spot('pigeon', 330, 240, 3, 'a pigeon wandered off',
      '<g transform="translate(330 244)"><ellipse cx="0" cy="0" rx="10" ry="6.8" fill="#8fa3b8"/><circle cx="8" cy="-5" r="4" fill="#7a8ea8"/><path d="M12 -5 l5 1.5 l-5 1.7 Z" fill="#f2a65a"/><path d="M-9 -2 L-17 -5 L-15 2 Z" fill="#7a8ea8"/><line x1="-2" y1="6" x2="-2" y2="10" stroke="#d64545" stroke-width="1.7"/><line x1="3" y1="6" x2="3" y2="10" stroke="#d64545" stroke-width="1.7"/></g>',
      '<ellipse cx="330" cy="252" rx="12" ry="3" fill="#c4a97e"/>'),
  ],
};

const AQUARIUM = {
  key: 'aquarium',
  title: 'Reef Tank',
  tagline: 'Clownfish, a turtle and buried treasure.',
  sky: ['#7fd4e8', '#1d6f8e'],
  backdrop: [
    '<path d="M50 0 L110 0 L76 300 L16 300 Z" fill="rgba(255,255,255,0.10)"/>',
    '<path d="M250 0 L300 0 L276 300 L226 300 Z" fill="rgba(255,255,255,0.08)"/>',
    '<path d="M0 264 Q100 250 200 262 Q300 274 400 260 L400 300 L0 300 Z" fill="#e8d5a8"/>',
    '<circle cx="60" cy="100" r="1.8" fill="rgba(255,255,255,0.6)"/><circle cx="140" cy="50" r="1.6" fill="rgba(255,255,255,0.6)"/>',
    '<circle cx="270" cy="80" r="1.8" fill="rgba(255,255,255,0.6)"/><circle cx="350" cy="120" r="1.6" fill="rgba(255,255,255,0.6)"/>',
    '<path d="M100 276 Q94 236 104 206 Q110 184 104 164" fill="none" stroke="#2a9d5c" stroke-width="6" stroke-linecap="round"/>',
    '<path d="M326 278 Q334 240 324 210 Q318 190 324 172" fill="none" stroke="#35b06a" stroke-width="6" stroke-linecap="round"/>',
    '<ellipse cx="176" cy="286" rx="8" ry="3.4" fill="#d9c39a"/><ellipse cx="252" cy="290" rx="10" ry="3.8" fill="#cbb896"/>',
    '<g transform="translate(88 278)"><path d="M-10 5 Q-12 -6 -16 -11 M-4 5 Q-5 -8 -7 -15 M2 5 Q2 -8 0 -17 M8 5 Q9 -6 13 -12" fill="none" stroke="#ef7aa5" stroke-width="3.8" stroke-linecap="round"/><ellipse cx="2" cy="7" rx="14" ry="4.4" fill="#d95f8e"/></g>',
  ].join(''),
  spots: [
    spot('clownfish', 70, 60, 1, 'a clownfish stripe turned gold',
      '<g transform="translate(70 60)"><path d="M-22 0 L-36 -11 L-36 11 Z" fill="#f2842e"/><ellipse cx="0" cy="0" rx="23" ry="13" fill="#f2842e"/><path d="M-5 -12 Q0 0 -5 12 L2 12 Q7 0 2 -12 Z" fill="#ffffff"/><path d="M10 -11 Q14 0 10 11 L15 10 Q18 0 15 -10 Z" fill="#ffffff"/><circle cx="13" cy="-3" r="2.2" fill="#22304a"/></g>',
      '<g transform="translate(70 60)"><path d="M-22 0 L-36 -11 L-36 11 Z" fill="#f2842e"/><ellipse cx="0" cy="0" rx="23" ry="13" fill="#f2842e"/><path d="M-5 -12 Q0 0 -5 12 L2 12 Q7 0 2 -12 Z" fill="#ffd166"/><path d="M10 -11 Q14 0 10 11 L15 10 Q18 0 15 -10 Z" fill="#ffffff"/><circle cx="13" cy="-3" r="2.2" fill="#22304a"/></g>'),
    spot('bubbles', 200, 60, 1, 'a bubble trail vanished',
      '<circle cx="200" cy="66" r="5.4" fill="rgba(255,255,255,0.35)" stroke="#dff6ff" stroke-width="1.3"/><circle cx="210" cy="52" r="4" fill="rgba(255,255,255,0.35)" stroke="#dff6ff" stroke-width="1.3"/><circle cx="193" cy="44" r="3" fill="rgba(255,255,255,0.35)" stroke="#dff6ff" stroke-width="1.3"/><circle cx="204" cy="34" r="2.3" fill="rgba(255,255,255,0.35)" stroke="#dff6ff" stroke-width="1.3"/>',
      '<circle cx="200" cy="66" r="5.4" fill="rgba(255,255,255,0.35)" stroke="#dff6ff" stroke-width="1.3"/>'),
    spot('school', 330, 60, 3, 'a little fish left the school',
      '<path d="M318 56 l12 -4 v8 Z M330 56 q5 -5 10 0 q-5 5 -10 0" fill="#bfeaf2"/><path d="M298 70 l12 -4 v8 Z M310 70 q5 -5 10 0 q-5 5 -10 0" fill="#bfeaf2"/><path d="M338 72 l12 -4 v8 Z M350 72 q5 -5 10 0 q-5 5 -10 0" fill="#bfeaf2"/>',
      '<path d="M318 56 l12 -4 v8 Z M330 56 q5 -5 10 0 q-5 5 -10 0" fill="#bfeaf2"/><path d="M338 72 l12 -4 v8 Z M350 72 q5 -5 10 0 q-5 5 -10 0" fill="#bfeaf2"/>'),
    spot('seahorse', 70, 150, 1, 'the seahorse turned pink',
      '<g transform="translate(70 152)"><path d="M0 -28 Q13 -24 11 -13 Q9 -5 1 -1 Q11 3 9 13 Q7 23 -3 23 Q-11 23 -9 14 Q-7 8 -1 9" fill="none" stroke="#f2a65a" stroke-width="7.4" stroke-linecap="round"/><path d="M6 -29 L16 -26 L7 -22 Z" fill="#f2a65a"/><circle cx="5" cy="-24" r="1.7" fill="#22304a"/></g>',
      '<g transform="translate(70 152)"><path d="M0 -28 Q13 -24 11 -13 Q9 -5 1 -1 Q11 3 9 13 Q7 23 -3 23 Q-11 23 -9 14 Q-7 8 -1 9" fill="none" stroke="#ef7aa5" stroke-width="7.4" stroke-linecap="round"/><path d="M6 -29 L16 -26 L7 -22 Z" fill="#ef7aa5"/><circle cx="5" cy="-24" r="1.7" fill="#22304a"/></g>'),
    spot('turtle', 200, 150, 2, 'the turtle paddled',
      '<g transform="translate(200 152)"><ellipse cx="0" cy="0" rx="33" ry="21" fill="#3f7d4e"/><path d="M-24 -10 Q0 -19 24 -10 M-29 3 Q0 -6 29 3 M-11 -16 L-8 13 M11 -16 L8 13" fill="none" stroke="#2c5c38" stroke-width="2.6"/><circle cx="38" cy="-5" r="9" fill="#57a06a"/><circle cx="40" cy="-7" r="1.7" fill="#22304a"/><path d="M18 16 Q30 24 25 33 Q15 28 13 19 Z" fill="#57a06a"/><path d="M-21 16 Q-31 22 -27 30 Q-19 26 -16 18 Z" fill="#57a06a"/></g>',
      '<g transform="translate(200 152)"><ellipse cx="0" cy="0" rx="33" ry="21" fill="#3f7d4e"/><path d="M-24 -10 Q0 -19 24 -10 M-29 3 Q0 -6 29 3 M-11 -16 L-8 13 M11 -16 L8 13" fill="none" stroke="#2c5c38" stroke-width="2.6"/><circle cx="38" cy="-5" r="9" fill="#57a06a"/><circle cx="40" cy="-7" r="1.7" fill="#22304a"/><path d="M18 16 Q34 18 34 28 Q22 30 15 22 Z" fill="#57a06a"/><path d="M-21 16 Q-31 22 -27 30 Q-19 26 -16 18 Z" fill="#57a06a"/></g>'),
    spot('coral', 330, 150, 2, 'the coral changed color',
      '<g transform="translate(330 176)"><path d="M0 0 Q-3 -28 -13 -42 M0 0 Q2 -32 10 -48 M0 0 Q-10 -18 -22 -24 M10 -48 Q16 -59 24 -62" fill="none" stroke="#ef7aa5" stroke-width="7.4" stroke-linecap="round"/><circle cx="24" cy="-62" r="4" fill="#f2a65a"/></g>',
      '<g transform="translate(330 176)"><path d="M0 0 Q-3 -28 -13 -42 M0 0 Q2 -32 10 -48 M0 0 Q-10 -18 -22 -24 M10 -48 Q16 -59 24 -62" fill="none" stroke="#b388eb" stroke-width="7.4" stroke-linecap="round"/><circle cx="24" cy="-62" r="4" fill="#f2a65a"/></g>'),
    spot('chest', 70, 240, 1, 'the treasure chest closed',
      '<g transform="translate(70 252)"><rect x="-25" y="-12" width="50" height="24" fill="#8a5a3b"/><path d="M-25 -12 Q0 -27 25 -12 L25 -7 L-25 -7 Z" fill="#a9713f"/><rect x="-3" y="-14" width="7" height="10" fill="#ffd166"/><circle cx="-11" cy="-16" r="3.4" fill="#ffd166"/><circle cx="6" cy="-18" r="3.8" fill="#ffd166"/></g>',
      '<g transform="translate(70 252)"><rect x="-25" y="-12" width="50" height="24" fill="#8a5a3b"/><path d="M-25 -12 Q0 -19 25 -12 L25 -7 L-25 -7 Z" fill="#a9713f"/><rect x="-3" y="-14" width="7" height="10" fill="#ffd166"/></g>'),
    spot('starfish', 200, 240, 1, 'the starfish wandered off',
      '<g transform="translate(200 244)"><path d="M0 -13 L3.4 -4 L13 -4 L5 2.4 L8.4 11.4 L0 5.8 L-8.4 11.4 L-5 2.4 L-13 -4 L-3.4 -4 Z" fill="#f2842e"/><circle cx="0" cy="0" r="1.7" fill="#c96a2e"/></g>',
      '<ellipse cx="200" cy="252" rx="12" ry="3.2" fill="#d9c39a"/>'),
    spot('pearl', 330, 240, 3, 'the pearl is gone',
      '<g transform="translate(330 248)"><path d="M-15 5 A15 10 0 0 1 15 5 Z" fill="#f2c4ce"/><circle cx="0" cy="2" r="4.2" fill="#ffffff"/><path d="M-15 5 L15 5" fill="none" stroke="#d99aa8" stroke-width="2.6"/></g>',
      '<g transform="translate(330 248)"><path d="M-15 5 A15 10 0 0 1 15 5 Z" fill="#f2c4ce"/><path d="M-15 5 L15 5" fill="none" stroke="#d99aa8" stroke-width="2.6"/></g>'),
  ],
};

export const SCENE_LIST = [HARBOR, FOREST, MARKET, AQUARIUM];

export function sceneByKey(key) {
  return SCENE_LIST.find((scene) => scene.key === key) || SCENE_LIST[0];
}

export function activeSpots(scene, difficultyKey) {
  const difficulty = DIFFICULTIES[difficultyKey] || DIFFICULTIES.medium;
  return scene.spots.filter((entry) => entry.rank <= difficulty.maxRank);
}
