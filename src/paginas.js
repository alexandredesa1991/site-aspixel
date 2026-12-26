// Monta o HTML das partes que vêm do conteúdo. Roda na hora de gerar o site: a página chega pronta, mesmo sem JavaScript.
import { ADICIONAIS, BRAND, CAMINHO, DEMOS, DUVIDAS, FORMATOS, MENSAIS, PASSOS, RAMOS, TRABALHOS } from './content.js';

export const reais = (v) => `R$ ${v.toLocaleString('pt-BR')}`;
export const faixa = (f) => (f.min == null ? 'a combinar' : `${reais(f.min)} a ${reais(f.max)}`);
export const zap = (t) => `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(t)}`;
const fora = (u) => (/^https?:/.test(u) ? ' target="_blank" rel="noopener noreferrer"' : ' target="_blank"');

const ramos = () => RAMOS.map((r, i) => `<label class="ramo"><input type="radio" name="ramo" value="${r.figura}"${i ? '' : ' checked'} /><span>${r.nome}</span></label>`).join('');

const passos = () => PASSOS.map((p) => `
  <section class="passo tom-${p.tom}" data-passo="${p.id}" aria-labelledby="t-${p.id}">
    <div class="passo__texto"><h2 id="t-${p.id}">${p.titulo}</h2><p>${p.texto}</p></div>
    <div class="passo__alvo" data-alvo><img src="./cena/${p.imagem}.webp" width="1000" height="1000" alt="" loading="lazy" /></div>
  </section>`).join('');

const trabalhos = () => TRABALHOS.map((t) => `
  <article class="obra obra--${t.id}" data-obra>
    <div class="obra__palco">
      <div class="obra__texto">
        <h3>${t.nome}</h3>
        <p class="obra__quem">${t.quem}</p>
        <p>${t.texto}</p>
        <a class="bt bt--claro" href="${t.url}"${fora(t.url)}>Abrir ${t.endereco}</a>
      </div>
      <div class="obra__telas">
        <div class="tela tela--grande">${[0, 1, 2].map((i) => `<img src="./trabalhos/${t.id}-g${i}.webp" width="1440" height="900" alt="${t.alt[i]}" loading="lazy" decoding="async"${i ? ' data-troca' : ''} />`).join('')}</div>
        <div class="tela tela--cel" aria-hidden="true">${[0, 1, 2].map((i) => `<img src="./trabalhos/${t.id}-c${i}.webp" width="440" height="952" alt="" loading="lazy" decoding="async"${i ? ' data-troca' : ''} />`).join('')}</div>
      </div>
    </div>
  </article>`).join('');

const demos = () => DEMOS.map((d) => `
  <li><a class="demo" href="${d.url}" target="_blank">
    <span class="demo__tela"><img src="./trabalhos/${d.id}.webp" width="780" height="1360" alt="" loading="lazy" decoding="async" /></span>
    <span class="demo__tipo">${d.tipo}</span><strong>${d.nome}</strong><span class="demo__texto">${d.texto}</span>
  </a></li>`).join('');

const formatos = () => FORMATOS.map((f) => `
  <div class="formato">
    <input type="radio" name="formato" id="f-${f.id}" value="${f.id}"${f.id === 'profissional' ? ' checked' : ''} />
    <label for="f-${f.id}"><span class="formato__nome">${f.nome}</span><span class="formato__preco">${faixa(f)}</span><span class="formato__resumo">${f.resumo}</span></label>
    <div class="formato__mais"><div>
      <ul>${f.itens.map((i) => `<li>${i}</li>`).join('')}</ul>
      ${f.ver ? `<a href="${f.ver.url}"${fora(f.ver.url)}>${f.ver.texto}</a>` : ''}
    </div></div>
  </div>`).join('');

const mensais = () => MENSAIS.map((m) => `<label class="opcao"><input type="radio" name="mensal" value="${m.id}"${m.id === 'nenhum' ? ' checked' : ''} /><span><b>${m.nome}</b>${m.preco ? `<i>${reais(m.preco)} por mês</i>` : ''}<small>${m.resumo}</small></span></label>`).join('');
const adicionais = () => ADICIONAIS.map((a) => `<label class="opcao" data-ad="${a.id}"><input type="checkbox" name="ad" value="${a.id}" /><span><b>${a.nome}</b><i>mais ${reais(a.preco)}</i></span></label>`).join('');

const caminho = () => CAMINHO.map((c) => `<li class="etapa${c.paga ? ' etapa--paga' : ''}"><h3>${c.titulo}</h3><p class="etapa__tempo">${c.tempo}</p><p>${c.texto}</p>${c.paga ? `<p class="etapa__paga">${c.paga}</p>` : ''}</li>`).join('');
const pontos = () => Array.from({ length: 100 }, (_, i) => `<i${i < 44 ? ' class="tem"' : i < 94 ? ' class="pode"' : ''} style="--i:${i}"></i>`).join('');
const duvidas = () => DUVIDAS.map((d) => `<details><summary>${d.q}</summary><p>${d.a}</p></details>`).join('');

const PARTES = { ramos, passos, trabalhos, demos, formatos, mensais, adicionais, caminho, pontos, duvidas };
export function preencher(html) {
  return html
    .replace(/<!--=(\w+)-->/g, (_, n) => PARTES[n]())
    .replaceAll('%ZAP%', zap('Olá, equipe da AS Pixel! Vim pelo site e quero conversar sobre um site para a minha empresa.'))
    .replaceAll('%FONE%', BRAND.whatsappDisplay)
    .replaceAll('%EMAIL%', BRAND.email)
    .replaceAll('%INSTA%', BRAND.instagram);
}
