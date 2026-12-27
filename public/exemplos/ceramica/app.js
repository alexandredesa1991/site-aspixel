import { mensagem, viva } from '../exemplo.js';
import { palco3d, laco, limitar, trecho, suave, mix } from '../cena3d.js';
import { ESMALTES, PRODUTOS, barro, cenaProduto, moldar, torneado } from './pecas.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], R = document.documentElement, sec = $('.cena'), pal = $('.palco'), pequeno = innerWidth < 800;
const reais = (v) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0 }), foto = (id, e) => `./p/${id}-${e}.webp`;
const est = Object.fromEntries(PRODUTOS.map((p, i) => [p.id, { preco: p.preco, qtd: [6, 9, 3, 12, 4, 2, 5, 8][i], esm: ['azul', 'leite', 'musgo', 'leite', 'azul', 'leite', 'musgo', 'azul'][i] }]));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), junta = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(mix(v, hex(b)[i], t)).toString(16).padStart(2, '0')).join('');

/* ---------- O torno ---------- */
let m2 = null;
if (viva) {
  R.classList.add('viva'); const m = palco3d($('.palco canvas'), { nitidez: pequeno ? 2 : 1.6, sombra: pequeno ? 1024 : 2048 });
  if (!m) R.classList.remove('viva');
  else {
    const G = $$('.g'), fala = $('.fala'), nota = $('#nota'); let p = 0, fAnt = -1, gi = 0, txt = '';
    const NOTAS = ['', 'Primeira volta: o barro para de tremer.', 'Segunda volta: o dedo abre o miolo.', 'Terceira volta: a parede sobe.', 'Esmalte por cima, forno a 1.200 graus.'];
    const pedir = laco(sec, (t, dt) => {
      p += (limitar(-sec.getBoundingClientRect().top / (sec.offsetHeight - pal.clientHeight)) - p) * (1 - Math.exp(-dt / 90));
      const f = suave(trecho(p, 0.24, 0.4)) + suave(trecho(p, 0.44, 0.58)) + suave(trecho(p, 0.6, 0.72)); if (Math.abs(f - fAnt) > 0.0015 || !barro.p) { moldar(f); fAnt = f; }
      const fogo = suave(trecho(p, 0.74, 0.83)), frio = suave(trecho(p, 0.88, 0.98)), torto = 1 - suave(trecho(p, 0.1, 0.22)); gi += dt * 0.001 * mix(6.5, 0.5, suave(trecho(p, 0.66, 0.78)));
      const bg = junta(junta('#C7B3EE', '#F05A28', fogo), '#EFE9FB', frio); pal.style.backgroundColor = bg; const de = innerWidth > innerHeight;
      m.desenhar({ pecas: torneado(gi, torto * 1.1, mix(21, 4.4, suave(trecho(p, 0.78, 0.94))), '#2B66B5', fogo), centro: [0, mix(4, 7.4, suave(trecho(p, 0.4, 0.7))), 0], raio: 34, alt: 36, larg: 48, giro: 0.2, alto: 0.3, caixa: de ? { x: 0.2, y: 0.24, w: 0.6, h: 0.74 } : { x: 0.02, y: innerHeight < 740 ? 0.2 : 0.24, w: 0.96, h: innerHeight < 740 ? 0.44 : 0.54 }, fundo: bg, chao: -9.4 });
      const c = [0.09, 0.25, 0.44, 0.6, 0.76], k = c.reduce((s, v, i) => (p >= v ? i + 1 : s), 0); G.forEach((g, i) => { const a = i ? suave(trecho(p, c[i - 1] + 0.02, c[i - 1] + 0.08)) : 1, s = i < 4 ? suave(trecho(p, c[i] - 0.03, c[i] + 0.03)) : 0; g.style.opacity = a * (1 - s); g.style.transform = `translateX(${((1 - a) * 9 - s * 9).toFixed(2)}vw)`; });
      const o = 1 - suave(trecho(p, 0.05, 0.11)); fala.style.opacity = o; fala.style.visibility = o < 0.02 ? 'hidden' : 'visible'; const nt = NOTAS[Math.min(4, k)]; if (nt !== txt) { txt = nt; nota.textContent = nt; }
    }, m);
    addEventListener('scroll', pedir, { passive: true });
  }
}

/* ---------- A loja ---------- */
let tipo = '', busca = ''; const sacola = new Map(); const limpo = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function lista() {
  const l = PRODUTOS.filter((p) => (!tipo || p.tipo === tipo) && limpo(p.nome).includes(limpo(busca)));
  $('#lista').innerHTML = l.map((p) => { const e = est[p.id]; return `<li class="${e.qtd ? '' : 'fim'}"><button type="button" data-id="${p.id}"><img src="${foto(p.id, e.esm)}" alt="" width="640" height="640" loading="lazy" /><i class="tabua"></i><strong>${p.nome}</strong><span>${e.qtd ? reais(e.preco) + (e.qtd < 4 ? `, ${e.qtd === 1 ? 'resta 1' : `restam ${e.qtd}`}` : '') : 'Volta na próxima fornada'}</span></button></li>`; }).join(''); $('#vazio').hidden = !!l.length;
}
$('#lista').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) abrir(b.dataset.id); });
$('#busca').addEventListener('input', (e) => { busca = e.target.value; lista(); });
$$('[data-tipo]').forEach((b) => b.addEventListener('click', () => { tipo = b.dataset.tipo; $$('[data-tipo]').forEach((x) => x.setAttribute('aria-pressed', x === b)); lista(); }));

