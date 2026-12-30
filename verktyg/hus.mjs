// Ritar huset. Kör: node verktyg/hus.mjs
// Skriver in SVG:n i public/index.html (mellan HUS-markörerna) och sparar varje
// rum som en egen bild i public/bilder/. Ändra ritningen här, inte i HTML-filen.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ROOT = new URL('../public/', import.meta.url);
const C = {
  ink: '#0f2b33', brick: '#9c3b2e', brickD: '#7f2d25', mortar: '#b9604f', slab: '#e6ebe8', slabD: '#b9c6c4',
  sun: '#ffc62e', pine: '#1f6a56', pineL: '#57a383', sky: '#7cc0dd', blue: '#2b5f9e', pink: '#ee9fb0', rose: '#d4506a',
  lilac: '#a892d0', wood: '#c98b4e', woodD: '#96602f', white: '#ffffff', grey: '#8fa3a6', steel: '#cfdadb', dark: '#1d3d45',
};
const r = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o ? ' ' + o : ''}/>`;
const c = (x, y, q, f, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"${o ? ' ' + o : ''}/>`;
const p = (d, f, o = '') => `<path d="${d}" fill="${f}"${o ? ' ' + o : ''}/>`;
const l = (d, s, w, o = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o ? ' ' + o : ''}/>`;
const g = (x, y, s, o = '') => `<g transform="translate(${x} ${y})"${o ? ' ' + o : ''}>${s}</g>`;

// ---- Människor. Origo = mitt mellan fötterna. ----
const SK = ['#f0c3a0', '#8d5a3c', '#e3a983', '#c98a63'];
function head(x, y, skin, hair, style = 'short') {
  const h = { short: p(`M${x - 7} ${y}a7 7.5 0 0 1 14 0l-1.5 -2.5h-9z`, hair),
    bun: c(x + 5, y - 7, 3.6, hair) + p(`M${x - 7} ${y + 1}a7 8 0 0 1 14 0l-3 -3h-6z`, hair),
    long: p(`M${x - 7.5} ${y + 8}v-9a7.5 7.5 0 0 1 15 0v9h-3.5v-9h-8v9z`, hair),
    bald: p(`M${x - 6.6} ${y + 1}a7 7 0 0 1 2 -5v5z`, hair) }[style];
  return r(x - 2, y + 4, 4, 5, skin) + c(x, y, 6.4, skin) + h;
}
function stand({ skin = SK[0], hair = C.ink, style, top = C.blue, legs = C.dark, arms = 'M-8 -40L-11 -25M8 -40L11 -25' }) {
  return r(-6.5, -25, 5.5, 23, legs) + r(1, -25, 5.5, 23, legs) + r(-8, -3, 7.5, 3, C.ink, 'rx="1.5"') + r(0.5, -3, 7.5, 3, C.ink, 'rx="1.5"')
    + l(arms, top, 5) + p('M-9 -22v-16a6 6 0 0 1 6 -6h6a6 6 0 0 1 6 6v16z', top) + head(0, -52, skin, hair, style);
}
function sit({ skin = SK[0], hair = C.ink, style, top = C.blue, legs = C.dark, arms = 'M-6 -30L4 -22L12 -23' }) {
  return p('M-8 -17h22a3 3 0 0 1 3 3v12h-6v-9h-19z', legs) + r(10, -3, 10, 3, C.ink, 'rx="1.5"')
    + p('M-9 -13v-19a6 6 0 0 1 6 -6h4a6 6 0 0 1 6 6v19z', top) + l(arms, top, 5) + head(-1, -46, skin, hair, style);
}
// ---- Möbler ----
const plant = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` + l('M0 -10C-1 -22 -8 -26 -13 -27M0 -10C0 -26 2 -32 5 -38M0 -10C2 -20 9 -22 14 -22', C.pine, 2)
  + p('M-13 -27q-7 -5 -8 2q4 5 8 -2zM5 -38q-6 -8 -8 1q1 7 8 -1zM5 -38q8 -5 7 3q-3 5 -7 -3zM14 -22q6 -6 8 1q-3 6 -8 -1zM-8 -24q0 -9 6 -6q2 6 -6 6z', C.pineL) + p('M-7 -11h14l-2 11h-10z', C.rose) + '</g>';
