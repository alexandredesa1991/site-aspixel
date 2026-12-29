(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], raiz = document.documentElement;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), tr = (p, a, b) => { const t = lim((p - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t, cai = (p, a, b) => { const t = lim((p - a) / (b - a)); return 1 - (1 - (1 - t) ** 3); };
  const zap = (t) => 'https://wa.me/5527999960717?text=' + encodeURIComponent(t);

  /* ---------- Mapa dos dentes: a mensagem se escreve ---------- */
  const dentes = $$('.d'), form = $('#form');
  const conta = (n) => (n === 1 ? 'um dente' : n === 2 ? 'dois dentes' : n === 3 ? 'três dentes' : `${n} dentes`);
  function escreve() {
    const f = dentes.filter((d) => d.getAttribute('aria-checked') === 'true'), c = f.filter((d) => d.dataset.l === 'c').length, b = f.length - c, mais = $$('[name=mais]:checked', form).map((i) => i.value), nome = $('#nome').value.trim();
    let t = `Olá! ${nome ? `Meu nome é ${nome}. ` : ''}Vi o site do Dr. Luís Filipe Shiraishi e gostaria de agendar uma avaliação.`;
    if (f.length) t += f.length === 28 ? ' Estou sem dentes em cima e embaixo.' : c === 14 && !b ? ' Estou sem os dentes de cima.' : b === 14 && !c ? ' Estou sem os dentes de baixo.' : c && b ? ` ${f.length === 1 ? 'Falta' : 'Faltam'} ${conta(f.length)}: ${c} em cima e ${b} embaixo.` : ` ${f.length === 1 ? 'Falta' : 'Faltam'} ${conta(f.length)} ${c ? 'em cima' : 'embaixo'}${f.length === 1 ? (f[0].dataset.z === 'frente' ? ', na frente' : ', mais ao fundo') : ''}.`;
    if (mais.includes('dentadura')) t += ' Uso dentadura e quero saber se dá para trocar.'; if (mais.includes('clarear')) t += ' Quero saber sobre clareamento.'; if (mais.includes('medo')) t += ' Tenho medo de dentista e prefiro ir com calma.';
    $('#texto').textContent = t; $('#enviar').href = zap(t);
  }
  const troca = (d) => { d.setAttribute('aria-checked', d.getAttribute('aria-checked') !== 'true'); escreve(); };
  dentes.forEach((d) => { d.addEventListener('click', () => troca(d)); d.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); troca(d); } }); });
  form.addEventListener('input', escreve); form.addEventListener('submit', (e) => { e.preventDefault(); $('#enviar').click(); }); escreve();

  /* ---------- Cabeçalho ---------- */
  const topo = $('#topo'), cena = $('#cena'), palco = $('#palco');
  const cab = () => topo.classList.toggle('solto', raiz.classList.contains('viva') ? cena.getBoundingClientRect().bottom < 70 : scrollY > 40);
  addEventListener('scroll', cab, { passive: true }); cab();
  const bm = $('#menu'), gav = $('#gaveta'), abreMenu = (v) => { bm.setAttribute('aria-expanded', v); bm.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gav.hidden = !v; topo.classList.toggle('aberto', v); };
  bm.addEventListener('click', () => abreMenu(gav.hidden)); gav.addEventListener('click', (e) => { if (e.target.closest('a')) abreMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gav.hidden) { abreMenu(false); bm.focus(); } });
  if (!raiz.classList.contains('viva')) return;

  /* ---------- A cena ---------- */
  const parar = () => { raiz.classList.remove('viva'); cab(); };
  const doutor = $('#doutor'), tela = $('#tela'), passos = $$('.passo'), slider = $('#tom');
  const HEX = { menta: '#BFE0D6', verde: '#0F6A5D', rosa: '#F6CFC6', noite: '#0B1F1D', gelo: '#E9F0F1' }, rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  // Quando cada texto entra e sai
  const T = { abre: [-1, -0.5, 0.035, 0.065], implante: [0.125, 0.15, 0.235, 0.255], pilar: [0.262, 0.285, 0.36, 0.38], coroa: [0.387, 0.41, 0.485, 0.505], protese: [0.555, 0.58, 0.675, 0.695], camera: [0.735, 0.76, 0.86, 0.88], tom: [0.915, 0.94, 2, 3] };
  // Câmera: momento, giro, altura, distância, ponto olhado, fundo
  const K = [[0, 0.52, 0.56, 178, [0, -1, 13], 'menta'], [0.03, 0.52, 0.56, 178, [0, -1, 13], 'menta'], [0.125, 0.98, 0.3, 122, [22, 3, 16], 'verde'], [0.27, 1.06, 0.3, 122, [22, 4, 16], 'verde'], [0.39, 0.9, 0.34, 128, [22, 4, 16], 'verde'], [0.475, 0.74, 0.44, 150, [12, 1, 16], 'verde'], [0.565, 0.3, 0.42, 200, [0, 4, 14], 'rosa'], [0.68, -0.05, 0.46, 200, [0, 3, 14], 'rosa'], [0.755, -0.42, 0.72, 185, [0, -1, 13], 'noite'], [0.865, 0.2, 0.62, 185, [0, -1, 13], 'noite'], [0.935, 0.12, 0.26, 150, [2, 1, 22], 'gelo'], [1, 0.12, 0.26, 150, [2, 1, 22], 'gelo']];
  const estreito = innerWidth < 861;
  Arcada.criar(tela, './assets/arcada.dat', { nitidez: estreito ? 2 : 1.75, sombra: estreito ? 1024 : 1536 }).then((A) => {
    if (!A) return parar();
    let vivo = true; tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); vivo = false; parar(); });
    let cx = {}; const medir = () => { const r = palco.getBoundingClientRect(); passos.forEach((p) => { const t = p.style.transform; p.style.transform = 'none'; const b = $('[data-alvo]', p).getBoundingClientRect(); cx[p.dataset.passo] = { x: (b.left - r.left) / r.width, y: (b.top - r.top) / r.height, w: b.width / r.width, h: b.height / r.height }; p.style.transform = t; }); };
    medir(); new ResizeObserver(() => { medir(); acorda(); }).observe(palco); document.fonts?.ready.then(medir);
    const gengiva = Arcada.linear('#F4B2AA');
    let giro = 0, alvoGiro = 0, puxa = null; // a pessoa pode girar a arcada com o dedo
    palco.addEventListener('pointerdown', (e) => { if (e.target.closest('a,input,label')) return; puxa = { x: e.clientX, g: alvoGiro }; tela.classList.add('puxa'); });
    addEventListener('pointermove', (e) => { if (puxa) { alvoGiro = puxa.g - (e.clientX - puxa.x) / Math.min(innerWidth, 900) * 3.4; acorda(); } }); const solta = () => { puxa = null; tela.classList.remove('puxa'); }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
    slider.addEventListener('input', () => acorda());
    const prog = () => lim(-cena.getBoundingClientRect().top / (cena.offsetHeight - palco.clientHeight));
    let p = prog(), roda = false, antes = 0, n = 0, lento = 0, ultimo = p, tomV = 0.3;
    const ordem = passos.map((x) => x.dataset.passo);
    function quadro(agora) {
      roda = false; if (!vivo) return; const r = cena.getBoundingClientRect(); if (r.bottom < 0 || document.hidden) return;
      const dt = Math.min(50, agora - antes || 16); antes = agora; if (++n > 20 && n < 140) { if (dt > 30) lento++; if (n === 139 && lento > 55) { A.reduzir(); n = 20; lento = 0; } }
      p += (prog() - p) * (1 - Math.exp(-dt / 95)); if (Math.abs(p - ultimo) > 0.0025 && !puxa) alvoGiro *= Math.exp(-dt / 260); ultimo = p; giro += (alvoGiro - giro) * (1 - Math.exp(-dt / 110));
      let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = tr(p, a[0], b[0]), m = (k) => mix(a[k], b[k], t);
      const c0 = rgb(HEX[a[5]]), c1 = rgb(HEX[b[5]]), cor = '#' + c0.map((v, k) => Math.round(mix(v, c1[k], t)).toString(16).padStart(2, '0')).join('');
      palco.style.backgroundColor = cor; const fundo = Arcada.linear(cor), claro = (fundo[0] + fundo[1] + fundo[2]) / 3;
      const s = {}; const D = 34;
      if (p < 0.5) { s.vidro = tr(p, 0.085, 0.13) * (1 - tr(p, 0.455, 0.495)); if (p > 0.12) { s.implante = D * cai(p, 0.125, 0.215) + (p < 0.125 ? 99 : 0); s.furo = 2.35; } if (p > 0.26) s.pilar = D * cai(p, 0.262, 0.335); if (p > 0.385) s.coroa = (D + 4) * cai(p, 0.387, 0.462); if (p < 0.12) s.furo = 0; }
      else { s.coroa = 0; s.inteiro = 1; s.sobe = 17 * tr(p, 0.52, 0.585) * (1 - tr(p, 0.635, 0.69)); s.corta = s.sobe > 0.02; }
      const quer = p > 0.885 ? 0.96 - slider.value / 100 * 0.94 : 0.22; tomV += (quer - tomV) * (1 - Math.exp(-dt / 90));
      const digital = tr(p, 0.7, 0.745) * (1 - tr(p, 0.872, 0.905)), scan = mix(-2.7, 2.7, lim((p - 0.75) / 0.105));
      // Lugar na tela: segue o espaço reservado ao lado de cada texto
      let j = 0; ordem.forEach((o, k) => { if (p >= T[o][0]) j = k; }); const oA = ordem[j], oB = ordem[Math.min(j + 1, ordem.length - 1)], q = oA === oB ? 0 : tr(p, T[oA][2], T[oB][1]), ca = cx[oA], cb = cx[oB], cxa = { x: mix(ca.x, cb.x, q), y: mix(ca.y, cb.y, q), w: mix(ca.w, cb.w, q), h: mix(ca.h, cb.h, q) };
      A.desenhar({ yaw: m(1) + Math.sin(agora / 2300) * 0.06 + giro, pitch: m(2), dist: m(3), foco: a[4].map((v, k) => mix(v, b[4][k], t)), caixa: cxa, fundo, gengiva, tom: tomV, digital, scan, chao: 1, pecas: Arcada.pecas(A.dentes, s) });
      passos.forEach((el) => { const [e0, e1, s0, s1] = T[el.dataset.passo], en = tr(p, e0, e1), sa = tr(p, s0, s1), o = en * (1 - sa); el.style.opacity = o; el.style.visibility = o < 0.01 ? 'hidden' : 'visible'; el.style.transform = `translate3d(0,${((1 - en) * 30 - sa * 30).toFixed(1)}px,0)`; el.classList.toggle('na-vez', o > 0.5); });
      const sai = tr(p, 0.015, 0.095); doutor.style.opacity = (1 - tr(p, 0.02, 0.062)).toFixed(3); doutor.style.transform = `scale(${(1 + sai * 0.2).toFixed(4)})`; doutor.style.visibility = p > 0.063 ? 'hidden' : 'visible';
      const esc = claro < 0.22; topo.classList.toggle('escuro', esc); topo.style.setProperty('--cor', esc ? '#fff' : '#07302A'); topo.style.setProperty('--fundo', cor);
      tela.classList.add('pronta'); acorda();
    }
    function acorda() { if (!roda && vivo) { roda = true; requestAnimationFrame(quadro); } }
    addEventListener('scroll', acorda, { passive: true }); document.addEventListener('visibilitychange', acorda); acorda(); window.__cena = { A };
  }).catch((e) => { console.warn(e); parar(); });
})();
