(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const todos = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  const zap = function (m) { return 'https://wa.me/5511993359947?text=' + encodeURIComponent(m); };
  const mov = document.documentElement.classList.contains('motion');
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const tr = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mi = function (a, b, t) { return a + (b - a) * t; };
  const sua = function (t) { return t * t * (3 - 2 * t); };

  /* ---------- o manacá: muda de cor, solta as flores, o papel fecha ---------- */
  function cena() {
    const sec = $('manaca'), palco = $('palco'), topo = $('topo'), fixo = $('fixo');
    const D = JSON.parse($('dados').textContent), els = todos('#flores .flor:not(.sombra)'), sombras = todos('#flores .sombra');
    const fl = els.map(function (e, i) { const o = { e: e, s: sombras[i], d: D[i], img: {} }; todos('img', e).forEach(function (m) { o.img[m.className.split(' ')[0]] = m; }); return o; });
    const galho = $('galho'), ramo = $('raminho'), flores = $('flores'), noite = $('noite'), pt = $('papel-t'), pf = $('papel-f'), ct = $('ct'), cf = $('cf'), tf = $('tfim'), ff = $('ffim'), laco = $('laco'), eti = $('etiqueta');
    let W = 0, H = 0, m = {}, mostrado = 0, rodando = false, medir = true, pronto = false, ult = -1;
    const QT = [], QF = [], N = 24, NT = 10;
    const vis = function (e, a) { e.style.opacity = a.toFixed(3); e.style.visibility = a < 0.01 ? 'hidden' : 'visible'; };
    const op = function (e, a) { const v = a.toFixed(3); if (e.dataset.o !== v) { e.dataset.o = v; e.style.opacity = v; } };

    function medidas() {
      W = palco.clientWidth; H = palco.clientHeight; const ret = W <= H;
      const u = ret ? Math.min(.232 * W, .122 * H) : Math.min(.128 * W, .186 * H);
      palco.style.setProperty('--u', u.toFixed(2) + 'px');
      const bw = flores.offsetWidth, bh = flores.offsetHeight;
      m = { ret: ret, u: u, bw: bw, bh: bh, l: flores.offsetLeft, t: flores.offsetTop, bx: ret ? W * .5 : W * .705, by: ret ? H - Math.max(26, u * .42) : H - u * .52, fw: bw * .2 };
    }
    // o galho passa de lado no celular e sobe quando as flores se soltam
    const lado = function (p) { return m.ret ? -sua(tr(p, .12, .44)) * (m.bw - W * 1.02) : 0; };
    const sobe = function (p) { return -Math.pow(tr(p, .53, .76), 1.6) * (H * 1.15 + m.bh * .2); };

    function papel(k) { // cada passo do papel é um quadro pronto
      const a = Math.round(k * (N - 1)); if (a === ult) return; ult = a;
      [[ct, QT[Math.min(NT - 1, a)]], [cf, QF[a]]].forEach(function (q) { const g = q[0].getContext('2d'); g.clearRect(0, 0, q[0].width, q[0].height); g.drawImage(q[1], 0, 0, q[0].width, q[0].height); });
    }
    function desenha(p) {
      vis($('abre'), 1 - tr(p, .035, .085));
      [[.095, .125, .19, .215], [.235, .265, .325, .35], [.37, .40, .47, .50], [.77, .80, .885, .91]].forEach(function (j, i) { const e = $('fase-' + (i + 1)), a = Math.min(tr(p, j[0], j[1]), 1 - tr(p, j[2], j[3])); vis(e, a); e.style.transform = 'translate3d(0,' + ((1 - tr(p, j[0], j[1])) * 26).toFixed(1) + 'px,0)'; });
      const gx = lado(p), gy = sobe(p); galho.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0)'; galho.style.visibility = p > .77 ? 'hidden' : 'visible';
      const cr = sua(tr(p, .12, .25)); ramo.style.transform = 'scale(' + (.12 + .88 * cr).toFixed(3) + ',' + Math.max(.02, cr).toFixed(3) + ')';
      const ny = sua(tr(p, .44, .60)); op(noite, ny); palco.style.setProperty('--ny', ny.toFixed(3));
      // papel
      const chega = Math.pow(1 - sua(tr(p, .47, .61)), 1.2) * H * .95, px = m.bx - 4.8 * m.u, py = m.by - 3.7 * m.u + chega;
      const T = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)'; pt.style.transform = T; pf.style.transform = T; const ve = p > .468 ? 'visible' : 'hidden'; pt.style.visibility = ve; pf.style.visibility = ve;
      const k = sua(tr(p, .755, .885)), fecha = k > .998;
      if (pronto && ve === 'visible') papel(k);
      op(tf, fecha ? 1 : 0); op(ff, fecha ? 1 : 0); op(ct, fecha ? 0 : 1); op(cf, fecha ? 0 : 1);
      const l = tr(p, .888, .925), ls = l < 1 ? .35 + .65 * (1 - Math.pow(1 - l, 3)) + .10 * Math.sin(l * Math.PI) : 1; op(laco, Math.min(1, l * 3)); laco.style.transform = 'scale(' + ls.toFixed(3) + ')';
      const q = tr(p, .915, .965); op(eti, Math.min(1, q * 3)); eti.style.transform = 'rotate(' + (12 + 26 * Math.cos(q * 9) * Math.pow(1 - q, 1.6)).toFixed(2) + 'deg)';
      const fi = sua(tr(p, .925, .965)); vis($('fim'), fi);
      // flores
      fl.forEach(function (o, i) {
        const d = o.d, solta = tr(p, d.t, d.t + .125), hx = m.l + d.x * m.bw, hy = m.t + d.y * m.bh, pr = Math.min(p, d.t);
        const ax = hx + lado(pr), ay = hy + sobe(pr), bx = m.bx + d.px * m.u, by = m.by - d.py * m.u + chega;
        const abre = d.a ? sua(tr(p, d.a, d.a + .08)) : 1, e1 = sua(solta), g = solta * solta * (1.18 - .18 * solta);
        const x = mi(ax, bx, e1) + Math.sin(solta * Math.PI * 2 + i) * (1 - solta) * solta * m.u * 1.4, y = mi(ay, by, g) - Math.sin(solta * Math.PI) * m.u * .25;
        const sf = d.ps * 2.24 * m.u / m.fw, esc = mi(d.s * (.12 + .88 * abre), sf, e1) * (1 + .22 * Math.sin(solta * Math.PI)), rot = mi(d.g, d.pg, e1) + Math.sin(solta * Math.PI) * (i % 2 ? 58 : -52);
        const s = x + m.fw * esc < -20 || x - m.fw * esc > W + 20 || y + m.fw * esc < -20 || y - m.fw * esc > H + 60 || (d.a && abre < .01) ? 'hidden' : 'visible';
        o.e.style.visibility = s; o.s.style.visibility = s;
        if (s === 'visible') {
          o.e.style.transform = 'translate(-50%,-50%) translate3d(' + (x - hx).toFixed(1) + 'px,' + (y - hy).toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + esc.toFixed(4) + ')';
          const alt = m.fw * (mi(.11, .035, e1) + .9 * Math.sin(solta * Math.PI)); o.s.style.transform = 'translate(-50%,-50%) translate3d(' + (x - hx - alt * .8).toFixed(1) + 'px,' + (y - hy + alt).toFixed(1) + 'px,0) scale(' + (esc * mi(1.04, 1.24, e1)).toFixed(4) + ')';
          op(o.s, solta < .5 ? .42 * (1 - tr(solta, 0, .4)) : .62 * tr(solta, .8, 1));
          const R = d.r ? tr(p, d.r, d.r + .07) : (d.c === 'branca' ? 0 : 1), X = d.o ? tr(p, d.o, d.o + .07) : (d.c === 'roxa' ? 1 : 0);
          op(o.img.branca, R >= 1 ? 0 : 1); op(o.img.rosa, X >= 1 ? 0 : sua(R)); op(o.img.roxa, sua(X));
        }
      });
    }

    const alvo = function () { return lim(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - H)); };
    function cabeca() {
      const b = sec.getBoundingClientRect().bottom, alt = innerHeight, ped = $('monte').getBoundingClientRect(), no = ped.top < alt && ped.bottom > alt * .4;
      topo.classList.toggle('solido', (mov ? b < alt * .96 : sec.getBoundingClientRect().top < -30) || !$('gaveta').hidden); topo.classList.toggle('escuro', mov && mostrado > .52);
      fixo.classList.toggle('visivel', b < alt * .6 && !no && $('chegar').getBoundingClientRect().top > alt * .45);
    }
    function quadro() {
      if (medir) { medidas(); medir = false; ult = -1; }
      const t = alvo(); mostrado += (t - mostrado) * .22; if (Math.abs(t - mostrado) < .0004) mostrado = t;
      desenha(mostrado); cabeca(); if (mostrado !== t) requestAnimationFrame(quadro); else rodando = false;
    }
    const acorda = function () { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };
    $('menu').addEventListener('click', function () { setTimeout(cabeca); });
    if (!mov) { cabeca(); addEventListener('scroll', cabeca, { passive: true }); return; }
    medidas(); medir = false; mostrado = alvo(); desenha(mostrado); cabeca();
    addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', function () { medir = true; acorda(); });
    const carrega = function () {
      todos('img[data-src]', palco).forEach(function (i) { i.src = i.dataset.src; }); todos('img[loading]', palco).forEach(function (i) { i.loading = 'eager'; });
      const L = []; const pega = function (Q, l, n) { for (let i = 0; i < n; i++) { const im = new Image(); im.src = 'assets/papel-' + l + i + '.webp'; Q[i] = im; L.push(im.decode()); } };
      pega(QT, 't', NT); pega(QF, 'f', N); Promise.all(L).then(function () { pronto = true; ult = -1; acorda(); });
      todos('#flores img, .papel img').forEach(function (i) { if (i.decode) i.decode().catch(function () {}); });
    };
    if (document.readyState === 'complete') carrega(); else addEventListener('load', carrega);
  }

  function menu() {
    const b = $('menu'), g = $('gaveta');
    const abre = function (s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; };
    b.addEventListener('click', function () { abre(g.hidden); }); todos('a', g).forEach(function (a) { a.addEventListener('click', function () { abre(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }

  /* ---------- montar o buquê ---------- */
  function pedido() {
    const f = $('pedido'), bq = $('buque'), txt = $('cartao'), l = $('pedir');
    const C = { 'um aniversário': 'Que o seu ano novo de vida comece com flor na mesa.', 'o meu amor': 'Passei por uma floricultura e só lembrei de você.', 'pedir desculpa': 'Eu errei. Estas flores vieram na frente para abrir a porta.', 'uma casa nova': 'Casa nova pede flor na mesa. Esta é a primeira.', 'matar a saudade': 'As flores chegaram antes do meu abraço. Ele vem depois.' };
    const tam = { 1: 'pequeno', 2: 'médio', 3: 'de encher o braço' }, cor = { branca: 'em tons de branco', rosa: 'em tons de rosa', roxa: 'em tons de roxo', mistura: 'misturando branco, rosa e roxo' };
    let mexeu = false; const val = function (n) { return f.querySelector('input[name=' + n + ']:checked').value; }; const limpa = function (i) { return $(i).value.trim().replace(/\s+/g, ' '); };
    function escreve() {
      bq.dataset.tam = val('tam'); bq.dataset.cor = val('cor'); const c = txt.value.trim().replace(/\s+/g, ' '), n = limpa('nome'), b = limpa('bairro');
      l.href = zap('Olá! Vi o site do Garden Manacá e quero um buquê ' + tam[val('tam')] + ' para ' + val('motivo') + ', ' + cor[val('cor')] + '.' + (c ? ' No cartão: “' + c + '”' : ' Sem cartão.') + (n ? ' Assina: ' + n + '.' : '') + (b ? ' Entrega em ' + b + '.' : '') + ' Quanto fica?');
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    txt.addEventListener('input', function () { mexeu = txt.value.trim() !== ''; });
    f.addEventListener('input', function (e) { if (e.target.name === 'motivo' && !mexeu) txt.value = C[e.target.value]; escreve(); });
    escreve();
  }

  /* ---------- luz do lugar ---------- */
  function luz() {
    const s = $('lugar'), fala = $('luz-fala'), l = $('luz-wa'), bs = todos('.luzes button');
    const T = { sol: ['Suculenta ou buxinho.', 'Gostam de sol. A suculenta pede pouca água.', 'bate sol'], claro: ['Orquídea, antúrio ou flor-da-fortuna.', 'Ficam bem perto da janela, na claridade, sem o sol forte em cima.', 'é claro, mas não bate sol direto'], pouca: ['Folhagem.', 'É a que melhor aguenta um canto com menos luz. Pergunte qual espécie chegou.', 'bate pouca luz'] };
    const vai = function (b, foco) { const k = b.dataset.luz; s.dataset.luz = k; bs.forEach(function (o) { o.setAttribute('aria-checked', o === b); o.tabIndex = o === b ? 0 : -1; }); if (foco) b.focus(); fala.innerHTML = '<strong>' + T[k][0] + '</strong> ' + T[k][1]; l.href = zap('Olá! Vi o site do Garden Manacá e quero uma planta para um lugar onde ' + T[k][2] + '. Qual vocês indicam?'); };
    bs.forEach(function (b, i) { b.addEventListener('click', function () { vai(b); }); b.addEventListener('keydown', function (e) { const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); vai(bs[(i + d + 3) % 3], true); } }); });
    vai(bs[0]);
  }
  document.addEventListener('DOMContentLoaded', function () { menu(); cena(); pedido(); luz(); });
})();