/* ---------- Uma peça, que gira no dedo ---------- */
const jan = $('#peca'); let atual = null, esm = 'azul', giro = -0.6, vg = 0, x0 = null; const tela = $('.peca__tela');
$('#pc-cores').insertAdjacentHTML('beforeend', Object.entries(ESMALTES).map(([k, [n, c]]) => `<label><input type="radio" name="esm" value="${k}" /><span><i style="--c:${c}"></i>${n}</span></label>`).join(''));
const pinta = () => { $('#pc-foto').src = foto(atual.id, esm); };
function abrir(id) {
  atual = PRODUTOS.find((p) => p.id === id); const e = est[id]; esm = e.esm; giro = -0.6; vg = 0.05; $('#pc-nome').textContent = atual.nome; $('#pc-medida').textContent = atual.medida; $('#pc-preco').textContent = reais(e.preco); const b = $('#pc-por'); b.disabled = !e.qtd; b.textContent = e.qtd ? 'Pôr na sacola' : 'Sem estoque';
  $(`#pc-cores input[value=${esm}]`).checked = true; pinta(); jan.showModal();
  if (R.classList.contains('viva')) { m2 ??= palco3d($('#pc-tela'), { nitidez: 2, sombra: 1024 }); let a = 0; const roda = (t) => { if (!jan.open || !m2) return; const dt = Math.min(50, t - a || 16); a = t; if (x0 === null) { giro += vg; vg = mix(vg, 0.004, 1 - Math.exp(-dt / 400)); } m2.desenhar({ ...cenaProduto(atual, esm, giro), fundo: '#C7B3EE', centro: [0, atual.alt * 0.5, 0], alt: atual.alt * 1.5 + 4, larg: atual.larg * 1.25 }); requestAnimationFrame(roda); }; requestAnimationFrame(roda); }
}
tela.addEventListener('pointerdown', (e) => { x0 = e.clientX; tela.setPointerCapture(e.pointerId); }); tela.addEventListener('pointermove', (e) => { if (x0 !== null) { vg = -(e.clientX - x0) * 0.011; giro += vg; x0 = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => { x0 = null; });
$('#pc-cores').addEventListener('change', (e) => { esm = e.target.value; pinta(); });
$('#pc-por').addEventListener('click', () => { const k = atual.id + '|' + esm, noSaco = [...sacola].filter(([x]) => x.startsWith(atual.id + '|')).reduce((s, [, q]) => s + q, 0); if (noSaco < est[atual.id].qtd) sacola.set(k, (sacola.get(k) || 0) + 1); jan.close(); ver(); const s = $('#abrir'); s.classList.remove('pula'); void s.offsetWidth; s.classList.add('pula'); $('#saco').showModal(); });
$$('dialog .fechar').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close())); $$('#peca, #saco').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

/* ---------- Sacola ---------- */
const f = $('#fechar'), soma = () => [...sacola].reduce((s, [k, q]) => s + est[k.split('|')[0]].preco * q, 0);
function ver() {
  const n = [...sacola.values()].reduce((a, b) => a + b, 0); $('#conta').textContent = n; f.hidden = !n;
  $('#itens').innerHTML = n ? [...sacola].map(([k, q]) => { const [id, e] = k.split('|'), p = PRODUTOS.find((x) => x.id === id); return `<li><img src="${foto(id, e)}" alt="" /><div><b>${p.nome}</b><br />${ESMALTES[e][0]}, ${reais(est[id].preco * q)}</div><div class="qt"><button type="button" data-k="${k}" data-d="-1" aria-label="Tirar uma ${p.nome}">−</button>${q}<button type="button" data-k="${k}" data-d="1" aria-label="Pôr mais uma ${p.nome}">+</button></div></li>`; }).join('') : '<li class="nada">Ainda não tem nada aqui. Toque em uma peça da prateleira.</li>';
  $('#total').textContent = reais(soma() + +f.elements.e.value);
}
$('#itens').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const id = b.dataset.k.split('|')[0], no = [...sacola].filter(([x]) => x.startsWith(id + '|')).reduce((s, [, q]) => s + q, 0); if (+b.dataset.d > 0 && no >= est[id].qtd) return; const q = sacola.get(b.dataset.k) + +b.dataset.d; q ? sacola.set(b.dataset.k, q) : sacola.delete(b.dataset.k); ver(); });
f.addEventListener('change', ver); $('#abrir').addEventListener('click', () => { ver(); $('#saco').showModal(); });
f.addEventListener('submit', (e) => { e.preventDefault(); const l = [...sacola].map(([k, q]) => { const [id, es] = k.split('|'); return `${q}x ${PRODUTOS.find((p) => p.id === id).nome}, ${ESMALTES[es][0].toLowerCase()}`; }); $('#saco').close(); mensagem(`Pedido de teste\n${l.join('\n')}\nPagamento: ${f.elements.pg.value}\nTotal: ${reais(soma() + +f.elements.e.value)}`, 'Pedido fechado', 'Nada foi cobrado. Na loja de verdade, o pagamento é feito aqui e o dono recebe este aviso.'); });

/* ---------- Painel do dono ---------- */
$('#painel').innerHTML = PRODUTOS.map((p) => `<tr><td>${p.nome}</td><td><input type="number" min="0" step="1" inputmode="decimal" value="${p.preco}" data-p="${p.id}" data-c="preco" aria-label="Preço, ${p.nome}" /></td><td><input type="number" min="0" step="1" inputmode="numeric" value="${est[p.id].qtd}" data-p="${p.id}" data-c="qtd" aria-label="Estoque, ${p.nome}" /></td></tr>`).join('');
$('#painel').addEventListener('input', (e) => { const i = e.target; est[i.dataset.p][i.dataset.c] = Math.max(0, +i.value || 0); lista(); ver(); });
lista(); ver();
const rolar = () => $('.topo').classList.toggle('solto', sec.getBoundingClientRect().bottom < 60); addEventListener('scroll', rolar, { passive: true }); rolar();
