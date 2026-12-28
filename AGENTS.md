# site-aspixel — Regras Locais do Repositório

> Regras globais da marca, preços e equipe vêm do plugin `aspixel`. Aqui ficam apenas restrições específicas deste repositório.

- **Papel:** Site institucional oficial da AS Pixel (`https://aspixel.com.br` via GitHub Pages + `public/CNAME`).
- **Stack:** Vite 6 + HTML5/CSS3/ES Modules, sem dependências na página (a abertura usa WebGL2 escrito à mão em `src/cena/`). Não adicionar React/Tailwind neste repositório.
- **Fonte única de conteúdo:** Preços, pacotes, ramos, trabalhos, demos, dúvidas e contato (`5527992443205`) ficam em `src/content.js`. `src/paginas.js` transforma isso em HTML e o `vite.config.js` injeta na página durante o build. Títulos das seções ficam no `index.html`. Ao mudar `content.js`, `paginas.js` ou `vite.config.js`, reinicie o `npm run dev`.
- **Sistema visual (desde 26/12/2026):** o quadradinho laranja do logotipo é a matéria de tudo. Objetos de cubo, cantos em degrau (`--degrau`), cor chapada. Tokens em `src/styles.css`: laranja `#FF4D00`, grafite `#14151C`, papel `#F3F0EA`, céu `#8FB4FF`; fontes `Special Gothic Expanded One` (títulos) e `Special Gothic` (texto). Não voltar ao padrão antigo de letrinha monoespaçada, palavra em itálico e três cartões iguais.
- **Abertura:** `src/cena/modelos.js` desenha cada objeto por código (para um ramo novo, criar o modelo em `OFICIOS` e a linha em `RAMOS`), `motor.js` desenha os cubos, `cena.js` liga tudo à rolagem. Sem WebGL ou com movimento reduzido, os quatro passos viram blocos comuns com as imagens de `public/cena/`, geradas por `node scripts/imagens.mjs` com o servidor na porta 5199.
- **Trabalhos:** só cliente que contratou aparece como cliente. Prévia de quem ainda não fechou nunca entra na página inicial. Não contar quantos clientes temos (“dois clientes no ar”): mostrar o trabalho e deixar que ele fale.
- **Validação obrigatória antes de push na `main`:**
  1. Rodar `npm run build` sem erros.
  2. Rodar `node scripts/scrollshot.mjs dist` (ou `/qa-entrega`) garantindo zero erros de console/HTTP, zero imagens quebradas e zero overflow horizontal em `1440px` e `390px`.
- **Exemplos por oferta:** cada formato de `FORMATOS` aponta para uma pasta de `public/exemplos/`. A empresa é inventada, a faixa do topo diz isso e nenhum botão envia nada para ela. Se mudar um exemplo, rode `node scripts/exemplos.mjs` (servidor na porta 5199) para refazer fotos e capas. As demos antigas de `public/demos/` não aparecem mais na página inicial.
- **Cenas por etapas:** pagamento e nota do Google ficam em `src/cena/familias.js`. Cada etapa é uma função que pinta o espaço; o cubo que não muda de lugar fica parado. Os pontos da nota ficam em `NOTA`, no `content.js`, e somam de 44 a 94.
- **Preços na página (desde 28/12/2026):** só o valor inicial, com “a partir de”. `content.js` guarda apenas esse valor. Mensalidades e adicionais de preço único continuam com o valor.
- **Link da bio (`bio/index.html`, `src/bio.css`, `src/bio.js`):** quatro botões, cada um com seu objeto de cubos e sua cor. Precisa caber na tela do celular em pé, sem rolar (conferir em 375 x 553). As mensagens do WhatsApp ficam em `src/paginas.js` e dizem “Vim pelo Instagram”. O botão da vez leva o quadradinho do logotipo no canto. Não acrescentar um quinto botão sem tirar outro.
- **Página de passos (`public/passos/`):** uso interno, criptografada, com código de acesso. É gerada por `aspixel-operacao/ferramentas/redes/pagina.mjs`; não editar à mão, não criar link para ela no site nem no `sitemap.xml`.
- **Página de contatos (`public/contatos/`):** uso interno, criptografada, mesmo código de acesso. É gerada por `aspixel-operacao/ferramentas/prospeccao/pagina.mjs`, a partir da agenda e dos kits. Valem as mesmas regras: não editar à mão, não criar link nem incluir no `sitemap.xml`.
- **Localização:** a página diz apenas “atendimento em todo o Brasil”. Não escrever “estúdio de Nova Venécia”.
