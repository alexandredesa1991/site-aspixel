(function () {
  'use strict';
  const FONE = '5511951566201', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains('motion');
  const lim = v => Math.max(0, Math.min(1, v)), tre = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, sua = t => t * t * (3 - 2 * t);

  /* menu */
  const abre = $('#abre'), gav = $('#gaveta'), topo = $('#cabecalho');
  const menu = v => { abre.setAttribute('aria-expanded', v); abre.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !v; };
  abre.addEventListener('click', () => menu(gav.hidden));
  gav.addEventListener('click', e => e.target.closest('a') && menu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !gav.hidden) { menu(false); abre.focus(); } });

  /* o que ela está fazendo? */
  const INST = {
    guitarra: { nome: 'Minha guitarra', art: 'a', pontos: { tarraxas: [.86, .5], braco: [.575, .5], captador: [.268, .5], ponte: [.165, .5], controles: [.118, .7], corpo: [.15, .3] } },
    violao: { nome: 'Meu violão', art: 'o', pontos: { tarraxas: [.86, .5], braco: [.575, .5], boca: [.352, .5], ponte: [.185, .5], corpo: [.215, .8] } },
    baixo: { nome: 'Meu baixo', art: 'o', pontos: { tarraxas: [.875, .5], braco: [.575, .5], captador: [.292, .5], ponte: [.163, .5], controles: [.135, .72], corpo: [.15, .3] } }
  };
  const PONTO = {
    braco: ['Braço', [['Trasteja', 'está trastejando', 'O Armando olha os trastes e a curvatura do braço.'], ['Dói o dedo', 'está dura de tocar', 'A corda pode estar alta demais. Ele mede a altura antes de mexer.']]],
    tarraxas: ['Tarraxas', [['Desafina à toa', 'não segura a afinação', 'Pode ser a tarraxa, a pestana ou a própria corda. Ele testa uma por uma.'], ['Quebra corda', 'vive quebrando corda', 'Alguma quina pode estar cortando a corda. Ele procura onde.']]],
    captador: ['Captador', [['Chia', 'está chiando', 'Ele procura solda solta e fio fora do lugar, como na cena lá de cima.'], ['Ficou muda', 'ficou sem som', 'Ele segue o caminho do som, do captador até a entrada do cabo.']]],
    ponte: ['Ponte', [['Desafina lá em cima', 'desafina nas notas agudas do braço', 'A distância até a ponte pode estar fora. Ele acerta corda por corda.'], ['Está levantando', 'está com a ponte levantando', 'Quanto antes ele vir, melhor. Evite apertar mais as cordas.']]],
    controles: ['Botões e cabo', [['Falha com o cabo', 'falha quando mexo no cabo', 'A entrada do cabo pode estar frouxa ou com a solda gasta.'], ['Botão arranha', 'faz barulho quando giro o botão', 'Pode ser sujeira por dentro. Às vezes limpeza resolve, às vezes é troca.']]],
    boca: ['Boca', [['Zumbe por dentro', 'está zumbindo por dentro', 'Ele procura uma peça solta dentro da caixa.'], ['A corda bate', 'está com a corda batendo perto da boca', 'Ele confere a altura das cordas e os últimos trastes.']]],
    corpo: ['Corpo', [['Descolou ou trincou', 'descolou ou trincou no corpo', 'Ele vê onde a cola soltou e como prender com grampo.'], ['Quer cor nova', 'está pedindo uma pintura nova', 'Pintura e customização começam por uma conversa sobre o que você imagina.']]]
  };
  const MASC = { 'está dura de tocar': 'está duro de tocar' };
  const est = { inst: 'guitarra', ponto: 'braco', s: 0 }, cx = $('#pontos'), bs = $('#sints'), pe = matchMedia('(max-width:819px)');
  const mensagem = () => { const I = INST[est.inst], f = PONTO[est.ponto][1][est.s][1], n = $('#nome').value.trim(); return `Olá, Armando! Vi o site. ${I.nome} ${I.art === 'o' && MASC[f] || f}. Queria marcar uma hora para você olhar.${n ? ` Meu nome é ${n}.` : ''}`; };
  function recado() { const m = mensagem(); $('#recado').textContent = m; $('#enviar').href = `https://wa.me/${FONE}?text=${encodeURIComponent(m)}`; }
  function sintomas() {
    const [nome, L] = PONTO[est.ponto]; $('#onde').textContent = nome; bs.innerHTML = '';
    L.forEach(([r], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r === 'Ficou muda' && INST[est.inst].art === 'o' ? 'Ficou mudo' : r; b.setAttribute('aria-pressed', i === est.s); b.onclick = () => { est.s = i; [...bs.children].forEach((x, j) => x.setAttribute('aria-pressed', j === i)); $('#explica').textContent = L[i][2]; recado(); }; bs.append(b); });
    $('#explica').textContent = L[est.s][2]; recado();
  }
  function pontos() {
    const P = INST[est.inst].pontos; if (!P[est.ponto]) est.ponto = est.ponto === 'boca' ? 'captador' : 'boca'; cx.innerHTML = '';
    for (const k in P) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ponto'; b.setAttribute('aria-pressed', k === est.ponto); b.innerHTML = `<span>${PONTO[k][0]}</span>`; b.setAttribute('aria-label', PONTO[k][0]);
      const [x, y] = P[k]; if (pe.matches) { b.style.left = `calc(50% + ${(y - .5) * 240}px)`; b.style.top = `calc(50% - ${(x - .5) * 600}px)`; } else { b.style.left = x * 100 + '%'; b.style.top = y * 100 + '%'; }
      b.onclick = () => { est.ponto = k; est.s = 0;[...cx.children].forEach(o => o.setAttribute('aria-pressed', o === b)); sintomas(); }; cx.append(b);
    }
    $$('.corpo img').forEach(i => i.classList.toggle('ativo', i.dataset.img === est.inst)); sintomas();
  }
  const tr = $$('.troca button');
  tr.forEach((b, i) => {
    b.onclick = () => { est.inst = b.dataset.inst; est.s = 0; tr.forEach(o => { o.setAttribute('aria-checked', o === b); o.tabIndex = o === b ? 0 : -1; }); pontos(); };
    b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const n = tr[(i + d + 3) % 3]; n.click(); n.focus(); } };
  });
  $('#nome').addEventListener('input', recado); pe.addEventListener('change', pontos); pontos();

  /* a cena: mergulho em quadros, depois a câmera corre rente ao instrumento sobre imagens prontas */
  const cena = $('#cena'), palco = $('#palco'), tela = $('#tela'), g = tela.getContext('2d');
  const sync = () => topo.classList.toggle('solido', !motion || cena.getBoundingClientRect().bottom < innerHeight * .97);
  sync(); addEventListener('scroll', sync, { passive: true });
  if (!motion) return;
  const K = 80, R = Math.SQRT1_2; // imagens: 80 px por cm
  const PECA = { corpo: [-17, 28, -12.6, 3.4], gasto: [26, 66, -5.5, 5.5], novo: [27, 66, -2.7, 2.9], cabeca: [62, 94, -7.5, 7], cordas: [30, 83, -2.8, 3.4], a0: [-16.5, 1, -12, -1], a1: [-16.5, 1, -12, -1], a2: [-16.5, 1, -12, -1], a3: [-16.5, 1, -12, -1], a4: [-16.5, 1, -12, -1], b0: [-16.5, 1, -12, -1], b1: [-11.5, 1, -9.6, -1], b2: [-11.5, 1, -9.6, -1], b3: [-11.5, 1, -9.6, -1] };
  const img = {}, mov = { d: [], m: [] };
  let W = 0, H = 0, pr = 1, pt = false, visto = 0, roda = false, novo = false;
  const abreImg = async (n, larg) => { const u = `./assets/${n}.webp`; try { const b = await (await fetch(u)).blob(); return await createImageBitmap(b, larg ? { resizeWidth: larg, resizeQuality: 'high' } : undefined); } catch (e) { const i = new Image(); i.src = u; await i.decode(); return i; } };
  const carga = src => abreImg(src).then(i => { acorda(); return i; }).catch(() => null);
  let pedido = {};
  async function carregar() {
    const s = pt ? 'm' : 'd', N = pt ? 7 : 8; if (pedido[s]) return; pedido[s] = 1;
    await Promise.all([0, 2, 4, 6, N].map(async i => { mov[s][i] = await carga(s + '0' + i); }));
    if (!pedido.p) { pedido.p = 1; await Promise.all(['corpo', 'b0'].map(async k => { img[k] = await carga(k); })); (async () => { for (const L of [['a0', 'a1', 'a2', 'a3', 'a4'], ['b1', 'b2', 'b3', 'gasto'], ['novo', 'cabeca', 'cordas']]) await Promise.all(L.map(async k => { img[k] = await carga(k); })); })(); }
    [1, 3, 5, 7].filter(i => i < N).forEach(async i => { mov[s][i] = await carga(s + '0' + i); });
  }
  const peca = (k, a = 1) => { const i = img[k]; if (!i || a <= 0) return; const [x0, x1, v0, v1] = PECA[k]; g.globalAlpha = a; g.drawImage(i, x0 * K, -v1 * K, (x1 - x0) * K, (v1 - v0) * K); g.globalAlpha = 1; };
  const SB = [2.62, 1.57, .52, -.52, -1.57, -2.62], SN = [1.75, 1.05, .35, -.35, -1.05, -1.75], PX = [68.2, 70.75, 73.3, 75.85, 78.4, 80.95];
  const corda = (i, x) => { if (x <= 65.1) return (mix(SB[i], SN[i], x / 65.1) + 1.46) * R; const t = Math.min(1, (x - 65.1) / (PX[i] - 65.1)); return (mix(SN[i], 2.05 + i * .06, t) + mix(1.42, .95, t)) * R; };
  const LOGO = new Path2D(); let temLogo = false;
  fetch('./assets/logo.svg').then(r => r.text()).then(t => { LOGO.addPath(new Path2D(t.match(/ d="([^"]+)"/)[1])); temLogo = true; acorda(); }).catch(() => { });

  function cordas(u) {
    if (!img.cordas || u <= 0) return; if (u >= 1) return peca('cordas');
    for (let i = 0; i < 6; i++) {
      const X = mix(28, 84, sua(lim(u * 1.55 - i * .11))); if (X < 30) continue;
      g.save(); g.beginPath(); const xs = [30, 65.1, 68, 71, 74, 77, 80, 83].filter(x => x < X).concat(X);
      const cima = x => i ? (corda(i, x) + corda(i - 1, x)) / 2 : corda(0, x) + 1.4, baixo = x => i < 5 ? (corda(i, x) + corda(i + 1, x)) / 2 : corda(5, x) - .5;
      xs.forEach((x, n) => g[n ? 'lineTo' : 'moveTo'](x * K, -cima(x) * K)); xs.reverse().forEach(x => g.lineTo(x * K, -baixo(x) * K)); g.clip(); peca('cordas'); g.restore();
    }
  }
  function afinador(u) { // u: 0 vermelho, 1 no meio
    g.save(); g.translate(88.2 * K, -1.724 * K); g.scale(K, K * .98); g.lineCap = 'round';
    const no = sua(tre(u, .82, 1)), osc = Math.sin(u * 15) * (1 - u) * .16, ang = mix(-.95, 0, sua(lim(u * 1.12))) + osc * (u > 0 ? 1 : 0), cor = no > .5 ? '#8fb0ff' : '#ff6a45';
    g.fillStyle = no > .5 ? 'rgba(43,67,216,.42)' : 'rgba(190,40,20,.22)'; g.beginPath(); g.arc(0, 0, 1.94, 0, 7); g.fill();
    for (let i = -6; i <= 6; i++) { const a = i / 6 * .95, m = i === 0; g.strokeStyle = m ? '#fff' : 'rgba(255,255,255,.55)'; g.lineWidth = m ? .1 : .05; g.beginPath(); g.moveTo(Math.sin(a) * 1.72, .55 - Math.cos(a) * 1.72); g.lineTo(Math.sin(a) * (m ? 1.4 : 1.55), .55 - Math.cos(a) * (m ? 1.4 : 1.55)); g.stroke(); }
    g.strokeStyle = cor; g.lineWidth = .11; g.beginPath(); g.moveTo(Math.sin(ang) * .35, .55 - Math.cos(ang) * .35); g.lineTo(Math.sin(ang) * 1.5, .55 - Math.cos(ang) * 1.5); g.stroke();
    g.fillStyle = '#fff'; g.font = "800 1.25px Rokkitt, serif"; g.textAlign = 'center'; g.fillText('E', 0, 1.42); g.restore();
  }
  function decalque(u) {
    if (!temLogo || u <= 0) return; g.save(); g.translate(69.5 * K, 1.62 * K); g.transform(1, -.105, 0, .74, 0, 0); const s = 11.3 * K / 620; g.scale(s, s); g.translate(-8, -168);
    g.beginPath(); g.rect(0, 0, mix(0, 650, u), 190); g.clip(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(34,16,4,.9)'; g.lineWidth = 5; g.stroke(LOGO);
    const l = g.createLinearGradient(0, 20, 640, 160); l.addColorStop(0, '#5a2c08'); l.addColorStop(.35, '#2a1204'); l.addColorStop(1, '#1b0c04'); g.fillStyle = l; g.fill(LOGO, 'evenodd');
    if (u < 1) { const x = 650 * u, b = g.createLinearGradient(x - 60, 0, x, 0); b.addColorStop(0, 'rgba(255,220,150,0)'); b.addColorStop(1, 'rgba(255,236,190,.9)'); g.fillStyle = b; g.fillRect(x - 60, 0, 60, 190); } g.restore();
  }
  // posições da câmera: [progresso, x, altura, cm visíveis na largura, giro, deslocamento vertical]
  const CAM = { d: [[.2, -6.5, -6.364, 18, 0, 0], [.4, -6.5, -6.364, 17, 0, -.03], [.5, 33, -.2, 14.5, 0, -.1], [.655, 57, .2, 14.5, 0, -.1], [.755, 81, .15, 24, 0, -.1], [.82, 81, .15, 24, 0, -.1], [.9, 78, -.2, 28, 0, -.12], [1, 78, -.2, 26.5, 0, -.12]],
    m: [[.2, -6.5, -6.364, 9.5, -1, 0], [.4, -7, -6.6, 9.8, -1, -.1], [.5, 33, .1, 7.4, -1, -.08], [.65, 57, .3, 7.4, -1, -.08], [.755, 84, .9, 15.5, 0, -.12], [.82, 84, .9, 15.5, 0, -.12], [.9, 75.6, -.1, 17.5, 0, -.12], [1, 75.6, -.1, 16.6, 0, -.12]] };
  function camera(p) { const C = CAM[pt ? 'm' : 'd']; if (p <= C[0][0]) return C[0]; for (let i = 1; i < C.length; i++) if (p <= C[i][0]) { const t = sua(tre(p, C[i - 1][0], C[i][0])); return C[i].map((v, j) => mix(C[i - 1][j], v, t)); } return C[C.length - 1]; }
  const T = [$('#abertura'), $('.m1'), $('.m2'), $('.m3'), $('.m4')];
  const ver = (e, a, y = 0) => { e.style.opacity = a.toFixed(3); e.style.visibility = a < .01 ? 'hidden' : 'visible'; e.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`; };
  const jan = (p, a, b, c, d) => { const e = tre(p, a, b), s = tre(p, c, d); return [sua(e) * (1 - s), (1 - sua(e)) * 34 - s * 26]; };
  // onde a ponte e a chapa aparecem em cada quadro do mergulho (calculado com a câmera da imagem)
  const PTS = {d:[[0.2938,0.6366,0.3112,0.7977,0.352,0.6927],[0.2935,0.6248,0.3008,0.7935,0.3486,0.6857],[0.3007,0.5852,0.2809,0.7797,0.3483,0.6615],[0.3336,0.5068,0.2679,0.753,0.3692,0.6138],[0.4107,0.3856,0.2691,0.7147,0.4252,0.5448],[0.5357,0.2414,0.2763,0.6785,0.5122,0.4767],[0.6809,0.1148,0.2679,0.658,0.6004,0.4384],[0.7951,0.0356,0.2374,0.6499,0.6551,0.4324],[0.8385,0.009,0.217,0.6467,0.6708,0.4351]],m:[[0.4986,0.5502,0.7761,0.6129,0.6693,0.5494],[0.4803,0.5478,0.7619,0.6126,0.6551,0.5441],[0.4307,0.5383,0.7258,0.622,0.6175,0.5324],[0.3536,0.5054,0.684,0.646,0.5672,0.5096],[0.2469,0.4285,0.6522,0.6762,0.5131,0.4627],[0.1162,0.3146,0.6417,0.7121,0.4646,0.3991],[-0.005,0.2097,0.6544,0.7551,0.4346,0.349],[-0.0582,0.1664,0.6668,0.7788,0.4262,0.3317]]};
  const afim = (a, b) => { const x1 = a[2] - a[0], y1 = a[3] - a[1], x2 = a[4] - a[0], y2 = a[5] - a[1], D = x1 * y2 - x2 * y1, u1 = b[2] - b[0], v1 = b[3] - b[1], u2 = b[4] - b[0], v2 = b[5] - b[1], m = (u1 * y2 - u2 * y1) / D, n = (v1 * y2 - v2 * y1) / D, c = (u2 * x1 - u1 * x2) / D, d = (v2 * x1 - v1 * x2) / D; return [m, n, c, d, b[0] - m * a[0] - c * a[1], b[1] - n * a[0] - d * a[1]]; };
  function desenha(p) {
    if (novo) { novo = false; tela.width = Math.round(W * pr); tela.height = Math.round(H * pr); }
    const s = pt ? 'm' : 'd', N = pt ? 7 : 8, Q = mov[s], as = pt ? 780 / 1500 : 1600 / 960, L = Math.max(W, H * as), A = L / as;
    g.setTransform(pr, 0, 0, pr, 0, 0); g.imageSmoothingQuality = 'high';
    const u = tre(p, .03, .2) * N;
    if (u <= 0) { g.clearRect(0, 0, W, H); }
    else if (u < N) {
      let i = Math.floor(u), f = u - i; const tem = k => { while (k > 0 && !Q[k]) k--; return k; }; const a = tem(i), b = Q[i + 1] ? i + 1 : a;
      // os dois quadros se deformam até o mesmo ponto do caminho: a passagem não cria imagem dupla
      const pa = PTS[s][a], pb = PTS[s][b], alv = pa.map((v, i) => mix(v, pb[i], f)), ox = (W - L) / 2, oy = (H - A) / 2;
      const q = (k, al) => { if (!Q[k]) return; const M = afim(PTS[s][k], alv); g.save(); g.globalAlpha = al; g.transform(L, 0, 0, A, ox, oy); g.transform(...M); g.drawImage(Q[k], 0, 0, 1, 1); g.restore(); };
      if (!Q[a]) g.clearRect(0, 0, W, H); else g.drawImage(Q[a], ox, oy, L, A);
      q(a, 1); if (b !== a) q(b, sua(tre(f, .3, 1)));
    }
    else {
      const [, x, v, cm, gi, oy] = camera(p), e = L / cm / K; g.fillStyle = '#0d0e10'; g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2, H / 2 + oy * H); g.rotate(gi * Math.PI / 2); g.scale(e, e); g.translate(-x * K, v * K);
      if (p < .52) {
        peca('corpo'); const t = tre(p, .205, .29) * 6;
        if (t > 0 && t < 6) { const n = Math.floor(t); const F = ['', 'a0', 'a1', 'a2', 'a3', 'a4', 'b0']; if (n) peca(F[n]); peca(F[n + 1], sua(t - n)); }
        else if (t >= 6) { peca('b0'); peca('b1', tre(p, .3, .32)); peca('b2', tre(p, .325, .34)); const f = tre(p, .365, .385); peca('b3', f); if (p > .32 && p < .38) brilho(p); }
      }
      if (p > .4) {
        peca('gasto'); peca('cabeca');
        const X = mix(26, 68, tre(p, .495, .665));
        if (X > 27 && img.novo) { const B = img.novo, e = B.width / 39, tira = (a, b, al) => { a = Math.max(27, a); b = Math.min(66, b); if (b - a < .01) return; g.globalAlpha = al; g.drawImage(B, (a - 27) * e, 0, (b - a) * e, B.height, a * K, -2.9 * K, (b - a) * K, 5.6 * K); g.globalAlpha = 1; }; const f0 = X - 1.2; tira(27, f0, 1); for (let i = 0; i < 6; i++) tira(f0 + i * .2, f0 + (i + 1) * .2, 1 - (i + .5) / 6);
          if (X < 66) { const l = g.createLinearGradient((X - 1.6) * K, 0, (X + .25) * K, 0); l.addColorStop(0, 'rgba(255,232,190,0)'); l.addColorStop(.8, 'rgba(255,236,200,.5)'); l.addColorStop(1, 'rgba(255,236,200,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = l; g.fillRect((X - 1.6) * K, -2.3 * K, 1.85 * K, 4.2 * K); g.globalCompositeOperation = 'source-over'; } }
        cordas(tre(p, .66, .775)); if (p > .66) afinador(tre(p, .755, .825)); decalque(sua(tre(p, .85, .945)));
        // margens do último trecho somem no escuro
        if (p > .6) { const m = tre(p, .6, .7); for (const [y0, y1] of [[-7 * K, -4.6 * K], [7.5 * K, 4.4 * K]]) { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, `rgba(13,14,16,${m})`); l.addColorStop(1, 'rgba(13,14,16,0)'); g.fillStyle = l; g.fillRect(24 * K, Math.min(y0, y1) - (y0 < 0 ? 20 * K : 0), 90 * K, Math.abs(y1 - y0) + 20 * K); }
          const l = g.createLinearGradient(94 * K, 0, 91 * K, 0); l.addColorStop(0, `rgba(13,14,16,${m})`); l.addColorStop(1, 'rgba(13,14,16,0)'); g.fillStyle = l; g.fillRect(91 * K, -9 * K, 3.1 * K, 18 * K); }
      }
      g.restore();
    }
    const a = tre(p, .03, .1); ver(T[0], 1 - a, -a * 40);
    ver(T[1], ...jan(p, .21, .25, .4, .43)); ver(T[2], ...jan(p, .465, .5, .625, .655)); ver(T[3], ...jan(p, .68, .72, .83, .855)); const z = sua(tre(p, .87, .93)); ver(T[4], z, (1 - z) * 34);
  }
  function brilho(p) { const f = tre(p, .32, .34) * (1 - tre(p, .36, .38)), x = -7.35, v = -4.6; g.globalCompositeOperation = 'lighter'; const l = g.createRadialGradient(x * K, -v * K, 0, x * K, -v * K, 3.4 * K); l.addColorStop(0, `rgba(255,150,60,${.55 * f})`); l.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = l; g.fillRect((x - 4) * K, (-v - 4) * K, 8 * K, 8 * K);
    for (let i = 0; i < 5; i++) { const t = ((p * 26 + i * .21) % 1); const sx = x + .3 + Math.sin(t * 6 + i) * .4 * t, sy = v + .4 + t * 4.4, r = (.35 + t * 1.3) * K, q = g.createRadialGradient(sx * K, -sy * K, 0, sx * K, -sy * K, r); q.addColorStop(0, `rgba(190,190,200,${.13 * f * (1 - t)})`); q.addColorStop(1, 'rgba(190,190,200,0)'); g.fillStyle = q; g.fillRect(sx * K - r, -sy * K - r, 2 * r, 2 * r); } g.globalCompositeOperation = 'source-over'; }
  const alvo = () => lim(-cena.getBoundingClientRect().top / Math.max(1, cena.offsetHeight - H));
  function mede() { W = palco.clientWidth; H = palco.clientHeight; pt = W / H < .85; pr = Math.min(pt ? 1.5 : 2, devicePixelRatio || 1); novo = true; if (document.readyState === 'complete') carregar(); }
  function passo() { const r = cena.getBoundingClientRect(); const t = alvo(); visto += (t - visto) * .22; if (Math.abs(t - visto) < .0005) visto = t; if (r.bottom > -50 && r.top < H + 50) desenha(visto); if (visto !== t) requestAnimationFrame(passo); else roda = false; }
  function acorda() { if (!roda) { roda = true; requestAnimationFrame(passo); } }
  mede(); visto = alvo(); acorda(); addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', () => { mede(); acorda(); });
  if (document.readyState === 'complete') carregar(); else addEventListener('load', carregar);
})();
