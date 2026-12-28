(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const todos = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  const zap = function (m) { return 'https://wa.me/5527998109950?text=' + encodeURIComponent(m); };
  const mov = document.documentElement.classList.contains('motion');
  const tr = function (v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); };
  const topo = $('topo'), fixo = $('fixo'), palco = $('palco'), sec = $('inicio');

  /* ---------- menu do celular ---------- */
  const menu = $('menu'), gaveta = $('gaveta');
  const fecha = function () { gaveta.hidden = true; menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Abrir menu'); };
  menu.addEventListener('click', function () { const a = gaveta.hidden; if (!a) return fecha(); gaveta.hidden = false; menu.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-label', 'Fechar menu'); topo.classList.add('solido'); });
  gaveta.addEventListener('click', function (e) { if (e.target.closest('a')) fecha(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gaveta.hidden) { fecha(); menu.focus(); } });

  /* ---------- a balança vista de frente, depois de cima, depois os pratos ---------- */
  const N = 30, NA = 13;
  function cena() {
    const tela = $('tela'), g = tela.getContext('2d'); let Q = [], pe = null, ult = -1, vivo = false, mostrado = 0;
    function carrega() {
      const em = innerWidth <= innerHeight; if (em === pe) return; pe = em; Q = []; ult = -1; const L = pe ? 'p' : 'd', meus = Q;
      tela.width = pe ? 860 : 1600; tela.height = pe ? 1420 : 900;
      // primeiro um quadro sim, um não; depois o resto
      const ordem = []; for (let i = 0; i < N; i += 2) ordem.push(i); for (let i = 1; i < N; i += 2) ordem.push(i);
      let k = 0; const puxa = function () { if (k >= ordem.length || meus !== Q) return; const i = ordem[k++], im = new Image(); im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).catch(function () {}).then(function () { meus[i] = im; if (meus === Q) { if (i === Math.round(idx(mostrado))) ult = -1; acorda(); } }); puxa(); }; im.onerror = puxa; im.src = 'assets/' + L + String(i).padStart(2, '0') + '.webp'; };
      for (let j = 0; j < 4; j++) puxa();
    }
    const idx = function (p) { return p < .5 ? tr(p, .06, .36) * NA : NA + tr(p, .54, .85) * (N - 1 - NA); };
    const alvo = function () { return tr(-sec.getBoundingClientRect().top, 0, sec.offsetHeight - palco.clientHeight); };
    const vis = function (e, a) { const v = a.toFixed(2); if (e.dataset.o === v) return; e.dataset.o = v; e.style.opacity = v; e.style.visibility = a < .02 ? 'hidden' : 'visible'; };
    const jan = function (p, a, b, c, d) { return Math.min(tr(p, a, b), 1 - tr(p, c, d)); };
    function desenha(p) {
      let i = Math.round(idx(p)); if (!Q[i]) { let d = 1; while (d < N && !Q[i - d] && !Q[i + d]) d++; i = Q[i - d] ? i - d : i + d; }
      if (Q[i] && i !== ult) { ult = i; g.drawImage(Q[i], 0, 0, tela.width, tela.height); }
      vis($('abre'), 1 - tr(p, .035, .085)); vis($('f1'), jan(p, .105, .14, .22, .25)); vis($('f2'), jan(p, .35, .385, .53, .56));
      vis($('ra'), jan(p, .36, .39, .52, .545)); vis($('rb'), jan(p, .375, .405, .52, .545));
      vis($('f3'), tr(p, .84, .875)); vis($('pa'), tr(p, .865, .895)); vis($('pb'), tr(p, .88, .91));
    }
    function quadro() { const a = alvo(), d = a - mostrado; mostrado = Math.abs(d) < .0006 ? a : mostrado + d * .2; desenha(mostrado); if (mostrado !== a) requestAnimationFrame(quadro); else vivo = false; }
    function acorda() { if (!vivo) { vivo = true; requestAnimationFrame(quadro); } }
    addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', function () { carrega(); ult = -1; acorda(); });
    mostrado = alvo(); if (document.readyState === 'complete') carrega(); else addEventListener('load', carrega); acorda();
  }
  if (mov) cena();

  /* ---------- topo e botão fixo ---------- */
  const pesa = $('pesa');
  function barra() {
    const fim = sec.getBoundingClientRect().bottom, r = pesa.getBoundingClientRect(), y = scrollY;
    if (gaveta.hidden) topo.classList.toggle('solido', fim < innerHeight || (!mov && y > 36));
    fixo.classList.toggle('ve', y > innerHeight * .6 && fim < innerHeight * .9 && !(r.top < innerHeight * .7 && r.bottom > innerHeight * .35));
  }
  addEventListener('scroll', barra, { passive: true }); addEventListener('resize', barra); barra();

  /* ---------- o que está pesando ---------- */
  const ficha = $('ficha'), msg = $('msg'), mandar = $('mandar'), pesos = $('pesos'), bt = $('bt'), bg = bt.getContext('2d');
  const E = [46.7, 44.97, 43.24, 41.5, 39.76, 38.02, 36.27, 34.53, 32.77], F = []; let pos = 4, meta = 4, laco = 0, pedidos = false;
  function pedeQuadros() { if (pedidos) return; pedidos = true; for (let i = 0; i < 9; i++) { F[i] = new Image(); F[i].onload = pinta; F[i].src = 'assets/t' + i + '.webp'; } }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { pedeQuadros(); o.disconnect(); } }, { rootMargin: '700px' }).observe(pesa); else pedeQuadros();
  const altura = function (v, dir) { const a = Math.max(0, Math.min(8, dir ? 8 - v : v)), i = Math.floor(a), t = a - i; return E[i] + ((E[i + 1] || E[i]) - E[i]) * t; };
  function pinta() { const i = Math.max(0, Math.min(8, Math.round(pos))), f = F[i]; if (f && f.complete && f.naturalWidth) bg.drawImage(f, 0, 0, 1100, 640); todos('img', pesos).forEach(function (p) { const d = p.dataset.d === '1'; p.style.top = altura(Math.round(pos), d) + 1.2 * +p.dataset.z - (+p.dataset.c || 0) + '%'; }); }
  const LUG = [[0, 1.5], [-5.2, .4], [5.2, .5], [-2.6, 3.2], [3, 3.1], [-8.2, 1.9], [8.2, 1.8]];
  function anda() { laco = 0; let mexe = false; const d = meta - pos; if (Math.abs(d) > .03) { pos += mov ? Math.sign(d) * Math.min(Math.abs(d), .16) : d; mexe = true; } else pos = meta; todos('img', pesos).forEach(function (p) { const c = +p.dataset.c || 0; if (c > 0) { p.dataset.c = mov ? Math.max(0, c - 3.2) : 0; mexe = true; } }); pinta(); if (mexe) laco = requestAnimationFrame(anda); }
  function poe(chave, dir, n) { const im = new Image(); im.src = 'assets/peso.webp'; im.alt = ''; im.dataset.k = chave; im.dataset.d = dir ? '1' : '0'; const l = LUG[n % LUG.length]; im.dataset.z = l[1]; im.dataset.c = mov ? 34 : 0; im.style.left = (dir ? 68.95 : 31.05) + l[0] + '%'; im.style.zIndex = Math.round(l[1] * 10); if (dir) im.style.width = '10.4%'; pesos.append(im); }
  const lista = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; };
  function monta() {
    const m = todos('input[name=pesa]:checked', ficha), j = ficha.querySelector('input[name=jeito]:checked');
    const v = m.map(function (e) { return e.value; }).filter(Boolean), conversa = m.some(function (e) { return e.hasAttribute('data-conversa'); });
    let t = 'Olá, Dra. Jéssica! Vim pelo site.';
    if (v.length) t += ' O que está pesando para mim: ' + lista(v) + '.' + (conversa ? ' O resto prefiro contar na conversa.' : '');
    else if (conversa) t += ' Prefiro contar o motivo na conversa.';
    t += j ? ' ' + j.value : ''; t += v.length || conversa || j ? ' Como faço para começar?' : ' Quero saber como funciona a consulta.';
    msg.textContent = t; mandar.href = zap(t);
    // pesinhos: um para cada escolha; o do outro lado equilibra
    const tem = {}; todos('img', pesos).forEach(function (p) { tem[p.dataset.k] = p; });
    todos('input[name=pesa]', ficha).forEach(function (e, n) { const k = 'e' + n; if (e.checked && !tem[k]) poe(k, false, n); if (!e.checked && tem[k]) tem[k].remove(); });
    if (j && !tem.d) poe('d', true, 0); if (!j && tem.d) tem.d.remove();
    const n = m.length; meta = j ? (n ? 4 : 7) : 4 - Math.min(4, n * 1.34); meta = Math.round(meta); if (!laco) laco = requestAnimationFrame(anda);
  }
  ficha.addEventListener('change', monta); ficha.addEventListener('submit', function (e) { e.preventDefault(); }); monta();
})();
