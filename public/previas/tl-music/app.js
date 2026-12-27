(function () {
  'use strict';
  const $ = id => document.getElementById(id), doc = document.documentElement;
  const mov = doc.classList.contains('motion');
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a), 0, 1), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t), sai = t => 1 - Math.pow(1 - t, 3);
  const mola = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(2, -9 * t) * Math.cos(t * 9.5);
  const wa = t => 'https://wa.me/5511930839479?text=' + encodeURIComponent(t);
  const NOMES = {violao: 'violão', piano: 'piano', canto: 'canto', violino: 'violino', saxofone: 'saxofone'};

  /* ---------- som: tudo calculado na hora, só depois do toque em "Ligar o som" ---------- */
  const Som = (function () {
    let c = null, saida, on = false; const cordas = {}, ouvintes = [];
    const TOM = {violao: .5, piano: .5, canto: .5, violino: 1, saxofone: .5};
    function abre() {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; c = new A();
      const comp = c.createDynamicsCompressor(); saida = c.createGain(); saida.gain.value = .55; saida.connect(comp); comp.connect(c.destination);
      const n = c.sampleRate * 1.5 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); }
      const cv = c.createConvolver(), g = c.createGain(); cv.buffer = b; g.gain.value = .16; saida.connect(cv); cv.connect(g); g.connect(comp); return true;
    }
    function dedilha(f) { const k = Math.round(f * 10); if (cordas[k]) return cordas[k]; const sr = c.sampleRate, n = sr * 2.2 | 0, b = c.createBuffer(1, n, sr), d = b.getChannelData(0), P = sr / f, N = Math.floor(P), fr = P - N, r = new Float32Array(N + 1); let l = 0; for (let i = 0; i <= N; i++) { const w = Math.random() * 2 - 1; l = l * .45 + w * .55; r[i] = l; } let p = 0; for (let i = 0; i < n; i++) { const a = r[p], q = r[(p + 1) % (N + 1)]; d[i] = a; r[p] = (a * (1 - .5 * fr) + q * .5 * (fr + 0) + (q - a) * .22) * .9965; p = (p + 1) % (N + 1); } let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] *= .8 / m * Math.min(1, (n - i) / 3000); b.ajuste = (N + 1 - .5 * fr - .22) / P; return cordas[k] = b; }
    function env(g, t, a, s, d, r) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(s, t + a); g.gain.setValueAtTime(s, t + Math.max(a, d - r)); g.gain.exponentialRampToValueAtTime(.0001, t + d + r); }
    function osc(tipo, f, t, d, alvo, cents, vib) { const o = c.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = cents; if (vib) { const l = c.createOscillator(), g = c.createGain(); l.frequency.value = 5.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vib, t + .35); l.connect(g); g.connect(o.detune); l.start(t); l.stop(t + d + .5); } o.connect(alvo); o.start(t); o.stop(t + d + .5); return o; }
    const filtro = (tp, f, q, g) => { const b = c.createBiquadFilter(); b.type = tp; b.frequency.value = f; b.Q.value = q; if (g) b.gain.value = g; return b; };
    function nota(f, t, d, inst, cents, vol) {
      if (!on || !c) return; t = Math.max(c.currentTime + .005, t || 0); f *= TOM[inst] || 1; cents = cents || 0; vol = vol || .5; const g = c.createGain(); g.connect(saida);
      if (inst === 'violao') { const s = c.createBufferSource(); s.buffer = dedilha(f); s.playbackRate.value = Math.pow(2, cents / 1200) * s.buffer.ajuste; g.gain.value = vol * 1.1; s.connect(g); s.start(t); return; }
      if (inst === 'piano') { [1, 2, 3, 4, 5.02, 6.05].forEach((n, i) => { const h = c.createGain(); h.connect(g); h.gain.setValueAtTime(.0001, t); h.gain.linearRampToValueAtTime([.6, .3, .16, .09, .05, .03][i], t + .004); h.gain.exponentialRampToValueAtTime(.0001, t + 2.3 / (1 + i * .55)); osc('sine', f * n, t, 2.2, h, cents); osc('sine', f * n, t, 2.2, h, cents + 3); }); g.gain.value = vol * .62; return; }
      if (inst === 'violino') { const a = filtro('lowpass', 3400, .6), b = filtro('peaking', 1000, 1.2, 5), e = filtro('highpass', 220, .5); a.connect(b); b.connect(e); e.connect(g); osc('sawtooth', f, t, d, a, cents, 16); osc('sawtooth', f, t, d, a, cents + 5, 14); env(g, t, .09, vol * .17, d, .18); return; }
      if (inst === 'saxofone') { const m = c.createGain(); [[620, 4, 1], [1250, 5, .75], [2500, 5, .35]].forEach(q => { const b = filtro('bandpass', q[0], q[1] * .35), h = c.createGain(); h.gain.value = q[2]; m.connect(b); b.connect(h); h.connect(g); }); osc('sawtooth', f, t, d, m, cents - 14, 9).detune.linearRampToValueAtTime(cents, t + .07); osc('square', f, t, d, m, cents, 9); env(g, t, .045, vol * .34, d, .12); return; }
      const m = c.createGain(); [[760, 9, 1], [1180, 10, .6], [2750, 12, .28], [3400, 12, .16]].forEach(q => { const b = filtro('bandpass', q[0], q[1] * .55), h = c.createGain(); h.gain.value = q[2]; m.connect(b); b.connect(h); h.connect(g); }); osc('sawtooth', f, t, d, m, cents, 26); osc('sawtooth', f, t, d, m, cents + 6, 22); env(g, t, .11, vol * .85, d, .2);
    }
    function liga(v) { if (v && !c && !abre()) return; on = v; if (c) v ? c.resume() : c.suspend(); ouvintes.forEach(f => f(on)); }
    return {nota, liga, get on() { return on; }, get t() { return c ? c.currentTime : 0; }, ouvir: f => ouvintes.push(f)};
  })();
  // melodia nossa, em sol: ré, si, lá, dó, sol
  const MEL = [[587.33, 0, 1], [493.88, 1, 1], [440, 2, .5], [523.25, 2.5, .5], [392, 3, 2]], TORTO = [-62, 45, -95, 70, -48], ATRASO = [0, .16, -.09, .13, .22];
  function melodia(torta, inst, tempo) { const b = tempo || .46, t0 = Som.t + .08; MEL.forEach((n, i) => Som.nota(n[0], t0 + (n[1] + (torta ? ATRASO[i] : 0)) * b, n[2] * b, inst, torta ? TORTO[i] : 0, .55)); if (!torta) [196, 246.94, 293.66].forEach((f, i) => Som.nota(f * 2, t0 + 3 * b + i * .03, 2 * b, 'piano', 0, .26)); }

  /* ---------- cordas em WebGL: fita com o metal calculado antes, dobrada pela vibração ---------- */
  function criaCordas(tela, N, K) {
    const gl = tela.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power'}); if (!gl) return null;
    const VS = 'attribute vec4 a;attribute vec4 b;attribute vec4 c;uniform vec2 r;varying vec4 B;varying vec4 C;varying float V;varying float U;void main(){gl_Position=vec4(a.x/r.x*2.-1.,1.-a.y/r.y*2.,0.,1.);U=a.z;V=a.w;B=b;C=c;}';
    const FS = 'precision mediump float;uniform sampler2D e;uniform sampler2D l;uniform float k;varying vec4 B;varying vec4 C;varying float V;varying float U;vec4 pega(sampler2D s,float f){float q=clamp((f/1.05*.5+.5)*7.,0.,6.999);float v=(V*.5+.5)*.97+.015;float n=2.*floor((q+1.)*.5);float o=2.*floor(q*.5)+1.;return mix(texture2D(s,vec2(U,(min(n,7.)+v)/8.)),texture2D(s,vec2(U,(o+v)/8.)),1.-abs(q-o));}void main(){vec4 m=vec4(0.);if(B.y<.99){m=mix(pega(e,B.x),pega(l,B.x),B.w);}float h=exp(-V*V*4.6)*(1.-smoothstep(.75,1.,abs(V)));vec4 f=vec4(C.rgb*h,h*.30);gl_FragColor=mix(m,f*C.a,B.y)*B.z*k;}';
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
    const nv = 6 * K * (N + 1) * 2, F = new Float32Array(nv * 12), ix = new Uint16Array(6 * K * N * 6); let q = 0; for (let s = 0; s < 6 * K; s++) for (let i = 0; i < N; i++) { const o = (s * (N + 1) + i) * 2; ix.set([o, o + 1, o + 2, o + 1, o + 3, o + 2], q); q += 6; }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, F.byteLength, gl.DYNAMIC_DRAW); const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    ['a', 'b', 'c'].forEach((n, i) => { const p = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 4, gl.FLOAT, false, 48, i * 16); });
    const u = n => gl.getUniformLocation(pr, n); gl.uniform1i(u('e'), 0); gl.uniform1i(u('l'), 1); gl.uniform1f(u('k'), 1 / K); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const tex = (i, src) => { const im = new Image(); im.src = src; return im.decode().then(() => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }); };
    const pronto = Promise.all([tex(0, './assets/corda-e.webp'), tex(1, './assets/corda-l.webp')]);
    return {pronto, gl, F, desenha(W, H, d, ativos) { const w = Math.round(W * d), h = Math.round(H * d); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } gl.viewport(0, 0, w, h); gl.uniform2f(u('r'), W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, F); gl.drawElements(gl.TRIANGLES, ativos * K * N * 6, gl.UNSIGNED_SHORT, 0); }, limpa() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }};
  }

  /* ---------- cena ---------- */
  function cena() {
    const C = $('cena'), P = $('palco'); if (!C || !mov) return;
    const lento = innerWidth < 820, N = lento ? 72 : 128, K = lento ? 4 : 5, G = criaCordas($('cordas'), N, K);
    if (!G) P.classList.add('cordas-off');
    let W, H, alto, dpr, p = 0, roda = false, prontas = false, antes = 0, luz = 0, luzA = 0, visivel = true, autos = 0, prox = 0;
    const COR = [[.50, .22, 1, 1.25], [.95, .25, .85, .95], [.36, .30, 1, 1.2], [1, .60, .12, .85], [.72, .25, 1, 1.2], [.42, .25, 1, 1]], ABERTAS = [82.41, 110, 146.83, 196, 246.94, 329.63];
    const INH = [1, 2.13, 2.91, 4.27, 5.22, 6.4], S = []; for (let i = 0; i < 6; i++) S.push({a: new Float32Array(6), t: -99, f: 0, torto: 1, hz: 8.5 + i * 1.1, forca: 0, lado: 0});
    let pega = null; const L = []; for (let i = 0; i < 6; i++) L.push({});
    function mede() { W = P.clientWidth; H = P.clientHeight; alto = W / H < 1; dpr = Math.min(devicePixelRatio || 1, 2); P.classList.toggle('alto', alto); }
    const agora = () => performance.now() / 1000;
    function toca(i, x0, h, torto) { const s = S[i]; x0 = lim(x0, .06, .94); for (let n = 1; n <= 6; n++) s.a[n - 1] = 2 * h / (n * n * Math.PI * Math.PI * x0 * (1 - x0)) * Math.sin(n * Math.PI * x0) * (torto && n > 1 ? 1.5 : 1); s.t = agora(); s.torto = torto; acorda(); }
    // cada corda num momento da cena: ponta a, ponta b, grossura, força, luz
    const R1 = [15.5, 13, 10.5, 8.5, 5.5, 4.4];
    function monta(i, p) {
      const e = L[i], R = alto ? 19 : lim(W * .0235, 22, 40), esc = alto ? .66 : lim(W / 1440, .7, 1.25);
      const g = pauta.g, y0 = pauta.y;
      const s1 = sua(tr(p, .10 + i * .006, .25)), s3 = sua(tr(p, .475, .565)), s4 = sua(tr(p, .665 + i * .004, .78)), s5 = sua(tr(p, .84, .925));
      const m = micro();
      let ax = -60, bx = W + 60, ay = mix(H * (alto ? .485 : .585), H * (.20 + i * .078), s1), by = mix(H * (alto ? .435 : .475), H * (.145 + i * .078), s1);
      if (alto) { ay = mix(H * (H < 740 ? .485 : .52), H * (.20 + i * .066), s1); by = mix(H * (H < 740 ? .435 : .475), H * (.165 + i * .066), s1); }
      let ra = mix(i ? R * .4 : R, R1[i] * esc, s1), al = i ? tr(s1, .02, .3) : 1, lisa = i > 3 ? 1 : 0;
      const yl = y0 + (i < 5 ? i : 6.4) * g; ay = mix(ay, yl, s3); by = mix(by, yl, s3); ra = mix(ra, Math.max(1.7, g * .05), s3); al *= i === 5 ? mix(1, 0, s3) : 1; if (i === 5) al = Math.max(al, s4);
      let rb = ra;
      const tx = [.10, .30, .46, .60, .78, .97][i], fx = [.30, -.20, .10, -.08, .24, -.26][i];
      ax = mix(ax, alto ? W * tx : m.x + (tx - .5) * W * .95, s4); ay = mix(ay, -H * .06, s4); bx = mix(bx, m.x + fx * (alto ? W * 1.1 : H * .95), s4); by = mix(by, H * .90, s4); ra = mix(ra, 6, s4); rb = mix(rb, alto ? W * .20 : H * .15, s4);
      const luzf = sua(tr(p, .70, .77));
      // no fim, os fachos descem para dentro do microfone
      ax = mix(ax, m.x, s5); ay = mix(ay, m.y, s5); bx = mix(bx, m.x, s5); by = mix(by, m.y + 20, s5); ra = mix(ra, 2, s5); rb = mix(rb, 14, s5); al *= 1 - tr(p, .905, .93);
      e.ax = ax; e.ay = ay; e.bx = bx; e.by = by; e.ra = ra; e.rb = rb; e.al = al; e.feixe = luzf; e.lisa = lisa;
    }
    const pauta = {g: 40, y: 0};
    function micro() { const r = alto ? Math.min(W * .40, H * .21) : Math.min(H * .315, W * .20); return {x: alto ? W * .5 : Math.max(W - H * .56, W * .665), y: alto ? Math.max(H * .62, 352 + r) : H * .47, r}; }
    function forma(s, i, x, t) { // deslocamento da corda no ponto x (0 a 1) no instante t
      let d = 0; const v = t - s.t, mexe = v < 9;
      if (pega && pega.i === i) return x < pega.x ? pega.h * x / pega.x : pega.h * (1 - x) / (1 - pega.x);
      if (mexe) for (let n = 0; n < 6; n++) { const f = s.hz * mix(n + 1, INH[n], s.torto), a = s.a[n] * Math.exp(-(.55 + .32 * n) * v); if (a > .06 || a < -.06) d += a * Math.sin((n + 1) * Math.PI * x) * Math.cos(6.28318 * f * v); }
      if (s.forca > .02) d += s.forca * (Math.sin(Math.PI * x * 3) * Math.sin(6.28318 * 9 * t + i) + .35 * Math.sin(Math.PI * x * 6) * Math.sin(6.28318 * 18 * t + i * 2));
      return d;
    }
    function desenha(t) {
      const F = G.F; let o = 0, n6 = p > .09 ? 6 : 1;
      for (let i = 0; i < n6; i++) {
        monta(i, p); const e = L[i], s = S[i], dx = e.bx - e.ax, dy = e.by - e.ay, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux, amort = 1 - e.feixe, per = 2.48 * Math.max(3, mix(e.ra, e.rb, .5) * 1), cor = COR[i];
        for (let k = 0; k < K; k++) { const tk = t - k / K / 60; let ant = 0;
          for (let j = 0; j <= N; j++) { const x = j / N, d = amort > .02 && e.al > .01 ? forma(s, i, x, tk) * amort : 0, incl = j ? (d - ant) * N / len : 0; ant = d; const px = e.ax + dx * x + nx * d, py = e.ay + dy * x + ny * d, r = mix(e.ra, e.rb, x) * 1.065, U = (x - .5) * len / per, phi = lim((px / W - .5) * 1.3 + luz + incl * 1.6, -1.05, 1.05);
            for (let z = -1; z < 2; z += 2) { F[o] = px + nx * r * z; F[o + 1] = py + ny * r * z; F[o + 2] = U; F[o + 3] = z; F[o + 4] = phi; F[o + 5] = e.feixe; F[o + 6] = e.al * (e.feixe > 0 ? mix(1, 1 - x * x * .9, e.feixe) : 1); F[o + 7] = e.lisa; F[o + 8] = cor[0]; F[o + 9] = cor[1]; F[o + 10] = cor[2]; F[o + 11] = cor[3]; o += 12; } } }
      }
      G.desenha(W, H, dpr, n6);
    }
    const pecas = {pal: $('palheta'), arco: $('arco'), mic: $('mic'), disco: $('disco'), notas: Array.from($('pauta').children)};
    const poe = (el, x, y, extra, vis) => { el.style.visibility = vis ? 'visible' : 'hidden'; if (vis) el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)' + extra; };
    const frase = (id, a, b, c, d) => { const el = $(id), e = sai(tr(p, a, b)), s = tr(p, c, d), v = e * (1 - s); el.style.visibility = v < .01 ? 'hidden' : 'visible'; el.style.opacity = v.toFixed(3); el.style.transform = 'translate3d(0,' + ((1 - e) * 46 - s * 30).toFixed(1) + 'px,0)'; };
    let palY = -1, arcoY = 0, tocou3 = false, tocou4 = false; const torta = Array.from(document.querySelectorAll('.torta i')), GIRO = [[-9, .02], [7, .07], [-5, -.05], [11, .04], [-8, .09], [0, 0]];
    function pinta(t) {
      pauta.g = alto ? Math.min(W * .098, H * .058) : Math.min(W * .052, H * .082); pauta.y = H * (alto ? .36 : .40) - 2 * pauta.g;
      const ab = $('abre'), s = tr(p, .035, .115); ab.style.opacity = (1 - s).toFixed(3); ab.style.visibility = s > .99 ? 'hidden' : 'visible'; ab.style.transform = 'translate3d(0,' + (-s * 60).toFixed(1) + 'px,0)';
      const cor = tr(p, 0, .07); torta.forEach((el, i) => { el.style.transform = 'rotate(' + (GIRO[i][0] * (1 - cor)).toFixed(2) + 'deg) translateY(' + (GIRO[i][1] * (1 - cor)).toFixed(3) + 'em)'; });
      $('apaga').style.opacity = (tr(p, .03, .20) * .90).toFixed(3); $('show').style.opacity = sua(tr(p, .69, .79)).toFixed(3);
      // palheta desce e bate nas seis cordas
      const a = tr(p, .13, .335), pw = pecas.pal.offsetWidth, ph = pw * 1.085, py = mix(-ph * 1.05, H * 1.02, a), px = W * (alto ? .50 : .60) - pw * .34 + Math.sin(a * 3) * W * .05 + sua(tr(a, alto ? .42 : .60, alto ? .72 : 1)) * W * (alto ? .75 : .22); poe(pecas.pal, px, py, ' rotate(' + mix(-16, 12, a).toFixed(1) + 'deg)', a > 0 && a < 1);
      const ponta = py + ph * .9; if (palY > -1) for (let i = 0; i < 6; i++) { const e = L[i]; if (!e.al) continue; const yl = e.ay + (e.by - e.ay) * .62; if ((palY - yl) * (ponta - yl) < 0 && p < .36 && p > .11) { toca(i, alto ? .5 : .62, (ponta > palY ? 1 : -1) * mix(34, 15, i / 5) * (alto ? .7 : 1), .45); Som.nota(ABERTAS[i], 0, 1, 'violao', TORTO[i % 5] * .35, .5); } } palY = ponta;
      // arco
      const b = tr(p, .315, .515), ah = H * 1.6, pe = H * (alto ? .60 : .80), ay = (b < .4 ? mix(0, pe, sua(b / .4)) : b < .7 ? pe - H * .15 * Math.sin((b - .4) / .3 * Math.PI) : mix(pe, 0, sua((b - .7) / .3))) - ah, aw = ah * .15; poe(pecas.arco, W * (alto ? .64 : .68) - aw / 2, ay, ' rotate(7deg)', b > 0 && b < 1);
      const vel = Math.min(1, Math.abs(ay - arcoY) / 14); arcoY = ay; const som = b > .12 && b < .95 ? 1 : 0;
      for (let i = 0; i < 6; i++) { const alvo = som * (3 + vel * 6) * (alto ? .7 : 1) * tr(b, .10 + i * .03, .2 + i * .03); S[i].forca += (alvo - S[i].forca) * .12; }
      if (som && !pinta.arco && Som.on) { [392, 493.88, 587.33].forEach((f, i) => Som.nota(f, 0, 1.6, 'violino', 0, .4 - i * .08)); } pinta.arco = som;
      // notas
      const X = alto ? [.12, .33, .48, .86] : [.16, .33, .50, .80], Y = [1, 2, 2.5, 3], g = pauta.g, fim = tr(p, .655, .70);
      pecas.notas.forEach((el, i) => { const dup = i === 2, w = (dup ? 5.522 : 2.3) * g, e = tr(p, .53 + i * .018, .60 + i * .018), m = mola(e); el.style.width = w.toFixed(1) + 'px'; const hx = dup ? .2555 : .5, hy = dup ? .831 * 5.2 * g : 3.65 * g; el.style.opacity = (Math.min(1, e * 4) * (1 - fim)).toFixed(3); poe(el, W * X[i] - hx * w, pauta.y + Y[i] * g - hy + (1 - m) * -g * (2.2 + i * .5) - fim * 40, ' rotate(' + ((1 - m) * [-46, 38, -30, 52][i]).toFixed(1) + 'deg)', e > 0 && fim < 1); });
      if (p > .60 && p < .70) { if (!tocou3) { tocou3 = true; melodia(false, 'piano'); } } else if (p < .5) tocou3 = false;
      if (p > .9) { if (!tocou4) { tocou4 = true; [196, 293.66, 392, 493.88].forEach((f, i) => Som.nota(f * 2, Som.t + i * .05, 2, 'violao', 0, .4)); } } else if (p < .8) tocou4 = false;
      // microfone e marca
      const m = micro(), up = sai(tr(p, .775, .90)), mw = m.r * (alto ? 1.62 : 1.40), mh = mw * 2; P.style.setProperty('--mic', mw.toFixed(0) + 'px'); poe(pecas.mic, m.x - mw / 2, mix(H * 1.05, m.y - mh * .255, up), '', up > 0);
      const dz = mola(tr(p, .895, .975)); pecas.disco.style.transform = 'translate3d(' + (m.x - 100).toFixed(1) + 'px,' + (m.y - 100).toFixed(1) + 'px,0) scale(' + (Math.max(0, dz) * m.r / 100).toFixed(3) + ')';
      const ft = $('fimt'), fe = sai(tr(p, .885, .955)); ft.style.visibility = fe < .01 ? 'hidden' : 'visible'; ft.style.opacity = fe.toFixed(3); ft.style.transform = 'translate3d(0,' + ((1 - fe) * 50).toFixed(1) + 'px,0)';
      frase('f1', .165, .225, .30, .335); frase('f2', .345, .40, .465, .50); frase('f3', .515, .57, .64, .675); frase('f4', .715, .775, .845, .88);
      if (G && prontas) desenha(t);
    }
    const alvo = () => lim(-C.getBoundingClientRect().top / Math.max(1, C.offsetHeight - H), 0, 1);
    function vivo(t) { if (pega) return true; for (const s of S) { if (s.forca > .03) return true; const v = t - s.t; if (v < 6 && Math.abs(s.a[0]) * Math.exp(-.55 * v) > .3) return true; } return false; }
    function laco() {
      const t = agora(), q = alvo(); p += (q - p) * .16; if (Math.abs(q - p) < .0004) p = q; luz += (luzA - luz) * .08; luzA = p * 2.2 % 1 * .5 + (laco.mx || 0);
      if (p < .06 && !pega && autos < 6 && t > prox && prontas) { autos++; prox = t + 3.1; toca(0, .28 + .4 * Math.random(), (autos % 2 ? 1 : -1) * (alto ? 26 : 40), 1); }
      pinta(t); if (visivel && (p !== q || vivo(t) || Math.abs(luzA - luz) > .004 || (p < .06 && autos < 6))) requestAnimationFrame(laco); else roda = false;
    }
    function acorda() { if (!roda && visivel) { roda = true; requestAnimationFrame(laco); } }
    // puxar com o dedo, com o mouse ou pelo botão
    const perto = ev => { const r = P.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top; if (p > .66) return null; let m = null; for (let i = 0; i < (p > .1 ? 6 : 1); i++) { const e = L[i]; if (!e.al || e.al < .3) continue; const yl = e.ay + (e.by - e.ay) * (x - e.ax) / (e.bx - e.ax), d = Math.abs(y - yl); if (d < Math.max(30, e.ra + 14) && (!m || d < m.d)) m = {i, d, x: lim((x - e.ax) / (e.bx - e.ax), .06, .94), yl, h: 0}; } return m; };
    P.addEventListener('pointerdown', ev => { if (ev.target.closest('a,button')) return; const m = perto(ev); if (!m) return; pega = m; m.id = ev.pointerId; m.tq = ev.pointerType !== 'mouse'; m.y0 = ev.clientY; pega.h = m.tq ? 16 : 2; P.classList.add('pegando'); if (!m.tq) ev.preventDefault(); acorda(); });
    addEventListener('pointermove', ev => { if (pega && ev.pointerId === pega.id) { const r = P.getBoundingClientRect(); pega.h = lim(ev.clientY - r.top - pega.yl, -H * .15, H * .15); acorda(); } else if (ev.pointerType === 'mouse' && p < .7 && ev.target.closest && ev.target.closest('#palco')) { P.classList.toggle('pegavel', !!perto(ev)); laco.mx = (ev.clientX / W - .5) * .5; acorda(); } }, {passive: true});
    const solta = ev => { if (!pega || (ev && ev.pointerId !== pega.id)) return; const q = pega; pega = null; P.classList.remove('pegando'); const h = Math.abs(q.h) < 10 ? 18 : q.h; toca(q.i, q.x, h, p < .1 ? 1 : .3); autos = Math.max(autos, 5); prox = agora() + 5; Som.nota(p < .1 ? 146.83 * 2 : ABERTAS[q.i] * 2, 0, 1, 'violao', p < .1 ? -70 : 0, .6); };
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
    $('puxa').addEventListener('click', () => { autos = 5; prox = agora() + 5; toca(0, .3, alto ? 44 : 78, 1); if (Som.on) melodia(true, 'violao'); });
    Som.ouvir(v => { if (v && visivel && p < .5) { toca(0, .3, alto ? 36 : 60, 1); melodia(true, 'violao'); } });
    const topo = $('cab'), barra = $('barra'), sinc = () => { const b = C.getBoundingClientRect().bottom; topo.classList.toggle('solido', b < innerHeight * .985 || alvo() > .09); const dentro = ['sua-vez', 'aula'].some(id => { const r = $(id).getBoundingClientRect(); return r.top < innerHeight * .7 && r.bottom > innerHeight * .55; }); barra.classList.toggle('vai', b < innerHeight * .4 && !dentro); };
    addEventListener('scroll', () => { sinc(); acorda(); }, {passive: true}); addEventListener('resize', () => { mede(); sinc(); acorda(); });
    new IntersectionObserver(e => { visivel = e[0].isIntersecting; if (visivel) acorda(); }).observe(P); document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); });
    mede(); p = alvo(); sinc(); for (let i = 0; i < 6; i++) monta(i, p); pinta(agora());
    if (G) G.pronto.then(() => { prontas = true; prox = agora() + .35; acorda(); }).catch(() => P.classList.add('cordas-off'));
    if (G) $('cordas').addEventListener('webglcontextlost', () => { prontas = false; P.classList.add('cordas-off'); });
    window.__tl = {pluck: toca, estado: () => ({p, roda, autos}), S};
  }

  /* ---------- toque a sua primeira ---------- */
  let inst = 'violao';
  function jogo() {
    const pen = $('penta'), ag = $('agulha'), bts = Array.from(pen.querySelectorAll('button')), placar = $('placar'), com = $('comeca'), linhas = Array.from(pen.querySelectorAll('.pentagrama__l i')); let j = null;
    const imgs = [0, 1, 2, 2, 3].map(i => pen.querySelectorAll('.nt img')[i]);
    function treme(i) { linhas.forEach((l, k) => l.animate && mov && l.animate([{transform: 'translateY(0)'}, {transform: 'translateY(' + (k % 2 ? 3 : -3) + 'px)'}, {transform: 'translateY(' + (k % 2 ? -2 : 2) + 'px)'}, {transform: 'translateY(0)'}], {duration: 190, iterations: 2})); bts[i].classList.add('tocou'); imgs[i].style.transform = 'translateY(6px)'; setTimeout(() => { bts[i].classList.remove('tocou'); imgs[i].style.transform = ''; }, 200); }
    function bate(i, cents) { treme(i); Som.nota(MEL[i][0], 0, MEL[i][2] * .6, inst, cents || 0, .6); }
    function aperta(i) { if (!j) { bate(i, 0); return; } const t = performance.now() / 1000 - j.t0; let m = -1, d = 9; for (let k = 0; k < 5; k++) { const q = t - MEL[k][1] * j.b; if (j.r[k] === null && Math.abs(q) < Math.abs(d)) { d = q; m = k; } } if (m < 0 || Math.abs(d) > .42) return; j.r[m] = d; bate(m, Math.abs(d) < .12 ? 0 : lim(d * 420, -130, 130)); placar.textContent = Math.abs(d) < .12 ? 'No tempo.' : d < 0 ? 'Um tiquinho cedo.' : 'Um tiquinho tarde.'; }
    function meios() { const r = pen.getBoundingClientRect(); return bts.map(b => { const q = b.getBoundingClientRect(); return q.left + q.width / 2 - r.left; }); }
    function comeca() { if (j) return; const b = .72; j = {b, t0: performance.now() / 1000 + 3 * b, r: [null, null, null, null, null], x: meios(), clique: -4}; com.disabled = true; com.textContent = 'Valendo'; placar.textContent = 'Três, dois…'; ag.style.opacity = mov ? 1 : 0; pen.focus && 0; requestAnimationFrame(anda); }
    function anda() { if (!j) return; const t = performance.now() / 1000 - j.t0, u = t / j.b, x = j.x; let k = 0; while (k < 4 && u > MEL[k + 1][1]) k++; const px = u < 0 ? x[0] + u * (x[1] - x[0]) : k < 4 ? mix(x[k], x[k + 1], (u - MEL[k][1]) / (MEL[k + 1][1] - MEL[k][1])) : x[4] + (u - 3) * (x[1] - x[0]) * .6; ag.style.transform = 'translate3d(' + px.toFixed(1) + 'px,0,0)';
      const c = Math.floor(u); if (c > j.clique) { j.clique = c; if (c < 3) Som.nota(c < 0 ? 1568 : 1174.66, 0, .08, 'piano', 0, .16); if (c < 0 && c > -3) placar.textContent = c === -2 ? 'Três, dois, um…' : 'Já!'; }
      bts.forEach((b, i) => b.classList.toggle('vez-agora', j.r[i] === null && Math.abs(t - MEL[i][1] * j.b) < .26)); if (u < 4.1) requestAnimationFrame(anda); else fim(); }
    function fim() { const r = j.r, bom = r.filter(d => d !== null && Math.abs(d) < .12).length, tocou = r.filter(d => d !== null).length; j = null; ag.style.opacity = 0; bts.forEach(b => b.classList.remove('vez-agora')); com.disabled = false; com.textContent = 'De novo'; placar.textContent = !tocou ? 'A linha passou e ninguém tocou. Acontece até em ensaio.' : bom === 5 ? 'Cinco no tempo. A primeira já saiu limpa!' : bom >= 3 ? bom + ' no tempo. Já dá para reconhecer a música.' : 'Saiu torta. Ótimo: é assim que a primeira sai.'; $('vezw').classList.add('chama'); }
    bts.forEach((b, i) => { b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); aperta(i); }); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) aperta(i); } }); b.addEventListener('click', e => { if (e.detail === 0 && !e.pointerType) aperta(i); }); });
    pen.addEventListener('pointerdown', () => { if (j) aperta(0); }); addEventListener('keydown', e => { if (e.key === ' ' && j && !e.repeat && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !bts.includes(document.activeElement)) { e.preventDefault(); aperta(0); } });
    com.addEventListener('click', comeca);
    const rs = Array.from(document.querySelectorAll('.inst button')), W = $('vezw');
    function troca(b, foco) { rs.forEach(x => { const s = x === b; x.setAttribute('aria-checked', s); x.tabIndex = s ? 0 : -1; }); inst = b.dataset.i; const t = 'uma aula experimental de ' + NOMES[inst]; W.textContent = 'Gostei. Quero ' + t; W.href = wa('Olá! Toquei a minha primeira melodia no site da TL Music e quero marcar ' + t + '.'); if (foco) b.focus(); }
    rs.forEach((b, i) => { b.addEventListener('click', () => { troca(b); Som.nota(392, 0, .6, inst, 0, .6); }); b.addEventListener('keydown', e => { const d = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0; if (d) { e.preventDefault(); troca(rs[(i + d + rs.length) % rs.length], true); } }); });
    const s2 = $('som2'); s2.addEventListener('click', () => Som.liga(!Som.on)); Som.ouvir(v => { s2.setAttribute('aria-pressed', v); s2.textContent = v ? 'Desligar o som' : 'Ligar o som'; });
  }

  /* ---------- ondas dos cursos ---------- */
  function ondas() {
    document.querySelectorAll('.linha__b').forEach(b => { const li = b.closest('.linha'), g = b.querySelector('path'); let an; b.addEventListener('click', () => { li.classList.add('toca'); Som.nota(392, 0, 1.1, b.dataset.inst, 0, .6); if (an) an.cancel(); if (g.animate && mov) { an = g.animate([{transform: 'scaleY(1)'}, {transform: 'scaleY(-1)'}, {transform: 'scaleY(1)'}], {duration: 130, iterations: 9}); g.style.transformOrigin = '50% 50%'; g.style.transformBox = 'view-box'; an.onfinish = () => li.classList.remove('toca'); } else setTimeout(() => li.classList.remove('toca'), 900); }); });
    document.querySelectorAll('[data-escolhe]').forEach(a => a.addEventListener('click', () => { const r = document.querySelector('#form input[value="' + a.dataset.escolhe + '"]'); if (r) { r.checked = true; r.dispatchEvent(new Event('change', {bubbles: true})); } }));
  }

  /* ---------- recado: cada resposta é uma nota ---------- */
  function recado() {
    const f = $('form'); if (!f) return; const ESC = [[-1, 587.33], [0, 493.88], [.5, 440], [1, 392], [-.5, 523.25], [2, 329.63]], grupos = ['inst', 'quem', 'nivel', 'hora'];
    const T = {quem: {mim: 'A aula é para mim.', crianca: 'A aula é para uma criança.', outra: 'A aula é para outra pessoa.'}, hora: {manha: 'Prefiro de manhã.', tarde: 'Prefiro à tarde.', noite: 'Prefiro à noite.', sabado: 'Prefiro no sábado.'}};
    const val = g => { const r = f.querySelector('input[name=' + g + ']:checked'); return r ? r.value : ''; }, idx = g => Array.from(f.querySelectorAll('input[name=' + g + ']')).findIndex(r => r.checked);
    function nivel(v, q) { if (!v) return ''; const eu = !q || q === 'mim'; return eu ? {nunca: 'Nunca toquei.', parou: 'Já toquei, parei e quero voltar.', toca: 'Já toco e quero continuar.'}[v] : {nunca: 'Nunca tocou.', parou: 'Já tocou, parou e quer voltar.', toca: 'Já toca e quer continuar.'}[v]; }
    function monta() { const i = val('inst'), n = $('nome').value.trim(); let m = 'Olá! Vi o site da TL Music e quero marcar uma aula experimental' + (i && i !== 'outro' ? ' de ' + NOMES[i] : '') + '.'; if (i === 'outro') m += ' Ainda não sei qual instrumento escolher.'; [T.quem[val('quem')], nivel(val('nivel'), val('quem')), T.hora[val('hora')]].forEach(x => { if (x) m += ' ' + x; }); if (n) m += ' Meu nome é ' + n + '.'; $('recado').textContent = m; $('envia').href = wa(m); }
    const nt = g => document.querySelector('.folha__p [data-p=' + g + ']'), GI = grupos.map((g, k) => o => ESC[(o * 2 + k * 3) % ESC.length]);
    grupos.forEach((g, k) => f.querySelectorAll('input[name=' + g + ']').forEach((r, o) => r.addEventListener('change', () => { const e = GI[k](o), b = nt(g); b.style.setProperty('--y', e[0]); b.classList.add('on'); Som.nota(e[1], 0, .6, NOMES[val('inst')] ? val('inst') : 'violao', 0, .6); monta(); })));
    $('nome').addEventListener('input', monta);
    $('ouve').addEventListener('click', () => { if (!Som.on) Som.liga(true); let k = 0; const q = grupos.filter(g => idx(g) >= 0), ins = NOMES[val('inst')] ? val('inst') : 'violao'; if (!q.length) { const r = f.querySelector('input'); r.focus(); return; } q.forEach(g => { const e = GI[grupos.indexOf(g)](idx(g)), t = k++ * .42; Som.nota(e[1], Som.t + .1 + t, k === q.length ? 1.2 : .4, ins, 0, .6); setTimeout(() => { nt(g).classList.add('bate'); setTimeout(() => nt(g).classList.remove('bate'), 180); }, 100 + t * 1000); }); });
    monta();
  }

  function menu() {
    const b = $('menu'), g = $('gaveta'), abre = v => { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar o menu' : 'Abrir o menu'); g.hidden = !v; $('cab').classList.toggle('aberto', v); };
    b.addEventListener('click', () => abre(g.hidden)); g.addEventListener('click', e => { if (e.target.closest('a')) abre(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
    const s = $('som'); s.addEventListener('click', () => Som.liga(!Som.on)); Som.ouvir(v => { s.setAttribute('aria-pressed', v); s.querySelector('span').textContent = v ? 'Desligar o som' : 'Ligar o som'; });
    if (!mov && 'IntersectionObserver' in window) new IntersectionObserver(e => $('barra').classList.toggle('vai', !e[0].isIntersecting)).observe($('cena'));
  }
  menu(); cena(); jogo(); ondas(); recado();
})();