const win = (x, y, w = 46, h = 46) => r(x - 3, y - 3, w + 6, h + 6, C.white) + r(x, y, w, h, 'var(--glas,#a9d8ea)') + p(`M${x + 6} ${y + h}L${x + w * 0.55} ${y}h9L${x + 18} ${y + h}z`, '#fff', 'opacity=".28"') + r(x + w / 2 - 1.2, y, 2.4, h, C.white);
const lamp = (x, len, f) => l(`M${x} 0v${len}`, C.ink, 1.2) + p(`M${x - 11} ${len + 10}q0 -11 11 -11t11 11z`, f) + c(x, len + 11, 3, '#fff3c0');
const frame = (x, y, w, h, a, b) => r(x, y, w, h, C.white) + r(x + 2.5, y + 2.5, w - 5, h - 5, a) + p(`M${x + 2.5} ${y + h - 2.5}l${(w - 5) * 0.4} -${(h - 5) * 0.55}l${(w - 5) * 0.25} ${(h - 5) * 0.25}l${(w - 5) * 0.35} -${(h - 5) * 0.4}v${(h - 5) * 0.7}z`, b);
const glow = (x) => `<ellipse class="sken" cx="${x}" cy="40" rx="120" ry="78" fill="url(#sken)"/>`;
const floor = (f, w = 260) => r(0, 92, w, 8, f);
const FL = 100; // golvlinje i möblerna: y=93

