(function () {
  'use strict';
  const FONE = '5533933003569', $ = (s) => document.getElementById(s), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lim = (v) => Math.max(0, Math.min(1, v)), tr = (v, a, b) => lim((v - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t), sai = (t) => 1 - Math.pow(1 - t, 3);

  /* Menu */
  const menu = $('menu'), gaveta = $('gaveta');
  const abre = (v) => { menu.setAttribute('aria-expanded', v); menu.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); gaveta.hidden = !v; };
  menu.addEventListener('click', () => abre(menu.getAttribute('aria-expanded') !== 'true'));
  gaveta.addEventListener('click', (e) => { if (e.target.closest('a')) abre(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gaveta.hidden) { abre(false); menu.focus(); } });

  /* Escala: cada dente é um assunto, e o assunto escreve a mensagem */
  const FALA = { faceta: 'quero uma avaliação para faceta em resina.', implante: 'quero saber sobre implante e cirurgia guiada.', geral: 'quero marcar uma avaliação geral.', limpeza: 'quero marcar uma limpeza.', dor: 'preciso de um atendimento de urgência.' };
  const est = { k: 'geral', t: '' };
  function escreve() {
    const n = $('nome').value.trim().replace(/\s+/g, ' '), msg = 'Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + "Vi o site da Odonto Tallent's e " + FALA[est.k] + (est.t ? ' Para mim é melhor ' + est.t + '.' : '');
    $('recado').textContent = msg; $('enviar').href = 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(msg);
  }
  const marca = (sel, b) => document.querySelectorAll(sel).forEach((x) => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.dt').forEach((b) => b.addEventListener('click', () => { est.k = b.dataset.k; marca('.dt', b); escreve(); }));
  document.querySelectorAll('.turnos button').forEach((b) => b.addEventListener('click', () => { est.t = b.dataset.t; marca('.turnos button', b); escreve(); }));
  $('nome').addEventListener('input', escreve); escreve();

  /* Cena: o trabalho volta ao começo e se refaz, camada por camada */
  if (parado) return;
  document.documentElement.classList.add('anda');
  const cena = $('cena'), palco = $('palco'), obra = $('obra'), chapa = $('chapa'), tela = $('tela'), giro = $('giro'), linha = $('linha'), fim = $('fim');
  const ct = tela.getContext('2d'), cg = giro.getContext('2d'), cl = linha.getContext('2d');
  const NS = 44, celular = innerWidth < 820, S = [], G = {}, ORDEM = [0, 1, 2, 3, 3, 2, 1, 0, 13, 12, 11, 11, 12, 13, 0];
  const CONT = [0.721,-0.007,0.721,-0.063,0.72,-0.12,0.717,-0.176,0.714,-0.232,0.708,-0.288,0.701,-0.344,0.691,-0.399,0.68,-0.454,0.665,-0.508,0.648,-0.562,0.627,-0.614,0.601,-0.664,0.57,-0.711,0.533,-0.753,0.491,-0.79,0.447,-0.825,0.4,-0.856,0.352,-0.885,0.301,-0.909,0.248,-0.927,0.193,-0.939,0.137,-0.945,0.081,-0.948,0.025,-0.951,-0.032,-0.953,-0.088,-0.952,-0.144,-0.95,-0.2,-0.947,-0.256,-0.942,-0.312,-0.935,-0.367,-0.923,-0.42,-0.905,-0.468,-0.876,-0.509,-0.838,-0.543,-0.793,-0.576,-0.747,-0.607,-0.7,-0.634,-0.651,-0.657,-0.6,-0.674,-0.546,-0.689,-0.492,-0.7,-0.437,-0.708,-0.381,-0.715,-0.326,-0.72,-0.27,-0.723,-0.213,-0.724,-0.157,-0.724,-0.101,-0.722,-0.045,-0.72,0.011,-0.716,0.067,-0.712,0.124,-0.706,0.18,-0.7,0.235,-0.694,0.291,-0.688,0.347,-0.681,0.403,-0.673,0.459,-0.666,0.514,-0.657,0.57,-0.645,0.625,-0.626,0.678,-0.6,0.728,-0.567,0.773,-0.526,0.811,-0.479,0.842,-0.427,0.864,-0.374,0.88,-0.318,0.892,-0.263,0.899,-0.207,0.903,-0.151,0.906,-0.094,0.908,-0.038,0.91,0.018,0.91,0.074,0.909,0.131,0.907,0.187,0.905,0.243,0.901,0.299,0.896,0.354,0.889,0.409,0.877,0.463,0.859,0.513,0.835,0.559,0.802,0.597,0.761,0.628,0.714,0.651,0.662,0.667,0.609,0.677,0.553,0.683,0.497,0.689,0.441,0.694,0.385,0.699,0.329,0.704,0.273,0.709,0.217,0.712,0.161,0.715,0.105,0.718,0.049];
  // a marca, amostrada do próprio traço
  const LOGO = (() => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', document.querySelector('#ot path').getAttribute('d')); const L = p.getTotalLength(), o = []; for (let i = 0; i <= 100; i++) { const q = p.getPointAtLength(L * i / 100); o.push([(q.x - 618) / 612, (q.y - 595) / 612]); } return o; })();
  const PTS = []; for (let i = 0; i < 100; i++) PTS.push([CONT[i * 2], CONT[i * 2 + 1]]);
  // começa o contorno em cima, à esquerda, como a marca
  let ini = 0; PTS.forEach((q, i) => { if (Math.hypot(q[0] + .35, q[1] - .95) < Math.hypot(PTS[ini][0] + .35, PTS[ini][1] - .95)) ini = i; });
  const DENTE = []; for (let i = 0; i <= 100; i++) DENTE.push(PTS[(ini + i) % 100]);
  const baixa = (src, quando) => { const m = new Image(); m.decoding = 'async'; m.src = src; m.decode().then(() => { m.ok = true; ultimo = -1; acorda(); if (quando) quando(); }).catch(() => { if (quando) quando(); }); return m; };
  function carrega() { // primeiro um quadro a cada quatro, depois o resto
    const fila = []; [4, 2, 1].forEach((s) => { if (celular && s === 1) return; for (let i = 0; i < NS; i += s) if (!fila.includes(i)) fila.push(i); }); fila.push(NS - 1); let n = 0;
    const prox = () => { if (n < fila.length) { const i = fila[n++]; S[i] = baixa('./assets/s' + String(i).padStart(2, '0') + '.webp', prox); } };
    prox(); prox(); prox(); prox(); [0, 1, 2, 3, 11, 12, 13].forEach((i) => { G[i] = baixa('./assets/g' + String(i).padStart(2, '0') + '.webp'); });
  }
  if (document.readyState === 'complete') carrega(); else addEventListener('load', carrega);
  let W = 0, H = 0, u = 1, X = 0, D = 1, TOPO = 76, corre = 1, visto = 0, ultimo = -1, rodando = false, postoS = -1, postoG = -1;
  function mede() { W = palco.clientWidth; H = palco.clientHeight; const o = obra.offsetWidth; u = o / 6.6; X = obra.offsetLeft + o / 2; TOPO = parseFloat(getComputedStyle(palco).top); corre = Math.max(1, cena.offsetHeight - H); D = Math.min(2, devicePixelRatio || 1); linha.width = W * D; linha.height = H * D; ultimo = -1; }
  const mostra = (el, a, y) => { el.style.opacity = a.toFixed(3); el.style.visibility = a < .01 ? 'hidden' : 'visible'; if (y !== undefined) el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; };
  function quadro(i) { // o quadro pronto mais perto
    for (let d = 0; d < NS; d++) for (const k of [i - d, i + d]) if (S[k] && S[k].ok) { if (k !== postoS) { ct.drawImage(S[k], 0, 0); postoS = k; } return true; }
    return false;
  }
  const F = [[.045, 43], [.15, 0], [.18, 0], [.31, 10], [.33, 11], [.45, 21], [.47, 22], [.585, 32], [.60, 33], [.70, 43]];
  function qual(p) { if (p <= F[0][0]) return 43; for (let i = 1; i < F.length; i++) if (p <= F[i][0]) return mix(F[i - 1][1], F[i][1], tr(p, F[i - 1][0], F[i][0])); return 43; }
  function pinta(p) {
    const s0 = tr(p, .02, .075); mostra($('abre'), 1 - s0, -s0 * 40);
    [[.16, .20, .30, .325], [.325, .36, .44, .465], [.465, .50, .575, .60], [.60, .635, .71, .735]].forEach((j, i) => { const e = sai(tr(p, j[0], j[1])), o = tr(p, j[2], j[3]); mostra($('f' + (i + 1)), e * (1 - o), (1 - e) * 30 - o * 30); });
    // o modelo vinho apaga e o dente fica sozinho, no centro
    const some = suave(tr(p, .725, .775)), junta = suave(tr(p, .735, .83)), esc = mix(1, Math.min(1.0, H * .50 / (u * 2)), junta), cy = mix(u * (-.56 + 1.65), H * .34, junta), cx = mix(X, W / 2, junta);
    obra.style.transform = 'translate3d(' + (cx - X).toFixed(1) + 'px,' + (cy - u * 1.09).toFixed(1) + 'px,0) scale(' + esc.toFixed(4) + ')';
    const temS = p > .045 && quadro(Math.round(qual(p))); mostra(tela, temS ? 1 : 0); mostra(chapa, 1 - some);
    const g = tr(p, .745, .865), k = ORDEM[Math.round(g * 14)], ap = tr(p, .725, .745), vai = tr(p, .872, .905);
    if (ap > 0 && G[k] && G[k].ok && k !== postoG) { cg.clearRect(0, 0, 560, 644); cg.drawImage(G[k], 0, 0); postoG = k; } mostra(giro, ap * (1 - vai));
    // um traço só: contorna o dente e vira a marca
    const t = suave(tr(p, .835, .885)), m = suave(tr(p, .895, .955)); cl.setTransform(D, 0, 0, D, 0, 0); cl.clearRect(0, 0, W, H);
    if (t > 0) {
      const lado = Math.min(H * .43, W * .56), uu = u * esc, n = Math.max(2, Math.ceil(t * 101)), P = (i) => [mix(cx + DENTE[i][0] * uu, W / 2 + LOGO[i][0] * lado, m), mix(cy - DENTE[i][1] * uu, H * .35 + LOGO[i][1] * lado, m)];
      cl.beginPath(); for (let i = 0; i < n; i++) { const q = P(i); if (i) cl.lineTo(q[0], q[1]); else cl.moveTo(q[0], q[1]); }
      cl.lineWidth = mix(3, lado * .046, m); cl.lineCap = cl.lineJoin = 'round'; cl.strokeStyle = '#fffaf5'; cl.stroke();
    }
    mostra($('nota'), 1 - tr(p, .86, .89)); const e = sai(tr(p, .935, .985)); mostra(fim, e, (1 - e) * 26);
  }
  const alvo = () => lim((TOPO - cena.getBoundingClientRect().top) / corre);
  function passo() { const a = alvo(); visto += (a - visto) * .2; if (Math.abs(a - visto) < .0005) visto = a; if (visto !== ultimo) { pinta(visto); ultimo = visto; } if (visto !== a) requestAnimationFrame(passo); else rodando = false; }
  function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
  mede(); visto = alvo(); pinta(visto); addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', () => { mede(); acorda(); });
})();
