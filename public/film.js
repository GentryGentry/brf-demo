// Startsidans film. Scrollen styr en renderad kameraåkning, bild för bild.
// Bilderna kommer från verktyg/3d. 'l' = liggande, 'p' = stående skärm.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const film = $('.film'), scen = $('.scen'), duk = $('#duk'), cx = duk.getContext('2d', { alpha: false });
  const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snal = navigator.connection?.saveData === true;
  const SET = { l: { n: 88, a: 62, w: 1280, h: 720 }, p: { n: 52, a: 36, w: 576, h: 1024 } };
  // Rummens plats i bilden där huset är öppet (vänster, topp, höger, botten i delar av bilden).
  const PLATS = /*PLATS*/{"l":{"tvattstuga":[0.1952,0.7951,0.3829,0.9493],"styrelsen":[0.3878,0.7954,0.568,0.9497],"dokument":[0.6765,0.7958,0.8591,0.9503],"felanmalan":[0.1921,0.5802,0.3817,0.7378],"ordningsregler":[0.1889,0.3609,0.3805,0.5219],"renovering":[0.1857,0.1371,0.3792,0.3015],"kopare":[0.3843,0.1369,0.5701,0.3015],"boende":[0.3855,0.3609,0.5694,0.522]},"p":{"tvattstuga":[0.1394,0.6474,0.4524,0.7282],"styrelsen":[0.4595,0.6477,0.7606,0.7286],"dokument":[0.94,0.6481,1.2464,0.7292],"felanmalan":[0.1353,0.5343,0.4518,0.6171],"ordningsregler":[0.1311,0.4186,0.4512,0.5035],"renovering":[0.1267,0.3001,0.4507,0.3872],"kopare":[0.4581,0.2999,0.7699,0.3872],"boende":[0.4586,0.4186,0.7667,0.5036]}}/*SLUT*/;
  const OPPET = 0.70;
  const klam = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const del = (a, b, x) => klam((x - a) / (b - a));

  // ---- Scroll till filmens tid, med pauser där det finns något att läsa ----
  const VAG = [[0, 0], [0.05, 0], [0.3, 0.36], [0.36, 0.40], [0.54, OPPET], [0.78, OPPET], [0.95, 1], [1, 1]];
  const tidAv = (p) => { for (let i = 1; i < VAG.length; i++) if (p <= VAG[i][0]) { const [a, b] = [VAG[i - 1], VAG[i]]; return a[1] + (b[1] - a[1]) * del(a[0], b[0], p); } return 1; };

  // ---- Bilder: hämtas glest först, sedan tätare. Bara de närmaste hålls uppackade. ----
  let form = '', set, blobbar, klara, stilla = {}, omgang = 0;
  const vilken = () => (scen.clientWidth / scen.clientHeight < 0.9 ? 'p' : 'l');
  const laddaStilla = (namn) => stilla[form + namn] ??= (() => {
    const o = { img: new Image(), ok: false };
    o.img.src = `/bilder/${namn}-${form}.avif`;
    o.img.decode().then(() => { o.ok = true; rita(); }, () => {});
    return o;
  })();
  // Varje fil innehåller flera rutor: nummer (uint16), längd (uint32), bilddata. Rutorna används så fort de kommit fram.
  async function laddaFilm() {
    const min = ++omgang, f = form;
    for (let del = 0; del < 4 && min === omgang; del++) {
      try {
        const lasare = (await fetch(`/film/${f}${del}.bin`)).body.getReader();
        let buf = new Uint8Array(0);
        for (;;) {
          const { done, value } = await lasare.read();
          if (min !== omgang) return lasare.cancel();
          if (done) break;
          const ny = new Uint8Array(buf.length + value.length); ny.set(buf); ny.set(value, buf.length); buf = ny;
          let o = 0;
          while (buf.length - o >= 6) {
            const v = new DataView(buf.buffer, o), i = v.getUint16(0, true), n = v.getUint32(2, true);
            if (buf.length - o - 6 < n) break;
            blobbar[i] = new Blob([buf.slice(o + 6, o + 6 + n)], { type: 'image/avif' }); o += 6 + n;
            if (Math.abs(i - onskad()) < 9) packaUpp(i);
          }
          if (o) buf = buf.slice(o);
        }
      } catch { /* saknas en fil visas närmaste ruta i stället */ }
    }
  }
  function packaUpp(i) {
    if (klara.has(i) || !blobbar[i]) return;
    const min = omgang; klara.set(i, null);
    createImageBitmap(blobbar[i]).then((b) => { if (min !== omgang) return b.close(); klara.set(i, b); begar(); }, () => klara.delete(i));
  }
  function stada(i) {
    for (let k = -4; k <= 9; k++) { const j = i + k * riktning; if (j >= 0 && j < set.n) packaUpp(j); }
    if (klara.size > 26) for (const [k, b] of klara) if (b && Math.abs(k - i) > 14) { b.close(); klara.delete(k); }
  }
  const bildnr = (t) => (t <= OPPET ? (t / OPPET) * (set.a - 1) : set.a - 1 + ((t - 0.78) / 0.22 < 0 ? (t - OPPET) / 0.08 * 1 : ((t - 0.78) / 0.22) * (set.n - set.a)));
  const onskad = () => klam(Math.round(bildnr(nuT)), 0, set.n - 1);

  // ---- Rita ----
  let nuP = 0, malP = 0, nuT = 0, riktning = 1, raf = 0, W = 0, H = 0, timme = 18;
  const LJUS = [[0, 'natt'], [5, 'natt'], [7.5, 'morgon'], [9, 'morgon'], [11, 'dag'], [15, 'dag'], [18, 'skymning'], [20, 'skymning'], [22, 'natt'], [24, 'natt']];
  function tackning(iw, ih) { const s = Math.max(W / iw, H / ih); return [(W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s]; }
  function lagg(bild, iw, ih, alfa = 1) { cx.globalAlpha = alfa; cx.drawImage(bild, ...tackning(iw, ih)); cx.globalAlpha = 1; }
  function rita() {
    if (!W) return;
    const forsta = nuT < 0.012;
    if (forsta) {
      const i = Math.max(1, LJUS.findIndex(([h]) => h >= timme)), [a, b] = [LJUS[i - 1], LJUS[i]];
      const A = laddaStilla('tid-' + a[1]), B = laddaStilla('tid-' + b[1]);
      const bas = A.ok ? A : B.ok ? B : null;
      if (bas) { lagg(bas.img, bas.img.naturalWidth, bas.img.naturalHeight); if (A.ok && B.ok && A !== B) lagg(B.img, B.img.naturalWidth, B.img.naturalHeight, del(a[0], b[0], timme)); duk.style.opacity = 1; }
      // Glid över till kvällsljuset när åkningen börjar
      const s = del(0, 0.012, nuT); if (s > 0) { const K = laddaStilla('tid-skymning'); if (K.ok) lagg(K.img, K.img.naturalWidth, K.img.naturalHeight, s); }
      return;
    }
    if (lugn || snal) {
      const o = laddaStilla(nuT < 0.5 ? 'tid-skymning' : nuT < 0.9 ? 'oppet' : 'inne'); if (o.ok) lagg(o.img, o.img.naturalWidth, o.img.naturalHeight); return;
    }
    if (Math.abs(nuT - OPPET) < 0.0015) { const o = laddaStilla('oppet'); if (o.ok) return lagg(o.img, o.img.naturalWidth, o.img.naturalHeight); }
    const i = onskad(); stada(i);
    for (let d = 0; d < set.n; d++) for (const j of [i - d, i + d]) { const b = klara.get(j); if (b) return lagg(b, set.w, set.h); }
    const nara = blobbar.findIndex(Boolean); if (nara >= 0) packaUpp(nara);
  }
  function begar() { if (!raf) raf = requestAnimationFrame(steg); }
  function steg() {
    raf = 0;
    const d = malP - nuP; if (Math.abs(d) > 1e-5) riktning = Math.sign(d);
    nuP = lugn || Math.abs(d) < 0.00012 ? malP : nuP + d * 0.16;
    nuT = tidAv(nuP); rita(); kapitel();
    if (nuP !== malP) begar();
  }

  // ---- Texter ovanpå ----
  const kap = [1, 2, 3, 4].map((n) => $('.kap' + n)), skA = $('.skugga.a'), skB = $('.skugga.b'), forbi = $('.forbi');
  const NAR = [[-1, 0.075], [0.17, 0.33], [0.555, 0.775], [0.925, 2]];
  function kapitel() {
    kap.forEach((k, i) => k.classList.toggle('syns', nuP >= NAR[i][0] && nuP <= NAR[i][1]));
    skA.style.opacity = nuP < 0.36 ? 1 : 0; skB.style.opacity = nuP > 0.56 ? 1 : 0;
    forbi.hidden = nuP < 0.08 || nuP > 0.92;
  }
  const knappar = $$('.rumknapp');
  function placera() {
    const [x, y, w, h] = tackning(set.w, set.h), topp = kap[2].offsetTop;
    knappar.forEach((k) => {
      const r = PLATS[form]?.[k.dataset.rum]; const vx = r && x + r[0] * w, hx = r && x + r[2] * w;
      k.hidden = !r || hx > W + 40 || vx < -40; if (k.hidden) return;
      k.style.left = `${Math.max(4, vx)}px`; k.style.top = `${y + r[1] * h - topp}px`;
      k.style.width = `${Math.min(W - 4, hx) - Math.max(4, vx)}px`; k.style.height = `${(r[3] - r[1]) * h}px`;
    });
  }
  function matt() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = scen.clientWidth; H = scen.clientHeight;
    duk.width = Math.round(W * dpr); duk.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.imageSmoothingQuality = 'high';
    const f = vilken();
    if (f !== form) { form = f; set = SET[f]; blobbar = Array(set.n); klara?.forEach((b) => b?.close()); klara = new Map(); omgang++; if (igang) laddaFilm(); }
    placera(); scrolla(); rita();
  }
  function scrolla() { const r = film.getBoundingClientRect(); malP = klam(-r.top / (r.height - H)); begar(); }
  let igang = false;
  matt(); addEventListener('resize', matt, { passive: true }); addEventListener('scroll', scrolla, { passive: true });
  nuP = malP; kapitel();
  const starta = () => { if (igang) return; igang = true; laddaStilla('oppet'); if (lugn || snal) laddaStilla('inne'); else laddaFilm(); };
  if (document.readyState === 'complete') setTimeout(starta, 150); else addEventListener('load', () => setTimeout(starta, 150), { once: true });

  // ---- Tidsreglaget ----
  const nu = new Date(), skjut = $('#tid'), ut = $('#tid-visa'), lage = $('#lage');
  const kl = (h) => `${String(Math.floor(h) % 24).padStart(2, '0')}.${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  function visaTid(h) {
    timme = h; const helg = nu.getDay() % 6 === 0;
    const tyst = helg ? h >= 23 || h < 9 : h >= 22 || h < 7;
    const pass = [[7, 11], [11, 15], [15, 19], [19, 22]].findIndex(([a, b]) => h >= a && h < b) + 1;
    ut.textContent = kl(h); skjut.setAttribute('aria-valuetext', `Klockan ${kl(h)}`);
    lage.textContent = `${!helg && h >= 8 && h < 16 ? 'Förvaltaren svarar på 08-465 004 10.' : 'Akut fel? Jouren svarar på 08-465 004 11.'} ${tyst ? 'Det är tyst i huset nu.' : pass ? `Tvättpass ${pass} pågår.` : 'Tvättstugan är stängd.'}`;
    rita();
  }
  skjut.value = nu.getHours() + Math.floor(nu.getMinutes() / 15) / 4; visaTid(+skjut.value);
  skjut.addEventListener('input', () => visaTid(+skjut.value));
  skjut.addEventListener('pointerdown', () => ['morgon', 'dag', 'skymning', 'natt'].forEach((n) => laddaStilla('tid-' + n)), { once: true });
  skjut.addEventListener('focus', () => ['morgon', 'dag', 'skymning', 'natt'].forEach((n) => laddaStilla('tid-' + n)), { once: true });

  // ---- Gå in i ett rum ----
  const nar = $('.narbild'), bild = $('img', nar), kort = $$('.kort', nar); let fran = null;
  function vaxla(ruta, in_) {
    if (lugn) return Promise.resolve();
    const r = ruta.getBoundingClientRect(), s = scen.getBoundingClientRect();
    const liten = `inset(${r.top - s.top}px ${s.right - r.right}px ${s.bottom - r.bottom}px ${r.left - s.left}px round 2px)`, stor = 'inset(0px 0px 0px 0px round 0px)';
    const sk = Math.max(0.3, r.width / s.width), dx = r.left + r.width / 2 - (s.left + s.width / 2), dy = r.top + r.height / 2 - (s.top + s.height / 2);
    const o = { duration: in_ ? 850 : 480, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' };
    const a = [{ clipPath: liten }, { clipPath: stor }], b = [{ transform: `translate(${dx}px,${dy}px) scale(${sk})` }, { transform: 'none' }];
    if (!in_) { a.reverse(); b.reverse(); }
    bild.animate(b, o); return nar.animate(a, o).finished;
  }
  async function in_(k) {
    fran = k; const id = k.dataset.rum;
    bild.src = `/bilder/rum-${id}.avif`;
    await bild.decode().catch(() => { bild.src = `/bilder/rum-${id}.jpg`; });
    kort.forEach((c) => { c.hidden = c.dataset.kort !== id; });
    nar.hidden = false; document.documentElement.style.overflow = 'hidden';
    $$('.kap, .topp, .forbi').forEach((e) => { e.inert = true; });
    vaxla(k, true); $('.kort:not([hidden]) h2', nar).focus({ preventScroll: true });
  }
  async function ut_() {
    if (!fran) return; const k = fran; fran = null;
    kort.forEach((c) => { c.hidden = true; });
    await vaxla(k, false); nar.hidden = true; nar.getAnimations().forEach((a) => a.cancel()); bild.getAnimations().forEach((a) => a.cancel());
    document.documentElement.style.overflow = ''; $$('.kap, .topp, .forbi').forEach((e) => { e.inert = false; }); k.focus({ preventScroll: true });
  }
  knappar.forEach((k) => {
    k.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); in_(k); });
    k.addEventListener('pointerenter', () => { new Image().src = `/bilder/rum-${k.dataset.rum}.avif`; }, { once: true });
  });
  $$('[data-stang]').forEach((b) => b.addEventListener('click', ut_));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') ut_(); });
  addEventListener('pageshow', (e) => { if (e.persisted && fran) ut_(); });
})();
