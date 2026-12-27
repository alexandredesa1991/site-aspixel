(function () {
  'use strict';
  const $ = function (id) { return document.getElementById(id); };
  const todos = function (s, r) { return Array.from((r || document).querySelectorAll(s)); };
  const FONE = '5511972926060';
  const zap = function (m) { return 'https://wa.me/' + FONE + '?text=' + encodeURIComponent(m); };
  const mov = document.documentElement.classList.contains('motion');
  const lim = function (v) { return Math.max(0, Math.min(1, v)); };
  const tr = function (v, a, b) { return lim((v - a) / (b - a)); };
  const mi = function (a, b, t) { return a + (b - a) * t; };
  const sua = function (t) { return t * t * (3 - 2 * t); };

  /* ---------- a cena: do celular para o pátio e de volta ---------- */
  function cena() {
    const dia = $('dia'), palco = $('palco'), topo = $('topo'), fixo = $('fixo');
    if (!dia) return;
    const E = {}; ['mundo', 'fone', 'video', 'cam', 'app', 'abre', 'fim', 'veu', 'manha', 'noite', 'tunel', 'agua', 'onda', 'monte', 'portao', 'relogio'].forEach(function (i) { E[i] = $(i); });
    const fundo = $('tunel-fundo'), dentro = $('agua-dentro'), portaoReal = $('cam-portao'), la = $('lid-a'), lb = $('lid-b'), fe = $('folha-e'), fd = $('folha-d'), hh = $('relogio-h'), hf = $('hora-fone'), marca = $('fone-marca'), aviso = document.querySelector('.aviso-cena'), barra = document.querySelector('.app__dia i');
    const foto = {}, txt = {}; ['patio', 'tunel', 'piscina', 'sol', 'bolas', 'portao'].forEach(function (k) { foto[k] = document.querySelector('.hora--' + k + ' .hora__foto'); txt[k] = document.querySelector('.hora--' + k + ' .hora__txt'); });
    let W = 0, H = 0, m = {}, mostrado = 0, rodando = false, ultima = '', medir = true;

    const vis = function (el, a) { el.style.opacity = a.toFixed(3); el.style.visibility = a < 0.01 ? 'hidden' : 'visible'; };
    const ver = function (el, s) { const v = s ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; };
    const por = function (el, x, y, s) { el.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) scale(' + s.toFixed(5) + ')'; };

    function medidas() {
      W = palco.clientWidth; H = palco.clientHeight;
      const ml = E.mundo.offsetLeft, mt = E.mundo.offsetTop, fx = ml + E.fone.offsetLeft, fy = mt + E.fone.offsetTop;
      m = { ml: ml, mt: mt, vx: fx + E.video.offsetLeft, vy: fy + E.video.offsetTop, vw: E.video.offsetWidth, vh: E.video.offsetHeight, cw: E.cam.offsetWidth, ch: E.cam.offsetHeight, tw: E.tunel.offsetWidth, th: E.tunel.offsetHeight, pw: E.portao.offsetWidth, ph: E.portao.offsetHeight, mh: E.monte.offsetHeight, onda: 90 };
      m.retrato = W <= H;
      m.s0 = m.vw / m.cw;
      // rosto do cão na altura certa quando a foto cobre a tela
      m.cx = (W - m.cw) / 2; m.cy = m.ch > H ? (H - m.ch) * (m.retrato ? .5 : .44) : (H - m.ch) / 2;
    }
    // posição da câmera entre o vídeo do celular (0) e a tela toda (1); o mundo acompanha colado
    function mergulho(t) {
      const s = Math.exp(mi(Math.log(m.s0), 0, t)), f = (s - m.s0) / (1 - m.s0);
      const x = mi(m.vx, m.cx, f), y = mi(m.vy, m.cy, f), z = s / m.s0;
      por(E.cam, x, y, s);
      por(E.mundo, x - z * (m.vx - m.ml) - m.ml, y - z * (m.vy - m.mt) - m.mt, z);
    }
    const MIN = [[0, 390], [.21, 390], [.285, 540], [.365, 540], [.425, 690], [.505, 690], [.565, 840], [.64, 840], [.765, 1020], [.83, 1020], [.862, 1200], [1, 1200]];
    function relogio(p) {
      let i = 0; while (i < MIN.length - 2 && p > MIN[i + 1][0]) i++;
      const a = MIN[i], b = MIN[i + 1], q = Math.round(mi(a[1], b[1], sua(tr(p, a[0], b[0]))) / 5) * 5, t = Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0');
      if (t !== ultima) { ultima = t; hh.textContent = t; hf.textContent = t; }
      barra.style.transform = 'scaleX(' + Math.max(.04, (q - 390) / 810).toFixed(3) + ')';
    }

    function desenha(p) {
      const sai = p > .85, vai = sua(tr(p, .02, .135)), volta = tr(p, .895, .968);
      // abertura
      const a = 1 - tr(p, .018, .055); vis(E.abre, a); E.abre.style.marginTop = (-(1 - a) * 40).toFixed(1) + 'px';
      const f = sua(tr(p, .968, .99)); vis(E.fim, f);
      E.veu.style.opacity = Math.max(a, tr(p, .955, .985)).toFixed(3);
      ver(E.manha, !sai); ver(E.noite, sai);

      // fora: celular e mesa
      ver(foto.patio, p > .002 && (p < .31 || (sai && p < .9725)));
      ver(portaoReal, sai);
      if (!sai) mergulho(vai);
      else {
        // um só recuo: portão, fachada, celular, mesa
        const larg = .303 * m.cw, zm = m.pw / larg, total = Math.log(zm) - Math.log(m.s0), L = sua(volta) * total, lz = Math.log(zm);
        const z = L < lz ? zm * Math.exp(-L) : 1, dentroF = L < lz ? 0 : (L - lz) / (total - lz);
        mergulho(1 - dentroF);
        const dx = .2515 * m.cw, dy = .291 * m.ch, cx = W / 2 - m.cx, cy = H / 2 - m.cy;
        const Fx = (cx - dx * zm) / (1 - zm), Fy = (cy - dy * zm) / (1 - zm), px = Fx + (dx - Fx) * z, py = Fy + (dy - Fy) * z;
        portaoReal.style.transform = 'translate3d(' + (px - dx * z).toFixed(2) + 'px,' + (py - dy * z).toFixed(2) + 'px,0) scale(' + z.toFixed(4) + ')';
        const g = z / zm; por(E.portao, m.cx + px - m.pw * g / 2 - W / 2 + 0, m.cy + py - m.ph * g / 2 - H / 2, g);
        E.portao.style.opacity = (1 - tr(L / lz, .55, .8)).toFixed(3);
      }
      const apaga = tr(p, .962, .974); E.app.style.opacity = (1 - apaga).toFixed(3); E.cam.style.opacity = sai ? (1 - apaga).toFixed(3) : 1; marca.style.opacity = sua(tr(p, .972, .99)).toFixed(3);
      if (!sai) { fe.style.transform = 'translate3d(' + (-104 * (1 - sua(tr(p, .815, .85)))).toFixed(2) + '%,0,0)'; fd.style.transform = 'translate3d(' + (104 * (1 - sua(tr(p, .815, .85)))).toFixed(2) + '%,0,0)'; por(E.portao, -m.pw / 2, -m.ph / 2, 1); E.portao.style.opacity = 1; }
      else { fe.style.transform = fd.style.transform = 'none'; }
      ver(foto.portao, p > .814 && p < .965);

      // túnel: a câmera recua para dentro dele
      const t2 = p > .195 && p < .445; ver(foto.tunel, t2);
      if (t2) {
        const u = sua(tr(p, .2, .3)), r = m.retrato ? [.427, .34, .52, .20] : [.358, .35, .30, .36];
        const k0 = Math.max(W / (r[2] * m.tw), H / (r[3] * m.th)) * 1.25, k = Math.exp(mi(Math.log(k0), 0, u));
        const ox = mi(0, W - m.tw, m.retrato ? .45 : .5), oy = mi(0, H - m.th, m.retrato ? .4 : .42), fx = ox + r[0] * m.tw, fy = oy + r[1] * m.th;
        const Fx = (W / 2 - fx * k0) / (1 - k0), Fy = (H / 2 - fy * k0) / (1 - k0), x = Fx + (fx - Fx) * k, y = Fy + (fy - Fy) * k;
        por(E.tunel, x - r[0] * m.tw * k, y - r[1] * m.th * k, k); fundo.style.opacity = sua(tr(u, .62, .9)).toFixed(3);
      }
      // piscina: a água sobe
      const t3 = p > .345 && p < .54; ver(foto.piscina, t3); const ag = sua(tr(p, .35, .435)); ver(E.onda, t3 && ag < 1);
      if (t3) { const y = (1 - ag) * (H + m.onda); E.agua.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)'; dentro.style.transform = 'translate3d(0,' + (-y).toFixed(1) + 'px,0)'; E.onda.style.transform = 'translate3d(' + (-ag * W * .5).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; }
      // cochilo: duas pálpebras
      const pi = Math.min(tr(p, .497, .532), 1 - tr(p, .54, .578)), pe = p > .496 && p < .579; ver(la, pe); ver(lb, pe);
      if (pe) { const q = sua(pi); la.style.transform = 'translate3d(0,' + (-(1 - q) * 101).toFixed(2) + '%,0)'; lb.style.transform = 'translate3d(0,' + ((1 - q) * 101).toFixed(2) + '%,0)'; }
      ver(foto.sol, p >= .536 && p < .706); ver(foto.bolas, p >= .704 && !sai);
      // bolinhas: sobem, trocam a foto e descem
      const bo = p > .63 && p < .782; ver(E.monte, bo);
      if (bo) { const s = sua(tr(p, .632, .7)), d = sua(tr(p, .712, .78)); E.monte.style.transform = 'translate3d(0,' + (mi(H, H - m.mh, s) + d * m.mh).toFixed(1) + 'px,0)'; }

      // textos
      const J = { patio: [.12, .145, .195, .21], tunel: [.283, .30, .352, .368], piscina: [.422, .44, .49, .505], sol: [.572, .588, .625, .642], bolas: [.768, .784, .814, .828], portao: [.85, .862, .893, .905] };
      for (const k in J) { const j = J[k], al = Math.min(tr(p, j[0], j[1]), 1 - tr(p, j[2], j[3])); vis(txt[k], al); txt[k].style.transform = 'translate3d(0,' + ((1 - tr(p, j[0], j[1])) * 18).toFixed(1) + 'px,0)'; }
      const rel = Math.min(tr(p, .105, .135), 1 - tr(p, .9, .93)); vis(E.relogio, rel); palco.style.setProperty('--sb', rel.toFixed(3)); aviso.style.opacity = rel.toFixed(3);
      relogio(p);
    }

    const alvo = function () { return lim(-dia.getBoundingClientRect().top / Math.max(1, dia.offsetHeight - H)); };
    function cabeca() { const b = dia.getBoundingClientRect().bottom, fim = mov ? b < H * .97 : dia.getBoundingClientRect().top < -40; const fi = $('ficha').getBoundingClientRect(), naFicha = fi.top < H * .75 && fi.bottom > H * .5; topo.classList.toggle('solido', fim || !$('gaveta').hidden); fixo.classList.toggle('visivel', b < H * .6 && !naFicha && $('onde').getBoundingClientRect().top > H * .45); }
    function quadro() {
      if (medir) { medidas(); medir = false; }
      const t = alvo(); mostrado += (t - mostrado) * .22; if (Math.abs(t - mostrado) < .0004) mostrado = t;
      desenha(mostrado); cabeca();
      if (mostrado !== t) requestAnimationFrame(quadro); else rodando = false;
    }
    const acorda = function () { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };
    if (!mov) { H = innerHeight; cabeca(); addEventListener('scroll', cabeca, { passive: true }); $('menu').addEventListener('click', function () { setTimeout(cabeca); }); return; }

    medidas(); medir = false; mostrado = alvo(); desenha(mostrado); cabeca();
    addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', function () { medir = true; acorda(); });
    $('menu').addEventListener('click', function () { setTimeout(cabeca); });
    // o que não é da primeira tela chega depois dela
    const carrega = function () {
      todos('[data-srcset]', dia).forEach(function (s) { s.srcset = s.dataset.srcset; });
      todos('img[data-src]', dia).forEach(function (i) { i.src = i.dataset.src; });
      todos('img[loading=lazy]', dia).forEach(function (i) { i.loading = 'eager'; });
      E.monte.classList.add('pronto'); E.portao.classList.add('pronto');
      todos('.hora img, #noite img', dia).forEach(function (i) { if (i.decode) i.decode().catch(function () {}); });
    };
    if (document.readyState === 'complete') carrega(); else addEventListener('load', carrega);
    // "Entrar pela câmera" leva ao pátio, sem depender de âncora dentro da cena presa
    $('entrar').addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: dia.offsetTop + (dia.offsetHeight - H) * .165, behavior: 'smooth' }); });
  }

  /* ---------- menu ---------- */
  function menu() {
    const b = $('menu'), g = $('gaveta');
    const abre = function (s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; };
    b.addEventListener('click', function () { abre(g.hidden); });
    todos('a', g).forEach(function (a) { a.addEventListener('click', function () { abre(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }

  // grupo de botões que se comporta como rádio: clique, setas e um só no Tab
  function grupo(botoes, muda) {
    const ativa = function (b, foco) { botoes.forEach(function (o) { const s = o === b; o.setAttribute('aria-checked', s); o.tabIndex = s ? 0 : -1; }); if (foco) b.focus(); muda(b); };
    botoes.forEach(function (b, i) {
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('click', function () { ativa(b); });
      b.addEventListener('keydown', function (e) { const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (d) { e.preventDefault(); ativa(botoes[(i + d + botoes.length) % botoes.length], true); } });
    });
    return ativa;
  }

  /* ---------- câmeras com chiado de troca de canal ---------- */
  function cameras() {
    const C = {
      patio: ['Pátio', '“Cheguei. Já marquei reunião com o corgi.”', 'Pátio com piscina de bolinhas laranja e três cães'],
      piscina: ['Piscina', '“Não me liga agora. Estou nadando.”', 'Quatro cães na piscina de azulejos azuis, dois com brinquedos vermelhos'],
      brinquedao: ['Brinquedão', '“O escorregador é meu até segunda ordem.”', 'Brinquedo colorido com escorregador e um cão branco no alto'],
      soneca: ['Soneca', '“Só fechei os olhos um minutinho.”', 'Cão dormindo em uma cama com travesseiro']
    };
    const img = $('tv-img'), c = $('chiado'), g = c.getContext('2d'), nome = $('tv-nome'), fala = $('tv-fala'), pronto = {};
    const pega = function (k) { if (!pronto[k]) { pronto[k] = new Image(); pronto[k].src = 'assets/cam-' + k + '.webp'; } return pronto[k]; };
    const perto = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { Object.keys(C).forEach(pega); perto.disconnect(); } }, { rootMargin: '600px' }); perto.observe($('cameras'));
    let vez = 0;
    function chia(fim) {
      if (!mov) return fim();
      const n = ++vez, t0 = performance.now(), d = g.createImageData(c.width, c.height); let trocou = false;
      (function q(t) {
        if (n !== vez) return; const u = (t - t0) / 340; if (u >= 1) { c.style.opacity = 0; if (!trocou) fim(); return; }
        for (let y = 0; y < c.height; y++) { const f = Math.random() < .08 ? 90 : 0; for (let x = 0; x < c.width; x++) { const v = Math.random() * 190 + f, i = (y * c.width + x) * 4; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v + 12; d.data[i + 3] = 255; } }
        g.putImageData(d, 0, 0); c.style.opacity = u < .5 ? Math.min(1, u * 6) : (1 - u) * 2; if (u > .4 && !trocou) { trocou = true; fim(); } requestAnimationFrame(q);
      })(t0);
    }
    grupo(todos('.tecla'), function (b) { const k = b.dataset.cam; pega(k); chia(function () { img.src = 'assets/cam-' + k + '.webp'; img.alt = C[k][2]; nome.textContent = C[k][0]; fala.textContent = C[k][1]; }); });
  }

  /* ---------- hotel: datas na mensagem ---------- */
  function hotel() {
    const a = $('d-ini'), b = $('d-fim'), l = $('hotel-wa'), br = function (v) { return v.split('-').reverse().slice(0, 2).join('/'); };
    $('datas').addEventListener('submit', function (e) { e.preventDefault(); });
    const muda = function () {
      b.min = a.value; if (a.value && b.value && b.value < a.value) b.value = '';
      l.href = zap('Olá! Vi o site do Cani Park e quero saber sobre o hotel para o meu cão' + (a.value ? ', chegando em ' + br(a.value) : '') + (b.value ? (a.value ? ' e' : ',') + ' voltando em ' + br(b.value) : '') + '. Vocês têm vaga?');
    };
    a.addEventListener('change', muda); b.addEventListener('change', muda);
  }

  /* ---------- porte e boletim ---------- */
  function boletim() {
    const f = $('ficha'), msg = $('msg'), l = $('ficha-wa'), fala = $('porte-fala'), linhas = todos('.linha'), col = todos('.coleira'), nomes = { energia: 'energia', piscina: 'piscina', travessuras: 'travessuras', descanso: 'descanso', amizade: 'amizade com outros cães' };
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    const val = function (n) { return f.querySelector('input[name=' + n + ']:checked').value; };
    function escreve() {
      const n = $('cao').value.trim().replace(/\s+/g, ' '), s = { creche: 'a creche', hotel: 'o hotel', 'creche e hotel': 'a creche e o hotel' }[val('servico')];
      const t = 'Olá! Vi o site do Cani Park e quero saber sobre ' + s + '. ' + (n ? 'Meu cão se chama ' + n + ' e é de porte ' : 'Meu cão é de porte ') + val('porte') + '. Boletim dele, de 1 a 5: ' + linhas.map(function (x) { return nomes[x.dataset.linha] + ' ' + x.dataset.valor; }).join(', ') + '.';
      msg.textContent = t; l.href = zap(t);
    }
    linhas.forEach(function (x) { const bs = todos('button', x); grupo(bs, function (b) { x.dataset.valor = b.dataset.n; bs.forEach(function (o) { o.classList.toggle('cheia', +o.dataset.n <= +b.dataset.n); }); escreve(); }); });
    f.addEventListener('input', escreve);
    const marca = function (p) { col.forEach(function (c) { const s = c.dataset.porte.toLowerCase() === p; c.setAttribute('aria-checked', s); c.tabIndex = s ? 0 : -1; if (s) { fala.textContent = c.dataset.fala; anda(p); } }); };
    // no celular a foto das coleiras corre até o porte escolhido
    const anda = function (p) { $('coleiras').style.setProperty('--vai', { pequeno: '0%', 'médio': '-20.5%', grande: '-54%' }[p]); };
    grupo(col, function (b) { const p = b.dataset.porte.toLowerCase(); fala.textContent = b.dataset.fala; anda(p); f.querySelector('input[name=porte][value="' + p + '"]').checked = true; escreve(); });
    todos('input[name=porte]', f).forEach(function (r) { r.addEventListener('change', function () { marca(r.value); }); });
    escreve();
  }

  document.addEventListener('DOMContentLoaded', function () { menu(); cena(); cameras(); hotel(); boletim(); });
})();