const rooms = {
  renovering: () => r(0, 0, 260, 100, '#f3c9d1') + p('M0 0h150q-8 12 4 22t-6 26q-10 14 6 24t-10 28h-144z', C.pineL) + floor(C.wood)
    + win(18, 20, 40, 44) + lamp(120, 12, C.white)
    + p('M60 93h112l-6 -3h-100z', C.white, 'opacity=".8"') + l('M106 93L122 32M150 93L134 32M112 72h32M116 56h24M119 43h18', C.woodD, 3)
    + g(178, 93, stand({ skin: SK[1], hair: '#26150e', style: 'bun', top: C.sun, legs: C.blue, arms: 'M8 -40L11 -26M-8 -40L-20 -52' }))
    + l('M158 41L150 30', C.ink, 2.4) + r(139, 22, 17, 8, C.pine, 'rx="3" transform="rotate(-38 147 26)"')
    + r(207, 78, 17, 15, C.steel, 'rx="1.5"') + r(207, 78, 17, 4, C.pineL) + l('M208 78q7.500 -13 15 0', C.grey, 1.4)
    + r(230, 83, 14, 10, C.steel, 'rx="1.5"') + r(230, 83, 14, 3, C.rose),
  kopare: () => r(0, 0, 260, 100, '#bfe0d2') + floor(C.woodD) + win(24, 18, 48, 50) + win(84, 18, 48, 50) + lamp(170, 10, C.rose)
    + g(158, 93, stand({ skin: SK[2], hair: '#5a2f1a', style: 'long', top: C.rose, legs: C.ink, arms: 'M-8 -40L-13 -26M8 -40L20 -46' }))
    + g(196, 93, stand({ skin: SK[3], hair: C.ink, top: C.blue, legs: '#54646b', arms: 'M-8 -40L-14 -45M8 -40L10 -25' }))
    + c(180, 45, 3, 'none', `stroke="${C.sun}" stroke-width="2"`) + l('M180 48v7M180 53h3', C.sun, 2)
    + r(24, 66, 36, 27, C.wood) + r(24, 66, 36, 6, '#dda669') + r(38, 66, 8, 12, '#efd3ad') + r(66, 75, 28, 18, '#d79a5c') + r(66, 75, 28, 5, '#e5b27b') + r(32, 48, 26, 18, '#dda669') + r(41, 48, 7, 8, '#efd3ad') + plant(228, 93),
  ordningsregler: () => r(0, 0, 260, 100, '#33548c') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => c(16 + i * 30, 12 + (i % 2) * 9, 1.4, '#a9c4ec')).join('') + floor(C.woodD)
    + win(178, 18, 50, 46) + r(170, 13, 15, 60, C.lilac) + r(222, 13, 15, 60, C.lilac)
    + r(20, 48, 8, 45, C.woodD, 'rx="3"') + r(24, 74, 126, 14, C.wood) + r(28, 88, 5, 5, C.woodD) + r(141, 88, 5, 5, C.woodD) + r(28, 62, 34, 14, C.white, 'rx="6"')
    + g(50, 60, `<g transform="rotate(-78)">${head(0, 0, SK[0], '#d8dfe0', 'bald')}</g>`)
    + p('M56 76q4 -16 22 -15q24 -8 46 1q22 -1 26 14v8h-94z', C.pink) + p('M56 76q4 -16 22 -15l-5 23h-17z', C.white)
    + '<g class="zzz">' + l('M66 44h7l-7 8h7', '#dfeaff', 2) + l('M80 31h9l-9 10h9', '#dfeaff', 2.200) + '</g>'
    + r(156, 72, 20, 21, C.woodD) + r(156, 72, 20, 4, C.wood) + c(166, 64, 7, C.white) + l('M166 64v-4M166 64h3', C.ink, 1.4),
  musik: () => r(0, 0, 260, 100, C.sun) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => r(i * 20, 0, 9, 92, '#f7b51a')).join('') + floor(C.wood)
    + win(24, 18, 50, 48) + lamp(130, 12, C.pine)
    + r(142, 46, 74, 47, C.ink, 'rx="2"') + r(136, 62, 14, 5, C.white) + r(136, 67, 14, 4, C.ink) + r(154, 52, 50, 3, '#31545e') + r(148, 80, 4, 13, C.ink)
    + r(112, 78, 20, 4, C.rose, 'rx="2"') + r(120, 82, 4, 11, C.ink) + g(121, 93, sit({ skin: SK[1], hair: '#1a0f0a', style: 'long', top: C.white, legs: C.rose, arms: 'M-3 -30L6 -23L19 -28' }))
    + frame(160, 14, 26, 24, C.sky, C.pine) + frame(192, 20, 18, 18, C.pink, C.rose) + plant(236, 93, 1.15) + plant(40, 93, 0.8),
  felanmalan: () => r(0, 0, 260, 100, '#9ed3d9') + r(0, 34, 260, 30, C.white) + l('M0 44h260M0 54h260' + Array.from({ length: 20 }, (_, i) => `M${8 + i * 13} 34v30`).join(''), '#c9dfe1', 0.8) + floor('#3b5a62')
    + r(18, 26, 42, 67, C.white, 'rx="3"') + l('M18 50h42', C.steel, 1.5) + l('M54 36v8M54 56v14', C.grey, 2.2)
    + r(66, 64, 128, 29, C.pine) + r(64, 60, 132, 5, C.woodD) + l('M98 65v28M130 65v28M162 65v28', '#155040', 1.4) + r(100, 65, 28, 28, C.ink)
    + l('M106 60v-10q0 -8 9 -8t9 7v2', C.grey, 3.4) + l('M114 66v12h8v6', C.steel, 4.5) + `<g class="dropp">${p('M122 80q-3 5 0 6.500q3 -1.500 0 -6.500z', C.sky)}</g>` + r(114, 86, 16, 7, C.rose, 'rx="1"')
    + r(70, 8, 34, 22, C.pine, 'rx="1.5"') + r(108, 8, 34, 22, C.pine, 'rx="1.5"') + r(146, 8, 34, 22, C.pine, 'rx="1.5"')
    + g(212, 93, stand({ skin: SK[3], hair: '#6d7f84', style: 'bald', top: C.rose, legs: C.blue, arms: 'M8 -40L15 -47L8 -53M-8 -40L-18 -34' })) + r(217.5, 40, 3.500, 8, C.ink, 'rx="1"')
    + p('M100 93q15 -3.500 48 0z', C.sky) + lamp(226, 8, C.sun),
  lasning: () => r(0, 0, 260, 100, '#d4506a') + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => c(14 + i * 24, 14 + (i % 2) * 24, 4.500, '#e0708a') + c(14 + i * 24, 62 + (i % 2) * 18, 4.500, '#e0708a')).join('') + floor(C.wood)
    + r(16, 12, 66, 81, C.woodD) + [18, 38, 58, 77].map((y, k) => r(20, y - 3, 58, 17, '#5f3b1c') + Array.from({ length: 9 }, (_, i) => r(21 + i * 6.2, y - 1 + ((i * 7 + k * 3) % 5), 5, 15 - ((i * 7 + k * 3) % 5), [C.sun, C.sky, C.white, C.pineL, C.pink, C.blue][(i * 5 + k) % 6])).join('')).join('')
    + win(184, 18, 48, 46) + p('M112 93v-34a9 9 0 0 1 18 0v14h26a7 7 0 0 1 7 7v13z', C.pine)
    + g(137, 90, sit({ skin: SK[0], hair: '#e8ecec', style: 'bun', top: C.lilac, legs: C.ink, arms: 'M-6 -30L4 -22L13 -28' })) + p('M145 60l9 -3l9 3v11l-9 -3l-9 3z', C.white) + l('M154 57v11', C.steel, 1)
    + l('M178 93v-50', C.ink, 2) + p('M167 45l5 -15h12l5 15z', C.sun)
    + p('M198 93q-5 -14 6 -17l1 -9l5 4h5l5 -4v11q-1 5 -5 6l4 9z', C.ink) + l('M197 91q-11 0 -9 -11', C.ink, 3) + c(211, 74, 1, C.sun) + c(216, 74, 1, C.sun),
  styrelsen: () => r(0, 0, 260, 100, '#3f7d6a') + r(0, 62, 260, 30, '#2f6455') + floor(C.wood) + lamp(94, 14, C.sun) + lamp(166, 14, C.sun)
    + r(108, 18, 48, 30, C.white) + l('M114 42l9 -8l8 4l16 -14', C.rose, 2.4) + l('M114 24h12M114 29h8', C.grey, 1.600)
    + g(56, 93, sit({ skin: SK[0], hair: '#7a2f16', style: 'long', top: C.blue, legs: C.ink })) + r(44, 78, 16, 4, C.ink) + l('M46 82v11M58 82v11M43 80v-22', C.ink, 2.200)
    + `<g transform="translate(206 93) scale(-1 1)">${sit({ skin: SK[1], hair: '#1a0f0a', top: C.pink, legs: C.ink }) + r(-12, -15, 16, 4, C.ink) + l('M-10 -11v11M2 -11v11M-13 -13v-22', C.ink, 2.200)}</g>`
    + g(108, 86, stand({ skin: SK[2], hair: C.ink, style: 'bun', top: C.sun, arms: 'M-8 -40L-9 -28M8 -40L9 -28' })) + g(152, 86, stand({ skin: SK[0], hair: '#dfe5e5', style: 'bald', top: C.rose, arms: 'M-8 -40L-9 -28M8 -40L9 -28' }))
    + r(72, 63, 118, 5, C.woodD, 'rx="1"') + r(84, 68, 5, 25, C.woodD) + r(173, 68, 5, 25, C.woodD) + r(90, 60, 16, 3, C.white) + r(150, 60, 16, 3, C.white) + r(126, 51, 9, 12, C.steel, 'rx="2"') + l('M135 54q5 1 0 6', C.steel, 1.600) + plant(236, 93, 1.100) + r(4, 40, 22, 53, C.woodD) + r(6, 44, 18, 22, '#b27640') + r(6, 69, 18, 22, '#b27640'),
  kontakt: () => r(0, 0, 260, 100, '#e7a13a') + r(0, 62, 260, 30, '#cf8420') + floor('#54646b') + lamp(200, 8, C.white)
    + r(22, 24, 134, 56, C.ink, 'rx="2"') + Array.from({ length: 24 }, (_, i) => { const x = 26 + (i % 8) * 16, y = 28 + Math.floor(i / 8) * 17; return r(x, y, 14, 15, i === 13 ? C.sun : C.steel) + r(x + 3, y + 3, 8, 1.800, C.ink) + c(x + 11, y + 11, 1, C.ink); }).join('')
    + p('M107 40l14 -7l4 9l-14 7z', C.white) + l('M107 40l9 1l5 -8', C.grey, 0.900)
    + g(178, 93, stand({ skin: SK[2], hair: '#c3872f', style: 'long', top: C.blue, legs: C.ink, arms: 'M8 -40L11 -26M-8 -40L-22 -44L-50 -50' }))
    + r(212, 60, 32, 33, C.pine, 'rx="2"') + r(217, 66, 22, 3, C.ink) + p('M222 82h12M228 78v0', 'none') + r(218, 74, 20, 11, C.white),
  tvattstuga: () => r(0, 0, 260, 100, '#5bb0c6') + r(0, 40, 260, 52, '#8fd0dd') + l('M0 57h260M0 74h260' + Array.from({ length: 15 }, (_, i) => `M${8 + i * 18} 40v52`).join(''), '#7cc3d2', 0.9) + floor('#3b5a62')
    + l('M196 20h58', C.white, 1.400) + p('M200 20h16l3 8l-4 2v14h-14v-14l-4 -2z', C.rose) + r(224, 20, 11, 25, C.sun) + r(238, 20, 11, 19, C.white)
    + [18, 62, 106].map((x, i) => r(x, 47, 38, 46, C.white, 'rx="2.500"') + r(x, 47, 38, 9, C.steel) + c(x + 31, 51.500, 2, C.rose) + r(x + 4, 50, 11, 3, C.ink) + c(x + 19, 74, 13.500, C.grey) + c(x + 19, 74, 11, '#17404b')
      + `<g class="trumma" style="transform-origin:${x + 19}px 74px;animation-delay:-${i * 0.7}s">` + p(`M${x + 10} 76q5 -9 10 -2t8 -4q1 11 -9 13q-7 0 -9 -7z`, [C.rose, C.sun, C.lilac][i]) + p(`M${x + 12} 71q6 -6 11 -2l-6 5z`, C.white) + '</g>').join('')
    + g(166, 93, stand({ skin: SK[3], hair: C.ink, style: 'bun', top: C.white, legs: C.pine, arms: 'M-8 -40L-9 -28M8 -40L21 -31' }))
    + p('M180 62h30l-4 16h-22z', C.lilac) + p('M184 62q4 -8 10 -3q7 -6 11 3z', C.white) + r(182, 78, 28, 3, C.ink) + l('M186 81v12M206 81v12', C.ink, 2) + lamp(150, 5, C.white),
  dokument: () => r(0, 0, 260, 100, '#7a6bb0') + r(0, 66, 260, 26, '#6657a0') + floor('#3b5a62') + lamp(128, 8, C.sun)
    + [20, 54, 170, 204].map((x, i) => r(x, 34, 31, 59, [C.pineL, C.sky, C.pink, C.pineL][i], 'rx="1.500"') + [38, 52, 66, 80].map((y) => r(x + 3, y, 25, 11, '#ffffff', 'opacity=".38"') + r(x + 11, y + 4, 9, 2.200, C.ink)).join('')).join('')
    + p('M172 34v-12h9v12zM182 34v-15h8v15zM191 34v-11h7v11z', C.rose) + p('M206 34v-13h8v13zM215 34v-10h10v10z', C.sun) + p('M24 34v-9h22v9z', C.wood)
    + r(98, 52, 60, 41, C.ink, 'rx="3"') + r(102, 56, 52, 33, C.dark, 'rx="2"') + c(128, 72, 10, C.sun) + p('M122.500 71h11v8h-11z', C.ink) + l('M124.500 71v-3a3.500 3.500 0 0 1 7 0v3', C.ink, 1.800),
};
const lobby = (x = 0) => r(x, 0, 130 - x, 100, '#c7dfe8') + r(x, 92, 130 - x, 8, '#54646b')
  + r(58, 34, 66, 38, C.woodD) + r(61, 37, 60, 32, '#d8a468') + r(64, 40, 17, 22, C.white) + r(84, 39, 15, 12, C.sun) + r(84, 54, 15, 12, C.pink) + r(102, 41, 16, 20, C.white) + l('M67 46h11M67 50h11M67 54h7M105 46h10M105 50h10M105 54h6', C.grey, 1.200)
  + [72.500, 91.500, 91.500, 110].map((x, i) => c(x, [41, 40, 55, 42][i], 1.300, C.rose)).join('');

