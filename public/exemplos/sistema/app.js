import { mensagem, viva } from '../exemplo.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const reais = (v) => 'R$ ' + v.toLocaleString('pt-BR'), DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], hoje = new Date().getDay(), dia = (n) => (n === 0 ? 'hoje' : DIAS[(hoje + n) % 7]);
const MASSA = { chocolate: '#5A2C17', baunilha: '#F2CF8A', cenoura: '#EE8A2B' }, RECHEIO = { brigadeiro: '#33160A', ninho: '#FFF6DF', morango: '#E8395A' }, COB = { rosa: ['#FF86A8', '#F0648C'], branca: ['#FFFFFF', '#E6DCD6'], azul: ['#7DB9F2', '#5A9BDB'], cacau: ['#7A3D20', '#5E2C15'] }, NOMES = { rosa: 'rosa', branca: 'branca', azul: 'azul', cacau: 'de cacau' };
const PRECO = { brigadeiro: 68, ninho: 76, morango: 82 }, valor = (e) => e.kg * PRECO[e.recheio];
const ETAPA = ['A fazer', 'No forno', 'Pronto', 'Entregue'];

/* O bolo é desenhado a partir da encomenda: andares pelo peso, fatia aberta mostrando massa e recheio */
export function bolo(e) {
  const n = e.kg > 4 ? 3 : e.kg > 2 ? 2 : 1, [c, s] = COB[e.cob], H = 58, W = [[190], [200, 132], [206, 146, 90]][n - 1]; let o = '', y = 218;
  W.forEach((w, i) => {
    const x = 130 - w / 2, h = H - (i ? 6 : 0), t = y - h; const g = Math.max(4, Math.round(w / 26)); let pingos = '';
    for (let k = 0; k < g; k++) { const a = w / g, d = 10 + ((k * 7 + i * 5) % 4) * 6; pingos += `<rect x="${x + k * a}" y="${t + 2}" width="${a + 0.6}" height="${d + 8}" rx="${a / 2}" fill="${s}"/>`; }
    o += `<rect x="${x}" y="${t}" width="${w}" height="${h}" rx="9" fill="${c}"/>${pingos}<rect x="${x}" y="${t - 5}" width="${w}" height="17" rx="8" fill="${s}"/>`;
    if (!i) { const fx = 138, fw = w / 2 - 22; o += `<path d="M${fx} ${t + 10}h${fw}v${h - 10}h${-fw}z" fill="${MASSA[e.massa]}"/>` + [0.22, 0.58].map((q) => `<rect x="${fx}" y="${t + 10 + (h - 10) * q}" width="${fw}" height="8" fill="${RECHEIO[e.recheio]}"/>`).join(''); }
    y = t;
  });
  const topo = y - 5; o += [0, 1, 2].map((k) => { const cx = 130 + (k - 1) * 24; return e.recheio === 'morango' ? `<path d="M${cx - 9} ${topo - 9}q9-9 18 0q-1 12-9 16q-8-4-9-16z" fill="#E11D3F"/><path d="M${cx - 6} ${topo - 12}l6 4 6-4-3 7h-6z" fill="#2E8B45"/>` : e.recheio === 'brigadeiro' ? `<circle cx="${cx}" cy="${topo - 7}" r="9" fill="#33160A"/><circle cx="${cx - 3}" cy="${topo - 10}" r="1.6" fill="#FFC93C"/><circle cx="${cx + 3}" cy="${topo - 7}" r="1.6" fill="#fff"/>` : `<path d="M${cx - 10} ${topo}q0-9 6-10q-1-7 4-9q5 2 4 9q6 1 6 10z" fill="#FFF6DF"/>`; }).join('');
  return `<svg viewBox="0 0 260 246" aria-hidden="true"><ellipse cx="130" cy="221" rx="116" ry="13" fill="#45210F" opacity=".16"/><rect x="18" y="215" width="224" height="11" rx="5.5" fill="#45210F"/><rect x="112" y="224" width="36" height="16" rx="3" fill="#45210F"/>${o}</svg>`;
}
let prox = 7;
let enc = [
  { id: 1, nome: 'Marlene', d: 0, hora: '15:00', massa: 'chocolate', recheio: 'brigadeiro', cob: 'cacau', kg: 2, s: 2, pago: true, r: 'Marlene hj 3 da tarde, 2kg brigad.' },
  { id: 2, nome: 'Festa do Davi', d: 1, hora: '10:00', massa: 'baunilha', recheio: 'ninho', cob: 'azul', kg: 5, s: 1, pago: true, r: 'Davi 5kg AZUL!! ninho, 3 andar' },
  { id: 3, nome: 'Escritório da Bia', d: 1, hora: '16:30', massa: 'cenoura', recheio: 'brigadeiro', cob: 'cacau', kg: 1.5, s: 0, pago: false, r: 'Bia (escrit.) cenoura 1,5' },
  { id: 4, nome: 'Seu Osvaldo', d: 3, hora: '12:00', massa: 'baunilha', recheio: 'morango', cob: 'branca', kg: 3, s: 0, pago: false, r: 'Osvaldo 80 anos! morango 3kg' },
  { id: 5, nome: 'Chá da Lívia', d: 4, hora: '17:00', massa: 'baunilha', recheio: 'morango', cob: 'rosa', kg: 2.5, s: 0, pago: true, r: 'chá Lívia rosa... 2 e meio?' },
  { id: 6, nome: 'Casamento Ana e Téo', d: 5, hora: '14:00', massa: 'baunilha', recheio: 'ninho', cob: 'branca', kg: 6, s: 0, pago: true, r: 'CASAMENTO ana/téo 6kg branco' },
];
$('#rabiscos').innerHTML = enc.map((e, i) => `<li data-de="${e.id}" class="${i === 0 ? '' : ''}" style="--r:${[-1, 0.8, -0.4, 1.2, -1.4, 0.5][i]}deg">${e.r}</li>`).join('') + '<li class="risco" style="--r:-.6deg">Cláudia (desistiu)</li><li style="--r:1deg">quem pagou????</li>';

