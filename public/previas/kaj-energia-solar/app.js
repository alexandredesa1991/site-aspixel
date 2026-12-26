(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const raiz = document.documentElement, calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = function (v) { return Math.max(0, Math.min(1, v)); }, trecho = function (v, a, b) { return lim((v - a) / (b - a)); }, suave = function (t) { return t * t * (3 - 2 * t); }, mix = function (a, b, t) { return a + (b - a) * t; };
  raiz.classList.add('viva');

  /* A cena: foto suja embaixo, foto limpa por cima através de uma máscara.
     A máscara e o rodo usam a mesma câmera que desenhou o telhado, por isso acompanham a perspectiva. */
  function cena() {
    const secao = $('inicio'), palco = $('palco'), cv = $('vidro'), limpo = $('limpo'), dica = $('dica');
    if (calmo || !cv.getContext || !window.TELHADO) return;
    raiz.classList.add('motion'); dica.hidden = false;
    const c = cv.getContext('2d'), rodoM = document.createElement('canvas'), m = rodoM.getContext('2d'), dedoM = document.createElement('canvas'), d = dedoM.getContext('2d'), E = .5, PASSO = 1.782, TOPO = 5.32, DIR = 3.434;
    let W = 0, H = 0, dpr = 1, largo = true, P = null, inv = null, area = null, faixas = [], visto = -1, visivel = 0, rodando = false, sujou = true, ultimo = null, limpou = 0;

    const proj = function (x, y, z) { const w = P[2][0] * x + P[2][1] * y + P[2][2] * z + P[2][3]; return [area.x + (P[0][0] * x + P[0][1] * y + P[0][2] * z + P[0][3]) / w * area.w, area.y + (P[1][0] * x + P[1][1] * y + P[1][2] * z + P[1][3]) / w * area.h, w]; };
    function inversa(a) { const A = [a[0][0], a[0][1], a[0][3], a[1][0], a[1][1], a[1][3], a[2][0], a[2][1], a[2][3]], q = function (i, j, k, l) { return A[i] * A[j] - A[k] * A[l]; }; return [q(4, 8, 5, 7), q(2, 7, 1, 8), q(1, 5, 2, 4), q(5, 6, 3, 8), q(0, 8, 2, 6), q(2, 3, 0, 5), q(3, 7, 4, 6), q(1, 6, 0, 7), q(0, 4, 1, 3)]; }
    const chao = function (px, py) { const u = (px - area.x) / area.w, v = (py - area.y) / area.h, w = inv[6] * u + inv[7] * v + inv[8]; return [(inv[0] * u + inv[1] * v + inv[2]) / w, (inv[3] * u + inv[4] * v + inv[5]) / w]; };

    function preparar() {
      W = palco.clientWidth; H = palco.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1); largo = window.innerWidth > 820; P = window.TELHADO[largo ? 'g' : 'p']; inv = inversa(P);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); [rodoM, dedoM].forEach(function (k) { k.width = Math.round(W * E); k.height = Math.round(H * E); }); limpou = 0;
      const iw = largo ? 1920 : 860, ih = largo ? 1100 : 1620, e = Math.max(W / iw, H / ih); area = { x: (W - iw * e) / 2, y: (H - ih * e) * (largo ? .62 : 0), w: iw * e, h: ih * e };
      faixas = []; let soma = 0; const n = 6, alt = PASSO / 2;
      for (let i = 0; i < n; i++) { const y1 = i ? TOPO - i * alt : TOPO + .02, y0 = i === n - 1 ? -.02 : TOPO - (i + 1) * alt, ym = (y0 + y1) / 2; let a = 9, b = -9; for (let x = -5.65; x <= DIR; x += .05) { const q = proj(x, ym, 0); if (q[2] > .2 && q[0] > -W * .05 && q[0] < W * 1.05) { a = Math.min(a, x); b = Math.max(b, x); } } const alto = Math.abs(proj((a + b) / 2, y0, 0)[1] - proj((a + b) / 2, y1, 0)[1]), peso = Math.pow(alto / H, .55) + .12; faixas.push({ y0: y0, y1: y1, a: a - .25, b: Math.min(DIR + .02, b + .25), ini: soma, fim: soma + peso, dir: i % 2 ? -1 : 1 }); soma += peso; }
      faixas.forEach(function (f) { f.ini /= soma; f.fim /= soma; }); visto = -1;
    }
    const ruga = function (y, k) { return Math.sin(y * 19 + k) * .012 + Math.sin(y * 47 + k * 3) * .006; };
    function pol(g, pts, esc) { g.beginPath(); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0] * esc, p[1] * esc); }); g.closePath(); g.fill(); }
    function pedaco(f, x) { const de = f.dir > 0 ? f.a : f.b, pts = [], n = 10; for (let i = 0; i <= n; i++) pts.push(proj(de, mix(f.y0 - .012, f.y1, i / n), 0)); for (let i = 12; i >= 0; i--) pts.push(proj(mix(x, de, 1 - i / 12) , f.y1, 0)); pts.length = n + 1; for (let i = n; i >= 0; i--) { const y = mix(f.y0 - .012, f.y1, i / n); pts.push(proj(x + ruga(y, f.ini * 9), y, 0)); } pol(m, pts, E); }

    function rodo(f, x) {
      const s = f.dir, H1 = area.h, esc = function (w) { return H1 / w; }, y0 = f.y0 - .03, y1 = f.y1 + .03, ym = (y0 + y1) / 2; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // película de água atrás do rodo, que vai secando
      for (let i = 0; i < 7; i++) { const a = x - s * i * .055, b = x - s * (i + 1) * .055; if ((b - f.a) * (b - f.b) > 0) break; c.fillStyle = 'rgba(225,243,255,' + (.20 * (1 - i / 7)).toFixed(3) + ')'; pol(c, [proj(a, f.y0, 0), proj(a, f.y1, 0), proj(b, f.y1, 0), proj(b, f.y0, 0)], 1); }
      // espuma empurrada à frente: uma faixa cheia e, na borda, bolhas soltas
      [[.10, .30], [.07, .45], [.045, .75]].forEach(function (z) { const pts = [], n = 16; for (let i = 0; i <= n; i++) pts.push(proj(x, mix(f.y0, f.y1, i / n), .01)); for (let i = n; i >= 0; i--) { const y = mix(f.y0, f.y1, i / n); pts.push(proj(x + s * z[0] * (1 + Math.sin(y * 23 + x * 5) * .28 + Math.sin(y * 57 - x * 8) * .2), y, .01)); } c.fillStyle = 'rgba(246,251,254,' + z[1] + ')'; pol(c, pts, 1); });
      for (let i = 0; i < 150; i++) { const r1 = (i * .618) % 1, r2 = (i * .377 + .13) % 1, q = proj(x + s * (.015 + r2 * r2 * .15) + Math.sin(x * 9 + i) * .006, mix(f.y0, f.y1, r1), .012), R = esc(q[2]) * (.007 + ((i * .271) % 1) * .018) * (1 - r2 * .5); c.fillStyle = 'rgba(120,120,112,.16)'; c.beginPath(); c.ellipse(q[0] + R * .3, q[1] + R * .45, R * 1.1, R * .8, 0, 0, 6.3); c.fill(); c.fillStyle = i % 3 ? 'rgba(255,255,255,.90)' : 'rgba(226,238,246,.92)'; c.beginPath(); c.ellipse(q[0], q[1], R, R * .8, 0, 0, 6.3); c.fill(); }
      // sombra, borracha e barra
      c.fillStyle = 'rgba(8,16,34,.34)'; pol(c, [proj(x - s * .02, y0, 0), proj(x - s * .02, y1, 0), proj(x - s * .13, y1 - .05, 0), proj(x - s * .13, y0 - .05, 0)], 1);
      c.fillStyle = '#10131a'; pol(c, [proj(x, y0, 0), proj(x, y1, 0), proj(x, y1, .05), proj(x, y0, .05)], 1);
      const A = proj(x - .028, ym, .09), B = proj(x + .028, ym, .09), g = c.createLinearGradient(A[0], A[1], B[0], B[1]); g.addColorStop(0, '#ffd45a'); g.addColorStop(.4, '#ff9d1e'); g.addColorStop(1, '#d9530f');
      c.fillStyle = '#b8430c'; pol(c, [proj(x + .028, y0, .045), proj(x + .028, y1, .045), proj(x + .028, y1, .09), proj(x + .028, y0, .09)], 1); c.fillStyle = '#c94d0d'; pol(c, [proj(x - .028, y0, .045), proj(x + .028, y0, .045), proj(x + .028, y0, .09), proj(x - .028, y0, .09)], 1); c.fillStyle = g; pol(c, [proj(x - .028, y0, .09), proj(x - .028, y1, .09), proj(x + .028, y1, .09), proj(x + .028, y0, .09)], 1);
      // cabo: sai do meio da barra e vem na direção de quem olha
      const q0 = proj(x, ym, .10), alvo = proj(mix(x, largo ? 1.0 : .55, .35), Math.min(-.55, ym - 1.4), .62); const dx = alvo[0] - q0[0], dy = alvo[1] - q0[1], L = Math.hypot(dx, dy) || 1, k = Math.max(1, (H * 1.1 - q0[1]) / Math.max(1, dy)), fx = q0[0] + dx * k, fy = q0[1] + dy * k, nx = -dy / L, ny = dx / L, r0 = esc(q0[2]) * .013, r1 = Math.min(r0 * 3.2, esc(alvo[2]) * .015 * Math.min(k, 1.6)); const ga = c.createLinearGradient(fx - nx * r1, fy - ny * r1, fx + nx * r1, fy + ny * r1);
      ga.addColorStop(0, '#7f8b99'); ga.addColorStop(.3, '#f7fafc'); ga.addColorStop(.55, '#c3cdd8'); ga.addColorStop(1, '#5c6877'); c.fillStyle = 'rgba(8,16,34,.20)'; const ds = r1 * 2.6; pol(c, [[q0[0] - nx * r0 + 2, q0[1] + r0 * 2], [q0[0] + nx * r0 + 2, q0[1] + r0 * 2], [fx + nx * r1 + ds, fy + ds], [fx - nx * r1 + ds, fy + ds]], 1);
      c.fillStyle = ga; pol(c, [[q0[0] - nx * r0, q0[1] - ny * r0], [q0[0] + nx * r0, q0[1] + ny * r0], [fx + nx * r1, fy + ny * r1], [fx - nx * r1, fy - ny * r1]], 1); c.fillStyle = '#1b2433'; c.beginPath(); c.arc(q0[0], q0[1], r0 * 1.9, 0, 6.3); c.fill(); c.fillStyle = '#ffb21a'; c.beginPath(); c.arc(q0[0], q0[1], r0 * .9, 0, 6.3); c.fill();
    }
    function pintar(t) {
      if (!limpo.complete || !limpo.naturalWidth) return; m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, rodoM.width, rodoM.height); m.fillStyle = '#000'; let atual = null;
      faixas.forEach(function (f) { if (t <= f.ini) return; const k = lim((t - f.ini) / (f.fim - f.ini)), x = f.dir > 0 ? mix(f.a, f.b, k) : mix(f.b, f.a, k); pedaco(f, k >= 1 ? (f.dir > 0 ? f.b : f.a) : x); if (k < 1) atual = [f, x]; }); if (limpou) m.drawImage(dedoM, 0, 0);
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.drawImage(rodoM, 0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-in'; c.drawImage(limpo, area.x * dpr, area.y * dpr, area.w * dpr, area.h * dpr); c.globalCompositeOperation = 'source-over'; if (atual) rodo(atual[0], atual[1]);
    }
    function texto(el, p, a, b, e, f) { const en = a < 0 ? 1 : suave(trecho(p, a, b)), s = f ? trecho(p, e, f) : 0, o = en * (1 - s); el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + ((1 - en) * 30 - s * 30).toFixed(1) + 'px,0)'; }
    function mostrar(p) { if (p === visto && !sujou) return; visto = p; sujou = false; pintar(mix(.18, 1, trecho(p, 0, .84))); texto($('intro'), p, -1, 0, .09, .14); texto($('d1'), p, .15, .21, .43, .48); texto($('d2'), p, .49, .55, .75, .8); texto($('assina'), p, .81, .88); if (p > .3) dica.classList.add('foi'); else if (limpou < 25) dica.classList.remove('foi'); }
    const alvo = function () { return lim((parseFloat(getComputedStyle(palco).top) - secao.getBoundingClientRect().top) / Math.max(1, secao.offsetHeight - H)); };
    function passo() { const t = alvo(); visivel += (t - visivel) * .2; if (Math.abs(t - visivel) < .0006) visivel = t; mostrar(visivel); if (visivel !== t || sujou) requestAnimationFrame(passo); else rodando = false; }
    function acordar() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
    // o dedo (ou o mouse) também limpa, e o que foi limpo continua limpo
    function esfregar(e) { const r = palco.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, w = chao(px, py); if (w[1] < -.1 || w[1] > TOPO + .1 || w[0] > DIR + .1 || w[0] < -6 || proj(w[0], w[1], 0)[2] < .2) { ultimo = null; return; }
      const de = ultimo || w, n = Math.max(1, Math.ceil(Math.hypot(w[0] - de[0], w[1] - de[1]) / .08)); d.fillStyle = '#000'; for (let i = 1; i <= Math.min(n, 60); i++) { const x = mix(de[0], w[0], i / n), y = mix(de[1], w[1], i / n), pts = []; for (let a = 0; a < 22; a++) { const R = .19 + Math.sin(a * 2.4 + x * 7) * .012; pts.push(proj(Math.min(DIR, x + Math.cos(a / 22 * 6.283) * R), Math.max(-.02, Math.min(TOPO, y + Math.sin(a / 22 * 6.283) * R)), 0)); } pol(d, pts, E); } ultimo = w; limpou += 1; if (limpou > 25) dica.classList.add('foi'); sujou = true; acordar(); }
    palco.addEventListener('pointermove', esfregar); palco.addEventListener('pointerdown', function (e) { ultimo = null; esfregar(e); }); palco.addEventListener('pointerleave', function () { ultimo = null; });
    preparar(); visivel = alvo(); mostrar(visivel); limpo.addEventListener('load', function () { sujou = true; acordar(); }); window.addEventListener('scroll', acordar, { passive: true });
    let lw = window.innerWidth; window.addEventListener('resize', function () { if (window.innerWidth === lw && lw <= 820) return; lw = window.innerWidth; preparar(); sujou = true; acordar(); });
  }

  /* O sol percorre o arco enquanto a seção passa pela tela. */
  function sol() {
    const s = $('sol'), sec = $('instalar'); if (calmo || !window.IntersectionObserver) return; let perto = false, pede = false;
    function por() { pede = false; const r = sec.getBoundingClientRect(), t = .06 + .88 * lim((window.innerHeight * .8 - r.top) / (r.height + window.innerHeight * .1)), u = 1 - t, x = u * u * u * 40 + 3 * u * u * t * 250 + 3 * u * t * t * 950 + t * t * t * 1160, y = (u * u * u + t * t * t) * 400 + 3 * (u * u * t + u * t * t) * 40; s.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }
    new IntersectionObserver(function (e) { perto = e[0].isIntersecting; if (perto) por(); }).observe(sec); window.addEventListener('scroll', function () { if (perto && !pede) { pede = true; requestAnimationFrame(por); } }, { passive: true });
  }
  function mensagem() {
    const f = $('form'), t = $('texto'), ir = $('ir');
    function monta() { const vs = Array.from(f.querySelectorAll('[name=sinal]:checked')).map(function (i) { return i.value; }), nome = $('nome').value.trim().replace(/\s+/g, ' '), lista = vs.length > 1 ? vs.slice(0, -1).join(', ') + ' e ' + vs[vs.length - 1] : vs[0];
      const s = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site da KAJ e quero um orçamento de ' + (vs.length ? 'limpeza ou manutenção' : 'limpeza') + ' dos painéis ' + f.querySelector('[name=local]:checked').value + '.' + (lista ? ' O que eu vejo: ' + lista + '.' : ''); t.textContent = s; ir.href = 'https://wa.me/5527995816573?text=' + encodeURIComponent(s); }
    f.addEventListener('input', monta); f.addEventListener('change', monta); monta();
  }
  function menu() {
    const b = $('abre'), g = $('gaveta'); function por(v) { g.hidden = !v; b.setAttribute('aria-expanded', String(v)); b.textContent = v ? 'Fechar' : 'Menu'; }
    b.addEventListener('click', function () { por(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) por(false); }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { por(false); b.focus(); } });
  }
  menu(); cena(); sol(); mensagem();
})();
