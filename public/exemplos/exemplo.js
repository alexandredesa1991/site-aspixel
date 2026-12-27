// Faixa e janela comuns a todos os exemplos: deixam claro que a empresa é inventada e que nada é enviado.
const ZAP = '5527999197322', FMT = document.documentElement.dataset.formato, NOME = document.documentElement.dataset.nome;
const css = `.ex-faixa{position:relative;z-index:50;display:flex;justify-content:center;align-items:center;gap:4px 18px;flex-wrap:wrap;background:#14151C;color:#F3F0EA;font:500 15px/1.35 system-ui,sans-serif;padding:7px 16px;text-align:center}.ex-faixa a{color:#FF8A52;font-weight:650;padding:5px 0;text-underline-offset:4px}.ex-faixa i{font-style:normal}.ex-faixa b{display:none;font-weight:inherit}@media(max-width:700px){.ex-faixa i{display:none}.ex-faixa b{display:inline}.ex-faixa{gap:4px 12px;flex-wrap:nowrap;white-space:nowrap}}
.ex-jan{border:0;padding:0;background:none;max-width:min(440px,calc(100vw - 32px));width:100%;color:#14151C;font:400 17px/1.45 system-ui,sans-serif}.ex-jan::backdrop{background:rgb(10 11 16/.72)}.ex-jan>div{background:#F3F0EA;padding:26px 24px 22px}.ex-jan h2{font:700 21px/1.25 system-ui,sans-serif;margin:0 0 6px;letter-spacing:0;color:inherit}.ex-jan p{margin:0 0 14px}
.ex-bal{background:#D4F7C5;padding:13px 15px;margin:0 0 18px 26px;white-space:pre-line;border-radius:12px 12px 2px 12px;overflow-wrap:anywhere}.ex-jan nav{display:grid;gap:8px}.ex-jan nav>*{min-height:50px;display:grid;place-items:center;font:650 17px/1.2 system-ui,sans-serif;border:0;cursor:pointer;text-decoration:none;text-align:center;padding:8px 14px}.ex-jan a{background:#FF4D00;color:#14151C}.ex-jan button{background:#14151C;color:#fff}.ex-jan :focus-visible{outline:3px solid #14151C;outline-offset:3px}`;
document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
document.querySelector('.ex-faixa').innerHTML = `<span>Exemplo da AS Pixel. <i>${NOME} é uma empresa inventada.</i><b>Empresa inventada.</b></span><a href="/#precos">Voltar<i> aos preços</i></a>`;
const jan = document.createElement('dialog'); jan.className = 'ex-jan'; jan.setAttribute('aria-labelledby', 'ex-t');
jan.innerHTML = `<div><h2 id="ex-t"></h2><p></p><div class="ex-bal"></div><nav><a target="_blank" rel="noopener noreferrer" href="https://wa.me/${ZAP}?text=${encodeURIComponent(`Olá, equipe da AS Pixel! Vi o exemplo ${NOME} e quero conversar sobre: ${FMT}.`)}">Quero um assim para mim</a><button type="button">Voltar ao exemplo</button></nav></div>`;
document.body.append(jan);
jan.querySelector('button').addEventListener('click', () => jan.close());
jan.addEventListener('click', (e) => { if (e.target === jan) jan.close(); });
export function mensagem(texto, titulo = 'A mensagem sai assim', nota = 'No site de verdade, este botão abre o WhatsApp da empresa com o texto pronto.') {
  jan.querySelector('h2').textContent = titulo; jan.querySelector('p').textContent = nota; const b = jan.querySelector('.ex-bal'); b.textContent = texto ?? ''; b.style.display = texto ? '' : 'none'; jan.showModal();
}
export const viva = 'WebGL2RenderingContext' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches;