// ---- Huset på plats ----
const X = { L: 640, M: 912, R: 1054, F: 1326 }, Y = { 3: 290, 2: 402, 1: 514, 0: 626, K: 748 };
const HOT = [ // id, namn, länk, kolumn, våning, bredd, tänt (timmar)
  ['renovering', 'Renovering', '/boende/renovering', 'L', 3, 260, '7-9 15-21'],
  ['kopare', 'Köpare & mäklare', '/kopare', 'R', 3, 260, '15-20'],
  ['ordningsregler', 'Ordningsregler', '/boende/ordningsregler', 'L', 2, 260, '7-8 17-22'],
  ['felanmalan', 'Felanmälan', '/boende/felanmalan', 'L', 1, 260, '6-23.5'],
  ['styrelsen', 'Styrelsen', '/styrelsen', 'L', 0, 260, '16-22'],
  ['nyheter', 'Nyheter', '/nyheter', 'M', 0, 130, '0-24'],
  ['kontakt', 'Kontakt', '/kontakt', 'R', 0, 260, '0-24'],
  ['tvattstuga', 'Tvättstuga', '/boende/tvattstuga', 'L', 'K', 260, '7-22'],
  ['dokument', 'Dokument', '/boende/dokument/', 'R', 'K', 260, '16-19'],
];
const esc = (s) => s.replace(/&/g, '&amp;');
const LABW = { renovering: 98, kopare: 143, ordningsregler: 122, felanmalan: 97, styrelsen: 84, nyheter: 72, kontakt: 75, tvattstuga: 92, dokument: 91, om: 128 };
const label = (id, name) => `<g class="skylt"${id === 'nyheter' ? ' data-hoger="1"' : ''}><rect x="6" y="6" width="${LABW[id]}" height="23" rx="3"/><text x="${6 + LABW[id] / 2}" y="22.500" text-anchor="middle">${esc(name)}</text></g>`;
const cell = (art, w, on) => `<g clip-path="url(#rum${w})">${art}${w === 130 ? '' : glow(w / 2)}<rect class="morker" data-on="${on}" width="${w}" height="100"/></g>`;