function semana(nova) {
  $('#dias').innerHTML = Array.from({ length: 7 }, (_, d) => { const l = enc.filter((e) => e.d === d).sort((a, b) => a.hora.localeCompare(b.hora)); return `<div class="dia${d ? '' : ' hoje'}"><h3>${d ? DIAS[(hoje + d) % 7] : 'hoje'}<span>${l.length || ''}</span></h3>${l.map((e) => `<article class="enc${e.id === nova ? ' nova' : ''}${e.s === 3 ? ' feita' : ''}" data-id="${e.id}">${bolo(e)}<b>${e.nome}</b>${e.hora.replace(':', 'h').replace('h00', 'h')}, ${e.kg.toLocaleString('pt-BR')} kg<br />${e.massa} com ${e.recheio}<button type="button" class="passo" data-s="${e.s}">${ETAPA[e.s]}</button>${e.s === 2 ? '<button type="button" class="avisar">Avisar que está pronto</button>' : ''}</article>`).join('') || '<p>Livre</p>'}</div>`; }).join('');
}
function compras() {
  const t = { ovos: 0, farinha: 0, leite: 0, choc: 0, mor: 0, nin: 0 }; enc.filter((e) => e.s === 0).forEach((e) => { t.ovos += e.kg * 3; t.farinha += e.kg * 0.18; t.leite += e.kg * 0.9; if (e.massa === 'chocolate' || e.recheio === 'brigadeiro') t.choc += e.kg * 0.12; if (e.recheio === 'morango') t.mor += e.kg * 0.4; if (e.recheio === 'ninho') t.nin += e.kg * 0.13; });
  const kg = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' kg'; const l = [[Math.ceil(t.ovos), 'ovos'], [kg(t.farinha), 'de farinha'], [Math.ceil(t.leite), 'latas de leite condensado'], [kg(t.choc), 'de chocolate em pó'], [kg(t.mor), 'de morango'], [kg(t.nin), 'de leite em pó']];
  $('#lista').innerHTML = l.filter(([v]) => v && v !== '0,0 kg').map(([v, n]) => `<li><b>${v}</b><small>${n}</small></li>`).join('') || '<li><small>Nada para comprar. Está tudo no forno ou pronto.</small></li>';
}
function caixa() {
  const tot = enc.reduce((s, e) => s + valor(e), 0), rec = enc.reduce((s, e) => s + (e.pago ? valor(e) : 0), 0);
  $('#somas').innerHTML = `<div>Falta receber<b>${reais(tot - rec)}</b></div><div>Já recebido<b>${reais(rec)}</b></div><div>Na semana<b>${reais(tot)}</b></div>`;
  $('#contas').innerHTML = [...enc].sort((a, b) => a.pago - b.pago || a.d - b.d).map((e) => `<li><span><b>${e.nome}</b>, ${dia(e.d)}, ${reais(valor(e))}</span><button type="button" data-id="${e.id}" aria-pressed="${e.pago}">${e.pago ? 'Pago' : 'Marcar como pago'}</button></li>`).join('');
}
const tudo = (nova) => { semana(nova); compras(); caixa(); };
$('#dias').addEventListener('click', (ev) => { const a = ev.target.closest('.enc'); if (!a) return; const e = enc.find((x) => x.id === +a.dataset.id); if (ev.target.closest('.passo')) { e.s = (e.s + 1) % 4; const y = scrollX; tudo(); $(`[data-id="${e.id}"] .passo`)?.focus({ preventScroll: true }); void y; } if (ev.target.closest('.avisar')) mensagem(`Oi, ${e.nome}! O seu bolo de ${e.massa} com ${e.recheio} está pronto. Pode buscar ${dia(e.d)}, às ${e.hora.replace(':', 'h').replace('h00', 'h')}.${e.pago ? '' : ` Falta acertar ${reais(valor(e))}.`}\nNair`, 'O aviso já sai escrito', 'No sistema de verdade, este botão abre a conversa com o cliente.'); });
$('#contas').addEventListener('click', (ev) => { const b = ev.target.closest('[data-id]'); if (!b) return; const e = enc.find((x) => x.id === +b.dataset.id); e.pago = !e.pago; caixa(); $(`#contas [data-id="${e.id}"]`).focus({ preventScroll: true }); });

