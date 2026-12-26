(function () {
  'use strict';
  const ZAP = 'https://wa.me/5527998248698?text=';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { return t * t * t * (t * (t * 6 - 15) + 10); };

  /* As 27 vezes. [x, y do centro (fração do palco), tamanho (fração da palavra final), tom, desfoque] */
  const LARGO = [
    [.10, .07, .13, .5, 0], [.27, .045, .08, .85, 0], [.45, .09, .2, .2, .35], [.59, .035, .07, .6, 0], [.02, .17, .24, .1, .8], [.55, .2, .1, .72, 0], [.36, .16, .07, .35, 0],
    [.61, .37, .055, .8, 0], [.57, .5, .15, .16, .5], [.02, .5, .1, .2, 0], [.6, .63, .09, .55, 0], [.03, .78, .22, .14, .45], [.18, .83, .11, .7, 0], [.34, .89, .17, .32, 0],
    [.08, .93, .08, .9, 0], [.5, .79, .07, .4, 0], [.56, .91, .1, .9, 0], [.71, .84, .16, .3, 0], [.46, .955, .06, .6, 0], [.24, .97, .13, .2, .2], [.88, .9, .1, .75, 0],
    [.8, .955, .2, .12, .6], [.96, .8, .14, .22, .25], [.66, .965, .06, .8, 0], [.52, .3, .3, .06, 1], [.3, .74, .34, .07, 1], [.67, .75, .05, .55, 0]
  ];
  const CELULAR = [
    [.12, .03, .3, .55, 0], [.08, .1, .2, .85, 0], [.2, .155, .46, .16, .4], [.05, .21, .24, .4, 0], [.24, .25, .17, .8, 0], [.1, .3, .38, .13, .5], [.16, .36, .2, .7, 0], [.02, .41, .3, .25, 0],
    [.3, .43, .16, .6, 0], [.12, .465, .22, .9, 0], [.6, .5, .3, .2, .2], [.88, .52, .2, .55, 0], [.4, .505, .14, .45, 0], [.85, .6, .5, .08, .9], [.96, .68, .26, .3, 0], [.9, .74, .16, .7, 0],
    [.75, .81, .4, .09, .7], [.95, .87, .22, .45, 0], [.8, .93, .18, .8, 0], [.93, .97, .3, .2, 0], [.55, .985, .2, .5, 0], [.2, .99, .26, .22, 0], [.02, .955, .16, .12, 0], [.3, .06, .14, .35, 0],
    [.04, .335, .13, .5, 0], [.3, .33, .5, .05, 1], [.5, .62, .8, .035, 1]
  ];

  function cena() {
    const sec = $('cena'), palco = sec.firstElementChild, cv = $('ecos'), ctx = cv.getContext('2d');
    const abre = $('abre'), conta = $('conta'), assina = $('assina'), num = $('n'), partes = Array.from($('palavra').children);
    document.documentElement.classList.add('anda');
    let W, H, dpr, largo, fim, sprites = [], itens = [], visto = 0, vivo = false, chegou = -1, t0 = 0, ultimo = -1;

    // A palavra é desenhada uma vez, em vários tamanhos; na rolagem só copiamos imagens.
    function fazSprite(txt, corpo) {
      const m = document.createElement('canvas').getContext('2d'); m.font = '400 ' + corpo + 'px "Gilda Display"'; if ('letterSpacing' in m) m.letterSpacing = (-.03 * corpo) + 'px';
      const larg = m.measureText(txt).width, folga = corpo * .12, w = Math.ceil(larg + folga * 2), h = Math.ceil(corpo * 1.16), niveis = [];
      for (let e = 1; e > .05; e /= 2) {
        const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w * e)); c.height = Math.max(2, Math.round(h * e)); const g = c.getContext('2d');
        g.scale(c.width / w, c.height / h); g.font = m.font; if ('letterSpacing' in g) g.letterSpacing = m.letterSpacing; g.fillStyle = '#24262b'; g.fillText(txt, folga, corpo * .9); niveis.push({ c: c, e: e });
      }
      // desfoque barato que funciona em todo navegador: reduzir e ampliar
      let b = niveis[Math.min(niveis.length - 1, 3)].c; const f = document.createElement('canvas'); f.width = Math.round(w / 4); f.height = Math.round(h / 4); const g = f.getContext('2d'); g.imageSmoothingQuality = 'high';
      const mini = document.createElement('canvas'); mini.width = Math.max(2, Math.round(w / 26)); mini.height = Math.max(2, Math.round(h / 26)); const k = mini.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(b, 0, 0, mini.width, mini.height); g.drawImage(mini, 0, 0, f.width, f.height);
      return { niveis: niveis, foco: f, w: w, h: h, folga: folga, base: corpo * .9, larg: larg, corpo: corpo };
    }

    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; largo = window.innerWidth > 820; dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const pal = $('palavra'); pal.style.fontSize = '';
      if (largo) { const alvo = W - 2 * parseFloat(getComputedStyle(palco.querySelector('.fim')).paddingLeft); const r = pal.children[1].getBoundingClientRect().right - pal.children[0].getBoundingClientRect().left; pal.style.fontSize = Math.min(H * .36, parseFloat(getComputedStyle(pal).fontSize) * alvo / r) + 'px'; }
      const caixa = palco.getBoundingClientRect(), corpo = parseFloat(getComputedStyle(pal).fontSize);
      fim = partes.map(function (s) { const r = s.getBoundingClientRect(); return { x: r.left - caixa.left, y: s.querySelector('i').getBoundingClientRect().bottom - caixa.top }; });
      sprites = partes.map(function (s) { return fazSprite(s.textContent, corpo * dpr); });
      const total = (sprites[0].larg + sprites[1].larg) / dpr;
      itens = (largo ? LARGO : CELULAR).map(function (a, i) {
        const s = a[2] * (largo ? 1 : W * .9 / total);
        return { s: s, x: a[0] * W - total * s / 2, y: a[1] * H + corpo * s * .25, a: a[3], b: a[4], d: lim(a[1] * .8 + ((i * 7) % 27) / 27 * .2) };
      });
      // nenhuma palavra solta encosta no título, no texto ou no botão da abertura
      const linhas = []; Array.from(abre.children).forEach(function (e) { const r = document.createRange(); r.selectNodeContents(e); Array.from(r.getClientRects()).concat(e.matches('a') ? [e.getBoundingClientRect()] : []).forEach(function (q) { linhas.push(q); }); });
      itens.forEach(function (it) {
        const x = it.x + caixa.left, y = it.y + caixa.top, c = corpo * it.s, folga = 14;
        if (linhas.some(function (q) { return x < q.right + folga && x + total * it.s > q.left - folga && y - c * .72 < q.bottom + folga && y + c * .06 > q.top - folga; })) it.a = 0;
      });
      ultimo = -1;
    }

    function copia(sp, x, y, s, alfa, foco) {
      // x, y: ponto da linha de base em pixels do palco
      const w = sp.w * s, h = sp.h * s, X = x * dpr - sp.folga * s, Y = y * dpr - sp.base * s;
      if (X > cv.width || Y > cv.height || X + w < 0 || Y + h < 0) return;
      if (foco < .99) { let n = sp.niveis[0]; for (let i = 1; i < sp.niveis.length; i++) { if (sp.niveis[i].e >= s) n = sp.niveis[i]; } ctx.globalAlpha = alfa * (1 - foco); ctx.drawImage(n.c, X, Y, w, h); }
      if (foco > .01) { ctx.globalAlpha = alfa * foco; ctx.drawImage(sp.foco, X, Y, w, h); }
    }

    function desenha(p, nasce) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const junta = trecho(p, .1, .74), pronta = suave(trecho(p, .7, .76)); let n = 0;
      for (let i = 0; i < itens.length; i++) {
        const it = itens[i], t = trecho(junta, it.d * .42, it.d * .42 + .58), m = suave(lim(t * 1.12)), z = suave(trecho(t, .16, 1));
        if (t > .97) n++;
        const s = mix(it.s, 1, z), foco = it.b * (1 - suave(trecho(t, .2, .8)));
        const alfa = mix(it.a, mix(.1, .3, junta), Math.sin(Math.PI * Math.min(1, t)) * .75 + (t >= .5 ? .25 : 0)) * (1 - pronta) * suave(lim(nasce * 1.7 - it.d * .7));
        if (alfa < .004) continue;
        // as duas metades andam juntas; no celular a palavra só quebra em duas linhas perto do fim
        const x = mix(it.x, fim[0].x, m), y = mix(it.y, fim[0].y, m), q = suave(trecho(t, .3, 1)), junto = x + sprites[0].larg / dpr * s;
        copia(sprites[0], x, y, s, alfa, foco);
        copia(sprites[1], mix(junto, x + (fim[1].x - fim[0].x) * s, largo ? 0 : q), y + (fim[1].y - fim[0].y) * s * (largo ? 0 : q), s, alfa, foco);
      }
      if (pronta > 0) { copia(sprites[0], fim[0].x, fim[0].y, 1, pronta, 0); copia(sprites[1], fim[1].x, fim[1].y, 1, pronta, 0); }
      ctx.globalAlpha = 1;
      if (n !== chegou) { chegou = n; num.textContent = Math.max(2, n); }
    }

    function mostra(el, a, y, centro) { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + (centro ? 'calc(-50% + ' + y.toFixed(1) + 'px)' : y.toFixed(1) + 'px') + ',0)'; }
    function pinta(p, nasce) {
      desenha(p, nasce);
      const sai = trecho(p, .05, .17); mostra(abre, 1 - sai, -sai * 40, largo);
      const c = suave(trecho(p, .27, .36)); mostra(conta, c, (1 - c) * 30);
      const a = suave(trecho(p, .8, .9)); mostra(assina, a, (1 - a) * 24);
    }
    const alvo = function () { return lim((parseFloat(getComputedStyle(palco).top) - sec.getBoundingClientRect().top) / Math.max(1, sec.offsetHeight - H)); };

    // Um laço só, que dorme quando não há o que mover.
    function quadro(agora) {
      if (!t0) t0 = agora; const nasce = lim((agora - t0) / 1500), t = alvo(); visto += (t - visto) * .22; if (Math.abs(t - visto) < .0005) visto = t;
      if (visto !== ultimo || nasce < 1) { pinta(visto, nasce); ultimo = visto; }
      if (visto !== t || nasce < 1) requestAnimationFrame(quadro); else vivo = false;
    }
    function acorda() { if (!vivo) { vivo = true; requestAnimationFrame(quadro); } }
    medir(); visto = alvo(); acorda();
    addEventListener('scroll', acorda, { passive: true });
    let larg = innerWidth, alt = innerHeight;
    addEventListener('resize', function () { if (innerWidth === larg && Math.abs(innerHeight - alt) < 120) return; larg = innerWidth; alt = innerHeight; medir(); acorda(); });
  }

  function menu() {
    const b = $('menu'), g = $('gaveta');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; };
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }

  /* Quanto você quer que notem: os ecos de "você" se afastam conforme a escolha, e ela vai para a mensagem */
  function limite() {
    const r = $('grau'), ecos = Array.from(document.querySelectorAll('#voce span')), msg = $('grau-msg'), bs = Array.from(document.querySelectorAll('.graus button'));
    const FALAS = ['“Quero que só eu perceba.” Diga isso logo no começo.', '“Quem é de casa pode notar.” Um bom ponto de partida para a conversa.', '“Quero que a mudança apareça.” Vale combinar até onde ir, e quando parar.'];
    function poe(v) {
      r.value = v; msg.textContent = FALAS[v]; $('f-grau').value = String(v); compoe();
      bs.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.g === v)); });
      const meio = (ecos.length - 1) / 2, passo = [0, .04, .15][v];
      ecos.forEach(function (e, i) { const k = i - meio; e.style.transform = 'translate(' + (k * passo) + 'em,' + (k * passo * -.18) + 'em)'; e.style.opacity = k === 0 ? 1 : v ? .34 - Math.abs(k) * .075 : 0; });
    }
    r.addEventListener('input', function () { poe(+r.value); });
    bs.forEach(function (b) { b.addEventListener('click', function () { poe(+b.dataset.g); }); });
    $('f-grau').addEventListener('change', function () { poe(+$('f-grau').value); });
    poe(1);
  }

  function compoe() {
    const nome = $('f-nome').value.trim(), g = $('f-grau');
    const t = 'Olá! Vi o site da Dra. Daniela Gabriel.' + (nome ? ' Meu nome é ' + nome + '.' : '') + ' Quero conversar sobre ' + $('f-assunto').value + ' e prefiro que ' + g.options[g.selectedIndex].text + '. Posso ir ' + $('f-turno').value + '. Como agendo uma avaliação?';
    $('f-enviar').href = ZAP + encodeURIComponent(t);
  }
  function frase() {
    ['f-nome', 'f-assunto', 'f-turno'].forEach(function (i) { $(i).addEventListener('input', compoe); });
    $('frase').addEventListener('submit', function (e) { e.preventDefault(); $('f-enviar').click(); });
    document.querySelectorAll('[data-assunto]').forEach(function (a) { a.addEventListener('click', function () { $('f-assunto').value = a.dataset.assunto; compoe(); }); });
  }

  menu(); frase(); limite();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const pronto = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('400 100px "Gilda Display"', 'naturalidade'), new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve();
    pronto.then(cena, cena);
  }
})();