const defs = `<defs>
<pattern id="tegel" width="24" height="12" patternUnits="userSpaceOnUse"><rect width="24" height="12" fill="${C.mortar}"/><path d="M0 0h11v5H0zM12 0h11v5H12zM-6 6h11v5H-6zM6 6h11v5H6zM18 6h11v5H18z" fill="${C.brick}"/><path d="M12 0h11v5H12z" fill="#a84636"/><path d="M6 6h11v5H6z" fill="#8f3429"/></pattern>
<radialGradient id="sken"><stop offset="0" stop-color="#ffe08a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<clipPath id="rum260"><rect width="260" height="100"/></clipPath><clipPath id="rum130"><rect width="130" height="100"/></clipPath>
</defs>`;

const fasadWin = (x, y, w = 44, star = true, on = '6-8 16-23') => r(x - 4, y - 4, w + 8, 58, C.white) + r(x, y, w, 50, '#24525f') + `<rect class="fonsterljus" data-on="${on}" x="${x}" y="${y}" width="${w}" height="50"/>`
  + p(`M${x} ${y}h10q2 26 -10 40zM${x + w} ${y}h-10q-2 26 10 40z`, C.white, 'opacity=".75"')
  + (star ? `<g class="advent" transform="translate(${x + w / 2} ${y + 21})"><path d="M0 -13L3 -4L12 -6L5 1L11 9L2 6L0 14L-2 6L-11 9L-5 1L-12 -6L-3 -4Z" fill="#ff7a3d"/><circle r="4" fill="#ffe08a"/></g>` : '')
  + r(x + w / 2 - 1.200, y, 2.400, 50, C.white) + r(x - 7, y + 54, w + 14, 4, C.steel);
