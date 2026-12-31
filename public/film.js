// Startsidans film. Scrollen styr en renderad kameraåkning, bild för bild.
// Bilderna kommer från verktyg/3d. 'l' = liggande, 'p' = stående skärm.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const film = $('.film'), scen = $('.scen'), duk = $('#duk');
  const lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snal = navigator.connection?.saveData === true;
  // När i filmen (0..1) varje ruta är tagen. Skrivs av verktyg/3d/koda.py.
  const TIDER = /*TIDER*/{"l":[0.0,0.0115,0.023,0.0344,0.0459,0.0574,0.0689,0.0803,0.0918,0.1033,0.1148,0.1262,0.1377,0.1492,0.1607,0.1721,0.1836,0.1951,0.2066,0.218,0.2295,0.241,0.2525,0.2639,0.2754,0.2869,0.2984,0.3098,0.3213,0.3328,0.3443,0.3557,0.3672,0.3787,0.3844,0.3902,0.3959,0.4016,0.4074,0.4102,0.4131,0.416,0.4189,0.4217,0.4246,0.4275,0.4303,0.4332,0.4361,0.4389,0.4418,0.4447,0.4475,0.4504,0.4533,0.4561,0.459,0.4609,0.4628,0.4648,0.4667,0.4686,0.4705,0.4724,0.4743,0.4762,0.4781,0.4801,0.482,0.4839,0.4858,0.4877,0.4896,0.4915,0.4934,0.4954,0.4973,0.4992,0.5011,0.503,0.5049,0.5107,0.5164,0.5279,0.5393,0.5508,0.5623,0.5738,0.5852,0.5967,0.6082,0.6197,0.6311,0.6426,0.6541,0.6656,0.677,0.6885,0.7,0.74,0.74,0.78,0.78,0.7885,0.7969,0.8054,0.8138,0.8181,0.8223,0.8265,0.8308,0.835,0.8392,0.8435,0.8477,0.8505,0.8533,0.8562,0.859,0.8618,0.8646,0.8674,0.8703,0.8731,0.8759,0.8787,0.8815,0.8837,0.8858,0.8879,0.89,0.8921,0.8942,0.8963,0.8985,0.9006,0.9027,0.9048,0.9069,0.909,0.9112,0.9133,0.9154,0.9171,0.9188,0.9205,0.9222,0.9238,0.9255,0.9272,0.9289,0.9306,0.9323,0.934,0.9357,0.9374,0.9391,0.9408,0.9425,0.9442,0.9458,0.9475,0.9492,0.9509,0.9526,0.9543,0.956,0.9577,0.9594,0.9611,0.9628,0.9645,0.9662,0.9678,0.9695,0.9712,0.9729,0.9746,0.9767,0.9788,0.981,0.9831,0.9859,0.9887,0.9915,1.0],"p":[0.0,0.02,0.04,0.06,0.08,0.1,0.12,0.14,0.16,0.18,0.2,0.22,0.24,0.26,0.28,0.3,0.32,0.34,0.36,0.37,0.38,0.39,0.395,0.4,0.405,0.41,0.415,0.42,0.4233,0.4267,0.43,0.4333,0.4367,0.44,0.4433,0.4467,0.45,0.4525,0.455,0.4575,0.46,0.4625,0.465,0.4675,0.47,0.4725,0.475,0.4775,0.48,0.4825,0.485,0.4875,0.49,0.4925,0.495,0.4975,0.5,0.51,0.52,0.54,0.56,0.58,0.6,0.62,0.64,0.66,0.68,0.7,0.74,0.78,0.7938,0.8075,0.8144,0.8213,0.8258,0.8304,0.835,0.8396,0.8442,0.8488,0.8522,0.8556,0.8591,0.8625,0.8659,0.8694,0.8728,0.8762,0.879,0.8818,0.8845,0.8872,0.89,0.8928,0.8955,0.8982,0.901,0.9038,0.906,0.9083,0.9106,0.9129,0.9152,0.9175,0.9195,0.9214,0.9234,0.9254,0.9273,0.9293,0.9313,0.9332,0.9352,0.9371,0.9391,0.9411,0.943,0.945,0.947,0.9489,0.9509,0.9529,0.9548,0.9568,0.9587,0.9607,0.9627,0.9646,0.9666,0.9686,0.9705,0.9725,0.9753,0.978,0.9808,0.9835,0.9863,0.9931,1.0]}/*SLUT*/;
  // Byts av koda.py när filmen görs om, annars kan webbläsaren blanda gamla och nya filer.
  const VER = /*VER*/'3f9849c7'/*SLUT*/;
  const SET = { l: { n: TIDER.l.length, w: 1280, h: 720 }, p: { n: TIDER.p.length, w: 576, h: 1024 } };
  // Rummens plats i bilden där huset är öppet (vänster, topp, höger, botten i delar av bilden).
  const PLATS = /*PLATS*/{"l":{"tvattstuga":[0.1952,0.7951,0.3829,0.9493],"styrelsen":[0.3878,0.7954,0.568,0.9497],"dokument":[0.6765,0.7958,0.8591,0.9503],"felanmalan":[0.1921,0.5802,0.3817,0.7378],"ordningsregler":[0.1889,0.3609,0.3805,0.5219],"renovering":[0.1857,0.1371,0.3792,0.3015],"kopare":[0.3843,0.1369,0.5701,0.3015],"boende":[0.3855,0.3609,0.5694,0.522]},"p":{"tvattstuga":[0.1394,0.6474,0.4524,0.7282],"styrelsen":[0.4595,0.6477,0.7606,0.7286],"dokument":[0.94,0.6481,1.2464,0.7292],"felanmalan":[0.1353,0.5343,0.4518,0.6171],"ordningsregler":[0.1311,0.4186,0.4512,0.5035],"renovering":[0.1267,0.3001,0.4507,0.3872],"kopare":[0.4581,0.2999,0.7699,0.3872],"boende":[0.4586,0.4186,0.7667,0.5036]}}/*SLUT*/;
  const OPPET = 0.70;
  const klam = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const del = (a, b, x) => klam((x - a) / (b - a));

  // ---- Scroll till filmens tid, med pauser där det finns något att läsa ----
  // Mjuk kurva genom punkterna: farten går ner till noll vid pauserna i stället för att tvärstanna.
  const VAG = [[0, 0], [0.03, 0.07], [0.29, 0.36], [0.36, 0.40], [0.54, OPPET], [0.78, OPPET], [0.95, 1], [1, 1]];
  const lut = VAG.slice(1).map((v, i) => (v[1] - VAG[i][1]) / (v[0] - VAG[i][0]));
  const tang = VAG.map((_, i) => (i && i < lut.length && lut[i - 1] * lut[i] > 0 ? 2 / (1 / lut[i - 1] + 1 / lut[i]) : 0));
  tang[0] = lut[0] * 1.4; // huset ska röra sig vid första skrollen
  function tidAv(p) {
    let i = 0; while (i < VAG.length - 2 && p > VAG[i + 1][0]) i++;
    const h = VAG[i + 1][0] - VAG[i][0], u = klam((p - VAG[i][0]) / h), v = u * u, w = v * u;
    return (2 * w - 3 * v + 1) * VAG[i][1] + (w - 2 * v + u) * h * tang[i] + (3 * v - 2 * w) * VAG[i + 1][1] + (w - v) * h * tang[i + 1];
  }

  // ---- Grafikkortet ritar. Två rutor vrids mot varandra längs rörelsen mellan dem, så bilden glider i stället för att hoppa. ----
  let gl, U, texturer = new Map(), tid2d = null;
  const VS = 'attribute vec2 p;uniform vec2 k;varying vec2 u;void main(){u=vec2(p.x,1.-p.y);gl_Position=vec4((p*2.-1.)*k,0.,1.);}';
  const FS = `precision highp float;varying vec2 u;uniform sampler2D A,B,F;uniform float t,al,lj;uniform vec2 sk,sk2;
    vec2 rorelse(sampler2D s,vec2 k){return (texture2D(s,u).ra*255.-128.)/127.*k;}
    float inne(vec2 q){vec2 s=step(vec2(0.),q)*step(q,vec2(1.));return s.x*s.y;}
    void main(){
      if(lj>=0.){gl_FragColor=vec4(texture2D(A,u+mix(rorelse(F,sk),rorelse(B,sk2),lj)).rgb,al);return;}
      if(t<=0.){gl_FragColor=vec4(texture2D(A,u).rgb,al);return;}
      vec2 m=rorelse(F,sk),a=u-t*m,b=u+(1.-t)*m;
      float w=mix(t,mix(1.,t,inne(a)),step(.5,inne(b)));
      gl_FragColor=vec4(mix(texture2D(A,a).rgb,texture2D(B,b).rgb,w),al);
    }`;
  function startaGl() {
    gl = duk.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) { tid2d = duk.getContext('2d', { alpha: false }); return; }
    const pr = gl.createProgram();
    for (const [typ, kod] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(typ); gl.shaderSource(x, kod); gl.compileShader(x); gl.attachShader(pr, x); }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['k', 'A', 'B', 'F', 't', 'al', 'sk', 'lj', 'sk2'].map((n) => [n, gl.getUniformLocation(pr, n)]));
    gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.F, 2);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    texturer = new Map();
  }
  duk.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; });
  duk.addEventListener('webglcontextrestored', () => { startaGl(); begar(); });
  let slag = 0;
  function textur(namn, kalla) {
    let o = texturer.get(namn);
    if (!o) {
      // Återanvänd den ruta som legat orörd längst i stället för att skapa nya hela tiden
      if (typeof namn === 'number' && texturer.size > 16) {
        let gammal; for (const [k, v] of texturer) if (typeof k === 'number' && v.slag < slag - 1 && (gammal === undefined || v.slag < texturer.get(gammal).slag)) gammal = k;
        if (gammal !== undefined) { o = texturer.get(gammal); texturer.delete(gammal); }
      }
      o ??= { tex: gl.createTexture() };
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, o.tex);
      if (kalla instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE_ALPHA, FB, FH, 0, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, kalla);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, kalla);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      texturer.set(namn, o);
    }
    o.slag = slag; return o.tex;
  }
  function lagg(nA, A, bw, bh, alfa = 1, par = null, ljus = null) {
    if (tid2d) { tid2d.globalAlpha = alfa; const s = Math.max(duk.width / bw, duk.height / bh); tid2d.drawImage(par && par.t > 0.5 ? par.B : A, (duk.width - bw * s) / 2, (duk.height - bh * s) / 2, bw * s, bh * s); tid2d.globalAlpha = 1; return; }
    if (!gl) return;
    const tA = textur(nA, A), tB = par && textur(par.nB, par.B), tF = par && textur('f' + par.i, par.f);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA);
    if (par) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tB); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tF); gl.uniform2f(U.sk, par.sk / set.w, par.sk / set.h); }
    if (ljus) {
      const t1 = textur('d' + ljus.i, ljus.f), t2 = textur('d' + (ljus.i + 1), ljus.f2);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t2);
      gl.uniform2f(U.sk, ljus.sk / set.w, ljus.sk / set.h); gl.uniform2f(U.sk2, ljus.sk2 / set.w, ljus.sk2 / set.h);
    }
    gl.uniform1f(U.lj, ljus ? ljus.t : -1);
    const s = Math.max(duk.width / bw, duk.height / bh);
    gl.uniform2f(U.k, bw * s / duk.width, bh * s / duk.height); gl.uniform1f(U.t, par ? par.t : 0); gl.uniform1f(U.al, alfa);
    if (alfa < 1) gl.enable(gl.BLEND); else gl.disable(gl.BLEND);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  // ---- Bilder: hämtas glest först, sedan tätare. De packas upp i egna trådar så att skrollen aldrig väntar. ----
  const GLES = 12, FB = 96, FH = 54;
  let form = '', set, blobbar = [], klara = new Map(), floden = null, dagen = null, stilla = {}, omgang = 0;
  const vilken = () => (scen.clientWidth / scen.clientHeight < 0.9 ? 'p' : 'l');
  const laddaStilla = (namn) => stilla[form + namn] ??= (() => {
    const o = { img: new Image(), ok: false, namn: form + namn };
    o.img.src = `/bilder/${namn}-${form}.avif`;
    o.img.decode().then(async () => { try { o.bmp = await createImageBitmap(o.img); } catch { o.bmp = o.img; } o.ok = true; begar(); }, () => {});
    return o;
  })();
  const laggStilla = (o, alfa, ljus) => o.ok && lagg(o.namn, o.bmp, o.img.naturalWidth, o.img.naturalHeight, alfa, null, ljus);
  let tradar = null, tur = 0, saknas = false, nuI = 0; // saknas: rätt ruta var inte framme senast
  function framme(min, i, b) { if (min !== omgang) return b?.close(); if (b) { klara.set(i, b); if (saknas) begar(); } else klara.delete(i); }
  function packaUpp(i) {
    if (i < 0 || i >= set.n || klara.has(i) || !blobbar[i]) return;
    if (!tradar) {
      try {
        const kod = URL.createObjectURL(new Blob(['onmessage=async({data:[g,i,b]})=>{try{const m=await createImageBitmap(b,{premultiplyAlpha:"none",colorSpaceConversion:"none"}).catch(()=>createImageBitmap(b));postMessage([g,i,m],[m])}catch{postMessage([g,i,null])}}'], { type: 'text/javascript' }));
        tradar = [0, 1, 2].map(() => { const w = new Worker(kod); w.onmessage = ({ data: [g, j, m] }) => (m || g !== omgang ? framme(g, j, m) : sjalv(g, j)); w.onerror = () => { tradar = []; }; return w; });
      } catch { tradar = []; }
    }
    klara.set(i, null);
    if (tradar.length) tradar[tur++ % tradar.length].postMessage([omgang, i, blobbar[i]]); else sjalv(omgang, i);
  }
  const sjalv = (g, i) => createImageBitmap(blobbar[i]).then((b) => framme(g, i, b), () => framme(g, i, null));
  // Filmen: nummer (uint16), längd (uint32), bilddata, om och om igen. Rutorna används så fort de kommit fram.
  async function laddaFilm() {
    const min = ++omgang, f = form;
    laddaRorelse(min, f, 'ljus');
    for (let del = 0; del < 4 && min === omgang; del++) {
      if (del === 1) laddaRorelse(min, f, 'rorelse');
      try {
        const lasare = (await fetch(`/film/${f}${del}.bin?v=${VER}`)).body.getReader();
        let bitar = [], har = 0, behov = 6;
        const ta = () => { const ut = new Uint8Array(har); let o = 0; for (const b of bitar) { ut.set(b, o); o += b.length; } return ut; };
        for (;;) {
          const { done, value } = await lasare.read();
          if (min !== omgang) return lasare.cancel();
          if (done) break;
          bitar.push(value); har += value.length;
          if (har < behov) continue;
          const buf = ta(); let o = 0; behov = 6;
          while (buf.length - o >= 6) {
            const v = new DataView(buf.buffer, o), i = v.getUint16(0, true), n = v.getUint32(2, true);
            if (buf.length - o - 6 < n) { behov = n + 6; break; }
            blobbar[i] = new Blob([buf.subarray(o + 6, o + 6 + n)], { type: 'image/avif' }); o += 6 + n;
            if (i % GLES === 0 || Math.abs(i - nuI) < 8) packaUpp(i);
          }
          bitar = [buf.slice(o)]; har = bitar[0].length; if (saknas) begar();
        }
      } catch { /* saknas en fil visas närmaste ruta i stället */ }
    }
  }
  // Rörelse per ruta: skala i bildpunkter (float32) och 96 x 54 riktningar. 'rorelse' är från en ruta till nästa,
  // 'ljus' är från ruta 0, så att bilderna för morgon, dag och natt kan följa kameran medan de tonas ut.
  async function laddaRorelse(min, f, vad) {
    try {
      let b = await (await fetch(`/film/${f}-${vad}.bin?v=${VER}`)).arrayBuffer();
      const h = new Uint8Array(b, 0, 2);
      if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      if (min !== omgang) return;
      if (vad === 'ljus') dagen = b; else floden = b;
      begar();
    } catch { /* utan rörelse visas närmaste ruta */ }
  }
  function stada(i) {
    nuI = i;
    for (let k = 0; k <= 10; k++) { packaUpp(i + k * riktning); if (k < 5) packaUpp(i - k * riktning); }
    if (klara.size > 36) for (const [k, b] of klara) if (b && k % GLES && Math.abs(k - i) > 14) { b.close(); klara.delete(k); }
  }

  // ---- Rita ----
  let nuP = 0, malP = 0, nuT = 0, riktning = 1, raf = 0, W = 0, H = 0, timme = 18, forra = 0;
  const LJUS = [[0, 'natt'], [5, 'natt'], [7.5, 'morgon'], [9, 'morgon'], [11, 'dag'], [15, 'dag'], [18, 'skymning'], [20, 'skymning'], [22, 'natt'], [24, 'natt']];
  function tackning(iw, ih) { const s = Math.max(W / iw, H / ih); return [(W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s]; }
  const STEG = 4 + FB * FH * 2;
  const rorelse = (buf, i) => [new Uint8Array(buf, i * STEG + 4, FB * FH * 2), new DataView(buf).getFloat32(i * STEG, true)];
  function plats() {
    const T = TIDER[form]; let a = 0, b = T.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= nuT) a = m; else b = m; }
    return [a, b, klam((nuT - T[a]) / (T[b] - T[a]))];
  }
  function ritaFilm() {
    const [a, b, t] = plats(); stada(t < 0.5 ? a : b);
    const A = klara.get(a), B = klara.get(b);
    saknas = !(A && B && floden);
    if (!saknas && gl) {
      const [f, sk] = rorelse(floden, a);
      lagg(a, A, set.w, set.h, 1, { nB: b, B, i: a, f, sk, t });
      const n = b + riktning; if (gl && klara.get(n) && !texturer.has(n)) textur(n, klara.get(n)); // nästa ruta i förväg
      return true;
    }
    const i = t < 0.5 ? a : b;
    for (let d = 0; d < set.n; d++) for (const j of [i - d, i + d]) { const k = klara.get(j); if (k) { lagg(j, k, set.w, set.h); return true; } }
    return false;
  }
  function rita() {
    if (!W) return; slag++;
    const film = !(lugn || snal);
    const fram = film && dagen && gl, slut = fram ? 0.07 : 0.012; // så långt in i filmen räcker övergången från besökarens ljus
    if (nuT > slut && !film) return laggStilla(laddaStilla(nuT < 0.5 ? 'tid-skymning' : nuT < 0.9 ? 'oppet' : 'inne'), 1);
    if (nuT < slut) {
      const i = Math.max(1, LJUS.findIndex(([h]) => h >= timme)), [a, b] = [LJUS[i - 1], LJUS[i]];
      const A = laddaStilla('tid-' + a[1]), B = laddaStilla('tid-' + b[1]);
      if (!A.ok && !B.ok) return;
      // Glid från besökarens ljus till filmens kvällsljus när åkningen börjar
      const kvar = film ? 1 - del(0, slut, nuT) : 1; duk.style.opacity = 1;
      let L = null;
      if (fram && nuT > 0) { const [n, , t] = plats(), [f, sk] = rorelse(dagen, n), [f2, sk2] = rorelse(dagen, n + 1); L = { i: n, f, sk, f2, sk2, t }; }
      if (kvar < 1 && !ritaFilm()) laggStilla(A.ok ? A : B, 1, L);
      if (A.ok && B.ok && A !== B) { const m = del(a[0], b[0], timme); if (kvar === 1) laggStilla(A, 1, L); else laggStilla(A, kvar * (1 - m) / (1 - kvar * m), L); laggStilla(B, kvar * m, L); }
      else laggStilla(A.ok ? A : B, kvar, L);
      return;
    }
    const skarp = 1 - klam(Math.abs(nuT - OPPET) / 0.004), O = skarp > 0 && laddaStilla('oppet');
    if (!(skarp === 1 && O.ok)) ritaFilm();
    if (O) laggStilla(O, skarp);
  }
  function begar() { if (!raf) raf = requestAnimationFrame(steg); }
  function steg(nu) {
    raf = 0;
    const dt = Math.min(50, nu - forra || 16); forra = nu;
    const d = malP - nuP; if (Math.abs(d) > 1e-5) riktning = Math.sign(d);
    nuP = lugn || Math.abs(d) < 0.00004 ? malP : nuP + d * (1 - Math.exp(-dt / 95));
    nuT = tidAv(nuP); rita(); kapitel();
    if (nuP !== malP) begar(); else forra = 0;
  }

  // ---- Texter ovanpå ----
  const kap = [1, 2, 3, 4].map((n) => $('.kap' + n)), skA = $('.skugga.a'), skB = $('.skugga.b'), forbi = $('.forbi');
  const NAR = [[-1, 0.075], [0.17, 0.33], [0.555, 0.775], [0.925, 2]];
  let senast = '';
  function kapitel() {
    const lage = [...NAR.map(([a, b]) => +(nuP >= a && nuP <= b)), +(nuP < 0.36), +(nuP < 0.05 && (timme < 6 || timme > 21)), +(nuP > 0.56), +(nuP < 0.08 || nuP > 0.92)].join('');
    if (lage === senast) return; senast = lage;
    kap.forEach((k, i) => k.classList.toggle('syns', nuP >= NAR[i][0] && nuP <= NAR[i][1]));
    skA.style.opacity = nuP < 0.36 ? (nuP < 0.05 && (timme < 6 || timme > 21) ? 0.6 : 1) : 0; skB.style.opacity = nuP > 0.56 ? 1 : 0;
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
    W = scen.clientWidth; H = scen.clientHeight;
    const f = vilken(), tat = Math.min(devicePixelRatio || 1, (f === 'l' ? 1920 : 1080) / W); // finare än bilderna är ger bara mer arbete
    const nb = Math.round(W * Math.max(1, tat)), nh = Math.round(H * Math.max(1, tat));
    if (duk.width !== nb || duk.height !== nh) { duk.width = nb; duk.height = nh; gl?.viewport(0, 0, nb, nh); }
    if (f !== form) { form = f; set = SET[f]; blobbar = Array(set.n); klara.forEach((b) => b?.close()); klara = new Map(); floden = null; dagen = null; texturer.forEach((o) => gl?.deleteTexture(o.tex)); texturer.clear(); omgang++; if (igang) laddaFilm(); }
    placera(); scrolla(); rita();
  }
  function scrolla() { const r = film.getBoundingClientRect(); malP = klam(-r.top / (r.height - H)); begar(); }
  let igang = false;
  startaGl(); matt(); addEventListener('resize', matt, { passive: true }); addEventListener('scroll', scrolla, { passive: true });
  nuP = malP; kapitel();
  const starta = () => { if (igang) return; igang = true; laddaStilla('oppet'); if (lugn || snal) laddaStilla('inne'); else laddaFilm(); };
  if (document.readyState === 'complete') starta(); else addEventListener('load', () => starta(), { once: true });

  // ---- Tidsreglaget ----
  const nu = new Date(), skjut = $('#tid'), ut = $('#tid-visa'), lage = $('#lage');
  const kl = (h) => `${String(Math.floor(h) % 24).padStart(2, '0')}.${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  function visaTid(h) {
    timme = h; const helg = nu.getDay() % 6 === 0;
    const tyst = helg ? h >= 23 || h < 9 : h >= 22 || h < 7;
    const pass = [[7, 11], [11, 15], [15, 19], [19, 22]].findIndex(([a, b]) => h >= a && h < b) + 1;
    ut.textContent = kl(h); skjut.setAttribute('aria-valuetext', `Klockan ${kl(h)}`);
    lage.textContent = `${!helg && h >= 8 && h < 16 ? 'Förvaltaren svarar på 08-465 004 10.' : 'Akut fel? Jouren svarar på 08-465 004 11.'} ${tyst ? 'Det är tyst i huset nu.' : pass ? `Tvättpass ${pass} pågår.` : 'Tvättstugan är stängd.'}`;
    rita(); kapitel();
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
