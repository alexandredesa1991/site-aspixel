import { ADICIONAIS, FORMATOS, MENSAIS, NOTA, RAMOS } from './content.js';
import { inicial, reais, zap } from './paginas.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const limitar = (v) => Math.min(1, Math.max(0, v));
const raiz = document.documentElement;
let ramoEscolhido = null; // só entra na mensagem se a pessoa tocar em um ramo

/* ---------- Mensagens do WhatsApp ---------- */
function mensagens() {
  const r = RAMOS.find((x) => x.figura === ramoEscolhido);
  const t = r ? `Olá, equipe da AS Pixel! Tenho ${r.tenho} e quero conversar sobre um site.` : 'Olá, equipe da AS Pixel! Vim pelo site e quero conversar sobre um site para a minha empresa.';
  $$('[data-zap]').forEach((a) => { a.href = zap(t); });
}

/* ---------- Orçamento ---------- */
function orcamento() {
  const f = $('#orcamento');
  const ler = () => {
    const fmt = FORMATOS.find((x) => x.id === f.elements.formato.value), site = fmt.tipo === 'site';
    const men = MENSAIS.find((x) => x.id === f.elements.mensal.value);
    ADICIONAIS.forEach((a) => {
      const cx = $(`[data-ad="${a.id}"]`), vale = !a.so || a.so.includes(fmt.id);
      cx.hidden = !vale; cx.style.display = vale ? '' : 'none'; if (!vale) $('input', cx).checked = false;
    });
    const ad = site ? ADICIONAIS.filter((a) => $(`[data-ad="${a.id}"] input`).checked) : [];
    const soma = ad.reduce((s, a) => s + a.preco, 0), total = fmt.min == null ? fmt : { min: fmt.min + soma };
    $('#opc-mensal').hidden = $('#opc-ad').hidden = $('#n-sempre').hidden = !site;
    // As outras telas do exemplo só baixam quando o formato é aberto
    $$('[data-src], [data-srcset]', $(`#f-${fmt.id}`).parentElement).forEach((x) => { for (const k of ['srcset', 'src']) if (x.dataset[k]) { x[k] = x.dataset[k]; x.removeAttribute(`data-${k}`); } });
    $('#n-nome').textContent = fmt.nome; $('#n-valor').innerHTML = fmt.min == null ? 'Valor a combinar' : `<small>A partir de</small> ${reais(total.min).replace(' ', '&nbsp;')}`; $('#n-prazo').textContent = fmt.prazo;
    $('#n-lin-mensal').hidden = !site; $('#n-mensal').textContent = men.preco ? `${reais(men.preco)}, plano ${men.nome}` : 'sem mensalidade';
    $('#n-lin-ad').hidden = !ad.length; $('#n-ad').textContent = ad.map((a) => a.nome).join(', ');
    const l = fmt.min == null ? ['Olá, equipe da AS Pixel! Quero conversar sobre um sistema sob medida para a minha empresa.'] : ['Olá, equipe da AS Pixel! Montei este orçamento no site:', `Formato: ${fmt.nome} (${inicial(fmt)})`];
    if (ad.length) l.push(`Junto: ${ad.map((a) => a.nome).join(', ')}`);
    if (ad.length && fmt.min != null) l.push(`Total: ${inicial(total)}`);
    if (site) l.push(`Depois de pronto: ${men.preco ? `plano ${men.nome}, ${reais(men.preco)} por mês` : 'sem mensalidade'}`);
    const nome = $('#n-empresa').value.trim(); if (nome) l.push(`Empresa: ${nome}`);
    $('#n-zap').href = zap(l.join('\n'));
  };
  f.addEventListener('input', ler); f.addEventListener('submit', (e) => e.preventDefault()); ler();
}

function analise() {
  const f = $('#form-analise');
  const ler = () => {
    const n = $('#a-nome').value.trim(), c = $('#a-cidade').value.trim();
    $('#a-zap').href = zap(`Olá, equipe da AS Pixel! Quero a análise grátis da minha empresa no Google.${n ? `\nEmpresa: ${n}` : ''}${c ? `\nCidade: ${c}` : ''}`);
  };
  f.addEventListener('input', ler); f.addEventListener('submit', (e) => { e.preventDefault(); $('#a-zap').click(); }); ler();
}