const balk = (y) => r(1500, y + 88, 56, 6, C.slabD) + r(1500, y + 56, 54, 32, C.sun) + l(`M1500 ${y + 56}h55` + [0, 1, 2, 3, 4].map((i) => `M${1506 + i * 11} ${y + 57}v31`).join(''), '#c98f00', 2);

const fasad = `<g class="fasad"><rect x="1326" y="278" width="186" height="457" fill="url(#tegel)"/><rect class="natt" x="1326" y="278" width="186" height="457"/>`
  + [3, 2, 1, 0].map((v, i) => fasadWin(1346, Y[v] + 28, 44, i % 2 === 0, ['6-8 16-22', '15-24', '7-9 17-23', '16-21'][i]) + fasadWin(1430, Y[v] + 28, 44, i % 2 === 1, ['16-23', '6-8 18-21', '17-24', '6-9 16-22'][i])).join('')
  + balk(Y[3]) + balk(Y[2]) + balk(Y[1]) + g(1530, Y[2] + 88, plant(0, 0, 0.900)) + '</g>';

const trapp = [3, 2, 1].map((v) => g(X.M, Y[v], r(0, 0, 130, 100, '#dbe8ea') + floor(C.slabD, 130) + win(84, 12, 28, 34)
  + p('M54 92' + Array.from({ length: 8 }, (_, i) => `v5.500h9.500`).join('') + '', 'none')
  + p('M52 100L52 92' + Array.from({ length: 8 }, () => 'h9.500v0').join(''), 'none')
  + l('M56 92' + Array.from({ length: 7 }, () => 'v-6h9').join(''), C.grey, 5, 'style="stroke-linejoin:miter"') + l('M56 70L119 28', C.woodD, 2.600) + `<rect class="morker" data-on="0-24" width="130" height="100"/>`)).join('');

