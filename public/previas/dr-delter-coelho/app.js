(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, faixa = function (v, a, b) { return lim((v - a) / (b - a)); }, suave = function (t) { return t * t * (3 - 2 * t); }, mix = function (a, b, t) { return a + (b - a) * t; };
  const raiz = document.documentElement, calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CID = {
    sm: { nome: 'São Mateus', clinica: 'Bella Derm', fone: '5527995146185', s: 0, lado: 'd' }, nv: { nome: 'Nova Venécia', clinica: 'Clínica Schwab', fone: '5527999592980', s: 0, lado: 'e' },
    sg: { nome: 'São Gabriel da Palha', clinica: 'UNICLIN', fone: '5527996956912', s: 0, lado: 'e' }, li: { nome: 'Linhares', clinica: 'Espaço 146', fone: '5527997347502', s: 0, lado: 'd' }
  };

  /* Um laço só: cada tarefa devolve true enquanto ainda tem o que mover. */
  const tarefas = []; let rodando = false;
  function passo(a) { let mais = false; for (const t of tarefas) if (t(a)) mais = true; if (mais) requestAnimationFrame(passo); else rodando = false; }
  function acordar() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }

  // curva que passa por todos os pontos
  function curva(p, n) { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(function (q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); })); } } o.push(p[p.length - 1]); return o; }

  function menu() {
    const b = $('menu'), g = $('gaveta'), topo = $('cabecalho'), cena = $('cena'), barra = $('barra');
    const abre = function (v) { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); g.hidden = !v; topo.classList.toggle('aberto', v); };
    b.addEventListener('click', function () { abre(g.hidden); }); g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
    const olha = function () { const f = cena.getBoundingClientRect().bottom; topo.classList.toggle('solto', scrollY > 60); barra.classList.toggle('sobe', f < innerHeight * 0.5); };
    olha(); window.addEventListener('scroll', olha, { passive: true });
  }

  /* Cena: o novelo rola pelas quatro cidades e o fio vira o caminho. */
  const ROTA = [['', -39.775, -18.80], ['sm', -39.859, -18.716], ['', -40.03, -18.655], ['', -40.20, -18.725], ['nv', -40.401, -18.71], ['', -40.475, -18.80], ['', -40.425, -18.915], ['sg', -40.536, -19.017], ['', -40.475, -19.150], ['', -40.30, -19.165], ['', -40.225, -19.30], ['li', -40.072, -19.391], ['', -40.00, -19.45]];
  const COSTA = [[-39.62, -18.35], [-39.72, -18.55], [-39.735, -18.72], [-39.70, -18.95], [-39.69, -19.20], [-39.72, -19.45], [-39.82, -19.65], [-40.00, -19.80], [-40.12, -20.0]];
  const CRICARE = [[-40.75, -18.62], [-40.56, -18.67], [-40.41, -18.735], [-40.22, -18.79], [-40.02, -18.75], [-39.86, -18.75], [-39.74, -18.62]], DOCE = [[-40.8, -19.50], [-40.55, -19.53], [-40.30, -19.44], [-40.07, -19.42], [-39.92, -19.55], [-39.82, -19.65]];
  function cena() {
    if (!raiz.classList.contains('viva')) return;
    const sec = $('cena'), palco = $('palco'), novelo = window.criarNovelo && window.criarNovelo($('fio'));
    if (!novelo) { raiz.classList.remove('viva'); return; }
    const pinos = $('pinos'), marcas = {}; let W = 0, H = 0, largo = true, p = 0, visivel = true, G = null, ativa = 'nv';
    ['nv', 'sm', 'sg', 'li'].forEach(function (c) { const i = document.createElement('i'), b = document.createElement('button'); b.type = 'button'; b.textContent = CID[c].nome; b.addEventListener('click', function () { escolhe(c); }); pinos.append(i, b); marcas[c] = [i, b]; });
    function escolhe(c) { ativa = c; Object.keys(marcas).forEach(function (k) { marcas[k][1].setAttribute('aria-pressed', k === c); }); document.querySelectorAll('#unidades article').forEach(function (a) { a.classList.toggle('ativa', a.dataset.c === c); }); }
    const alvo = function () { return lim(-sec.getBoundingClientRect().top / Math.max(1, sec.offsetHeight - H)); };
    function medir() {
      if (palco.clientWidth === W && Math.abs(palco.clientHeight - H) < 90) return;
      W = palco.clientWidth; H = palco.clientHeight; largo = W >= 820;
      const lado = largo ? Math.min(H * 0.70, W * 0.40) : Math.min(W * 0.72, H * 0.32), mx = largo ? W * 0.735 : W * 0.53, my = largo ? H * 0.53 : 150 + lado * 0.485, e = lado / 0.70;
      const xy = function (a) { return [mx + (a[0] + 40.18) * 0.945 * e, my - (a[1] + 19.055) * e]; };
      const nos = ROTA.map(function (r) { return xy([r[1], r[2]]); }), linha = curva(nos, 26);
      const ac = [0]; for (let i = 1; i < linha.length; i++) ac.push(ac[i - 1] + Math.hypot(linha[i][0] - linha[i - 1][0], linha[i][1] - linha[i - 1][1]));
      ROTA.forEach(function (r, i) { if (r[0]) { CID[r[0]].s = ac[i * 26] / ac[ac.length - 1]; CID[r[0]].xy = nos[i]; } });
      novelo.medir(W, H, linha, largo ? Math.max(6.2, W * 0.0052) : 4.4);
      G = { cx: largo ? W * 0.735 : W * 0.5, cy: largo ? H * 0.50 : H * 0.29, R: largo ? Math.min(H * 0.345, W * 0.215) : Math.min(W * 0.37, H * 0.185) };
      const d = function (l) { return 'M' + curva(l.map(xy), 8).map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L'); };
      $('mar').setAttribute('d', d(COSTA) + 'L' + (W + 50) + ' ' + (H + 900) + 'L' + (W + 50) + ' -900Z'); $('rio1').setAttribute('d', d(CRICARE)); $('rio2').setAttribute('d', d(DOCE));
      Object.keys(marcas).forEach(function (c) {
        const q = CID[c].xy, b = marcas[c][1], w = b.offsetWidth, h = b.offsetHeight; marcas[c][0].style.left = (q[0] - 11) + 'px'; marcas[c][0].style.top = (q[1] - 11) + 'px';
        let x = c === 'sm' ? q[0] - w * 0.5 : c === 'nv' ? q[0] - w * 0.55 : c === 'sg' ? q[0] - (largo ? w * 0.62 : w * 0.3) : q[0] - w * 0.5, y = c === 'sm' || c === 'nv' ? q[1] - h - 20 : q[1] + 22; if (c === 'li') { x = q[0] - w - 20; y = q[1] - 2; }
        x = Math.max(largo ? W * 0.5 : 10, Math.min(W - w - 10, x)); b.style.left = x + 'px'; b.style.top = y + 'px';
      });
    }
    function mostra(el, a, y) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; el.style.transform = 'translate3d(0,' + (y || 0).toFixed(1) + 'px,0)'; }
    function desenha() {
      const f = faixa(p, 0.06, 0.80), q = f * f * (1.6 - 0.6 * f), s = faixa(p, 0.05, 0.14); mostra($('abre'), 1 - s, -s * 40);
      let a = suave(faixa(p, 0.15, 0.23)), b = faixa(p, 0.36, 0.42); mostra($('fala1'), a * (1 - b), (1 - a) * 36 - b * 30);
      a = suave(faixa(p, 0.42, 0.50)); b = faixa(p, 0.66, 0.72); mostra($('fala2'), a * (1 - b), (1 - a) * 36 - b * 30);
      a = suave(faixa(p, 0.75, 0.85)); mostra($('assina'), a, (1 - a) * 36); $('mapa').style.opacity = suave(faixa(p, 0.30, 0.62)).toFixed(3);
      const k = suave(faixa(q, 0, 0.13)), pt = novelo.ponto(q); let R = G.R * mix(1, 0.56, suave(faixa(q, 0, 0.34))) * mix(1, 0.8, faixa(q, 0.6, 1));
      novelo.desenhar(q, mix(G.cx, pt[0], k), mix(G.cy, pt[1], k), R, 0.5 + q * 11, 0.35 + q * 3.2);
      Object.keys(marcas).forEach(function (c) { const v = suave(c === 'li' ? faixa(q, 0.975, 1) : faixa(q, CID[c].s + 0.05, CID[c].s + 0.10)); marcas[c].forEach(function (m) { mostra(m, v, 0); }); });
    }
    tarefas.push(function () { if (!visivel) return false; const t = alvo(); p += (t - p) * 0.16; if (Math.abs(t - p) < 0.0005) p = t; desenha(); return p !== t; });
    escolhe(ativa); medir(); p = alvo(); desenha();
    if (document.fonts) document.fonts.ready.then(function () { W = 0; medir(); desenha(); });
    new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; if (visivel) acordar(); }).observe(sec);
    window.addEventListener('scroll', acordar, { passive: true }); window.addEventListener('resize', function () { medir(); acordar(); });
  }

  /* Primeira consulta: cada item marcado solta mais um trecho do fio. */
  function levar() {
    const c = $('solta'), caixas = Array.from(document.querySelectorAll('#levar input')), msg = $('solta-msg');
    const FALA = ['Marque o que já separou. O fio vai se soltando.', 'Uma ponta já saiu.', 'Metade do caminho.', 'Falta pouco.', 'Pronto. O resto, a conversa resolve.'];
    let n = null, W = 0, H = 0, q = 0, visto = false; const alvo = function () { return [0.05, 0.27, 0.5, 0.76, 1][caixas.filter(function (x) { return x.checked; }).length]; };
    function medir() { if (c.clientWidth === W) return; W = c.clientWidth; H = c.clientHeight; const b = [], y = H * (W < 820 ? 0.70 : 0.74); for (let i = 0; i <= 10; i++) b.push([W * (-0.02 + 1.04 * i / 10), y + Math.sin(i * 1.25) * H * 0.045]); n.medir(W, H, curva(b, 20), W < 820 ? 4.6 : 7.5); }
    function desenha() { const pt = n.ponto(q), R = Math.min(H * 0.40, W * 0.24) * (1 - q * 0.42); n.desenhar(q, Math.min(Math.max(pt[0] + R * 0.1, R * 1.02), W + R), H * (W < 820 ? 0.70 : 0.74) - R * 0.72, R, 0.4, 0.3 + q * 9); }
    tarefas.push(function () { if (!n || !visto) return false; const t = alvo(); q += (t - q) * (calmo ? 1 : 0.055); if (Math.abs(t - q) < 0.0008) q = t; desenha(); return q !== t; });
    new IntersectionObserver(function (e) { visto = e[0].isIntersecting; if (!visto) return; if (!n) { n = window.criarNovelo && window.criarNovelo(c); if (!n) { c.style.display = 'none'; return; } q = 0.05; } medir(); acordar(); }, { rootMargin: '300px' }).observe(c);
    window.addEventListener('resize', function () { if (n && visto) { medir(); desenha(); } });
    caixas.forEach(function (x) { x.addEventListener('change', function () { msg.textContent = FALA[caixas.filter(function (k) { return k.checked; }).length]; acordar(); }); });
  }

  /* Frase para completar: cada cidade tem o seu WhatsApp. */
  function frase() {
    const cid = $('f-cidade'), vez = $('f-vez'), tur = $('f-turno'), nome = $('f-nome');
    function medeTexto(s) { const t = s.options[s.selectedIndex].text, k = document.createElement('span'); k.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:' + getComputedStyle(s).font + ';letter-spacing:' + getComputedStyle(s).letterSpacing; k.textContent = t; s.parentNode.appendChild(k); const w = k.offsetWidth; k.remove(); s.style.width = 'min(100%,calc(' + Math.ceil(w) + 'px + .95em))'; }
    function atualiza() {
      const c = CID[cid.value], n = nome.value.trim(), m = 'Olá! ' + (n ? 'Meu nome é ' + n + '. ' : '') + 'Quero marcar consulta com o Dr. Delter Coelho em ' + c.nome + '. É ' + vez.value + '.' + (tur.value ? ' Prefiro ' + tur.value + '.' : '');
      [cid, vez, tur].forEach(medeTexto); $('recado').textContent = 'Vai assim: “' + m + '”'; $('enviar').textContent = 'Enviar para ' + (cid.value === 'nv' ? 'a ' : cid.value === 'li' ? 'o ' : 'a ') + c.clinica; $('enviar').href = 'https://wa.me/' + c.fone + '?text=' + encodeURIComponent(m);
    }
    [cid, vez, tur, nome].forEach(function (x) { x.addEventListener('input', atualiza); }); $('frase').addEventListener('submit', function (e) { e.preventDefault(); });
    atualiza(); if (document.fonts) document.fonts.ready.then(atualiza);
  }

  menu(); cena(); levar(); frase();
})();
