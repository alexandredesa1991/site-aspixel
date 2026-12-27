(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limita = (v) => Math.max(0, Math.min(1, v));
  const trecho = (v, a, b) => limita((v - a) / (b - a));
  const macio = (t) => t * t * (3 - 2 * t);
  const zap = (t) => 'https://wa.me/5573998627958?text=' + encodeURIComponent(t);
  const figura = (src) => { const i = new Image(); i.decoding = 'async'; i.src = './assets/' + src; return i.decode().then(() => i); };
  // onde a coroa está em cada imagem: centro (x, y) e lado, em fração da imagem
  const COROA = /*COROA*/{"d":[0.64,0.5147,0.2471],"c":[0.5,0.6253,0.453]}/*FIM*/;
  const passos = []; let rodando = false;
  function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(laco); } }
  function laco(t) { let vivo = false; for (const f of passos) if (f(t)) vivo = true; if (vivo) requestAnimationFrame(laco); else rodando = false; }

  /* Cena: a luz do dia atravessa a mesa da esquerda para a direita e troca o que está servido.
     No fim a coroa do abacaxi se solta, gira e vira a coroa da marca. */
  function cena() {
    const secao = $('cena'), palco = $('palco'), quadro = $('quadro'), tela = $('dia'), ctx = tela.getContext('2d'), cor = $('coroa'), cx = cor.getContext('2d'), fundo = $('fundo');
    if (calmo) return;
    raiz.classList.add('motion');
    const largo = matchMedia('(min-width: 900px) and (min-aspect-ratio: 11/10)');
    let c = '', im = null, folha = null, grande = null, junta = null, jx = null, p = -1, alvo = 0, tentou = false, feito = '', fq = -1, W = 0, H = 0, V = [0, 0];
    function monta() { const n = largo.matches ? 'd' : 'c'; if (n !== c) { c = n; im = null; feito = ''; if (tentou) carrega(); } mede2(); }
    function mede2() { V = [palco.clientWidth, palco.clientHeight]; }
    function carrega() {
      tentou = true; const quem = c;
      Promise.all(['manha', 'sol', 'tarde', 'noite', 'sem'].map((k) => figura(k + '-' + c + '.webp'))).then((l) => {
        if (quem !== c) return; W = tela.width = l[0].naturalWidth; H = tela.height = l[0].naturalHeight;
        junta = document.createElement('canvas'); junta.width = W; junta.height = H; jx = junta.getContext('2d'); im = l; feito = ''; acorda();
      }).catch(() => {});
      if (!folha) Promise.all([figura('coroa-gira.webp'), figura('coroa-fim.webp')]).then(([a, b]) => { folha = a; grande = b; fq = -1; acorda(); }).catch(() => {});
    }
    // faixa de luz que atravessa a mesa: atrás dela já é a próxima hora
    function pinta(i, t) {
      const k = i + ':' + t.toFixed(3); if (!im || feito === k) return; feito = k;
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(im[i], 0, 0);
      if (t <= 0 || i > 2) return;
      const L = W * .34, incl = H * .22, x = -L - incl + t * (W + L + incl * 2), g = jx.createLinearGradient(x, 0, x + L, L * .32);
      g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
      jx.globalCompositeOperation = 'copy'; jx.fillStyle = g; jx.fillRect(0, 0, W, H); jx.globalCompositeOperation = 'source-in'; jx.drawImage(im[i + 1], 0, 0); ctx.drawImage(junta, 0, 0);
      const cl = i === 2 ? '255,150,90' : i === 1 ? '255,205,120' : '255,244,205', b = ctx.createLinearGradient(x, 0, x + L, L * .32), f = Math.sin(t * Math.PI) * (i === 2 ? .16 : .3);
      b.addColorStop(0, 'rgba(' + cl + ',0)'); b.addColorStop(.5, 'rgba(' + cl + ',' + f.toFixed(3) + ')'); b.addColorStop(1, 'rgba(' + cl + ',0)');
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = b; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
    }
    const mostra = (el, a, y) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; };
    const vai = (q, a, b, d, e) => { const i = macio(trecho(q, a, b)), s = trecho(q, d, e); return [i * (1 - s), (1 - i) * 30 - s * 26]; };
    function render(q) {
      const z = 1 + .05 * macio(trecho(q, 0, .62)); quadro.style.transform = 'scale(' + z.toFixed(4) + ')';
      const a = trecho(q, .08, .22), b = trecho(q, .28, .42), d = trecho(q, .47, .61), s = trecho(q, .67, .93);
      if (im) { tela.style.visibility = q > .001 ? 'visible' : 'hidden'; if (s > .02 && folha) { if (feito !== 'sem') { feito = 'sem'; ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(im[4], 0, 0); } } else pinta(d > 0 ? 2 : b > 0 ? 1 : 0, d > 0 ? d : b > 0 ? b : a); }
      if (im && folha && s > .02) {
        const N = 30, f = macio(trecho(s, .06, .86)) * (N - 1), n = Math.round(f);
        if (n !== fq) { fq = n; cx.clearRect(0, 0, 360, 360); if (n === N - 1) { cor.width = cor.height = 720; cx.drawImage(grande, 0, 0, 720, 720); } else { if (cor.width !== 360) cor.width = cor.height = 360; const l = folha.naturalWidth / 6; cx.drawImage(folha, (n % 6) * l, Math.floor(n / 6) * l, l, l, 0, 0, 360, 360); } }
        const w = quadro.offsetWidth, h = quadro.offsetHeight, o = c === 'd' ? [.64, .9] : [.5, 1], k = COROA[c];
        const x0 = quadro.offsetLeft + w * (o[0] + (k[0] - o[0]) * z), y0 = quadro.offsetTop + h * (o[1] + (k[1] - o[1]) * z), l0 = w * k[2] * z;
        const l1 = Math.min(V[1] * .74, V[0] * 1.25), u = macio(trecho(s, .0, .92)), sobe = Math.sin(u * Math.PI) * V[1] * .05;
        const L = l0 + (l1 - l0) * u, x = x0 + (V[0] / 2 - x0) * u, y = y0 + (V[1] * .36 - y0) * u - sobe;
        cor.style.transform = 'translate3d(' + (x - L / 2).toFixed(1) + 'px,' + (y - L / 2).toFixed(1) + 'px,0) scale(' + (L / 360).toFixed(4) + ')'; cor.style.visibility = 'visible';
      } else cor.style.visibility = 'hidden';
      fundo.style.opacity = (.9 * macio(trecho(s, .18, .72))).toFixed(3);
      const sai = trecho(q, .04, .1); mostra($('f-manha'), 1 - sai, -sai * 40);
      mostra($('f-sol'), ...vai(q, .15, .21, .29, .34)); mostra($('f-tarde'), ...vai(q, .35, .41, .48, .53)); mostra($('f-noite'), ...vai(q, .54, .60, .67, .72)); mostra($('f-marca'), ...vai(q, .87, .95, 2, 3));
    }
    monta(); const muda = () => { monta(); p = -1; acorda(); }; largo.addEventListener('change', muda); addEventListener('resize', muda);
    const mede = () => limita(-secao.getBoundingClientRect().top / Math.max(1, secao.offsetHeight - palco.offsetHeight));
    p = mede(); render(p);
    if (document.readyState === 'complete') carrega(); else addEventListener('load', carrega);
    passos.push(() => { alvo = mede(); if (Math.abs(alvo - p) < .0005) { p = alvo; render(p); return false; } p += (alvo - p) * .2; render(p); return true; });
  }

  function cabecalho() {
    const topo = $('topo'), botao = $('abre'), gaveta = $('gaveta'), palco = $('palco');
    const abre = (v) => { botao.setAttribute('aria-expanded', v); botao.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gaveta.hidden = !v; estado(); };
    // sólido antes de o conteúdo passar por baixo
    function estado() { topo.classList.toggle('sobre', palco.getBoundingClientRect().bottom > innerHeight * .97 && gaveta.hidden); }
    estado();
    botao.addEventListener('click', () => abre(gaveta.hidden));
    gaveta.addEventListener('click', (e) => { if (e.target.closest('a')) abre(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gaveta.hidden) { abre(false); botao.focus(); } });
    addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', acorda);
    passos.push(() => { estado(); return false; });
  }

  /* Chegar perto: a foto real anda até o lugar escolhido */
  function piscinas() {
    const img = $('alto'), alvo = $('alvo'), bs = [...document.querySelectorAll('.pontos button')];
    let W = 0, H = 0, ox = 0, oy = 0, cx = 0, cy = 0;
    // a foto inteira fica maior que a moldura, para poder andar até as bordas
    function encaixa() { cx = img.parentNode.clientWidth; cy = img.parentNode.clientHeight; const e = Math.max(cx / 1360, cy / 1110); W = 1360 * e; H = 1110 * e; ox = (cx - W) / 2; oy = (cy - H) / 2; Object.assign(img.style, { position: 'absolute', width: W + 'px', height: H + 'px', left: ox + 'px', top: oy + 'px', transformOrigin: '0 0' }); }
    const volta = () => { encaixa(); img.style.transform = ''; alvo.classList.remove('on'); bs.forEach((b) => b.setAttribute('aria-pressed', 'false')); $('legenda').textContent = 'Toque em um lugar para chegar mais perto.'; };
    function vai(b) {
      const z = +b.dataset.z, largo = innerWidth >= 900, x = +b.dataset.x / 100 * W * z, y = +b.dataset.y / 100 * H * z;
      const tx = Math.max(cx - W * z, Math.min(0, cx * .5 - x)), ty = Math.max(cy - H * z - (largo ? cy * .2 : 0), Math.min(0, cy * (largo ? .36 : .5) - y));
      img.style.transform = 'translate(' + (tx - ox).toFixed(1) + 'px,' + (ty - oy).toFixed(1) + 'px) scale(' + z + ')';
      alvo.style.left = (x + tx).toFixed(1) + 'px'; alvo.style.top = (y + ty).toFixed(1) + 'px'; alvo.classList.add('on');
      bs.forEach((o) => o.setAttribute('aria-pressed', String(o === b))); $('legenda').textContent = b.dataset.l;
      const r = img.parentNode.getBoundingClientRect(); if (!largo && r.top < 60) scrollBy({ top: r.top - 72, behavior: calmo ? 'auto' : 'smooth' });
    }
    bs.forEach((b) => b.addEventListener('click', () => b.getAttribute('aria-pressed') === 'true' ? volta() : vai(b)));
    volta(); addEventListener('resize', volta);
  }

  function reservar() {
    const form = $('painel'), secao = $('vir'), fila = $('coroas'); let n = 2;
    const pata = '<svg viewBox="0 0 40 37"><ellipse cx="8" cy="15" rx="4.6" ry="6.4" transform="rotate(-18 8 15)"/><ellipse cx="16" cy="7" rx="4.6" ry="6.6"/><ellipse cx="25" cy="7" rx="4.6" ry="6.6"/><ellipse cx="33" cy="15" rx="4.6" ry="6.4" transform="rotate(18 33 15)"/><path d="M20.5 16c5 0 11 7 11 13 0 4-3 6-6 5-3-1-7-1-10 0s-6-1-6-5c0-6 6-13 11-13z"/></svg>';
    function coroas() {
      const pet = $('pet').value, mostrar = Math.min(n, 12); let q = fila.querySelectorAll(':scope > img').length;
      fila.querySelectorAll('b,.pet').forEach((e) => e.remove());
      while (q > mostrar) { fila.querySelector(':scope > img:last-of-type').remove(); q--; }
      while (q < mostrar) { const i = new Image(96, 70); i.src = './assets/coroa-p.webp'; i.alt = ''; fila.append(i); q++; }
      if (n > 12) { const b = document.createElement('b'); b.textContent = '+' + (n - 12); fila.append(b); }
      if (pet) { const d = document.createElement('span'); d.className = 'pet ' + pet.toLowerCase(); d.innerHTML = '<img src="./assets/coroa-p.webp" width="96" height="70" alt="">' + pata; fila.append(d); }
    }
    function muda() {
      const j = form.jeito.value, mes = $('mes').value, noites = $('noites').value, pet = $('pet').value, nome = $('nome').value.trim();
      const max = j === 'dormir' ? 20 : 60; n = Math.max(1, Math.min(max, n)); secao.dataset.v = j; $('n').textContent = n; $('c-noites').hidden = j !== 'dormir';
      const quem = n === 1 ? 'Sou só eu' : 'Somos ' + n + ' pessoas';
      const txt = 'Olá! Vi o site da Pousada dos Duques e quero ' + { dormir: 'dormir aí' + (noites ? ' por ' + noites : ''), dia: 'passar o dia aí', festa: 'comemorar uma data aí' }[j] + (mes ? ', em ' + mes : '') + '. ' + quem + (pet ? ', com um cachorro de porte ' + pet : '') + '. ' + { dormir: 'Tem vaga e qual é o valor?', dia: 'Quais são os horários e os valores?', festa: 'Como funciona para eventos?' }[j] + (nome ? ' Meu nome é ' + nome + '.' : '');
      $('recado').textContent = txt; $('enviar').href = zap(txt); coroas();
    }
    const passo = (d) => { const s = form.jeito.value !== 'dormir' && (d > 0 ? n >= 12 : n > 12) ? 4 : 1; n += d * s; muda(); };
    $('menos').addEventListener('click', () => passo(-1)); $('mais').addEventListener('click', () => passo(1));
    form.addEventListener('input', muda); form.addEventListener('submit', (e) => e.preventDefault()); muda();
  }
  cena(); cabecalho(); piscinas(); reservar(); acorda();
})();
