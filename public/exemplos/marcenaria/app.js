import { mensagem, viva } from '../exemplo.js';
import { palco3d, laco, limitar, trecho, suave, mix } from '../cena3d.js';
import { MADEIRAS, mesa, montagem, peca } from './pecas.js';
const $ = (s) => document.querySelector(s), R = document.documentElement, topo = $('.topo'), sec = $('.cena'), pal = $('.palco'), pequeno = innerWidth < 860;
const f = $('#form'), v = () => ({ c: +f.c.value, l: +f.l.value, a: +f.a.value, m: f.m.value });
if (viva) {
  R.classList.add('viva');
  const m = palco3d($('.palco canvas'), { nitidez: pequeno ? 2 : 1.6, sombra: pequeno ? 1024 : 2048 }), m2 = m && palco3d($('#tela2'), { nitidez: pequeno ? 2 : 1.6, sombra: 1024 });
  if (!m || !m2) R.classList.remove('viva');
  else {
    let p = 0; const F = ['.f1', '.f2', '.f3'].map($), sub = $('.sub');
    const pedir = laco(sec, (t, dt) => {
      p += (limitar(-sec.getBoundingClientRect().top / (sec.offsetHeight - pal.clientHeight)) - p) * (1 - Math.exp(-dt / 90));
      const e = suave(trecho(p, 0.1, 0.34)), j = suave(trecho(p, 0.6, 0.95)), dt2 = innerWidth > innerHeight;
      m.desenhar({ pecas: montagem(p), centro: [0, mix(mix(14, 58, e), 40, j), 0], raio: 150, alt: mix(mix(dt2 ? 74 : 60, 170, e), dt2 ? 108 : 96, j), larg: mix(mix(190, 330, e), 215, j), giro: mix(-0.5, 0.52, suave(p)) + Math.sin(t / 2400) * 0.03, alto: mix(0.42, 0.26, e), caixa: dt2 ? { x: mix(0.24, 0.36, e), y: 0.28, w: mix(0.74, 0.62, e), h: 0.66 } : { x: 0.02, y: 0.36, w: 0.96, h: 0.46 }, fundo: '#2D4DA6', chao: 0 });
      const o = [1 - suave(trecho(p, 0.1, 0.18)), suave(trecho(p, 0.26, 0.34)) * (1 - suave(trecho(p, 0.5, 0.57))), suave(trecho(p, 0.84, 0.92))];
      F.forEach((x, i) => { x.style.opacity = o[i]; x.style.transform = `translateY(${(1 - o[i]) * (i ? 26 : -26)}px)`; }); sub.style.opacity = o[0];
    }, m);
    addEventListener('scroll', pedir, { passive: true });
    // A mesa sob medida: as medidas correm atrás do controle, e o dedo gira
    const at = v(); let g = 0.55, vg = 0, x0 = null; const tela = $('#tela2');
    tela.addEventListener('pointerdown', (e) => { x0 = e.clientX; tela.setPointerCapture(e.pointerId); }); tela.addEventListener('pointermove', (e) => { if (x0 !== null) { vg = -(e.clientX - x0) * 0.008; g += vg; x0 = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => { x0 = null; });
    laco(tela, (t, dt) => {
      const q = v(), k = 1 - Math.exp(-dt / 110); for (const c of ['c', 'l', 'a']) at[c] += (q[c] - at[c]) * k; if (x0 === null) { vg *= 0.94; g += vg; }
      m2.desenhar({ pecas: mesa(at.c, at.l, at.a).map((x) => peca(x, q.m)), centro: [0, 42, 0], raio: 165, alt: 118, larg: 250, giro: g, alto: 0.3, caixa: { x: 0.04, y: 0.04, w: 0.92, h: 0.86 }, fundo: '#2D4DA6', chao: 0 });
    }, m2);
  }
}
const ler = () => { const q = v(); $('#o-c').textContent = q.c + ' cm'; $('#o-l').textContent = q.l + ' cm'; $('#o-a').textContent = q.a + ' cm'; const n = Math.floor((q.c - 20) / 60) * 2 + (q.l >= 80 ? 2 : 0); $('#lugares').textContent = q.a < 60 ? 'Altura de mesa de centro' : q.a > 90 ? 'Altura de bancada' : `Senta ${n} pessoas`; };
f.addEventListener('input', ler); ler();
f.addEventListener('submit', (e) => { e.preventDefault(); const q = v(), n = f.nome.value.trim(); mensagem(`Olá, Veio! Desenhei uma mesa no site:\n${q.c} x ${q.l} cm, altura ${q.a} cm\nMadeira: ${MADEIRAS[q.m][0]}${n ? `\nMeu nome: ${n}` : ''}\nQuanto fica?`, 'Pedido de orçamento', 'No site de verdade, este pedido chega no WhatsApp ou no e-mail da empresa, a qualquer hora.'); });
const rolar = () => { topo.classList.toggle('solto', sec.getBoundingClientRect().bottom < 60); if (viva) { const r = $('#trena').getBoundingClientRect(); $('.fita').style.setProperty('--p', limitar((innerHeight * 0.92 - r.top) / (pequeno ? r.height + innerHeight * 0.12 : innerHeight * 0.5)).toFixed(3)); } };
addEventListener('scroll', rolar, { passive: true }); rolar();
