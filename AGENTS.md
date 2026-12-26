# site-aspixel — Regras Locais do Repositório

> Regras globais da marca, preços e equipe vêm do plugin `aspixel`. Aqui ficam apenas restrições específicas deste repositório.

- **Papel:** Site institucional oficial da AS Pixel (`https://aspixel.com.br` via GitHub Pages + `public/CNAME`).
- **Stack:** Vite 6 + HTML5/CSS3/ES Modules, sem dependências na página (a abertura usa WebGL2 escrito à mão em `src/cena/`). Não adicionar React/Tailwind neste repositório.
- **Fonte única de conteúdo:** Preços, pacotes, ramos, trabalhos, demos, dúvidas e contato (`5527999197322`) ficam em `src/content.js`. `src/paginas.js` transforma isso em HTML e o `vite.config.js` injeta na página durante o build. Títulos das seções ficam no `index.html`. Ao mudar `content.js`, `paginas.js` ou `vite.config.js`, reinicie o `npm run dev`.
- **Sistema visual (desde 26/12/2026):** o quadradinho laranja do logotipo é a matéria de tudo. Objetos de cubo, cantos em degrau (`--degrau`), cor chapada. Tokens em `src/styles.css`: laranja `#FF4D00`, grafite `#14151C`, papel `#F3F0EA`, céu `#8FB4FF`; fontes `Special Gothic Expanded One` (títulos) e `Special Gothic` (texto). Não voltar ao padrão antigo de letrinha monoespaçada, palavra em itálico e três cartões iguais.
- **Abertura:** `src/cena/modelos.js` desenha cada objeto por código (para um ramo novo, criar o modelo em `OFICIOS` e a linha em `RAMOS`), `motor.js` desenha os cubos, `cena.js` liga tudo à rolagem. Sem WebGL ou com movimento reduzido, os quatro passos viram blocos comuns com as imagens de `public/cena/`, geradas por `node scripts/imagens.mjs` com o servidor na porta 5199.
- **Trabalhos:** só cliente que contratou aparece como cliente. Prévia de quem ainda não fechou nunca entra na página inicial. Marcas das demos são apresentadas como inventadas.
- **Validação obrigatória antes de push na `main`:**
  1. Rodar `npm run build` sem erros.
  2. Rodar `node scripts/scrollshot.mjs dist` (ou `/qa-entrega`) garantindo zero erros de console/HTTP, zero imagens quebradas e zero overflow horizontal em `1440px` e `390px`.
- **Demos embutidas:** `public/demos/` espelha as demos navegáveis; as capturas da página inicial ficam em `public/trabalhos/`. Se a demo mudar, refaça a captura.
