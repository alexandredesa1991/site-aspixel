// Monta o HTML das partes que vêm do conteúdo. Roda na hora de gerar o site: a página chega pronta, mesmo sem JavaScript.
import { ADICIONAIS, BRAND, CAMINHO, DUVIDAS, FORMATOS, MENSAIS, NOTA, PASSOS, RAMOS, TRABALHOS } from './content.js';

export const reais = (v) => `R$ ${v.toLocaleString('pt-BR')}`;
export const inicial = (f) => (f.min == null ? 'a combinar' : `a partir de ${reais(f.min)}`);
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

const formatos = () => FORMATOS.map((f) => `
  <div class="formato">
    <input type="radio" name="formato" id="f-${f.id}" value="${f.id}"${f.id === 'profissional' ? ' checked' : ''} />
    <label for="f-${f.id}"><span class="formato__nome">${f.nome}</span><span class="formato__preco">${inicial(f)}</span><img class="formato__mini" src="./exemplos/capas/${f.exemplo.pasta}-0.webp" width="1200" height="750" alt="" loading="lazy" decoding="async" /><span class="formato__resumo">${f.resumo}</span></label>
    <div class="formato__mais"><div>
      <a class="exemplo" href="./exemplos/${f.exemplo.pasta}/" target="_blank">
        <span class="exemplo__telas">${[0, 1, 2].map((i) => `<picture><source media="(max-width: 700px)" ${i ? 'data-' : ''}srcset="./exemplos/capas/${f.exemplo.pasta}-m${i}.webp" /><img ${i ? 'data-' : ''}src="./exemplos/capas/${f.exemplo.pasta}-${i}.webp" width="1200" height="750" alt="" loading="lazy" decoding="async" /></picture>`).join('')}</span>
        <span class="exemplo__texto"><strong>${f.exemplo.nome}</strong><span>${f.exemplo.texto}</span><b>Abrir o exemplo</b></span>
      </a>
      <ul>${f.itens.map((i) => `<li>${i}</li>`).join('')}</ul>${f.sobe ? `
      <p class="formato__sobe">${f.sobe}</p>` : ''}
    </div></div>
  </div>`).join('');

const mensais = () => MENSAIS.map((m) => `<label class="opcao"><input type="radio" name="mensal" value="${m.id}"${m.id === 'nenhum' ? ' checked' : ''} /><span><b>${m.nome}</b>${m.preco ? `<i>${reais(m.preco)} por mês</i>` : ''}<small>${m.resumo}</small></span></label>`).join('');
const adicionais = () => ADICIONAIS.map((a) => `<label class="opcao" data-ad="${a.id}"><input type="checkbox" name="ad" value="${a.id}" /><span><b>${a.nome}</b><i>${a.inicial ? 'a partir de' : 'mais'} ${reais(a.preco)}</i></span></label>`).join('');

const cores = `<fieldset class="cores"><legend class="so-leitor">Cor do site de exemplo</legend>${[['azul', 'Azul'], ['verde', 'Verde'], ['vinho', 'Vinho']].map(([v, n], i) => `<label class="cor cor--${v}"><input type="radio" name="cor" value="${v}"${i ? '' : ' checked'} /><span>${n}</span></label>`).join('')}</fieldset>`;
const caminho = () => CAMINHO.map((c) => `<li class="etapa"><h3>${c.titulo} <small>${c.tempo}</small></h3><p>${c.texto}</p>${c.cores ? cores : ''}</li>`).join('');
const nota = () => NOTA.map((c, i) => `<li class="etapa"><h3>${c.titulo}${i ? ` <small>+${c.pontos}</small>` : ''}</h3><p>${c.texto}</p></li>`).join('');
const duvidas = () => DUVIDAS.map((d) => `<details><summary>${d.q}</summary><p>${d.a}</p></details>`).join('');

const PARTES = { ramos, passos, trabalhos, formatos, mensais, adicionais, caminho, nota, duvidas };
export function preencher(html) {
  return html
    .replace(/<!--=(\w+)-->/g, (_, n) => PARTES[n]())
    .replaceAll('%ZAP%', zap('Olá, equipe da AS Pixel! Vim pelo site e quero conversar sobre um site para a minha empresa.'))
    .replaceAll('%ZAP_BIO%', zap('Olá, equipe da AS Pixel! Vim pelo Instagram e quero conversar sobre um site para a minha empresa.'))
    .replaceAll('%ZAP_ANALISE%', zap('Olá, equipe da AS Pixel! Vim pelo Instagram e quero a análise grátis da minha empresa no Google.\nEmpresa: \nCidade: '))
    .replaceAll('%FONE%', BRAND.whatsappDisplay)
    .replaceAll('%EMAIL%', BRAND.email)
    .replaceAll('%INSTA%', BRAND.instagram);
}
