(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const solta = function (t) { return 1 - Math.pow(1 - t, 3); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.toggle('motion', !calmo);

  /* ===== 1. Cena: o cartão entra no relógio, sobe linha a linha e recebe os carimbos ===== */
  const HORAS = [6.967, 12.117, 13.033, 18.067, 22.17];      // para onde os ponteiros vão em cada linha
  const LINHA = [.2, .325, .45, .575, .7];                    // quando cada linha começa a sair
  function ponteiros(h) {
    const m = h * 60; $('p-hora').setAttribute('transform', 'rotate(' + (h * 30 % 360).toFixed(1) + ' 193 193)');
    $('p-min').setAttribute('transform', 'rotate(' + (m * 6 % 360).toFixed(1) + ' 193 193)'); $('p-seg').setAttribute('transform', 'rotate(' + (m * 36 % 360).toFixed(1) + ' 193 193)');
  }
  function cena() {
    const cx = $('cena'), pin = $('palco'), conj = $('conj'), cartao = $('cartao'), tras = $('maq-tras'), frente = $('maq-frente'), intro = $('intro'), assina = $('assina'), hoje = $('hoje');
    const horas = Array.from(document.querySelectorAll('.hora')), carimbos = Array.from(document.querySelectorAll('.carimbo')), giro = [-3.5, 2, -1.6, 3.2];
    let W, H, largo, mw, cab, lh, ch, cw, x0, sIni, sMeio, mostrado = 0, ultimo = -1;
    function medir() {
      W = pin.clientWidth; H = pin.clientHeight; largo = W >= 820; ultimo = -1;
      mw = largo ? Math.min(660, H * .7, W * .46) : Math.min(560, W * 1.24);
      conj.style.setProperty('--mw', mw + 'px'); conj.style.setProperty('--u', mw / 660);
      cw = cartao.offsetWidth; ch = cartao.offsetHeight; cab = cartao.querySelector('.cartao__cab').offsetHeight; lh = cartao.querySelector('li').offsetHeight;
      x0 = largo ? W * .97 - mw - Math.max(0, W - 1500) * .16 : (W - mw) / 2;
      sIni = largo ? H * .62 : Math.min(H * .8, intro.offsetTop + intro.offsetHeight + 150); sMeio = largo ? H * .62 : H * .71;
    }
    function mostra(el, a, x, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; }
    function pinta(p) {
      const cheio = largo ? ch - 26 : Math.min(ch - 26, Math.max(128, sIni - intro.offsetTop - intro.offsetHeight - 14));
      let v = mix(cheio, cab - 14, suave(trecho(p, .07, .19))), s0 = mix(sIni, sMeio, suave(trecho(p, .06, .2))), hora = mix(5.2, HORAS[0], suave(trecho(p, .05, .22))), bate = 0;
      for (let i = 0; i < 5; i++) {
        const a = LINHA[i]; v += (lh + (i === 0 ? 32 : 0) + (i === 4 ? lh * .42 + 16 : 0)) * suave(trecho(p, a, a + .05));
        if (i) hora = mix(hora, HORAS[i], suave(trecho(p, a - .02, a + .05)));
        const c = trecho(p, i === 4 ? .8 : a + .052, i === 4 ? .826 : a + .076), d = trecho(p, i === 4 ? .826 : a + .076, i === 4 ? .85 : a + .1);
        if (c === 1 && d < 1) bate = Math.sin(d * Math.PI * 3) * (1 - d) * 5;
        const el = i === 4 ? hoje : carimbos[i]; el.style.opacity = c < .35 ? 0 : 1; el.style.visibility = c < .35 ? 'hidden' : 'visible'; el.style.transform = 'rotate(' + (i === 4 ? 0 : giro[i]) + 'deg) scale(' + mix(1.55, 1, solta(c)).toFixed(3) + ')';
        const b = i < 4 ? LINHA[i + 1] : .86, f = solta(trecho(p, a - (i ? -.02 : .05), a + (i ? .07 : .01))) * (1 - trecho(p, b - .012, b + .016)) * (largo ? 1 : trecho(s0 - v, 84 + horas[i].offsetHeight - 6, 84 + horas[i].offsetHeight + 14)); mostra(horas[i], f, 0, (p < (a + b) / 2 ? 1 : -1) * (1 - f) * 44);
      }
      const fim = suave(trecho(p, .85, .965)), s = s0, my = s - .098 * mw + bate + fim * H * .62;
      const esc = mix(1, largo ? Math.min(1.24, (H - 150) / ch) : Math.min(1.06, H * .56 / ch, (W - 28) / cw), fim);
      const cy = mix(s - v, largo ? (H + 72 - ch) / 2 : 78 + ch * (esc - 1) / 2, fim), cxx = x0 + mw / 2 - cw / 2;
      tras.style.transform = frente.style.transform = 'translate3d(' + x0.toFixed(1) + 'px,' + my.toFixed(1) + 'px,0)';
      cartao.style.transform = 'translate3d(' + cxx.toFixed(1) + 'px,' + (cy + bate * .5).toFixed(1) + 'px,0) rotate(' + (fim * (largo ? 2.2 : 1.2)).toFixed(2) + 'deg) scale(' + esc.toFixed(3) + ')';
      ponteiros(hora);
      const o = trecho(p, .045, .12); mostra(intro, 1 - o, 0, -o * 50);
      const z = solta(trecho(p, .88, .97)); mostra(assina, z, 0, (1 - z) * 40);
    }
    const alvo = function () { return lim(-cx.getBoundingClientRect().top / Math.max(1, cx.offsetHeight - H)); };
    medir(); mostrado = alvo();
    return { medir: medir, passo: function () {
      if (cx.getBoundingClientRect().bottom < -40) return false;
      const a = alvo(); mostrado += (a - mostrado) * .2; if (Math.abs(a - mostrado) < .0005) mostrado = a;
      if (mostrado !== ultimo) { ultimo = mostrado; pinta(mostrado); }
      return mostrado !== a;
    } };
  }

  /* ===== 2. Um laço só, que dorme ===== */
  let partes = [], rodando = false;
  function quadro() { let mais = false; partes.forEach(function (p) { if (p.passo()) mais = true; }); if (mais) window.requestAnimationFrame(quadro); else rodando = false; }
  function acorda() { if (!rodando) { rodando = true; window.requestAnimationFrame(quadro); } }

  /* ===== 3. Porta-cartões: puxar a ficha ===== */
  function rack() {
    const fs = Array.from(document.querySelectorAll('.fic'));
    function puxa(f) { fs.forEach(function (x) { const on = x === f; x.classList.toggle('is-on', on); x.querySelector('button').setAttribute('aria-expanded', on); x.querySelector('.fic__txt').inert = !on; }); }
    fs.forEach(function (f, i) { const b = f.querySelector('button'); b.addEventListener('click', function () { puxa(f); }); b.addEventListener('keydown', function (e) { const d = /ArrowRight|ArrowDown/.test(e.key) ? 1 : /ArrowLeft|ArrowUp/.test(e.key) ? -1 : 0; if (d) { e.preventDefault(); const n = fs[(i + d + fs.length) % fs.length]; puxa(n); n.querySelector('button').focus(); } }); });
    if (fs[0]) puxa(fs[0]);
  }

  /* ===== 4. O cartão vira mensagem ===== */
  function mensagem() {
    const f = $('pedido'), out = $('previa-msg'), a = $('enviar');
    function monta() {
      const d = new FormData(f), nome = (d.get('nome') || '').toString().trim(), as = d.get('assunto'), per = d.get('periodo');
      const t = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site da DTL Odontologia e quero marcar uma avaliação' + (as ? ' sobre ' + as : '') + '. O melhor período para mim é ' + per + '. Vocês têm horário?';
      out.textContent = t; a.href = 'https://wa.me/5527998721977?text=' + encodeURIComponent(t);
    }
    f.addEventListener('input', monta); f.addEventListener('change', monta); f.addEventListener('submit', function (e) { e.preventDefault(); a.click(); }); monta();
    document.querySelectorAll('[data-assunto]').forEach(function (l) { l.addEventListener('click', function () { const r = f.querySelector('input[name=assunto][value="' + l.dataset.assunto + '"]'); if (r) { r.checked = true; monta(); } }); });
  }

  function menu() {
    const b = $('abre-menu'), g = $('gaveta');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(b.getAttribute('aria-expanded') !== 'true'); });
    g.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { abre(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }
  function barra() { const b = $('barra'), cx = $('cena'); return { medir: function () {}, passo: function () { b.classList.toggle('is-solida', calmo ? window.scrollY > 40 : cx.getBoundingClientRect().bottom < window.innerHeight - 24); return false; } }; }

  ponteiros(10.17);
  partes = [calmo ? null : cena(), barra()].filter(Boolean);
  rack(); mensagem(); menu(); acorda();
  const refaz = function () { partes.forEach(function (p) { p.medir(); }); acorda(); };
  window.addEventListener('scroll', acorda, { passive: true }); window.addEventListener('resize', refaz);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refaz);
})();