const abas = $$('[role=tab]'); const abrir = (t) => { abas.forEach((x) => { const s = x === t; x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !s; }); };
abas.forEach((t, i) => { t.addEventListener('click', () => abrir(t)); t.addEventListener('keydown', (e) => { const p = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (p) { const n = abas[(i + p + 3) % 3]; abrir(n); n.focus(); } }); });

/* Nova encomenda */
const jan = $('#jan'), f = $('#form'), ler = () => ({ nome: f.nome.value.trim(), d: +f.dia.value, hora: f.hora.value, massa: f.massa.value, recheio: f.recheio.value, cob: f.cob.value, kg: +f.kg.value });
$('#sel-dia').innerHTML = Array.from({ length: 7 }, (_, d) => `<option value="${d}"${d === 2 ? ' selected' : ''}>${dia(d)}</option>`).join('');
const previa = () => { const e = ler(); $('#previa').innerHTML = bolo(e); $('#o-kg').textContent = e.kg.toLocaleString('pt-BR') + ' kg'; $('#salvar').textContent = `Anotar por ${reais(valor(e))}`; };
f.addEventListener('input', previa); $('#nova').addEventListener('click', () => { previa(); jan.showModal(); }); $('.fechar').addEventListener('click', () => jan.close()); jan.addEventListener('click', (e) => { if (e.target === jan) jan.close(); });
f.addEventListener('submit', (ev) => { ev.preventDefault(); const e = { id: prox++, s: 0, pago: false, ...ler() }; enc.push(e); jan.close(); f.nome.value = ''; abrir(abas[0]); tudo(e.id); $(`[data-id="${e.id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: viva ? 'smooth' : 'auto' }); });

/* Do caderno para a tela: cada rabisco voa até a encomenda dele */
$('#passar').addEventListener('click', () => {
  abrir(abas[0]); const alvo = $('#app').getBoundingClientRect().top + scrollY; if (!viva) { scrollTo(0, alvo); return; }
  const voo = $$('#rabiscos [data-de]').map((l) => { const r = l.getBoundingClientRect(), c = l.cloneNode(true); c.className = 'voa'; c.style.cssText = `left:${r.left}px;top:${r.top}px`; document.body.append(c); return [c, r, +l.dataset.de]; });
  document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, alvo); document.documentElement.style.scrollBehavior = '';
  voo.forEach(([c, r, id], i) => { const k = $(`.enc[data-id="${id}"]`), q = k.getBoundingClientRect(); k.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 0, transform: 'scale(.7)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: 1100 + i * 110, easing: 'cubic-bezier(.3,1.2,.5,1)' }); c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${q.left - r.left + 8}px,${q.top - r.top + 90}px) scale(.55)`, opacity: 1, offset: 0.85 }, { transform: `translate(${q.left - r.left + 8}px,${q.top - r.top + 90}px) scale(.4)`, opacity: 0 }], { duration: 850 + i * 110, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.then(() => c.remove()); });
});
$('#quero').addEventListener('click', () => mensagem('Olá, equipe da AS Pixel! Hoje eu controlo a minha rotina em caderno ou planilha e quero conversar sobre um sistema.', 'Conte do seu jeito', 'Este botão abre o nosso WhatsApp com esta mensagem.'));
tudo();
