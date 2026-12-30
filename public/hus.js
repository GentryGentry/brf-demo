// Startsidans hus: kameran, dygnsljuset, hissen och snön.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const scen = $('.hus'), svg = $('#huset'), rot = document.documentElement;
  const lugn = matchMedia('(prefers-reduced-motion: reduce)');
  const smal = matchMedia('(max-width: 1100px)');
  const VAN = { renovering: 290, kopare: 290, ordningsregler: 402, felanmalan: 514, styrelsen: 626, nyheter: 626, kontakt: 626, tvattstuga: 748, dokument: 748, om: 290 };

  // ---- Kamera: flyttar viewBox. Kan alltid avbrytas, startar från där den är. ----
  const hem = () => (smal.matches ? [626, 164, 706, 706] : [0, 0, 1600, 900]);
  let kam = hem(), raf = 0, vald = null;
  const satt = (v) => { kam = v; svg.setAttribute('viewBox', v.map((n) => n.toFixed(2)).join(' ')); };
  function flytta(mal, ms = 1100) {
    cancelAnimationFrame(raf);
    if (lugn.matches) return satt(mal);
    const fran = kam.slice(), t0 = performance.now();
    const steg = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      const e = 1 - Math.pow(1 - k, 4);
      satt(fran.map((a, i) => a + (mal[i] - a) * e));
      if (k < 1) raf = requestAnimationFrame(steg);
    };
    raf = requestAnimationFrame(steg);
  }
  function narbild(id) {
    const a = $(`.rum[data-rum="${id}"]`);
    const m = /translate\((\d+) (\d+)\)/.exec(a.getAttribute('transform') || '');
    const [x, y, w, h] = id === 'om' ? [1326, 278, 186, 457] : [+m[1], +m[2], id === 'nyheter' ? 130 : 260, 100];
    if (smal.matches) { const b = id === 'om' ? 520 : 290; return [x + w / 2 - b / 2, y + h / 2 - b * 0.32, b, b * 0.64]; }
    const b = id === 'om' ? 1000 : 500, hojd = b * 9 / 16;
    return [x + w / 2 - b * 0.67, y + h / 2 - hojd / 2, b, hojd];
  }
  satt(kam);
  smal.addEventListener('change', () => { stil(); satt(vald ? narbild(vald) : hem()); });
  function stil() { svg.style.aspectRatio = smal.matches && vald ? '100 / 64' : ''; }

  // ---- Hissen ----
  const hiss = $('#hiss');
  const kor = (id) => { hiss.style.transform = `translateY(${VAN[id] + 26}px)`; };

  // ---- Öppna och stänga rum ----
  const kort = Object.fromEntries($$('.rumskort').map((k) => [k.dataset.kort, k]));
  function oppna(id) {
    if (vald) stang(false);
    vald = id;
    scen.classList.add('inne');
    $(`.rum[data-rum="${id}"]`).classList.add('vald');
    kort[id].hidden = false;
    stil(); kor(id); flytta(narbild(id));
    $('h2', kort[id]).focus({ preventScroll: !smal.matches });
    if (smal.matches) svg.scrollIntoView({ block: 'start', behavior: lugn.matches ? 'auto' : 'smooth' });
  }
  function stang(ut = true) {
    if (!vald) return;
    const id = vald; vald = null;
    kort[id].hidden = true;
    const a = $(`.rum[data-rum="${id}"]`);
    a.classList.remove('vald');
    if (ut) { scen.classList.remove('inne'); stil(); flytta(hem(), 900); a.focus({ preventScroll: true }); }
  }
  $$('.rum').forEach((a) => {
    const id = a.dataset.rum, rad = $(`.hus-text .tavla [data-visa="${id}"]`);
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (vald !== id) oppna(id);
    });
    const lys = (pa) => () => { if (vald) return; a.classList.toggle('lyser', pa); rad?.classList.toggle('lyser', pa); if (pa) kor(id); };
    [a, rad].filter(Boolean).forEach((el) => {
      el.addEventListener('pointerenter', lys(true)); el.addEventListener('pointerleave', lys(false));
      el.addEventListener('focus', lys(true)); el.addEventListener('blur', lys(false));
    });
  });
  $$('[data-stang]').forEach((b) => b.addEventListener('click', () => stang()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') stang(); });

  // ---- Dygnsljus efter besökarens klocka och årstid ----
  const nu = new Date();
  const dagnr = Math.floor((nu - new Date(nu.getFullYear(), 0, 0)) / 864e5);
  const langd = 12.3 - 6.2 * Math.cos((2 * Math.PI * (dagnr + 10)) / 365);
  const middag = dagnr > 87 && dagnr < 300 ? 12.8 : 11.8;
  const upp = middag - langd / 2, ner = middag + langd / 2;
  const man = nu.getMonth(), d = nu.getDate();
  const vinter = man === 11 || man < 2;
  scen.classList.toggle('vinter', vinter);
  scen.classList.toggle('advent-tid', man === 11 || (man === 0 && d <= 13));

  const mjuk = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const blanda = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const rgb = (c) => `rgb(${c.map(Math.round).join(' ')})`;
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const NATT = [[16, 28, 62], [38, 62, 110]], DAG = [[132, 199, 230], [222, 241, 247]], SKYM = [[250, 178, 160], [255, 219, 160]];
  const tander = (s, h) => s.split(' ').some((del) => { const [a, b] = del.split('-').map(Number); return h >= a && h < b; });
  const morker = $$('.morker'), fonster = $$('.fonsterljus');
  const sol = $('.sol'), mane = $('.mane');
  const skjut = $('#tid'), klocka = $('#tid-visa'), lage = $('#lage');
  const kl = (h) => `${String(Math.floor(h) % 24).padStart(2, '0')}.${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;

  function ljus(h) {
    const dag = mjuk(upp - 0.9, upp + 0.7, h) * (1 - mjuk(ner - 0.7, ner + 0.9, h));
    const skym = Math.max(0, 1 - Math.abs(h - upp) / 1.3, 1 - Math.abs(h - ner) / 1.3);
    let par = [0, 1].map((i) => blanda(blanda(NATT[i], DAG[i], dag), SKYM[i], skym * 0.92));
    // Texten ligger direkt på himlen: håll kontrasten över 4,5:1 även i skymningen.
    const mork = lum(par[0]) > 0.223;
    par = par.map((c) => { for (let i = 0; i < 40 && (mork ? lum(c) < 0.275 : lum(c) > 0.18); i++) c = blanda(c, mork ? [255, 255, 255] : NATT[0], 0.05); return c; });
    const [c1, c2] = par;
    const natt = 1 - dag;
    rot.style.setProperty('--h1', rgb(c1)); rot.style.setProperty('--h2', rgb(c2));
    rot.style.setProperty('--ht', mork ? '#0f2b33' : '#ffffff');
    rot.style.setProperty('--glas', rgb(c1));
    rot.style.setProperty('--natt', natt.toFixed(3));
    morker.forEach((m) => { m.style.opacity = tander(m.dataset.on, h) ? 0 : (natt * 0.62).toFixed(2); });
    fonster.forEach((f) => f.classList.toggle('pa', tander(f.dataset.on, h)));
    const bana = (el, t) => {
      // Hålls till höger om texten så att rubriken alltid går att läsa.
      const w = scen.clientWidth, hojd = 1 - Math.sin(Math.PI * t);
      const [x, y] = smal.matches
        ? [w * (0.52 + 0.32 * t), $('.hus-bild').offsetTop - 74 + 50 * hojd]
        : [w * (0.4 + 0.54 * t), 80 + 380 * hojd];
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      el.style.opacity = t <= 0 || t >= 1 ? 0 : 1;
    };
    bana(sol, (h - upp) / (ner - upp));
    const h2 = h < 12 ? h + 24 : h;
    bana(mane, (h2 - ner) / (24 - langd));
  }
  function besked(h) {
    const vd = nu.getDay(), helg = vd === 0 || vd === 6;
    const tyst = helg ? h >= 23 || h < 9 : h >= 22 || h < 7;
    const pass = [[7, 11], [11, 15], [15, 19], [19, 22]].findIndex(([a, b]) => h >= a && h < b) + 1;
    const ring = !helg && h >= 8 && h < 16 ? 'Fel i huset? Förvaltaren svarar på 08-465 004 10.' : 'Akut fel? Jouren svarar på 08-465 004 11.';
    return `${ring} ${tyst ? 'Det är tyst i huset nu.' : pass ? `Tvättpass ${pass} pågår.` : 'Tvättstugan är stängd.'}`;
  }
  function visa(h) {
    ljus(h);
    klocka.textContent = kl(h); lage.textContent = besked(h);
    skjut.setAttribute('aria-valuetext', `Klockan ${kl(h)}`);
  }
  const start = nu.getHours() + Math.floor(nu.getMinutes() / 15) / 4;
  skjut.value = start; visa(start);
  let vantar = 0;
  skjut.addEventListener('input', () => { cancelAnimationFrame(vantar); vantar = requestAnimationFrame(() => visa(+skjut.value)); });
  addEventListener('resize', () => ljus(+skjut.value), { passive: true });

  // ---- Fasaden dras undan, en gång per besök ----
  let sett = false;
  try { sett = sessionStorage.getItem('hus-oppnat'); sessionStorage.setItem('hus-oppnat', '1'); } catch { /* privat läge */ }
  if (!sett && !lugn.matches) {
    scen.classList.add('oppna');
    $('#front').addEventListener('animationend', () => scen.classList.remove('oppna'), { once: true });
  }

  // ---- Snö, bara på vintern och bara när huset syns ----
  if (vinter && !lugn.matches) {
    const cv = $('#sno'), cx = cv.getContext('2d');
    let w, h, fl = [], id = 0;
    const storlek = () => {
      w = scen.clientWidth; h = scen.clientHeight; cv.width = w; cv.height = h;
      fl = Array.from({ length: Math.min(90, w / 14) }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h * 0.8, r: 1 + (i % 4) * 0.7, v: 14 + (i % 5) * 7, s: Math.random() * 6 }));
    };
    let sist = 0;
    const rita = (t) => {
      const dt = Math.min(0.05, (t - sist) / 1000); sist = t;
      cx.clearRect(0, 0, w, h); cx.fillStyle = '#fff';
      const mark = smal.matches ? svg.getBoundingClientRect().bottom - scen.getBoundingClientRect().top - w * 0.19 : h - Math.min(w / 1600, (h - 68) / 900) * 165;
      for (const f of fl) {
        f.y += f.v * dt; f.x += Math.sin(t / 1400 + f.s) * 9 * dt;
        if (f.y > mark) { f.y = -5; f.x = Math.random() * w; }
        cx.globalAlpha = vald ? 0 : 0.85; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill();
      }
      id = requestAnimationFrame(rita);
    };
    storlek(); addEventListener('resize', storlek, { passive: true });
    new IntersectionObserver(([e]) => { cancelAnimationFrame(id); if (e.isIntersecting) id = requestAnimationFrame(rita); }).observe(scen);
  }
})();
