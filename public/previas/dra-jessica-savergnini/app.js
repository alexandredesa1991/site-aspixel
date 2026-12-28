(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const todos = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  const mov = document.documentElement.classList.contains('motion');
  const tr = function (v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); };
  const topo = $('topo'), fixo = $('fixo'), palco = $('palco'), sec = $('inicio');

  /* menu do celular */
  const menu = $('menu'), gaveta = $('gaveta');
  const fecha = function () { gaveta.hidden = true; menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Abrir menu'); barra(); };
  menu.addEventListener('click', function () { if (!gaveta.hidden) return fecha(); gaveta.hidden = false; menu.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-label', 'Fechar menu'); topo.classList.add('solido'); });
  gaveta.addEventListener('click', function (e) { if (e.target.closest('a')) fecha(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gaveta.hidden) { fecha(); menu.focus(); } });

  /* o cetim: sobe sobre a foto, fica atrás da frase e cai, mostrando a consulta */
  function cena() {
    const tela = $('tela'), caixa = $('cetim'), falas = todos('#fala span, #fala cite'), fala = $('fala'), capa = $('capa'), cons = $('cons'), ctx = $('constxt');
    let pano = null, p = 0, t0 = 0, vivo = false, mx = 0, my = 0, lx = 0, ly = 0, W = 0, H = 0;
    caixa.classList.add('reserva');
    // rolagem para tempo do tecido: pausa longa com o pano aberto
    const q = function (p) { return p < .40 ? .10 + .36 * tr(p, .05, .40) : p < .70 ? .46 + .19 * tr(p, .40, .70) : .65 + .32 * tr(p, .70, .95); };
    const mede = function () { W = palco.clientWidth; H = palco.clientHeight; const e = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.4e6 / (W * H))); tela.width = Math.round(W * e); tela.height = Math.round(H * e); };
    const suave = function (x) { return x * x * (3 - 2 * x); };
    const poe = function (e, a, y) { e.style.opacity = a.toFixed(3); e.style.transform = y ? 'translateY(' + y.toFixed(1) + 'px)' : ''; };
    const alvo = function () { return tr(-sec.getBoundingClientRect().top, 0, sec.offsetHeight - palco.clientHeight); };
    function desenha(seg) {
      const tampa = p > .42 && p < .69;
      if (pano) pano.pinta(p < .05 || p > .955 ? 0 : q(p), seg, lx, ly);
      else caixa.style.setProperty('--y', p < .5 ? 1 - suave(tr(p, .06, .38)) : -suave(tr(p, .72, .95)));
      capa.style.visibility = p < .52 ? 'visible' : 'hidden'; cons.style.visibility = p > .5 ? 'visible' : 'hidden';
      // as três partes da frase entram uma depois da outra e saem juntas
      const sai = suave(tr(p, .655, .705)); fala.style.visibility = p > .32 && p < .71 ? 'visible' : 'hidden';
      falas.forEach(function (e, i) { const a = suave(tr(p, .34 + i * .055, .40 + i * .055)); poe(e, a * (1 - sai), (1 - a) * 22 - sai * 14); });
      const c = suave(tr(p, .84, .95)); poe(ctx, c, (1 - c) * 26); ctx.inert = p < .8; return tampa;
    }
    function quadro(t) {
      const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; const a = alvo(), k = 1 - Math.exp(-dt * 7.5);
      p += (a - p) * k; if (Math.abs(a - p) < .0002) p = a; lx += (mx - lx) * k * .4; ly += (my - ly) * k * .4;
      desenha(t / 1000); const r = sec.getBoundingClientRect(), dentro = r.bottom > 0 && r.top < innerHeight;
      if (p !== a || (dentro && p > .05 && p < .955) || document.hidden) requestAnimationFrame(quadro); else vivo = false;
    }
    function acorda() { if (!vivo) { vivo = true; t0 = performance.now(); requestAnimationFrame(quadro); } }
    async function busca() {
      if (typeof DecompressionStream !== 'function' || !window.Cetim) return;
      try {
        const r = await fetch('assets/cetim.bin'); if (!r.ok) return;
        const d = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
        // se a pessoa já está no meio da cena, troca só quando não aparece
        const monta = function () { if (p > .04 && p < .96) return setTimeout(monta, 300); mede(); pano = window.Cetim(tela, d); if (pano) { caixa.classList.remove('reserva'); acorda(); } };
        monta();
      } catch (e) { /* fica a imagem do tecido */ }
    }
    tela.addEventListener('webglcontextlost', function () { pano = null; caixa.classList.add('reserva'); acorda(); });
    addEventListener('scroll', acorda, { passive: true });
    addEventListener('resize', function () { if (pano && (palco.clientWidth !== W || Math.abs(palco.clientHeight - H) > 4)) mede(); acorda(); });
    if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; }, { passive: true });
    p = alvo(); desenha(0); acorda(); if (document.readyState === 'complete') busca(); else addEventListener('load', busca);
  }

  /* entradas da página */
  if (mov) {
    const alvos = todos('.surge, .janela');
    if ('IntersectionObserver' in window) { const o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ve'); o.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' }); alvos.forEach(function (e) { o.observe(e); }); } else alvos.forEach(function (e) { e.classList.add('ve'); });
  }

  /* topo e botão fixo */
  const conversa = $('conversa');
  function barra() {
    const fim = sec.getBoundingClientRect().bottom, r = conversa.getBoundingClientRect();
    if (gaveta.hidden) topo.classList.toggle('solido', fim < 70);
    fixo.classList.toggle('ve', fim < innerHeight * .6 && !(r.top < innerHeight * .7 && r.bottom > innerHeight * .3));
  }
  addEventListener('scroll', barra, { passive: true }); addEventListener('resize', barra);
  if (mov) cena(); barra();

  /* a frase que vira mensagem */
  const S = [$('s1'), $('s2'), $('s3')], msg = $('msg'), mandar = $('mandar'), regua = document.createElement('span');
  regua.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:0;top:0'; const cabe = window.CSS && CSS.supports('field-sizing', 'content');
  const largura = function () { if (cabe) return; const f = S[0].closest('.frase'); f.append(regua); S.forEach(function (s) { regua.textContent = s.selectedOptions[0].text; s.style.width = Math.ceil(regua.getBoundingClientRect().width) + 4 + 'px'; }); regua.remove(); };
  const monta = function (e) {
    const a = S[0].value, t = 'Olá, Dra. Jéssica! Vim pelo site. ' + (a ? 'Eu ' + a + ' e quero ' : 'Quero ') + S[1].value + '. Posso falar ' + S[2].value + '.' + (a ? '' : ' O motivo eu prefiro contar na conversa.') + ' Como faço para começar?';
    if (e) msg.textContent = t; mandar.href = 'https://wa.me/5527998109950?text=' + encodeURIComponent(t); largura();
  };
  S.forEach(function (s) { s.addEventListener('change', monta); }); $('ficha').addEventListener('submit', function (e) { e.preventDefault(); });
  monta(); addEventListener('resize', largura); if (document.fonts) document.fonts.ready.then(largura);
})();
