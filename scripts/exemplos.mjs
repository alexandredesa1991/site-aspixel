// Fotos paradas dos exemplos (peças em 3D) e capturas que aparecem na página de preços.
// Uso: npm run dev -- --port 5199   e, em outro terminal:   node scripts/exemplos.mjs [pecas|capturas] [nome]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const [, , parte = 'tudo', so] = process.argv, U = 'http://localhost:5199', D = 'public/exemplos';
const b = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] });
if (parte !== 'capturas') {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message)); await p.goto(U + '/robots.txt');
  const fotos = await p.evaluate(async (so) => {
    const { palco3d } = await import('/exemplos/cena3d.js'), out = {}; const t = document.createElement('canvas'); document.body.append(t); const m = palco3d(t, { nitidez: 1, sombra: 4096 });
    const foto = (n, w, h, q, ql = 0.84) => { t.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px`; m.desenhar(q); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (q.fundo && !q.vazado) { x.fillStyle = q.fundo; x.fillRect(0, 0, w, h); } x.drawImage(t, 0, 0); out[n] = c.toDataURL('image/webp', ql); };
    if (!so || so === 'chaveiro') { const { cena } = await import('/exemplos/chaveiro/pecas.js'); foto('chaveiro/porta', 1600, 1000, cena(0, 0, true)); [[0.3, 'fechadura'], [0.0, 'fachada'], [0.72, 'aberta']].forEach(([p, n]) => foto('google/' + n, 720, 540, { ...cena(p, 0, true), ...(n === 'fachada' ? { alt: 216, giro: -0.3 } : {}) }, 0.8)); }
    if (!so || so === 'marcenaria') {
      const k = await import('/exemplos/marcenaria/pecas.js'), q = (l, mad, o) => ({ pecas: l.map((x) => k.peca(x, mad)), raio: 150, chao: 0, alto: 0.24, caixa: { x: 0.06, y: 0.06, w: 0.88, h: 0.7 }, ...o });
      foto('marcenaria/mesa-cena', 1600, 1000, { pecas: k.montagem(0), centro: [0, 14, 0], raio: 150, alt: 74, larg: 190, giro: -0.5, alto: 0.42, caixa: { x: 0.24, y: 0.28, w: 0.74, h: 0.66 }, fundo: '#2D4DA6', chao: 0 });
      foto('marcenaria/mesa', 1200, 900, q(k.mesa(), 'freijo', { centro: [0, 40, 0], alt: 110, larg: 230, giro: 0.55, fundo: '#2D4DA6' }));
      foto('marcenaria/aparador', 1200, 900, q(k.aparador(), 'freijo', { centro: [0, 38, 0], alt: 92, larg: 176, giro: 0.42, fundo: '#C8452B' }));
      foto('marcenaria/estante', 900, 1200, q(k.estante(), 'tauari', { centro: [0, 88, 0], alt: 200, larg: 140, giro: -0.5, fundo: '#2D4DA6', alto: 0.16, caixa: { x: 0.04, y: 0.04, w: 0.92, h: 0.72 } }));
      foto('marcenaria/banco', 1200, 900, q(k.banco(), 'imbuia', { centro: [0, 22, 0], alt: 66, larg: 142, raio: 100, giro: -0.55, fundo: '#F7C02B' }));
    }
    if (!so || so === 'ceramica') {
      const { PRODUTOS, ESMALTES, cenaProduto } = await import('/exemplos/ceramica/pecas.js');
      for (const p of PRODUTOS) for (const e of Object.keys(ESMALTES)) foto(`ceramica/p/${p.id}-${e}`, 640, 640, { ...cenaProduto(p, e, -0.6), vazado: true }, 0.86);
    }
    return out;
  }, so);
  for (const [n, d] of Object.entries(fotos)) { const buf = Buffer.from(d.split(',')[1], 'base64'), f = `${D}/${n}.webp`; fs.mkdirSync(f.replace(/\/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(f, buf); console.log(n, Math.round(buf.length / 1024) + ' KB'); }
}
if (parte !== 'pecas') {
  // cena = ponto da rolagem na abertura; sel = seção; faz = ação antes da foto
  const T = {
    chaveiro: [{ cena: 0 }, { cena: 0.47 }, { sel: '#situacao' }], marcenaria: [{ cena: 0 }, { cena: 1 }, { sel: '#medida', faz: () => { const f = document.querySelector('#form'); f.c.value = 220; f.m.value = 'imbuia'; f.dispatchEvent(new Event('input')); }, mais: innerH => innerH * 0.32 }],
    ceramica: [{ cena: 0.99 }, { cena: 0.36 }, { sel: '#loja' }], google: [{ sel: '#duelo' }, { sel: '#duelo', faz: () => { const f = document.querySelector('#faixa'); f.value = 88; f.dispatchEvent(new Event('input')); } }, { sel: '#duelo', faz: () => { const f = document.querySelector('#faixa'); f.value = 10; f.dispatchEvent(new Event('input')); } }],
    sistema: [{ sel: '#caderno' }, { sel: '#app' }, { sel: '#app', faz: () => { document.querySelector('#nova').click(); } }],
  };
  fs.mkdirSync(D + '/capas', { recursive: true });
  await Promise.all(Object.entries(T).filter(([n]) => !so || n === so).flatMap(([n, l]) => [[1440, 900, 1200 / 1440, ''], [430, 552, 1.35, 'm']].map(async ([w, h, dpr, m]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); p.on('pageerror', (e) => console.log(n, 'ERRO', e.message));
    await p.goto(`${U}/exemplos/${n}/index.html`, { waitUntil: 'networkidle' }); await p.addStyleTag({ content: '.ex-faixa{display:none!important} html{scroll-behavior:auto!important} ::-webkit-scrollbar{display:none}' }); await p.waitForTimeout(500); if (n === 'google') await p.waitForTimeout(3600);
    for (const [i, x] of l.entries()) {
      await p.evaluate(({ c, s, k }) => { const e = document.querySelector(s ?? '.cena'), r = e.getBoundingClientRect(); scrollTo(0, r.top + scrollY + (c != null ? c * (r.height - innerHeight) : k)); }, { c: x.cena, s: x.sel, k: x.mais ? x.mais(h) : 0 });
      if (x.faz) await p.evaluate(x.faz); await p.waitForTimeout(1500);
      const png = (await p.screenshot({ type: 'png' })).toString('base64');
      const w64 = await p.evaluate(async (d) => { const im = new Image(); im.src = 'data:image/png;base64,' + d; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', 0.8).split(',')[1]; }, png);
      fs.writeFileSync(`${D}/capas/${n}-${m}${i}.webp`, Buffer.from(w64, 'base64'));
    }
    await p.close();
  })));
}
await b.close();
