(function () {
  'use strict';
  const ZAP = '5511947243594', $ = function (i) { return document.getElementById(i); };
  const parado = !document.documentElement.classList.contains('motion');
  const lim = function (v) { return Math.max(0, Math.min(1, v)); }, faixa = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mix = function (a, b, t) { return a + (b - a) * t; }, suave = function (t) { return t * t * (3 - 2 * t); };
  // De cada quadro: hora do dia e quanto a câmera anda até o próximo (escala e deslocamento)
  const QUADROS = {"d":{"n":32,"h":[17,17.217,17.384,17.566,17.746,17.931,18.153,18.39,18.614,18.804,18.962,19.105,19.214,19.313,19.423,19.509,19.579,19.651,19.728,19.805,19.877,19.953,20.038,20.143,20.279,20.426,20.548,20.654,20.753,20.84,20.924,21],"T":[[1.0308,-0.0472,-0.0326],[1.0338,-0.05,-0.0338],[1.0392,-0.0503,-0.0325],[1.0384,-0.0519,-0.0318],[1.0567,-0.0551,-0.0429],[1.0991,-0.0589,-0.0596],[1.1145,-0.0565,-0.0467],[1.1653,-0.0819,-0.0728],[1.3364,-0.1716,-0.1763],[1.2506,-0.1315,-0.1174],[1.0727,-0.0302,-0.0414],[1.051,-0.024,-0.0428],[1.057,-0.0353,-0.0486],[1.103,-0.0602,-0.063],[1.1481,-0.0848,-0.0755],[1.1662,-0.0978,-0.0825],[1.2003,-0.1188,-0.1],[1.1546,-0.0897,-0.0719],[1.1486,-0.087,-0.0782],[1.1476,-0.0882,-0.0793],[1.1581,-0.0947,-0.0868],[1.1529,-0.0962,-0.0833],[1.1255,-0.0704,-0.0759],[1.138,-0.0739,-0.096],[1.1423,-0.0749,-0.1034],[1.1362,-0.0685,-0.087],[1.118,-0.059,-0.0773],[1.1286,-0.0643,-0.0816],[1.0655,-0.0329,-0.0348],[1.0665,-0.0334,-0.0364],[1.0635,-0.0318,-0.0359]]},"m":{"n":26,"h":[17,17.303,17.553,17.792,18.036,18.317,18.591,18.806,18.974,19.14,19.274,19.411,19.511,19.591,19.672,19.76,19.842,19.922,20.01,20.122,20.289,20.478,20.629,20.766,20.889,21],"T":[[1.0649,-0.0391,-0.0386],[1.0636,-0.039,-0.0374],[1.0489,-0.0349,-0.0333],[1.0781,-0.044,-0.0509],[1.1338,-0.0688,-0.0736],[1.1924,-0.1015,-0.1042],[1.161,-0.0866,-0.0838],[1.1638,-0.0768,-0.0786],[1.1966,-0.1203,-0.0926],[1.0562,-0.0435,-0.0507],[1.0993,-0.0703,-0.0632],[1.1454,-0.0859,-0.0663],[1.1324,-0.0744,-0.0564],[1.1439,-0.0785,-0.0639],[1.163,-0.0816,-0.0787],[1.1472,-0.0763,-0.0869],[1.1077,-0.0637,-0.0669],[1.1115,-0.068,-0.0729],[1.1176,-0.0694,-0.0787],[1.1259,-0.0728,-0.0924],[1.1297,-0.0709,-0.0939],[1.1333,-0.0663,-0.0802],[1.1484,-0.0741,-0.0819],[1.068,-0.034,-0.0379],[1.0653,-0.0325,-0.0366]]}};

  function iniciaMenu() {
    const b = $('menu-bt'), m = $('menu');
    const abre = function (on) { b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu'); m.hidden = !on; $('topo-site').classList.toggle('aberto', on); };
    b.addEventListener('click', function () { abre(m.hidden); });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !m.hidden) { abre(false); b.focus(); } });
  }

  /* A cena: 17h às 21h na rolagem. Um laço só, que dorme quando não há o que mover. */
  function iniciaCena() {
    const cena = $('cena'), palco = $('palco'), topo = $('topo-site'), zap = $('zap');
    const fora = function () { const r = cena.getBoundingClientRect(); topo.classList.toggle('leve', !parado && r.bottom > innerHeight * 0.985); zap.classList.toggle('on', $('hora').getBoundingClientRect().bottom < 60); };
    if (parado) { addEventListener('scroll', fora, { passive: true }); fora(); return; }

    const tela = $('tela'), g = tela.getContext('2d', { alpha: false }), foto = $('salao'), abre = $('abre'), role = $('role'), passos = $('passos'), relogio = $('relogio'), convite = $('convite'), veu = $('veu'), veuB = $('veu-baixo');
    const itens = Array.from(passos.querySelectorAll('li'));
    const quadros = [];
    let modo = '', Q = null, W = 0, H = 0, novo = true, foco = 0.5, vivo = 0, rodando = false, nitido = 1, horaT = '';

    function mede() {
      W = palco.clientWidth; H = palco.clientHeight; novo = true;
      const m = W < 820 ? 'm' : 'd';
      if (m !== modo) { modo = m; Q = QUADROS[m]; quadros.length = 0; tela.classList.remove('vivo'); if (document.readyState === 'complete') carrega(); }
    }
    function pega(i) {
      const m = modo;
      return fetch('./assets/' + m + '/' + String(i).padStart(2, '0') + '.avif').then(function (r) { return r.blob(); }).then(createImageBitmap).then(function (b) { if (m === modo) { quadros[i] = b; acorda(); } else b.close(); }).catch(function () {});
    }
    // primeiro um a cada quatro, depois o resto: a cena anda mesmo com a rede lenta
    function carrega() {
      const a = [], b = [];
      for (let i = 0; i < Q.n; i++) (i % 4 === 0 || i === Q.n - 1 ? a : b).push(i);
      Promise.all(a.map(pega)).then(function () { b.reduce(function (p, i, k) { return p.then(function () { return k % 3 ? (pega(i), null) : pega(i); }); }, Promise.resolve()); });
    }
    const pano = document.createElement('canvas'), gp = pano.getContext('2d'); let panoI = -1, panoM = '';
    function macio(b, i) {
      if (panoI === i && panoM === modo) return pano;
      panoI = i; panoM = modo; const w = pano.width = b.width, h = pano.height = b.height, m = Math.round(Math.min(w, h) * 0.17);
      gp.drawImage(b, 0, 0); gp.globalCompositeOperation = 'destination-in';
      [[0, 0, w, 0, m / w], [0, 0, 0, h, m / h]].forEach(function (v) { const d = gp.createLinearGradient(v[0], v[1], v[2], v[3]); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(v[4], '#000'); d.addColorStop(1 - v[4], '#000'); d.addColorStop(1, 'rgba(0,0,0,0)'); gp.fillStyle = d; gp.fillRect(0, 0, w, h); });
      gp.globalCompositeOperation = 'source-over'; return pano;
    }
    // desenha um quadro com a escala s e o deslocamento (x, y), em fração da imagem
    function poe(b, s, x, y, a) {
      const cw = tela.width, ch = tela.height, k = Math.max(cw / b.width, ch / b.height), w = b.width * k, h = b.height * k, ox = (cw - w) * foco, oy = (ch - h) * (modo === 'm' ? 0.78 : 0.55), e = 1.05;
      g.globalAlpha = a;
      g.drawImage(b, (ox + x * w - cw / 2) * e + cw / 2, (oy + y * h - ch / 2) * e + ch / 2, w * s * e, h * s * e);
    }
    function desenha(fi) {
      if (novo) { const d = Math.min(devicePixelRatio || 1, W < 820 ? 1.5 : 1.25); tela.width = Math.round(W * d); tela.height = Math.round(H * d); g.imageSmoothingQuality = 'high'; novo = false; }
      const i = Math.min(Q.n - 2, Math.floor(fi)), f = fi - i;
      foco = modo === 'd' && W < H ? mix(0.68, 0.5, lim(fi / 7)) : 0.5; // em tela em pé, o arco fica no centro
      let A = quadros[i], B = quadros[i + 1];
      if (!A || !B) { // falta algum: usa o vizinho mais perto
        let c = null; const r = Math.round(fi); for (let d = 0; d < Q.n && !c; d++) c = quadros[r - d] || quadros[r + d];
        if (!c) return; poe(c, 1, 0, 0, 1); tela.classList.add('vivo'); return;
      }
      const T = Q.T[i], s = T[0], sf = Math.pow(s, f), q = Math.abs(s - 1) > 0.002 ? (sf - 1) / (s - 1) : f, x = T[1] * q, y = T[2] * q;
      const a = mix(suave(faixa(f, 0.34, 0.66)), f < 0.5 ? 0 : 1, nitido);
      poe(A, sf, x, y, 1); // o de baixo sempre cobre a tela; o de cima entra com a borda esfumada
      if (a > 0) poe(macio(B, i + 1), sf / s, x - T[1] * sf / s, y - T[2] * sf / s, a);
      g.globalAlpha = 1; tela.classList.add('vivo');
    }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; if (y !== undefined) el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; }

    const FALAS = [[0.095, 0.25], [0.29, 0.44], [0.48, 0.66]];
    function pinta(p) {
      const fi = faixa(p, 0.02, 0.84) * (Q.n - 1); desenha(Math.min(fi, Q.n - 1.0001));
      const s0 = faixa(p, 0.03, 0.085); mostra(abre, 1 - s0); mostra(veu, W < 820 ? 1 - faixa(p, 0.05, 0.1) : mix(1, 0, faixa(p, 0.05, 0.12))); mostra(role, 1 - faixa(p, 0.005, 0.03));
      const c = faixa(p, 0.085, 0.12) * (1 - faixa(p, 0.66, 0.70)); mostra(passos, c); mostra(veuB, c);
      itens.forEach(function (li, i) { const a = faixa(p, FALAS[i][0], FALAS[i][0] + 0.03), z = i < 2 ? faixa(p, FALAS[i][1], FALAS[i][1] + 0.03) : 0; mostra(li, a * (1 - z), (1 - suave(a)) * 18 - z * 12); });
      const i = Math.min(Q.n - 2, Math.floor(fi)), h = Math.round(mix(Q.h[i], Q.h[i + 1], fi - i) * 12) / 12, t = Math.floor(h + 0.001) + 'h' + String(Math.round((h % 1) * 60) % 60).padStart(2, '0');
      if (t !== horaT) relogio.textContent = horaT = t;
      mostra(foto, faixa(p, 0.80, 0.845)); const v = suave(faixa(p, 0.87, 0.93)); mostra(convite, v, (1 - v) * 40);
    }
    const alvo = function () { return lim(-cena.getBoundingClientRect().top / Math.max(1, cena.offsetHeight - H)); };
    function passo() {
      const t = alvo(); let d = t - vivo; vivo = Math.abs(d) < 0.0004 ? t : vivo + d * 0.2;
      nitido = vivo === t ? Math.min(1, nitido + 0.09) : Math.max(0, nitido - 0.25);
      const r = cena.getBoundingClientRect(); if (r.bottom > 0) pinta(vivo);
      if (vivo !== t || (nitido < 1 && r.bottom > 0)) requestAnimationFrame(passo); else rodando = false;
    }
    function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
    mede(); vivo = alvo(); acorda(); fora();
    if (document.readyState === 'complete') carrega(); else addEventListener('load', carrega);
    addEventListener('scroll', function () { fora(); acorda(); }, { passive: true });
    addEventListener('resize', function () { mede(); fora(); acorda(); });
  }

  /* Que horas é o seu sim? */
  function iniciaHora() {
    const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const POR = [19, 18.75, 18.33, 17.83, 17.5, 17.5, 17.67, 17.83, 18, 18.17, 18.5, 18.83]; // pôr do sol aproximado na Grande São Paulo
    const HORAS = [10, 12, 15, 17, 18.4, 19.3, 21], BASE = 18.5;
    const luz = $('luz'), arco = $('arco'), via = $('arco-f'), sol = $('sol'), por = $('por'), campo = $('hora-i'), n = $('hora-n'), f = $('hora-f'), recado = $('recado'), enviar = $('enviar'), nome = $('nome'), caixa = $('meses');
    MESES.forEach(function (m, i) { const l = document.createElement('label'); l.innerHTML = '<input type="radio" name="mes" value="' + i + '" /><span>' + m[0].toUpperCase() + m.slice(1) + '</span>'; caixa.appendChild(l); });
    const camadas = []; let mes = -1;
    function camada(k) { if (!camadas[k]) { const h = HORAS[k]; let e = h === 17 ? luz.querySelector('img') : null; if (!e) { e = new Image(); e.alt = ''; e.decoding = 'async'; e.width = 1280; e.height = 800; e.src = './assets/h/' + String(Math.round(h * 100)).padStart(4, '0') + '.avif'; luz.appendChild(e); } e.style.zIndex = k; camadas[k] = e; } return camadas[k]; }
    const escreve = function (h) { const q = Math.round(h * 60); return Math.floor(q / 60) + 'h' + (q % 60 ? String(q % 60).padStart(2, '0') : ''); };
    const ponto = function (t) { const L = via.getTotalLength(), p = via.getPointAtLength(L * t); return [p.x / 1000 * arco.clientWidth, p.y / 250 * arco.clientHeight]; };
    const fracao = function (h) { return lim((h - 10) / 11); };
    function frase(d, h) { // d = horas em relação ao pôr do sol
      if (h < 11.5) return 'Manhã clara, com o jardim inteiro à vista.';
      if (h < 14) return 'Sol alto. Vale pensar em sombra para quem espera sentado.';
      if (d < -2.2) return 'Tarde clara, ainda com bastante sol nas cadeiras.';
      if (d < -0.55) return 'A luz entra de lado e deixa tudo dourado.';
      if (d < 0.2) return 'O sol se põe durante a cerimônia.';
      if (d < 1.2) return 'Hora azul: as lanternas aparecem na água.';
      return 'Noite fechada. Quem ilumina a cerimônia é a casa.';
    }
    function mostra() {
      const h = +campo.value / 60, p = mes < 0 ? BASE : POR[mes], d = h - p;
      const sh = h <= 12 ? h : Math.max(12, Math.min(21, h < p ? 12 + (h - 12) * (BASE - 12) / (p - 12) : BASE + d));
      let k = 0; while (k < HORAS.length - 2 && HORAS[k + 1] <= sh) k++;
      const t = lim((sh - HORAS[k]) / (HORAS[k + 1] - HORAS[k])); camada(k); camada(k + 1);
      camadas.forEach(function (e, i) { e.style.opacity = i === k ? 1 : i === k + 1 ? t.toFixed(3) : 0; });
      const a = ponto(fracao(h)), b = ponto(fracao(p));
      sol.style.transform = 'translate3d(' + a[0].toFixed(1) + 'px,' + a[1].toFixed(1) + 'px,0)'; sol.classList.toggle('lua', d > 0.2);
      por.style.transform = 'translate3d(' + b[0].toFixed(1) + 'px,' + b[1].toFixed(1) + 'px,0)'; via.style.strokeDashoffset = 1 - fracao(h);
      n.textContent = escreve(h); f.textContent = frase(d, h); campo.setAttribute('aria-valuetext', escreve(h) + '. ' + frase(d, h));
      $('mes-f').textContent = mes < 0 ? 'Escolha o mês: o pôr do sol muda de lugar no arco.' : 'Em ' + MESES[mes] + ', o sol se põe perto das ' + escreve(Math.round(p * 12) / 12) + '. ' + (Math.abs(d) < 0.3 ? 'É bem na hora do seu sim.' : d < 0 ? 'Para pegar a luz dourada, marque perto das ' + escreve(Math.round((p - 0.9) * 4) / 4) + '.' : 'O seu sim já seria com as luzes acesas.');
      const tipo = document.querySelector('input[name=tipo]:checked').value, gente = document.querySelector('input[name=gente]:checked').value, quem = nome.value.trim();
      const cas = tipo === 'casamento';
      const msg = 'Olá! ' + (quem ? 'Aqui é ' + quem + '. ' : '') + 'Vim pelo site do Espaço Du Chief e quero combinar uma visita. Vai ser ' + (cas || tipo === 'aniversário' ? 'um ' : 'uma ') + tipo + (gente ? ' para ' + gente : '') + (mes >= 0 ? ', em ' + MESES[mes] : '') + ', com ' + (cas ? 'a cerimônia' : 'começo') + ' por volta das ' + escreve(h) + '.';
      recado.textContent = msg; enviar.href = 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(msg);
    }
    function dedo(e) { const r = arco.getBoundingClientRect(), v = lim(((e.clientX - r.left) / r.width - 0.04) / 0.92); let a = 0, b = 1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (ponto(m)[0] / r.width < 0.04 + v * 0.92) a = m; else b = m; } campo.value = 600 + Math.round((a * 660) / 15) * 15; mostra(); }
    let pegou = false;
    arco.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button) return; pegou = true; try { arco.setPointerCapture(e.pointerId); } catch (x) {} dedo(e); });
    arco.addEventListener('pointermove', function (e) { if (pegou) dedo(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { arco.addEventListener(t, function () { pegou = false; }); });
    campo.addEventListener('input', mostra); nome.addEventListener('input', mostra);
    $('pedido').addEventListener('change', function (e) { if (e.target.name === 'mes') mes = +e.target.value; mostra(); });
    $('pedido').addEventListener('submit', function (e) { e.preventDefault(); });
    addEventListener('resize', mostra);
    if ('IntersectionObserver' in window) { const o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); HORAS.forEach(function (_, k) { camada(k); }); mostra(); } }, { rootMargin: '900px' }); o.observe($('hora')); }
    mostra();
  }

  iniciaMenu(); iniciaCena(); iniciaHora();
  document.querySelectorAll('[data-zap]').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  $('enviar').target = '_blank'; $('enviar').rel = 'noopener noreferrer';
})();