const hiss = `<g>` + r(916, 290, 40, 558, '#16343d') + l('M936 290v540', '#5e7b83', 1.200) + [3, 2, 1, 0, 'K'].map((v) => r(912, Y[v] + 100, 48, 5, C.slabD)).join('')
  + `<g id="hiss"><rect x="918" y="0" width="36" height="66" rx="2" fill="${C.sun}"/><rect x="922" y="5" width="28" height="56" fill="#fff3c9"/><path d="M936 5v56" stroke="${C.sun}" stroke-width="2"/>${g(936, 61, `<g transform="scale(.84)">${stand({ skin: SK[0], hair: '#a3541f', top: C.pine, legs: C.ink })}</g>`)}</g></g>`;

const tak = p('M614 280L700 212H1440L1526 280z', '#33474f') + p('M614 280L700 212H1440L1452 221H706L632 280z', '#465e67')
  + r(760, 176, 34, 40, 'url(#tegel)') + r(756, 171, 42, 7, C.slabD) + r(1340, 182, 34, 34, 'url(#tegel)') + r(1336, 177, 42, 7, C.slabD)
  + '<path class="natt" d="M614 280L700 212H1440L1526 280z"/>'
  + [880, 1060, 1210].map((x) => p(`M${x} 262v-30l27 -16l27 16v30z`, '#28393f') + r(x + 9, 236, 36, 22, '#24525f') + `<rect class="fonsterljus" data-on="${x === 1060 ? '17-24' : '6-8 16-21'}" x="${x + 9}" y="236" width="36" height="22"/>` + r(x + 26, 236, 2, 22, C.white)).join('')
  + r(608, 276, 924, 8, C.slab) + `<g class="rok">${c(776, 158, 7, '#fff', 'opacity=".55"') + c(784, 142, 10, '#fff', 'opacity=".4"') + c(796, 122, 13, '#fff', 'opacity=".25"')}</g>`;
const sno = `<g class="sno">` + p('M668 237L700 210H1440L1472 237Q1450 246 1424 233Q1370 224 1320 232Q1290 238 1262 230L1237 215L1206 232Q1150 224 1112 233L1087 215L1056 232Q990 224 932 233L907 215L878 231Q800 225 760 234Q710 228 700 240Q684 247 668 237z', '#fff') + p('M608 277Q700 270 800 274T1000 273T1240 274T1532 277V280H608z', '#fff') + r(755, 166, 44, 7, '#fff', 'rx="3.500"') + r(1335, 172, 44, 7, '#fff', 'rx="3.500"')
  + p('M-2000 737Q-600 722 200 733L620 730V741H-2000zM1520 731Q1800 722 2400 735T4600 737V742H1520z', '#fff') + '</g>';

const trad = (x, s) => `<g transform="translate(${x} 735) scale(${s})">` + r(-4, -40, 8, 42, C.woodD) + p('M0 -170L34 -112H20L46 -70H27L54 -28H-54L-27 -70H-46L-20 -112H-34z', '#1d5a4b') + p('M0 -170L34 -112H20L46 -70H27L54 -28H0z', '#17493d') + `<g class="sno">${p('M0 -172L22 -130Q8 -138 0 -132Q-10 -138 -22 -130zM20 -112L46 -70Q30 -80 20 -74Q0 -84 -20 -74Q-32 -80 -46 -70L-20 -112Q0 -100 20 -112z', '#fff')}</g></g>`;

const mark = r(-2000, 735, 6600, 1200, 'var(--jord)') + r(-2000, 735, 6600, 9, 'var(--gras)')
  + [[80, 800, 26], [260, 850, 16], [420, 790, 12], [560, 860, 22], [1570, 810, 18], [1700, 860, 26], [-160, 830, 20], [1900, 800, 14]].map(([x, y, q]) => `<ellipse cx="${x}" cy="${y}" rx="${q * 1.500}" ry="${q * 0.800}" fill="#4d3440"/>`).join('');

const stomme = r(628, 278, 698, 457, C.slab) + r(620, 735, 718, 126, C.slabD) + r(628, 278, 12, 457, 'url(#tegel)');
const deko = [['musik', 2, '9-10 16-21.5'], ['lasning', 1, '7-9 15-23']].map(([n, v, on]) => g(X.R, Y[v], cell(rooms[n](), 260, on))).join('') + g(X.M, Y.K, r(0, 0, 130, 100, '#54727a') + floor('#3b5a62', 130) + r(60, 30, 50, 62, C.dark) + c(102, 62, 2, C.sun) + `<rect class="morker" data-on="6-23" width="130" height="100"/>`);
const hot = HOT.map(([id, name, href, k, v, w, on]) => `<a class="rum" data-rum="${id}" href="${href}" aria-label="${esc(name)}" transform="translate(${X[k]} ${Y[v]})">${cell((rooms[id] ? rooms[id]() : lobby(48)), w, on)}<rect class="ram" x="2" y="2" width="${w - 4}" height="96" rx="1"/>${label(id, name)}</a>`);
const lob = hot.splice(5, 1)[0];
const om = `<a class="rum" data-rum="om" href="/om" aria-label="Om föreningen">${fasad}<rect class="ram" x="1329" y="281" width="180" height="452" rx="1"/><g transform="translate(1346 288)">${label('om', 'Om föreningen').replace('y="6"', 'y="-4"').replace('y="22.500"', 'y="12.500"')}</g></a>`;

