(function () {
  'use strict';
  const raiz = document.documentElement, $ = id => document.getElementById(id);
  const limitar = v => Math.max(0, Math.min(1, v)), trecho = (v, a, b) => limitar((v - a) / (b - a)), suave = t => t * t * (3 - 2 * t);
  const TELEFONE = '5528999788906', zap = t => 'https://wa.me/' + TELEFONE + '?text=' + encodeURIComponent(t);

  /* Cena: a parede inteira foi calculada antes, uma vez sem pasta e uma com pasta.
     A rolagem só revela a segunda ao longo do caminho, com o dentinho na ponta. */
  function cena() {
    const secao = $('inicio'), pino = secao.querySelector('.cena__pino'), mundo = $('mundo'), tela = $('tela');
    if (!raiz.classList.contains('motion') || !window.MUNDO) return;
    const g = tela.getContext('2d'), mascara = document.createElement('canvas'), m = mascara.getContext('2d'), baixa = document.createElement('canvas'), z = baixa.getContext('2d'), ponta = document.createElement('canvas'), w = ponta.getContext('2d'), RED = 5; ponta.width = ponta.height = 300;
    const falas = [...mundo.querySelectorAll('.fala')], vertical = matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)');
    let M, nome, img, W, H, u, dpr, tab, alt, L0, visto = -1, rodando = false, prontas = 0, pose = 0, lado = 1;

    function figura(src) { const i = new Image(); i.decoding = 'async'; i.src = './assets/' + src; const o = { i, ok: false }; i.decode().then(() => { o.ok = true; visto = -1; acorda(); }).catch(() => {}); return o; }
    const comuns = { ponta: figura('ponta.webp'), dente: figura('d-surfe.webp') }, mundos = {};
    function carregar() {
      nome = vertical.matches ? 'cel' : 'pc'; M = window.MUNDO[nome];
      if (!mundos[nome]) { const o = mundos[nome] = { a: [], b: [] }; o.a[0] = figura(nome + '-a0.webp'); o.b[0] = figura(nome + '-b0.webp'); const resto = () => { [1, 2].forEach(n => { o.a[n] = figura(nome + '-a' + n + '.webp'); o.b[n] = figura(nome + '-b' + n + '.webp'); }); o.cast = figura(nome + '-castelo.webp'); }; if (document.readyState === 'complete') resto(); else addEventListener('load', resto); }
      img = mundos[nome];
    }
    const ponto = s => { const k = Math.max(0, Math.min(M.P.length - 1.001, s / M.passo)), i = k | 0, f = k - i; return [M.P[i][0] + (M.P[i + 1][0] - M.P[i][0]) * f, M.P[i][1] + (M.P[i + 1][1] - M.P[i][1]) * f]; };
    function medir() {
      carregar(); W = pino.clientWidth; H = pino.clientHeight; u = W / M.W; dpr = Math.min(devicePixelRatio || 1, nome === 'pc' ? 1.35 : 2);
      tela.width = mascara.width = Math.round(W * dpr); tela.height = mascara.height = Math.round(H * dpr); baixa.width = Math.ceil(tela.width / RED); baixa.height = Math.ceil(tela.height / RED);
      // câmera: segue o dentinho com folga, sempre em frente; o tempo mistura comprimento da fita e subida da câmera
      alt = H / u; const n = M.P.length, fimY = Math.max(0, M.H - alt), y = [];
      for (let i = 0; i < n; i++) { let a = 0, w = 0; for (let j = -34; j <= 34; j += 2) { const q = M.P[Math.max(0, Math.min(n - 1, i + j))]; const p = Math.exp(-j * j / 420); a += q[1] * p; w += p; } y.push(a / w - alt * .56); }
      L0 = nome === 'pc' ? 6.5 : 5.4; const i0 = Math.round(L0 / M.passo), iF = n - 30; let v = 0; const base = y[i0], topo = y[iF];
      for (let i = 0; i < n; i++) { const t = limitar((y[i] - base) / (topo - base)) * fimY; v = Math.max(v, t); y[i] = v; }
      const ac = [0]; for (let i = i0 + 1; i < n; i++) ac.push(ac[ac.length - 1] + .45 / (n - i0) + .55 * (y[i] - y[i - 1]) / Math.max(.01, fimY)); const T = ac[ac.length - 1];
      tab = { i0, ac: ac.map(a => a / T), y }; visto = -1;
    }
    function estado(p) { const q = limitar(p / .965); let a = 0, b = tab.ac.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (tab.ac[c] <= q) a = c; else b = c; } const f = limitar((q - tab.ac[a]) / Math.max(1e-6, tab.ac[b] - tab.ac[a])), i = tab.i0 + a; return { s: (i + f) * M.passo, y: tab.y[i] + (tab.y[Math.min(tab.y.length - 1, i + 1)] - tab.y[i]) * f }; }
    function folhas(c, l, y) { const e = tela.width / M.w; for (let i = 0; i < 3; i++) { const o = img[l][i]; const t = i * M.th * e - y, h = o && o.ok ? o.i.naturalHeight * e : 0; if (h && t < tela.height && t + h > 0) { const y0 = Math.floor(t), y1 = i < 2 ? Math.floor((i + 1) * M.th * e - y) : Math.ceil(t + h); c.save(); c.beginPath(); c.rect(0, y0, tela.width, y1 - y0); c.clip(); c.drawImage(o.i, 0, y0, tela.width, h + 2); c.restore(); } } }
    function trilha(c, ate, larg) { const e = u * dpr; c.lineWidth = larg * M.F * e; c.beginPath(); const n = Math.floor(ate / M.passo); if (n < 1) return; c.moveTo(M.P[0][0] * e, M.P[0][1] * e); for (let i = 2; i <= n; i += 2) c.lineTo(M.P[i][0] * e, M.P[i][1] * e); const f = ponto(ate); c.lineTo(f[0] * e, f[1] * e); c.stroke(); }

    function pinta(p) {
      const { s, y } = estado(p), e = u * dpr, Y = Math.round(y * e);
      mundo.style.transform = 'translate3d(0,' + (-Y / dpr).toFixed(2) + 'px,0)';
      const c0 = nome === 'pc' ? [11.2, 16.4, 21.2] : [6.6, 14.2, 23.4];
      falas.forEach((f, i) => { const t = trecho(s, c0[i], c0[i] + 1.5), k = 1 - Math.pow(1 - t, 3); f.style.opacity = k.toFixed(3); f.style.transform = 'translateY(' + ((1 - k) * 34).toFixed(1) + 'px) rotate(' + ((1 - k) * -3).toFixed(2) + 'deg)'; });
      if (!(img.a[0].ok && img.b[0].ok)) return;
      folhas(g, 'a', Y);
      // máscara pequena, ampliada: borda macia e conta leve
      z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, baixa.width, baixa.height); z.setTransform(1 / RED, 0, 0, 1 / RED, 0, -Y / RED); z.lineJoin = 'round'; z.lineCap = 'butt';
      const tx = nome === 'pc' ? [8.9, 0, 14.4, 4.75] : [2.2, 4.4, 6.9, 8.75], F = M.F; z.fillRect(tx[0] * e, tx[1] * e, (tx[2] - tx[0]) * e, (tx[3] - tx[1]) * e); z.globalAlpha = 1;
      trilha(z, s - .5 * F, 1.25); trilha(z, s - .8 * F, 1.5); z.globalAlpha = .34; for (let i = 0; i < 7; i++) trilha(z, s - (.75 + i * .16) * F, 1.45 + i * .2); z.globalAlpha = 1;
      m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, mascara.width, mascara.height); m.drawImage(baixa, 0, 0, baixa.width * RED, baixa.height * RED);
      m.globalCompositeOperation = 'source-in'; folhas(m, 'b', Y); g.drawImage(mascara, 0, 0);
      // ponta da pasta, no ângulo mais próximo
      const c = ponto(s), a = ponto(s - .62 * F), dx = c[0] - a[0], dy = c[1] - a[1];
      if (comuns.ponta.ok) {
        const an = Math.atan2(-dy, dx), kk = Math.round(an / (Math.PI / 12)), k = (kk % 24 + 24) % 24, sobra = kk * Math.PI / 12 - an, q = ponta.width / 2, t = 2 * e * F;
        // gira o que falta até o ângulo exato e desfaz a emenda com a fita
        w.globalCompositeOperation = 'source-over'; w.setTransform(1, 0, 0, 1, 0, 0); w.clearRect(0, 0, 2 * q, 2 * q); w.translate(q, q); w.rotate(sobra); w.drawImage(comuns.ponta.i, k % 6 * 150, (k / 6 | 0) * 150, 150, 150, -q, -q, 2 * q, 2 * q);
        w.setTransform(1, 0, 0, 1, 0, 0); w.globalCompositeOperation = 'destination-in'; const l = Math.hypot(dx, dy) || 1, ux = dx / l * q, uy = dy / l * q, gr = w.createLinearGradient(q - ux * .82, q - uy * .82, q - ux * .52, q - uy * .52); gr.addColorStop(0, 'transparent'); gr.addColorStop(1, '#000'); w.fillStyle = gr; w.fillRect(0, 0, 2 * q, 2 * q);
        g.drawImage(ponta, c[0] * e - t / 2, c[1] * e - Y - t / 2 - .065 * e, t, t);
      }
      if (comuns.dente.ok) {
        const q = ponto(s - .9), sx = c[0] - q[0], no = s > M.SL[0] - .4 && s < M.SL[1] + 2.6; pose = s > M.T - 1.2 ? 1 : no ? 1 : s < L0 + .25 ? 2 : 0; if (Math.abs(sx) > .22) lado = sx > 0 ? 1 : -1;
        const esc = (nome === 'pc' ? .92 : .78) * e, larg = 2.7 * esc, alto = 2.25 * esc, bx = (c[0] - dx * .6) * e, by = (c[1] - dy * .6) * e - Y + .12 * e, pulo = Math.abs(Math.sin(s * 2.4)) * .07 * e * (s < M.T - .2 ? 1 : 0);
        g.save(); g.translate(bx, by); g.fillStyle = 'rgba(40,10,50,.2)'; for (const r of [1, .8, .6]) { g.beginPath(); g.ellipse(.1 * e, .02 * e, .74 * esc * r, .17 * esc * r, 0, 0, 7); g.fill(); }
        g.translate(0, -pulo); g.rotate(Math.max(-.34, Math.min(.34, sx * .3))); g.scale(lado, 1); g.drawImage(comuns.dente.i, pose * 340 + 2, 2, 336, 279, -larg / 2, -alto * .965, larg, alto); g.restore();
      }
      if (img.cast && img.cast.ok && s > (M.SL[0] - 9) && s < M.SL[0] + 1.6) { const k = tela.width / M.w, r = M.cast; g.drawImage(img.cast.i, r[0] * k, r[1] * k - Y, r[2] * k, r[3] * k); }
      if (!prontas) { prontas = 1; pino.classList.add('viva'); }
    }
    const alvo = () => limitar((parseFloat(getComputedStyle(pino).top) - secao.getBoundingClientRect().top) / Math.max(1, secao.offsetHeight - H));
    let mostrado = 0;
    function passo() { const t = alvo(); mostrado += (t - mostrado) * .24; if (Math.abs(t - mostrado) < .0004) mostrado = t; if (mostrado !== visto) { pinta(mostrado); visto = mostrado; } if (mostrado !== t) requestAnimationFrame(passo); else rodando = false; }
    function acorda() { if (!rodando && tab) { rodando = true; requestAnimationFrame(passo); } }
    medir(); mostrado = alvo(); acorda();
    addEventListener('scroll', acorda, { passive: true }); let lw = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== lw || Math.abs(pino.clientHeight - H) > 2) { lw = innerWidth; medir(); acorda(); } });
  }

  /* Idade: troca a escova, o texto da visita e o recado */
  const IDADES = {
    bebe: { e: 'nada', p: 'Sem dente, sem pasta.', t: 'Nasceu o primeiro? Aí começa com um grãozinho.', v: 'Ele fica no seu colo. A dentista olha a gengiva e a língua, e conversa sobre a limpeza em casa.', m: 'de um bebê' },
    um: { e: 'arroz', p: 'Um grão de arroz.', t: 'É a pasta que basta nessa idade.', v: 'Primeiro brinca, depois olha a cadeira. Abrir a boca pode ficar para o fim, sem forçar nada.', m: 'de uma criança de 1 a 3 anos' },
    quatro: { e: 'ervilha', p: 'Uma ervilha.', t: 'Mais que isso só faz espuma.', v: 'Senta na cadeira, segura o espelhinho e conta os dentes junto com a dentista.', m: 'de uma criança de 4 a 6 anos' },
    sete: { e: 'ervilha', p: 'Ainda uma ervilha.', t: 'O tamanho da pasta não cresce com a criança.', v: 'Dente de leite caindo, dente novo chegando. A dentista olha se cada um tem o seu lugar.', m: 'de uma criança de 7 a 12 anos' },
    teen: { e: 'ervilha', p: 'A mesma ervilha.', t: 'O que muda é escovar sem ninguém mandar.', v: 'A conversa é direto com ele: dentes, mordida e o que quiser perguntar.', m: 'de um adolescente' }
  };
  function idade() {
    const bs = [...document.querySelectorAll('#idades button')], es = [...document.querySelectorAll('#escovas img')]; let atual = 'um';
    function escreve() {
      const n = $('r-nome').value.trim(), t = document.querySelector('[name=turno]:checked').value, c = $('r-calma').checked;
      const x = 'Olá! ' + (n ? 'Aqui é ' + n + '. ' : '') + 'Vi o site da Lari Happy e quero marcar a primeira consulta ' + IDADES[atual].m + '.' + (t ? ' Prefiro ' + t + '.' : '') + (c ? ' Quero combinar um atendimento com mais calma.' : '');
      $('r-texto').textContent = x; $('r-envia').href = zap(x);
    }
    function troca(b, foco) { atual = b.dataset.i; const d = IDADES[atual]; bs.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); if (foco) b.focus(); es.forEach(x => x.classList.toggle('vale', x.dataset.e === d.e)); $('i-pasta').textContent = d.p; $('i-pasta-t').textContent = d.t; $('i-visita').textContent = d.v; escreve(); }
    bs.forEach((b, i) => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; b.addEventListener('click', () => troca(b)); b.addEventListener('keydown', ev => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (d) { ev.preventDefault(); troca(bs[(i + d + bs.length) % bs.length], true); } }); });
    $('recado').addEventListener('input', escreve); $('recado').addEventListener('submit', e => { e.preventDefault(); $('r-envia').click(); }); escreve();
  }

  function menu() {
    const b = $('menu'), d = $('gaveta'), abre = v => { b.setAttribute('aria-expanded', v); b.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); d.hidden = !v; };
    b.addEventListener('click', () => abre(d.hidden)); d.addEventListener('click', e => { if (e.target.closest('a')) abre(false); }); addEventListener('keydown', e => { if (e.key === 'Escape' && !d.hidden) { abre(false); b.focus(); } });
  }
  function calma() { const b = $('chave'); b.addEventListener('click', () => { const v = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', v); raiz.classList.toggle('quieta', v); b.querySelector('b').textContent = v ? 'Página calma' : 'Deixar a página calma'; }); }
  function dentes() { const p = document.querySelector('.palco__dentes'); if (!p || !('IntersectionObserver' in window)) return; new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { p.classList.add('pula-ja'); o.disconnect(); } }, { threshold: .4 }).observe(p); }
  cena(); idade(); menu(); calma(); dentes();
})();
