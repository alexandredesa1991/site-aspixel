(function () {
  'use strict';
  const FONE = '5527997228999';
  const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = function (id) { return document.getElementById(id); };
  const limitar = function (v) { return Math.max(0, Math.min(1, v)); };
  const trecho = function (v, a, b) { return limitar((v - a) / (b - a)); };
  const entre = function (a, b, t) { return a + (b - a) * t; };
  const suave = function (t) { return t * t * (3 - 2 * t); };

  /* ===== 1. O tronco: raio de cada anel (as mesmas medidas da textura) ===== */
  const ANEIS = [0, 0.075, 0.142, 0.196, 0.262, 0.318, 0.357, 0.410, 0.472, 0.520, 0.556, 0.604, 0.660, 0.703, 0.735, 0.780, 0.829, 0.866, 0.901, 0.948, 1];
  // [progresso, ano]: volta ao primeiro anel, depois corre entre as frases e quase para nelas
  const TEMPO = [[0, 2026], [0.03, 2026], [0.17, 2006], [0.25, 2006.6], [0.36, 2011], [0.47, 2012.4], [0.57, 2018], [0.68, 2019.4], [0.79, 2026], [1, 2026]];
  const contorno = function (a) { return 1 + 0.060 * Math.cos(a - 0.6) + 0.034 * Math.cos(2 * a + 1.1) + 0.017 * Math.cos(3 * a - 0.4) + 0.010 * Math.cos(5 * a + 2) + 0.006 * Math.cos(9 * a); };
  function anoEm(p) {
    for (let i = 1; i < TEMPO.length; i++) if (p <= TEMPO[i][0]) return entre(TEMPO[i - 1][1], TEMPO[i][1], trecho(p, TEMPO[i - 1][0], TEMPO[i][0]));
    return 2026;
  }

  function initCena() {
    const cena = $('cena'), palco = $('palco'), topo = $('topo-barra'), tela = $('tela'), g = tela.getContext('2d');
    const anima = !parado && !!g;
    document.documentElement.classList.toggle('motion', anima);
    const im = { casca: $('i-casca'), madeira: $('i-madeira'), simbolo: $('i-simbolo'), miolo: new Image() };
    const e = { abre: $('abre'), d0: $('d0'), d1: $('d1'), d2: $('d2'), fecho: $('fecho'), ano: $('ano'), n: $('ano-n'), t: $('ano-t') };
    let W = 0, H = 0, dpr = 1, largo = true, visto = 0, correndo = false, fim = 1, rotulo = '', yAno = 0;
    const pts = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2, r = contorno(a); pts.push([Math.cos(a) * r, -Math.sin(a) * r]); }

    function medir() {
      W = palco.clientWidth; H = palco.clientHeight; largo = W >= 820; dpr = Math.min(2, window.devicePixelRatio || 1);
      if (anima) { tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); }
      if (!largo) { yAno = e.abre.offsetTop + e.abre.offsetHeight + 12; palco.style.setProperty('--ano-y', yAno + 'px'); }
      fim = Math.max(1, cena.offsetHeight - H);
    }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }
    function frase(el, p, a, b, c, d) { const i = suave(trecho(p, a, b)), o = trecho(p, c, d); mostra(el, i * (1 - o), (1 - i) * 28 - o * 24); }
    function poe(I, meia) { if (I.complete && I.naturalWidth) g.drawImage(I, -meia, -meia, meia * 2, meia * 2); }
    function caminho(r) { g.beginPath(); for (let i = 0; i < pts.length; i++) g.lineTo(pts[i][0] * r, pts[i][1] * r); g.closePath(); }

    function tronco(p, ano) {
      const k = 2 + (ano - 2006) * 0.9, i = Math.min(19, Math.floor(k)), T = entre(ANEIS[i], ANEIS[i + 1], k - i);
      const f = (T - 0.142) / 0.858, final = trecho(p, 0.77, 0.78);
      // enquadramento: a câmera se afasta enquanto o tronco cresce
      let R, x, y;
      if (largo) { const m = Math.min(H * 0.425, W * 0.265); R = entre(m * 0.27, m, Math.sqrt(f)); x = W * 0.76; y = H * 0.53; }
      else { const topoT = yAno + 70, livre = H - topoT, m = Math.max(W * 0.36, Math.min(W * 0.43, livre * 0.46)), M = entre(m, Math.min(W * 0.44, H * 0.30), suave(trecho(p, 0.82, 0.93))); R = entre(M * 0.30, M, Math.sqrt(f)); x = W * 0.5; y = entre(topoT + Math.max(m * 1.10, livre * 0.47), H * 0.60, suave(trecho(p, 0.82, 0.93))); }
      const z = R / T;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.translate(x, y);
      g.save(); caminho(R * 1.003); g.clip();
      poe(im.madeira, 1.16 * z);
      if (T < 0.86) { g.globalAlpha = 1 - trecho(T, 0.6, 0.86); poe(im.miolo, 0.38 * z); }
      g.globalAlpha = 1; g.restore();
      poe(im.casca, 1.42 * R);
      if (final > 0) {
        // o último anel fecha em volta do símbolo
        const n = Math.max(2, Math.round(pts.length * suave(trecho(p, 0.77, 0.87))));
        g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j < n; j++) { const q = pts[(j + 50) % 200]; g.lineTo(q[0] * R * 0.982, q[1] * R * 0.982); }
        g.strokeStyle = 'rgba(46,26,12,.55)'; g.lineWidth = R * 0.030; g.stroke(); g.strokeStyle = '#17745f'; g.lineWidth = R * 0.021; g.stroke();
        const s = suave(trecho(p, 0.80, 0.89));
        if (s > 0) { g.globalAlpha = s; poe(im.simbolo, 1.16 * R); g.globalAlpha = 1; }
      }
    }
    function desenha(p) {
      const ano = anoEm(p); tronco(p, ano);
      const s = String(Math.floor(ano + 0.02));
      if (s !== rotulo) { rotulo = s; e.n.textContent = s; const q = Math.min(20, Math.max(1, +s - 2006)); e.t.textContent = q === 1 ? 'primeiro anel' : q === 20 ? 'vinte anéis' : q + ' anéis'; }
      const o = trecho(p, 0.03, 0.09); mostra(e.abre, 1 - o, -o * 30);
      frase(e.d0, p, 0.13, 0.18, 0.25, 0.29);
      frase(e.d1, p, 0.32, 0.37, 0.47, 0.51);
      frase(e.d2, p, 0.54, 0.59, 0.68, 0.73);
      mostra(e.ano, 1 - trecho(p, 0.79, 0.82), 0);
      const f = suave(trecho(p, 0.82, 0.91)); mostra(e.fecho, f, (1 - f) * 28);
    }
    function alvo() { return limitar(-cena.getBoundingClientRect().top / fim); }
    function passo() {
      const t = alvo(), dentro = cena.getBoundingClientRect().bottom > 0;
      visto += (t - visto) * 0.15; if (Math.abs(t - visto) < 0.0004) visto = t;
      if (anima && dentro) desenha(visto);
      topo.classList.toggle('solto', cena.getBoundingClientRect().bottom < window.innerHeight - 40);
      if (visto !== t && anima && dentro) window.requestAnimationFrame(passo); else { visto = t; correndo = false; }
    }
    function acorda() { if (!correndo) { correndo = true; window.requestAnimationFrame(passo); } }
    function refaz() { medir(); if (anima) desenha(visto); acorda(); }
    if (anima) {
      Object.keys(im).forEach(function (k) { im[k].addEventListener('load', function () { desenha(visto); }); });
      im.miolo.src = 'assets/miolo.webp';
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(refaz);
    }
    medir(); visto = alvo(); if (anima) desenha(visto); acorda();
    window.addEventListener('scroll', acorda, { passive: true });
    window.addEventListener('resize', refaz);
  }

  /* ===== 2. Menu ===== */
  function initMenu() {
    const b = $('menu-botao'), g = $('menu-celular');
    function abrir(v) { b.setAttribute('aria-expanded', String(v)); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; }
    b.addEventListener('click', function () { abrir(g.hidden); });
    g.addEventListener('click', function (ev) { if (ev.target.closest('a')) abrir(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !g.hidden) { abrir(false); b.focus(); } });
    document.addEventListener('click', function (ev) { if (!g.hidden && !ev.target.closest('#topo-barra')) abrir(false); });
  }

  /* ===== 3. A folha de perguntas (fica só no aparelho) ===== */
  function initFolha() {
    const P = ['Qual é o próximo passo?', 'Para quem eu ligo se tiver uma dúvida em casa?', 'Posso vir com alguém?', 'Quanto tempo demora cada visita?', 'O que muda na minha rotina?', 'Quais exames preciso trazer?', 'Meus remédios de sempre continuam?', 'Pode me explicar de novo, com calma?'];
    const cx = $('opcoes'), lista = $('lista'), nota = $('folha-n'), campo = $('minha'), padrao = nota.textContent; let itens = P.slice(0, 3);
    function mostra(nova) {
      lista.textContent = '';
      itens.forEach(function (t) {
        const li = document.createElement('li'); li.textContent = t; lista.appendChild(li);
        if (t === nova && !parado && li.animate) li.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: 'ease-out' });
      });
      if (!itens.length) { const li = document.createElement('li'); li.textContent = 'Escolha a primeira pergunta.'; lista.appendChild(li); }
      nota.textContent = padrao;
    }
    P.forEach(function (t, i) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', String(i < 3));
      b.addEventListener('click', function () { const tem = itens.indexOf(t); if (tem >= 0) itens.splice(tem, 1); else itens.push(t); b.setAttribute('aria-pressed', String(tem < 0)); mostra(tem < 0 ? t : ''); });
      cx.appendChild(b);
    });
    $('propria').addEventListener('submit', function (ev) { ev.preventDefault(); const t = campo.value.trim(); if (!t) { campo.focus(); return; } if (itens.indexOf(t) < 0) itens.push(t); campo.value = ''; mostra(t); });
    $('copiar').addEventListener('click', function () {
      const t = 'Para a minha consulta\n' + itens.map(function (x) { return '• ' + x; }).join('\n');
      const falhou = function () { nota.textContent = 'Não deu para copiar neste aparelho. Use Imprimir ou tire uma foto da folha.'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { nota.textContent = 'Copiada. Cole nas suas anotações.'; }, falhou); else falhou();
    });
    $('imprimir').addEventListener('click', function () { window.print(); });
  }

  /* ===== 4. A frase que vira mensagem ===== */
  function initFrase() {
    const f = $('form'), nome = $('nome'), a = $('enviar'), b = $('bilhete');
    const QUE = { marcar: 'gostaria de marcar uma consulta', convenio: 'gostaria de saber sobre o atendimento por convênio', remarcar: 'preciso mudar um horário', chegar: 'gostaria de saber como chegar' };
    const QUEM = { mim: ' para mim', familia: ' para alguém da minha família', amigo: ' para outra pessoa' };
    const HORA = { quando: '', manha: ' Prefiro resposta de manhã.', tarde: ' Prefiro resposta à tarde.' };
    function monta() {
      const n = nome.value.trim().replace(/\s+/g, ' '), que = f.elements.que.value, q = que === 'marcar' ? QUEM[f.elements.quem.value] : '';
      $('para').hidden = que !== 'marcar';
      const t = 'Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Vi o site do CEONCO e ' + QUE[que] + q + '.' + HORA[f.elements.hora.value];
      b.textContent = t; a.href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(t);
    }
    f.addEventListener('input', monta); f.addEventListener('change', monta);
    f.addEventListener('submit', function (ev) { ev.preventDefault(); a.click(); });
    monta();
  }

  document.addEventListener('DOMContentLoaded', function () { initCena(); initMenu(); initFolha(); initFrase(); });
})();
