(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const suave = function (t) { return t * t * (3 - 2 * t); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ZAP = 'https://wa.me/5527997960610?text=';
  document.documentElement.classList.toggle('motion', !calmo);

  /* ===== 1. Cena: a tela anda pelo chão e o pé carimba cada piso ===== */
  const ANDA = [[.27, .36], [.57, .66], [.86, .955]];       // quando a tela passa para o próximo piso
  const PISA = [[.035, .215], [.355, .525], [.645, .815]];  // quando o solado vira, pisa e sobe
  function cena() {
    const cx = $('cena'), pin = $('palco'), mundo = $('mundo'), intro = $('intro'), fala = $('fala-grama');
    const pes = Array.from(document.querySelectorAll('.pe')).map(function (p) { return { cx: p, peg: p.querySelector('.pe__pegada'), sola: p.querySelector('.pe__sola'), som: p.querySelector('.pe__sombra') }; });
    let H, largo, mostrado = 0, ultimo = -1;
    function medir() { H = pin.clientHeight; largo = pin.clientWidth >= 820; ultimo = -1; pes.forEach(function (p) { p.w = p.cx.clientWidth; p.h = p.cx.clientHeight; }); }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function pisa(p, k, i) {
      const vira = suave(trecho(k, 0, .34)), cai = Math.pow(trecho(k, .34, .52), 2), sobe = suave(trecho(k, .62, 1));
      const alto = sobe > 0 ? sobe * .55 : mix(.62, 1, vira) * (1 - cai);
      const x = p.w * (sobe > 0 ? mix(.24, .74, sobe) : mix(largo ? .52 : .5, .24, vira)), y = !largo && i === 0 ? p.h * .13 * (1 - vira) : 0;
      const giro = sobe > 0 ? sobe * 7 : -9 * (1 - vira), gy = 180 * vira + 180 * sobe, esc = 1 + alto * .13;
      p.sola.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + (y - alto * 10).toFixed(1) + 'px,0) rotate(' + giro.toFixed(2) + 'deg) rotateY(' + gy.toFixed(1) + 'deg) scale(' + esc.toFixed(4) + ')';
      p.som.style.transform = 'translate3d(' + (x + alto * 34).toFixed(1) + 'px,' + (y + alto * 46).toFixed(1) + 'px,0) rotate(' + giro.toFixed(2) + 'deg) scale(' + (Math.max(.08, Math.abs(Math.cos(gy * Math.PI / 180))) * esc).toFixed(3) + ',' + esc.toFixed(3) + ')';
      p.peg.style.opacity = trecho(k, .5, .53).toFixed(2);
      const t = trecho(k, .52, .62); return t > 0 && t < 1 ? Math.sin(t * Math.PI * 3) * (1 - t) * 5 : 0;
    }
    function pinta(p) {
      let y = 0, treme = 0; ANDA.forEach(function (a) { y += suave(trecho(p, a[0], a[1])); });
      pes.forEach(function (pe, i) { treme += pisa(pe, trecho(p, PISA[i][0], PISA[i][1]), i); });
      mundo.style.transform = 'translate3d(0,' + (-y * H + treme).toFixed(1) + 'px,0)';
      const o = trecho(p, .03, .075), z = trecho(p, .12, .17); mostra(intro, 1 - o, -o * 30); mostra(fala, z, (1 - z) * 26);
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

  /* ===== 3. Onde cada solado joga ===== */
  const SERVE = {
    campo: [['joga', 'A trava entra na terra e segura a arrancada.'], ['evite', 'A trava alta prende no tapete na hora do giro.'], ['evite', 'Escorrega e risca o piso.']],
    mista: [['joga', 'Para grama alta ou campo molhado. No seco, a trava comum resolve.'], ['evite', 'O metal corta o tapete.'], ['evite', 'Metal na madeira, nem pensar.']],
    society: [['quebra', 'Vai bem se a grama for baixa e estiver seca.'], ['joga', 'As travinhas agarram no sintético sem prender o pé.'], ['evite', 'Pouca borracha encosta no chão, e o pé corre.']],
    futsal: [['evite', 'Sem trava, o pé escorrega na primeira freada.'], ['quebra', 'Segura no tapete seco. Molhado, escorrega.'], ['joga', 'A borracha lisa encosta inteira, freia e gira.']]
  };
  const DIZ = { joga: 'Joga', quebra: 'Quebra o galho', evite: 'Evite' };
  function serve() {
    const bs = Array.from(document.querySelectorAll('[data-sola]')), ps = Array.from(document.querySelectorAll('.pista'));
    function usa(k) { bs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.sola === k); }); SERVE[k].forEach(function (v, i) { ps[i].dataset.v = v[0]; ps[i].querySelector('.pista__sim').textContent = DIZ[v[0]]; ps[i].querySelector('.pista__por').textContent = v[1]; }); }
    bs.forEach(function (b) { b.addEventListener('click', function () { usa(b.dataset.sola); }); }); usa('campo');
  }

  /* ===== 4. Catálogo de exemplo ===== */
  const CHAO = { campo: 'gramado', society: 'society', futsal: 'quadra' };
  function grade() {
    const fs = Array.from(document.querySelectorAll('[data-f]')), pares = Array.from(document.querySelectorAll('.par')), sel = $('f-num'); let chao = 'todos';
    function filtra() { let n = 0; pares.forEach(function (p) { const b = sel.value && p.querySelector('[data-n="' + sel.value + '"]'), ok = (chao === 'todos' || p.dataset.chao === chao) && (!b || !b.disabled); p.hidden = !ok; if (ok) n++; }); $('vazio').hidden = n > 0; fs.forEach(function (f) { f.setAttribute('aria-pressed', f.dataset.f === chao); }); }
    fs.forEach(function (f) { f.addEventListener('click', function () { chao = f.dataset.f; filtra(); }); }); sel.addEventListener('change', filtra);
    $('lista').addEventListener('click', function (e) {
      const b = e.target.closest('button[data-n]'); if (!b || b.disabled) return; const p = b.closest('.par');
      document.querySelectorAll('.par__nums [aria-pressed]').forEach(function (x) { x.removeAttribute('aria-pressed'); }); b.setAttribute('aria-pressed', 'true');
      $('escolha').classList.add('tem'); $('escolha-txt').textContent = p.dataset.nome + ', número ' + b.dataset.n;
      $('escolha-link').href = ZAP + encodeURIComponent('Olá! Vi o site da FJr Chuteiras. Procuro chuteira para ' + CHAO[p.dataset.chao] + ' (' + p.dataset.nome.toLowerCase() + '), número ' + b.dataset.n + '. O que vocês têm?');
    });
  }

  /* ===== 5. Régua: do centímetro ao número brasileiro ===== */
  let numero = '39 ou 40';
  function regua() {
    const c = $('cm');
    function mede() { const cm = +c.value, n = (cm * 5 + 28) / 4, a = Math.floor(n), f = n - a; numero = f < .26 ? String(a) : f > .74 ? String(a + 1) : a + ' ou ' + (a + 1); $('br').textContent = numero; $('cm-txt').textContent = String(cm).replace('.', ',') + ' cm'; $('regua').style.setProperty('--cm', cm); c.setAttribute('aria-valuetext', $('cm-txt').textContent + ', número ' + numero); }
    c.addEventListener('input', mede); mede();
  }

  /* ===== 6. O pedido vira mensagem ===== */
  function mensagem() {
    const f = $('pedido'), out = $('previa-msg'), a = $('enviar'), sec = $('pedido-sec'); let medido = '';
    const FUNDO = { 'no gramado': 'campo', 'no society': 'society', 'na quadra': 'futsal', 'em mais de um piso': 'todos' };
    function monta() {
      const d = new FormData(f), nome = (d.get('nome') || '').toString().trim(), num = d.get('numero'), q = d.get('quando'), ch = d.get('chao');
      const t = 'Olá! ' + (nome ? 'Meu nome é ' + nome + '. ' : '') + 'Vi o site da FJr Chuteiras. Jogo ' + ch + (num ? ' e calço ' + num : medido ? ' e, pela medida, calço ' + medido : '') + '. ' + (q ? q + ' ' : '') + 'Quais opções vocês têm?';
      out.textContent = t; a.href = ZAP + encodeURIComponent(t); sec.dataset.chao = FUNDO[ch];
    }
    f.addEventListener('input', monta); f.addEventListener('change', monta); f.addEventListener('submit', function (e) { e.preventDefault(); a.click(); });
    $('usa-num').addEventListener('click', function () { medido = numero; const r = f.querySelector('input[name=numero][value="' + (/ou/.test(numero) ? '' : numero) + '"]'); if (r) r.checked = true; monta(); });
    monta();
  }

  function menu() {
    const b = $('abre-menu'), g = $('gaveta');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(b.getAttribute('aria-expanded') !== 'true'); });
    g.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { abre(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }
  function barra() { const b = $('barra'), cx = $('cena'); return { medir: function () {}, passo: function () { b.classList.toggle('is-solida', calmo ? window.scrollY > 40 : cx.getBoundingClientRect().bottom < window.innerHeight - 24); return false; } }; }

  partes = [calmo ? null : cena(), barra()].filter(Boolean);
  serve(); grade(); regua(); mensagem(); menu(); acorda();
  const refaz = function () { partes.forEach(function (p) { p.medir(); }); acorda(); };
  window.addEventListener('scroll', acorda, { passive: true }); window.addEventListener('resize', refaz); window.addEventListener('load', refaz);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refaz);
})();
