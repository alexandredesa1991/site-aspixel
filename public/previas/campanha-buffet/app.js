(function () {
  'use strict';
  var ZAP = '5527999533558';
  var parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var limita = function (v) { return Math.max(0, Math.min(1, v)); };
  var suave = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ---- A câmera anda ao longo da mesa e cada travessa pousa quando entra na tela ---- */
  function mesa() {
    var cena = $('mesa'), toalha = $('toalha'), luz = $('luz'), palco = cena.querySelector('.palco');
    if (parado) return;
    document.documentElement.classList.add('anda');
    var largo = window.matchMedia('(min-width: 900px)'), itens = [], curso = 0, W = 0, H = 0, atual = 0, topo = 0, rodando = false;
    var todos = Array.prototype.slice.call(document.querySelectorAll('.trecho:not(.trecho--abre) .it'));
    todos.forEach(function (e) { e.classList.add('pousa'); });
    function mede() {
      W = window.innerWidth; H = palco.clientHeight; topo = cena.getBoundingClientRect().top + window.scrollY;
      todos.forEach(function (e) { e.style.transform = ''; });
      var base = toalha.getBoundingClientRect();
      curso = largo.matches ? toalha.offsetWidth - W : 0;
      itens = todos.map(function (e, i) { var r = e.getBoundingClientRect(); return { e: e, x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, giro: i % 2 ? 5 : -5, placa: e.classList.contains('it--placa'), t: -1 }; });
      if (!largo.matches) toalha.style.transform = '';
    }
    function alvo() { return largo.matches ? limita((window.scrollY - topo + 72) / Math.max(1, cena.offsetHeight - H)) : 0; }
    function pinta(p) {
      var lado = largo.matches, cam = p * curso;
      if (lado) toalha.style.transform = 'translate3d(' + (-cam).toFixed(1) + 'px,0,0)';
      var y0 = window.scrollY - topo, vh = window.innerHeight;
      itens.forEach(function (o) {
        var t = lado ? limita((W * 1.02 - (o.x - cam)) / (W * 0.3)) : limita((vh * 1.0 - (o.y - y0)) / (vh * 0.3));
        if (o.placa) t = lado ? limita((p - 0.8) / 0.17) : t;
        if (t === o.t) return; o.t = t;
        var k = 1 - suave(t);
        o.e.style.opacity = limita(t * 2.4).toFixed(3);
        o.e.style.transform = 'translate3d(0,' + (-k * (o.placa ? 120 : 74)).toFixed(1) + 'px,0) scale(' + (1 + k * 0.24).toFixed(4) + ') rotate(' + (k * o.giro).toFixed(2) + 'deg)';
      });
      if (lado) luz.style.transform = 'translate3d(' + (cam * 0.07).toFixed(1) + 'px,0,0)';
    }
    function passo() {
      var a = alvo(); atual += (a - atual) * 0.18; if (Math.abs(a - atual) < 0.0004) atual = a;
      pinta(atual);
      if (atual !== a) requestAnimationFrame(passo); else rodando = false;
    }
    function acorda() { if (!rodando) { rodando = true; requestAnimationFrame(passo); } }
    mede(); atual = alvo(); pinta(atual);
    window.addEventListener('scroll', acorda, { passive: true });
    var re = function () { mede(); atual = alvo(); pinta(atual); };
    window.addEventListener('load', function () { todos.forEach(function (e) { e.loading = 'eager'; }); });
    window.addEventListener('resize', re); window.addEventListener('load', re);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(re);
  }

  /* ---- Monte a sua mesa ---- */
  function monte() {
    var gente = $('gente'), n = $('gente-n'), f1 = $('fila1'), f2 = $('fila2'), centro = $('centro'), recado = $('recado'), enviar = $('enviar');
    var UM = { 'casamento': 'um casamento', 'aniversário': 'um aniversário', 'churrasco': 'um churrasco', 'coquetel': 'um coquetel', 'coffee break': 'um coffee break', 'festa infantil': 'uma festa infantil', 'almoço': 'um almoço', 'jantar': 'um jantar', 'brunch': 'um brunch' };
    function junta(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
    function fila(el, q) {
      while (el.children.length > q) el.removeChild(el.lastChild);
      while (el.children.length < q) { var i = new Image(); i.src = './assets/prato.webp'; i.alt = ''; i.width = 900; i.height = 740; i.className = 'novo'; el.appendChild(i); }
    }
    function muda() {
      var q = +gente.value, pratos = Math.round(q / 10);
      n.textContent = q; gente.style.setProperty('--v', ((q - 20) / 280 * 100).toFixed(1) + '%'); gente.setAttribute('aria-valuetext', q + ' convidados');
      fila(f1, Math.ceil(pratos / 2)); fila(f2, Math.floor(pratos / 2)); f1.style.setProperty('--q', Math.max(4, Math.min(8, Math.ceil(pratos / 2)))); f2.style.setProperty('--q', Math.max(4, Math.min(8, Math.ceil(pratos / 2))));
      var marcadas = Array.prototype.slice.call(document.querySelectorAll('#comidas input:checked'));
      Array.prototype.slice.call(centro.children).forEach(function (i) { if (!marcadas.some(function (m) { return m.dataset.img === i.dataset.n; })) i.remove(); });
      marcadas.forEach(function (m) { if (!centro.querySelector('[data-n="' + m.dataset.img + '"]')) { var i = new Image(); i.src = './assets/' + m.dataset.img + '.webp'; i.alt = ''; i.dataset.n = m.dataset.img; i.className = 'novo'; centro.appendChild(i); } });
      var tipo = document.querySelector('#tipos input:checked').value, com = junta(marcadas.map(function (m) { return m.value; })), quando = $('quando').value.trim(), nome = $('nome').value.trim();
      var t = 'Olá! Quero um orçamento com o Campanha Buffet para ' + UM[tipo] + ', com cerca de ' + q + ' convidados.';
      if (com) t += ' Na mesa não pode faltar: ' + com + '.';
      if (quando) t += ' Data ou mês: ' + quando.replace(/[.\s]+$/, '') + '.';
      if (nome) t += ' Meu nome é ' + nome.replace(/[.\s]+$/, '') + '.';
      recado.textContent = t; enviar.href = 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(t);
    }
    $('pedido').addEventListener('input', muda); $('pedido').addEventListener('change', muda);
    document.querySelectorAll('[data-tipo]').forEach(function (a) { a.addEventListener('click', function () { var r = document.querySelector('#tipos input[value="' + a.dataset.tipo + '"]'); if (r) { r.checked = true; muda(); } }); });
    muda();
  }

  function menu() {
    var b = document.querySelector('.menu'), g = $('gaveta');
    function abre(s) { b.setAttribute('aria-expanded', s); b.setAttribute('aria-label', s ? 'Fechar menu' : 'Abrir menu'); g.hidden = !s; }
    b.addEventListener('click', function () { abre(g.hidden); });
    g.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !g.hidden) { abre(false); b.focus(); } });
  }
  menu(); monte(); mesa();
})();