/* ---------- Ramos ---------- */
const figuraInicial = 'cachorro';
let aoTrocar = (nome) => { $('#figura').src = `./cena/${nome}.webp`; };
function ramos() {
  $$('input[name="ramo"]').forEach((i) => i.addEventListener('change', () => { ramoEscolhido = i.value; mensagens(); aoTrocar(i.value, true); }));
}

/* ---------- O que muda com a rolagem fora da abertura ---------- */
const obras = $$('[data-obra]').map((el) => ({ el, trocas: $$('.tela', el).map((t) => $$('[data-troca]', t)) }));
const topo = $('#topo'), cena = $('.cena');
function rolagem() {
  const vh = innerHeight, viva = raiz.classList.contains('viva');
  const fimCena = cena.getBoundingClientRect().bottom;
  topo.classList.toggle('solto', viva ? fimCena < 60 : scrollY > 40);
  if (!viva) return;
  for (const o of obras) {
    const r = o.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
    const preso = r.height > vh * 1.5, p = preso ? limitar(-r.top / (r.height - vh)) : limitar((vh * 0.55 - r.top) / (r.height * 0.75));
    o.trocas.forEach((t) => t.forEach((img, i) => { img.style.opacity = limitar((p - (0.24 + i * 0.36)) / 0.12); }));
  }
}

mensagens(); orcamento(); analise(); ramos();
let marcado = false;
const pedir = () => { if (!marcado) { marcado = true; requestAnimationFrame(() => { marcado = false; rolagem(); }); } };
addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir, { passive: true }); rolagem();

if (raiz.classList.contains('viva')) {
  const parar = () => { raiz.classList.remove('viva'); rolagem(); };
  import('./cena/etapas.js').then(({ etapas }) => {
    const marcar = (sec) => { const li = $$('.etapa', sec); let e = -1; return (k) => { if (k !== e) { e = k; li.forEach((x, i) => { x.classList.toggle('na-vez', i === k); x.classList.toggle('ja-foi', i < k); }); } }; };
    const pg = $('#pagamento'), vezPg = marcar(pg), nt = $('#analise'), vezNt = marcar(nt), soma = NOTA.map((_, i) => NOTA.slice(0, i + 1).reduce((s, x) => s + x.pontos, 0));
    const c = etapas(pg, { familia: 'pagar:azul', n: 3, giro: -0.4, cores: Array(4).fill('#8FB4FF'), dia: [1, 1, 1, 1], parar, mudar(p, e) { vezPg(e); $('#metades').style.setProperty('--p', limitar(p - 2).toFixed(3)); } });
    $$('input[name="cor"]').forEach((i) => i.addEventListener('change', () => c.variar(`pagar:${i.value}`)));
    etapas(nt, { familia: 'vitrine', n: 5, giro: -0.5, cores: ['#14151C', '#191B2A', '#232748', '#2F3A73', '#F2A03A', '#FFC533'], dia: [0, 0.03, 0.1, 0.3, 0.9, 1], parar, mudar(p, e) {
      vezNt(e); const i = Math.min(4, Math.floor(p)), v = Math.round(soma[i] + (soma[i + 1] - soma[i]) * (p - i));
      $('#nota-valor').textContent = v; $('#nota-legenda').textContent = v === 94 ? 'de 100 é onde esta loja pode chegar' : 'de 100'; $('#regua').style.transform = `scaleX(${v / 100})`; nt.classList.toggle('clara', p > 3.45);
    } });
  }).catch(parar);
  import('./cena/cena.js').then(({ iniciar }) => { const c = iniciar({ inicial: figuraInicial, ramos: RAMOS.map((r) => r.figura), parar }); if (c) aoTrocar = c.trocar; else parar(); }).catch(parar);
}
