/* Anel de laca com letras: um cilindro que gira ao redor dela e se abre em mostrador de 360 graus.
   Tudo é projetado em código; a mesma função desenha a cena, a imagem fixa e o cartão do link. */
(function () {
  'use strict';
  const RAD = Math.PI / 180, TONS = 110;
  const limitar = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

  // Cores prontas: índice = quanto de luz a laca recebe
  function escala(a, b, c) {
    const r = [];
    for (let i = 0; i <= TONS; i++) {
      const t = i / TONS, x = t < .55 ? a : b, y = t < .55 ? b : c, k = t < .55 ? t / .55 : (t - .55) / .45;
      r.push('rgb(' + x.map(function (v, j) { return Math.round(v + (y[j] - v) * k); }).join(',') + ')');
    }
    return r;
  }
  const LACA = escala([58, 6, 16], [168, 20, 38], [246, 150, 132]);
  const DENTRO = escala([30, 4, 9], [84, 12, 22], [176, 74, 62]);
  const OURO = escala([112, 52, 26], [226, 152, 84], [255, 244, 214]);

  // Luz do estúdio: dois refletores e um contraluz, fixos no espaço. As letras giram; a luz fica.
  const LUZ = [];
  for (let g = 0; g < 720; g++) {
    const t = g / 2, lobo = function (c, l) { const d = Math.abs(((t - c + 540) % 360) - 180); return Math.exp(-(d * d) / (2 * l * l)); };
    LUZ.push(limitar(.4 + .1 * Math.sin((t - 20) * RAD) + .34 * lobo(152, 13) + .1 * lobo(140, 34) + .3 * lobo(30, 8) + .4 * lobo(318, 13) + .3 * lobo(222, 22) - .16 * lobo(186, 18) - .14 * lobo(4, 14)));
  }
  const luz = function (t) { return LUZ[(Math.round(t * 2) % 720 + 720) % 720]; };

  let brilho = null;
  function lampada() {
    if (brilho) return brilho;
    brilho = document.createElement('canvas'); brilho.width = brilho.height = 96;
    const c = brilho.getContext('2d'), g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, 'rgba(255,205,120,.95)'); g.addColorStop(.5, 'rgba(255,176,72,.9)'); g.addColorStop(.62, 'rgba(255,200,110,.95)'); g.addColorStop(.68, 'rgba(255,150,50,.28)'); g.addColorStop(1, 'rgba(255,110,30,0)');
    c.fillStyle = g; c.fillRect(0, 0, 96, 96);
    return brilho;
  }
  const LAMPADAS = [];
  for (let i = 0; i < 72; i++) {
    const s = function (k) { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); };
    LAMPADAS.push({ g: i * 5 + (s(12.98) - .5) * 5, r: 1.075 + s(78.23) * .2, t: .35 + s(39.42) * .9, a: .5 + s(4.14) * .5 });
  }

  const larguras = {};
  function largura(ctx, l, corpo) {
    const k = l + corpo; if (!larguras[k]) larguras[k] = ctx.measureText(l).width; return larguras[k];
  }

  // Cada texto vira uma lista de letras com o ângulo de cada uma
  function compor(ctx, trechos, corpo, raio, folga) {
    const r = [];
    ctx.font = corpo + 'px "Tenor Sans", serif';
    trechos.forEach(function (t, i) {
      const w = t.txt.split('').map(function (l) { return largura(ctx, l, corpo) + corpo * folga; });
      const total = w.reduce(function (a, b) { return a + b; }, 0); let x = -total / 2;
      t.txt.split('').forEach(function (l, j) { if (l !== ' ') r.push({ l: l, w: w[j] - corpo * folga, g: t.g + (x + w[j] / 2) / raio / RAD, de: i }); x += w[j]; });
      t.meio = total / 2 / raio / RAD;
    });
    return r;
  }

  /* o: cx, cy, R (borda de fora), faixa, visao (elevação do olhar, graus), queda (90 = parede, 0 = deitado),
        rolo, giro, frase (0 a 1), nomes (0 a 1), aceso (graus), lampadas (0 a 1), corpoA, corpoB, ativo, cortar(ctx), modo */
  window.desenharAnel = function (ctx, o) {
    const e = o.visao * RAD, f = o.queda * RAD, se = Math.sin(e), ce = Math.cos(e), sf = Math.sin(f), cf = Math.cos(f), D = o.R * 4.2;
    ctx.save(); ctx.translate(o.cx, o.cy); ctx.rotate(o.rolo * RAD);
    const ponto = function (g, h) { // g em graus na tela, h de 0 (borda de baixo) à largura da faixa
      const ro = o.R - h * cf, a = (h - o.faixa / 2) * sf, s0 = Math.sin(g * RAD), c0 = Math.cos(g * RAD), k = D / (D - (ro * s0 * ce + a * se));
      return [ro * c0 * k, (ro * s0 * se - a * ce) * k, k];
    };
    const face = function (g) { return sf * Math.sin(g * RAD) * ce + cf * se; };

    if (o.lampadas > .01) {
      const im = lampada();
      ctx.globalCompositeOperation = 'lighter';
      LAMPADAS.forEach(function (l) {
        const ac = limitar((o.aceso - l.g + 6) / 10), tela = (90 + l.g) % 360, some = o.vazio && tela > o.vazio[0] && tela < o.vazio[1] ? 1 - o.halo : 1, a = o.lampadas * l.a * (.07 + .93 * ac) * some;
        const q = (90 + l.g) * RAD, t = l.t * o.R * .085 * (.8 + .2 * ac), r = o.R * l.r + t * .3;
        ctx.globalAlpha = a; ctx.drawImage(im, Math.cos(q) * r - t, Math.sin(q) * r * se - t, t * 2, t * 2);
      });
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }

    const N = o.R > 260 ? 180 : 120, passo = 360 / N, tiras = [[0, .1, .2], [.1, .9, 0], [.9, 1, .26]];
    function gomos(tras) {
      for (let i = 0; i < N; i++) {
        const g = i * passo, m = g + passo / 2, atras = Math.sin(m * RAD) < 0;
        if (o.modo === 'cilindro' ? atras !== tras : tras) continue;
        const v = face(m), fora = v > 0, tab = fora ? LACA : DENTRO, b = luz(m) * (atras ? 1 - .22 * sf : 1);
        tiras.forEach(function (t) {
          const A = ponto(g - .25, t[0] * o.faixa), B = ponto(g + passo + .25, t[0] * o.faixa), C = ponto(g + passo + .25, t[1] * o.faixa), E = ponto(g - .25, t[1] * o.faixa);
          ctx.fillStyle = tab[Math.round(limitar(b + t[2] * b) * TONS)];
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.lineTo(C[0], C[1]); ctx.lineTo(E[0], E[1]); ctx.fill();
        });
      }
      [0, 1].forEach(function (lado) { // friso dourado nas duas bordas
        for (let i = 0; i < N; i++) {
          const g = i * passo, atras = Math.sin((g + passo / 2) * RAD) < 0;
          if (o.modo === 'cilindro' ? atras !== tras : tras) continue;
          const A = ponto(g - .2, lado * o.faixa), B = ponto(g + passo + .2, lado * o.faixa);
          ctx.strokeStyle = OURO[Math.round(limitar(luz(g + 8) * 1.15) * TONS)]; ctx.lineWidth = o.friso * A[2] * (atras ? 1 - .3 * sf : 1);
          ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
        }
      });
    }

    if (o.modo === 'cilindro') {
      gomos(true);
      if (o.cortar) { ctx.restore(); o.cortar(ctx); ctx.save(); ctx.translate(o.cx, o.cy); ctx.rotate(o.rolo * RAD); }
      if (o.sombra) { // sombra do anel no vestido
        [[26, .1], [16, .12], [8, .14]].forEach(function (s) { ctx.strokeStyle = 'rgba(28,2,8,' + s[1] * o.sombra + ')'; ctx.lineWidth = s[0]; ctx.beginPath(); for (let g = 32; g <= 148; g += 4) { const P = ponto(g, 0); ctx.lineTo(P[0], P[1] + 9); } ctx.stroke(); });
      }
    }
    gomos(false);

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const base = ctx.getTransform();
    function escrever(letras, corpo, alfa, foco, alto) { // alto: letras de pé no arco de cima
      const vira = alto ? -1 : 1;
      if (alfa < .01) return;
      ctx.font = corpo + 'px "Tenor Sans", serif'; ctx.fillStyle = '#FFF3E6';
      const h = o.faixa / 2 - corpo * .36 * vira;
      letras.forEach(function (L) {
        const g = alto ? L.g : 90 - (L.g - o.giro), v = face(g); if (v <= .04) return;
        const s0 = Math.sin(g * RAD), c0 = Math.cos(g * RAD), P = ponto(g, h);
        // direção da leitura e direção "para cima" da letra, já projetadas
        const rx = s0, ry = -c0 * se, ux = -cf * c0, uy = -(cf * s0 * se + sf * ce);
        ctx.setTransform(base); ctx.globalAlpha = alfa * limitar(v * 2.6) * (foco ? foco(L) : 1);
        ctx.transform(rx * P[2] * vira, ry * P[2] * vira, -ux * P[2] * vira, -uy * P[2] * vira, P[0], P[1]);
        ctx.fillText(L.l, 0, 0);
      });
      ctx.setTransform(base); ctx.globalAlpha = 1;
    }
    escrever(o.letrasA, o.corpoA, o.frase);
    escrever(o.letrasB, o.corpoB, o.nomes, function (L) { return o.ativo == null || o.ativo === L.de ? 1 : .62; });

    if (o.halo) escrever(o.letrasC, o.corpoB, o.halo, null, true);

    if (o.nomes > .01) { // marcas de grau
      ctx.strokeStyle = 'rgba(255,243,230,' + (.75 * o.nomes).toFixed(3) + ')'; ctx.lineWidth = Math.max(1, o.friso * .7); ctx.beginPath();
      for (let t = 0; t < 360; t += 5) {
        if (o.palavras.some(function (p) { return Math.abs(((t - p.g + 540) % 360) - 180) < p.meio + 3; })) continue;
        const g = 90 - (t - o.giro), c = t % 45 === 0 ? .62 : t % 15 === 0 ? .42 : .26;
        const A = ponto(g, o.faixa * .12), B = ponto(g, o.faixa * (.12 + c)); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]);
      }
      ctx.stroke();
    }
    ctx.restore();
    if (o.modo === 'disco' && o.cortar) o.cortar(ctx);
  };

  window.anelTextos = function (ctx, o) {
    const frase = [{ txt: 'SUA BELEZA VALORIZADA POR COMPLETO', g: 0 }, { txt: 'SUA BELEZA VALORIZADA POR COMPLETO', g: 180 }];
    if (!o.curto) frase.push({ txt: '360°', g: 90 }, { txt: '360°', g: 270 });
    const nomes = [{ txt: '0°  ROSTO', g: 0 }, { txt: '90°  EMAGRECIMENTO', g: 90 }, { txt: '180°  GLÚTEOS', g: 180 }, { txt: '270°  TECNOLOGIAS', g: 270 }];
    return { letrasA: compor(ctx, frase, o.corpoA, o.raioA, .1), letrasB: compor(ctx, nomes, o.corpoB, o.raioB, .12), palavras: nomes,
      letrasC: compor(ctx, [{ txt: 'SUA BELEZA', g: 203 }, { txt: 'POR COMPLETO', g: 383 }], o.corpoB, o.raioB, .14) };
  };
})();
