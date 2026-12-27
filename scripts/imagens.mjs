// Gera as imagens paradas da abertura (sem movimento, sem WebGL), o logotipo em cubos e o cartão do link.
// Uso: npm run dev -- --port 5199   e, em outro terminal:   node scripts/imagens.mjs
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const b = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1200, height: 1000 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://localhost:5199/brand/icon-avatar.svg');
await p.goto('http://localhost:5199/robots.txt');
const saidas = await p.evaluate(async () => {
  const { criarMotor, linear, OFICIOS, guardar } = await import('/src/cena/motor.js');
  // Logotipo: cada ponto do desenho original vira uma coluna de cubos
  const img = new Image(); img.src = '/brand/icon-avatar.svg'; await img.decode();
  const N = 38, c = document.createElement('canvas'); c.width = c.height = N * 8; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, N * 8, N * 8);
  const px = x.getImageData(0, 0, N * 8, N * 8).data;
  const cores = [['#23252F', 17, 17, 22], ['#FF4D00', 255, 77, 0], ['#FFFFFF', 255, 255, 255], ['#3B82F6', 59, 130, 246]];
  const ler = (i, j) => { const o = ((j * 8 + 4) * N * 8 + i * 8 + 4) * 4; if (px[o + 3] < 128) return null; return cores.map(([h, r, g, b2]) => [Math.hypot(px[o] - r, px[o + 1] - g, px[o + 2] - b2), h]).sort((a, d) => a[0] - d[0])[0][1]; };
  guardar('logo', (X, Y, Z) => { const i = X + 19, j = N - 1 - Y; if (i < 0 || j < 0 || i >= N || j >= N || Z < 0 || Z > 6) return null; const h = ler(i, j); if (!h) return null; if (h === '#FFFFFF' || h === '#3B82F6') return Z <= 5 ? (Z >= 4 ? h : '#23252F') : null; return h === '#FF4D00' ? h : Z <= 3 ? h : null; });
  const t = document.createElement('canvas'); t.style.cssText = 'position:fixed;left:0;top:0;width:1000px;height:1000px'; document.body.append(t);
  const m = criarMotor(t, { sombra: 2048, max: 3100 }); const out = {};
  const giro = { mapa: -0.62, conversa: -0.4, 'celular:cachorro': -0.42, logo: -0.5 }, fundo = { mapa: '#8FB4FF', conversa: '#F3F0EA', 'celular:cachorro': '#14151C', logo: '#14151C' };
  for (const n of [...Object.keys(OFICIOS), 'celular:cachorro', 'mapa', 'conversa', 'logo']) {
    const f = linear(fundo[n] ?? '#FF4D00');
    m.desenhar({ a: n, b: n, t: 1, giroA: OFICIOS[n]?.giro ?? giro[n], giroB: OFICIOS[n]?.giro ?? giro[n], alto: 0.27, caixa: { x: 0.09, y: 0.09, w: 0.82, h: 0.82 }, fundo: f.map((v) => Math.max(v, 0.05)), tinta: f.map((v) => v * 0.09), sombra: 1 });
    out[n.split(':')[0]] = t.toDataURL('image/webp', 0.86);
  }
  for (const [n, g, cor] of [['pagar:azul#3', -0.4, '#8FB4FF'], ['vitrine#5', -0.5, '#FFC533']]) {
    const f = linear(cor);
    m.desenhar({ a: n, b: n, t: 1, giroA: g, giroB: g, alto: 0.25, caixa: { x: 0.07, y: 0.07, w: 0.86, h: 0.86 }, fundo: f, tinta: f.map((v) => v * 0.09) });
    out[n.split(/[:#]/)[0]] = t.toDataURL('image/webp', 0.86);
  }
  return out;
});
for (const [n, d] of Object.entries(saidas)) { const buf = Buffer.from(d.split(',')[1], 'base64'); fs.writeFileSync(`public/cena/${n}.webp`, buf); console.log(n, Math.round(buf.length / 1024) + ' KB'); }
// Cartão do link (WhatsApp, Instagram)
const k = await b.newPage({ viewport: { width: 1200, height: 630 } });
await k.goto('http://localhost:5199/robots.txt');
await k.setContent(`<link href="https://fonts.googleapis.com/css2?family=Special+Gothic+Expanded+One&family=Special+Gothic:wght@400..700&display=swap" rel="stylesheet"><body style="margin:0;background:#FF4D00;color:#14151C;width:1200px;height:630px;overflow:hidden;position:relative">
<img src="data:image/webp;base64,${fs.readFileSync('public/cena/cachorro.webp').toString('base64')}" style="position:absolute;right:-50px;top:-50px;width:710px;-webkit-mask:linear-gradient(90deg,transparent,#000 16%)"><img src="data:image/svg+xml;base64,${Buffer.from(fs.readFileSync('public/brand/icon-avatar.svg', 'utf8').replace(/#FF4D00/gi, '#FFFFFF')).toString('base64')}" style="position:absolute;left:56px;top:46px;width:70px"><div style="position:absolute;left:142px;top:66px;font:400 32px 'Special Gothic Expanded One'">AS Pixel</div>
<div style="position:absolute;left:62px;top:182px;font:400 60px/1.04 'Special Gothic Expanded One';letter-spacing:-.015em;white-space:nowrap">Seu negócio<br>tem cara própria.<br>O site também<br>vai ter.</div><div style="position:absolute;left:64px;top:490px;font:600 30px/1.3 'Special Gothic'">Sites, lojas virtuais e Google.<br>A partir de R$ 690.</div>`, { waitUntil: 'networkidle' });
await k.evaluate(() => document.fonts.ready); await k.waitForTimeout(400);
await k.screenshot({ path: 'public/brand/og-2027.jpg', type: 'jpeg', quality: 86 });
await b.close();
