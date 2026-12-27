(function () {
  'use strict';
  const $ = id => document.getElementById(id), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mis = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);
  const ZAP = 'https://wa.me/5511970677131?text=';

  // menu
  const alto = $('alto'), menu = $('menu'), gav = $('gaveta');
  const abre = v => { menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !v; if (v) alto.classList.add('solido'); else topo(); };
  menu.addEventListener('click', () => abre(menu.getAttribute('aria-expanded') !== 'true'));
  gav.addEventListener('click', e => e.target.closest('a') && abre(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) { abre(false); menu.focus(); } });
  const cena = $('cena');
  function topo() { if (!gav.hidden) return; const limite = calmo ? cena.querySelector('.abre') : cena; alto.classList.toggle('solido', limite.getBoundingClientRect().bottom < innerHeight * .97); }
  addEventListener('scroll', topo, { passive: true }); topo();

  // a cena: portão, bosque, piscina
  function initCena() {
    if (calmo) return;
    document.documentElement.classList.add('motion');
    const palco = $('palco'), tela = $('tela'), g = tela.getContext('2d'), fe = $('fe'), fd = $('fd'), fb = $('fb'), fc = $('fc'), ta = $('ta'), tb = $('tb'), as = $('assina'), T = [$('t1'), $('t2'), $('t3'), $('t4')], txt = [...document.querySelectorAll('.folha__txt')];
    const im = s => { const i = new Image(); i.src = './assets/' + s + '.webp'; i.onload = () => { vel = 1; acorda(); }; return i; };
    const bola = im('bola'), agua = im('agua'), gota = im('gota');
    let W = 0, H = 0, D = 1, cel = false, atual = 0, vel = 0, rodando = false, visivel = true, novo = true, pts = [], ff = null, L = {};
    const ORE = new Path2D('M240 172C222 150 206 142 190 142C158 144 142 190 138 245C136 276 141 291 156 291C186 291 204 262 215 230'), ORD = new Path2D('M360 172C372 160 386 150 402 150C436 150 452 200 464 250C470 280 462 296 444 296C412 294 394 262 388 232C382 204 384 184 360 172Z'), NAR = new Path2D('M301 313C312 298 337 304 337 324C352 319 366 332 363 349C360 366 340 370 328 366C322 380 310 388 301 388C292 388 280 380 274 366C262 370 242 366 239 349C236 332 250 319 265 324C265 304 290 298 301 313Z'), BOC = new Path2D('M301 382V424C299 444 281 456 256 454M301 424C303 444 321 456 346 454');
    function cara(c) { c.lineCap = c.lineJoin = 'round'; c.lineWidth = 14; c.stroke(ORE); c.lineWidth = 12; c.stroke(BOC); c.fill(ORD); c.fill(NAR); for (const x of [252, 350]) { c.beginPath(); c.ellipse(x, 256, 11, 21, 0, 0, 7); c.fill(); } }
    function pontos() { const c = document.createElement('canvas'); c.width = 600; c.height = 500; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = q.strokeStyle = '#fff'; cara(q); const d = q.getImageData(0, 0, 600, 500).data, r = []; let s = 7; const al = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let y = 134; y < 470; y += 8.4) for (let x = 130; x < 474; x += 8.4) { const X = x + al() * 3, Y = y + al() * 3; if (d[((Y | 0) * 600 + (X | 0)) * 4 + 3] > 120) r.push({ x: X - 301, y: Y - 298, a: al(), b: al(), c: al() }); } return r; }
    pts = pontos();
    // marca pronta, guardada como imagem
    function marca(tam) { const c = document.createElement('canvas'), k = tam * D / 350; c.width = 360 * k; c.height = 350 * k; const q = c.getContext('2d'); q.scale(k, k); q.translate(-121, -124); q.fillStyle = q.strokeStyle = '#FFF6E9'; cara(q); return c; }
    function mede() {
      cel = innerWidth < 768 || innerHeight > innerWidth; const w = palco.clientWidth, h = palco.clientHeight; if (w !== W || h !== H) { W = w; H = h; D = Math.min(devicePixelRatio || 1, cel ? 1.75 : 1.5); novo = true; }
      // caminho da bolinha: [início, fim, x0, y0, tamanho0, x1, y1, tamanho1, altura do pulo]
      L = cel ? { r: 34, q: [[0, .05, .78, .93, 1, .78, .93, 1, 0], [.05, .17, .78, .93, 1, .52, .86, .92, .30], [.17, .27, .52, .86, .92, .26, .79, .78, .16], [.27, .36, .26, .79, .78, .62, .74, .62, .11], [.36, .48, .62, .74, .62, .46, .80, .74, .12], [.48, .57, .46, .80, .74, .20, .86, .9, .15], [.57, .65, .20, .86, .9, .60, .80, .8, .17], [.65, .76, .60, .80, .8, .62, .585, .72, .34]], ag: Math.max(230, W * .4), cara: Math.min(W * .54, H * .25), cx: .5, cy: 0 }
        : { r: 50, q: [[0, .05, .555, .925, 1, .555, .925, 1, 0], [.05, .17, .555, .925, 1, .70, .86, .95, .34], [.17, .27, .70, .86, .95, .83, .78, .74, .20], [.27, .36, .83, .78, .74, .66, .72, .56, .13], [.36, .48, .66, .72, .56, .46, .76, .62, .15], [.48, .57, .46, .76, .62, .30, .82, .8, .18], [.57, .65, .30, .82, .8, .52, .80, .84, .22], [.65, .76, .52, .80, .84, .78, .615, .74, .42]], ag: Math.min(W * .36, 560), cara: Math.min(W * .22, H * .36, 330), cx: .78, cy: .475 };
      if (cel) L.cy = (H - (W < 768 ? 142 : 190) - L.cara * .48) / H; L.r *= cel ? Math.min(1.6, W / 390) : Math.min(1.25, Math.max(.75, W / 1440)); ff = null; vel = 1;
    }
    const alvo = () => lim(-cena.getBoundingClientRect().top / (cena.offsetHeight - H));
    // tronco cruza da direita para a esquerda; devolve onde a foto nova começa
    function cruza(el, t, v, extra) { const w = el.offsetWidth, x = mis(W + w * .15 + extra, -w * 1.15 - extra * v, t); el.style.transform = `translate3d(${x.toFixed(1)}px,${el.dataset.y || 0}px,0)`; return x + w * .5; }
    function corte(el, x) { const v = x < W; el.style.visibility = v ? 'visible' : 'hidden'; if (v) { const c = Math.max(0, x); el.style.clipPath = c > 0 ? `inset(0 0 0 ${c.toFixed(1)}px)` : 'none'; } }
    function desenha(p) {
      if (novo) { tela.width = Math.round(W * D); tela.height = Math.round(H * D); T.forEach(t => { t.dataset.y = -(t.offsetHeight - H) * .5; }); novo = false; }
      const ab = sua(tr(p, .03, .25)), an = 5 + ab * 97, zo = 1 + ab * .22;
      fe.style.transform = `rotateY(${an.toFixed(2)}deg) scale(${zo.toFixed(3)})`; fd.style.transform = `rotateY(${(-an).toFixed(2)}deg) scale(${zo.toFixed(3)})`; fe.style.visibility = fd.style.visibility = an > 90 ? 'hidden' : 'visible';
      const so = 1 - tr(p, .05, .13); txt.forEach(t => { t.style.opacity = so; t.style.pointerEvents = so < .5 ? 'none' : 'auto'; });
      const a = sua(tr(p, .15, .21)); ta.style.opacity = a; ta.style.visibility = a ? 'visible' : 'hidden'; ta.style.transform = `translateY(${((1 - a) * 40).toFixed(1)}px)`;
      const w1 = sua(tr(p, .33, .47)), w2 = sua(tr(p, .575, .70));
      const x1 = cruza(T[0], w1, 1, 0); cruza(T[1], tr(p, .30, .43), 1, W * .1); corte(fb, x1);
      const x2 = cruza(T[3], w2, 1, 0); cruza(T[2], tr(p, .55, .68), 1, W * .1); corte(fc, x2);
      tb.style.opacity = 1; as.style.opacity = tr(p, .87, .92);
      // canvas
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      // poeira na luz
      g.globalCompositeOperation = 'lighter'; const po = tr(p, .08, .2) * (1 - tr(p, .62, .7)); if (po) for (let i = 0; i < 26; i++) { const k = i * 61.7, z = .4 + (i % 7) / 9, x = ((k * 13.3 + p * 900 * z) % (W + 60)) - 30, y = ((k * 7.9 + Math.sin(p * 9 + i) * 40 - p * 260 * z) % H + H) % H * .72; g.globalAlpha = po * (.10 + .22 * z); g.fillStyle = '#FFE9A8'; g.beginPath(); g.arc(x, y, 1.2 + z * 2.6, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      const s = L.q.find(q => p <= q[1]); const ul = L.q[7], qx = ul[5] * W, qy = ul[6] * H;
      if (s && bola.naturalWidth) {
        const t = tr(p, s[0], s[1]), x = mis(s[2], s[5], t) * W, ch = mis(s[3], s[6], t) * H, r = L.r * mis(s[4], s[7], t), al = 4 * t * (1 - t) * s[8] * H, y = ch - r - al, am = s[8] && t > 0 ? Math.max(0, 1 - Math.min(t, 1 - t) / .09) * .16 : 0;
        if (s !== ul || t < .5) { const f = 1 - lim(al / (H * .42)) * .75; g.save(); g.translate(x + al * .22, ch + r * .02); g.scale(1, .24); const sm = g.createRadialGradient(0, 0, 0, 0, 0, r * (1.25 + al / H)); sm.addColorStop(0, `rgba(22,8,4,${.72 * f})`); sm.addColorStop(1, 'rgba(22,8,4,0)'); g.fillStyle = sm; g.beginPath(); g.arc(0, 0, r * (1.25 + al / H), 0, 7); g.fill(); g.restore(); }
        const q = Math.floor(((p * 64) % 14 + 14) % 14), af = s === ul ? tr(t, .965, 1) : 0; g.save(); if (af) { g.beginPath(); g.rect(0, 0, W, ch + 2); g.clip(); } g.translate(x, y + r + af * r * 2.1); g.scale(1 + am, 1 - am); g.drawImage(bola, q * 160, 0, 160, 160, -r * 1.1, -r * 2.1, r * 2.2, r * 2.2); g.restore();
      }
      // respingo
      const e = tr(p, .755, .86); if (e > 0 && agua.naturalWidth) {
        for (let i = 0; i < 4; i++) { const u = tr(p, .76 + i * .022, .90 + i * .024); if (u > 0 && u < 1) { g.strokeStyle = `rgba(214,240,232,${(.55 * (1 - u) * Math.min(1, u * 6)).toFixed(3)})`; g.lineWidth = 2.4 * (1 - u) + .6; g.beginPath(); g.ellipse(qx, qy, u * L.ag * .74, u * L.ag * .74 * .30, 0, 0, 7); g.stroke(); } }
        if (e < 1) { const f = Math.min(7, e * 8), i = Math.floor(f), h = agua.naturalHeight, S = L.ag; g.globalAlpha = 1 - tr(e, .86, 1); g.drawImage(agua, i * h, 0, h, h, qx - S / 2, qy - S * .655, S, S); g.globalAlpha = 1; }
      }
      // gotas que viram o rosto da marca
      const m = tr(p, .775, .915); if (m > 0 && gota.naturalWidth) {
        const k = L.cara / 350, fim = sua(tr(p, .905, .955)), cx = L.cx * W, cy = L.cy * H;
        if (fim < 1) for (const o of pts) { const t = lim((m - o.a * .34) / .66); if (!t) continue; const u = sua(t), alt = (cel ? .16 : .24) * H * (.6 + o.b), x = mis(qx + (o.c - .5) * L.ag * .34, cx + o.x * k, u), y = mis(qy, cy + o.y * k, u) - Math.sin(Math.PI * Math.min(1, t * 1.02)) * alt * (1 - u * .4), z = mis(5 + o.b * 13, 14.5, u) * k * 1.12; g.globalAlpha = Math.min(1, t * 8) * (1 - fim); g.drawImage(gota, x - z / 2, y - z / 2, z, z); }
        if (fim) { ff = ff || marca(L.cara); g.globalAlpha = fim; g.drawImage(ff, cx - 180 * k, cy - 174 * k, 360 * k, 350 * k); } g.globalAlpha = 1;
      }
    }
    function passo() { const a = alvo(), d = a - atual; atual = Math.abs(d) < .0004 ? a : atual + d * .17; desenha(atual); vel = 0; if ((atual !== a || novo) && visivel) requestAnimationFrame(passo); else rodando = false; }
    function acorda() { if (!rodando && visivel) { rodando = true; requestAnimationFrame(passo); } }
    mede(); atual = alvo(); acorda();
    addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', () => { mede(); acorda(); });
    new IntersectionObserver(e => { visivel = e[0].isIntersecting; acorda(); }, { rootMargin: '10%' }).observe(cena);
  }
  initCena();

  // jogue a bolinha
  (function () {
    const campo = $('campo'), zs = [...campo.querySelectorAll('.zona')], b = $('bola'), chao = b.parentNode, dica = $('dica'); let x = 0, y = 0, q = 0, pega = null, voa = 0;
    const DIZ = ['Caiu no bosque. Jogue de novo.', 'Caiu no pátio. Jogue de novo.', 'Caiu na piscina. Jogue de novo.', 'Caiu na hora da soneca. Jogue de novo.'], escolhe = (i, jogou) => { zs.forEach((z, k) => { z.classList.toggle('is-on', k === i); z.setAttribute('aria-pressed', k === i); }); dica.textContent = jogou ? DIZ[i] : 'Arraste e solte. Onde ela cair, a gente mostra o que tem.'; };
    const poe = (e = 1) => { b.style.transform = `translate3d(${x}px,${y}px,0) scale(${e})`; b.style.backgroundPositionX = `calc(var(--d) * ${-((Math.floor(q) % 14 + 14) % 14)})`; chao.style.setProperty('--som', lim(1 + y / 90)); };
    zs.forEach((z, i) => z.addEventListener('click', () => { if (!voa) escolhe(i); }));
    function lanca(px, py) { // ponto de queda na tela
      const r = campo.getBoundingClientRect(); px = lim(px, r.left + 8, r.right - 8); py = lim(py, r.top + 40, r.bottom - 30);
      let i = zs.findIndex(z => { const k = z.getBoundingClientRect(); return innerWidth < 768 ? py >= k.top && py < k.bottom : px >= k.left && px < k.right; }); if (i < 0) i = 0;
      const o = b.getBoundingClientRect(), x0 = x, y0 = y, x1 = x + px - (o.left + o.width / 2), y1 = y + py - (o.top + o.height / 2), t0 = performance.now(), dur = calmo ? 1 : 780; voa = 1;
      const f = n => { const t = lim((n - t0) / dur), arco = t < .72 ? Math.sin(t / .72 * Math.PI) * 130 : Math.sin((t - .72) / .28 * Math.PI) * 34, k = Math.min(1, t / .72); x = mis(x0, x1, k); y = mis(y0, y1, k) - arco; q += .45; poe(mis(1, .62, k)); if (t < 1) return requestAnimationFrame(f); escolhe(i, true); setTimeout(volta, calmo ? 0 : 900); };
      requestAnimationFrame(f);
    }
    function volta() { const x0 = x, y0 = y, t0 = performance.now(), dur = calmo ? 1 : 620; const f = n => { const t = lim((n - t0) / dur), k = sua(t); x = mis(x0, 0, k); y = mis(y0, 0, k) - Math.sin(t * Math.PI) * 60; q -= .5; poe(mis(.62, 1, k)); if (t < 1) return requestAnimationFrame(f); x = y = 0; poe(); voa = 0; }; requestAnimationFrame(f); }
    let seg = 0, moveu = false;
    b.addEventListener('pointerdown', e => { if (voa) return; b.setPointerCapture(e.pointerId); pega = { x: e.clientX, y: e.clientY, h: [[e.clientX, e.clientY, e.timeStamp]] }; moveu = false; });
    b.addEventListener('pointermove', e => { if (!pega) return; x = e.clientX - pega.x; y = e.clientY - pega.y; if (Math.hypot(x, y) > 6) moveu = true; pega.h.push([e.clientX, e.clientY, e.timeStamp]); if (pega.h.length > 6) pega.h.shift(); q += .12; poe(); });
    const solta = e => { if (!pega) return; const h = pega.h.filter(k => e.timeStamp - k[2] < 110), a = h[0] || [e.clientX, e.clientY, e.timeStamp], dt = Math.max(16, e.timeStamp - a[2]), vx = lim((e.clientX - a[0]) / dt, -3, 3), vy = lim((e.clientY - a[1]) / dt, -3, 3); pega = null; if (!moveu) { x = y = 0; poe(); return; } lanca(e.clientX + vx * 260, Math.min(e.clientY + vy * 260, campo.getBoundingClientRect().bottom - 60)); };
    b.addEventListener('pointerup', solta); b.addEventListener('pointercancel', () => { pega = null; if (!voa) { voa = 1; volta(); } });
    b.addEventListener('click', () => { if (voa || moveu) { moveu = false; return; } const at = zs.findIndex(z => z.classList.contains('is-on')); seg = (at + 1) % 4; const r = zs[seg].getBoundingClientRect(); lanca(r.left + r.width / 2, r.top + r.height / 2); });
  })();

  // ficha do AUluno
  (function () {
    const f = $('ficha'), patas = $('patas'), tt = $('trilha-t'), rec = $('recado'), env = $('enviar'), nome = $('cao'); let ant = -1;
    const TR = [['M40 372C90 356 120 350 150 356C176 362 176 330 150 334C128 338 134 368 170 350C220 326 262 330 300 306C352 274 372 240 410 214', 25, 95, 'Um passo, uma pausa, outro passo.'], ['M40 372C120 380 150 290 96 236C52 190 130 130 206 176C290 226 210 320 306 346C410 374 420 250 356 196C310 150 380 70 460 110C530 146 500 220 590 200', 27, 55, 'Volta em tudo antes de ir em frente.'], ['M40 372C180 320 420 170 610 60', 42, 34, 'Linha reta até a turma.']];
    const JE = ['fica na porta, olhando', 'cheira tudo primeiro', 'já entra correndo'];
    function trilha(i) { if (i === ant) return; ant = i; const [d, passo, ms, t] = TR[i], p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); patas.textContent = ''; const L = p.getTotalLength(); let n = 0; for (let s = 6; s < L; s += passo) { const a = p.getPointAtLength(s), b = p.getPointAtLength(Math.min(L, s + 3)), an = Math.atan2(b.y - a.y, b.x - a.x), l = n % 2 ? 9 : -9, u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#pata'); u.setAttribute('transform', `translate(${(a.x - Math.sin(an) * l).toFixed(1)} ${(a.y + Math.cos(an) * l).toFixed(1)}) rotate(${(an * 57.3 + 90).toFixed(0)}) scale(1.02)`); u.style.animationDelay = n * ms + 'ms'; patas.appendChild(u); n++; } tt.textContent = t; }
    function escreve() { const j = +f.elements.jeito.value, qr = f.elements.quer.value, n = nome.value.trim().replace(/\s+/g, ' '); trilha(j); const m = `Olá! Vi o site do Bosque do Cão. ${n ? 'Meu cachorro se chama ' + n + ' e, em lugar novo, ' : 'Meu cachorro, em lugar novo, '}${JE[j]}. Quero saber sobre ${qr}. Como faço para conhecer o espaço?`; rec.textContent = m; env.href = ZAP + encodeURIComponent(m); }
    f.addEventListener('input', escreve); escreve();
  })();
})();