// Fasaden som dras undan när sidan öppnas
const front = `<g id="front"><rect x="628" y="278" width="698" height="457" fill="url(#tegel)"/>` + [3, 2, 1, 0].map((v) => [660, 744, 828, 934, 1080, 1164, 1248].map((x, i) => v === 0 && i === 3 ? r(934, 640, 60, 95, C.pine) + r(942, 650, 44, 40, '#ffe08a') : fasadWin(x, Y[v] + 28, 44, false)).join('')).join('') + '</g>';

const scene = [mark, trad(585, 0.95), trad(1590, 0.8), trad(1680, 1.15), trad(1850, 0.9), tak, stomme, deko, trapp, hiss, lob, hot.join('\n'), om, sno, front].join('\n').replace(/(\.\d*?[1-9])0+(?=\D)/g, '$1');
const svg = `<svg id="huset" viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMax meet" role="group" aria-label="Huset i genomskärning. Välj ett rum för att läsa mer.">\n${defs}\n${scene}\n</svg>`;

const file = new URL('index.html', ROOT);
const html = readFileSync(file, 'utf8');
if (!html.includes('<!-- HUS:START -->')) throw new Error('Markören HUS:START saknas i index.html');
writeFileSync(file, html.replace(/<!-- HUS:START -->[\s\S]*<!-- HUS:SLUT -->/, () => `<!-- HUS:START -->\n${svg}\n<!-- HUS:SLUT -->`));

// Fristående rumsbilder till undersidorna
mkdirSync(new URL('bilder/', ROOT), { recursive: true });
const clean = (s) => s.replace(/<rect class="(morker|fonsterljus|natt)"[^>]*\/>/g, '')  .replace(/<path class="natt"[^>]*\/>/g, '').replace(/<ellipse class="sken"[^>]*\/>/g, '').replace(/<g class="advent"[\s\S]*?<\/g>/g, '').replace(/ class="[^"]*"/g, '').replace(/var\(--glas,(#\w+)\)/g, '$1').replace(/(\.\d*?[1-9])0+(?=\D)/g, '$1');
for (const [id] of [...HOT, ['lasning']]) {
  const art = id === 'nyheter' ? g(65, 0, lobby()) .replace('<rect x="0" y="0" width="130"', '<rect x="-65" y="0" width="260"').replace('<rect x="0" y="92" width="130"', '<rect x="-65" y="92" width="260"') + g(28, 93, stand({ skin: SK[0], hair: '#a3541f', top: C.pine, legs: C.ink, arms: 'M-8 -40L-11 -25M8 -40L16 -50L10 -53' })) + g(66, 93, stand({ skin: SK[1], hair: '#1a0f0a', style: 'long', top: C.rose, legs: C.blue })) + plant(226, 93, 1.2) : rooms[id]();
  writeFileSync(new URL(`bilder/${id}.svg`, ROOT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 100">${clean(art)}</svg>\n`);
}
const omScene = [mark.replace('var(--jord)', '#38232f').replace('var(--gras)', '#3f8a5f'), trad(1590, 0.8), tak, stomme, clean(deko), trapp, hiss, lob, hot.join(''), fasad].join('')
  .replace(/<g class="skylt">[\s\S]*?<\/g>/g, '').replace(/<rect class="ram"[^>]*\/>/g, '').replace(/<a [^>]*?(transform="[^"]*")>/g, '<g $1>').replace(/<\/a>/g, '</g>').replace(/<g class="sno">[\s\S]*?<\/g>/g, '').replace('id="hiss"', 'transform="translate(0 660)"');
writeFileSync(new URL('bilder/om.svg', ROOT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="560 130 1040 740">${defs}${clean(omScene)}</svg>\n`);
console.log('Huset ritat:', Math.round(svg.length / 1024), 'kB');
