# AS Pixel — Site Institucional

Site oficial da **AS Pixel** — estúdio de criação de sites modernos, lojas virtuais com checkouts variados e presença local no Google Perfil da Empresa.

## Acesso online (GitHub Pages)

Após cada push na branch `main`, o workflow `.github/workflows/deploy.yml` publica automaticamente em:

- **URL:** https://aspixel.com.br/

## Estrutura do projeto

- `index.html` — estrutura da página: abertura em quatro passos, trabalhos, preços com orçamento, caminho do projeto, análise grátis, dúvidas e rodapé
- `src/content.js` — arquivo central de dados (contato, ramos, trabalhos, formatos, mensalidades, adicionais e dúvidas)
- `src/paginas.js` e `vite.config.js` — transformam o `content.js` em HTML durante o build
- `src/styles.css` — sistema visual dos cubos (laranja `#FF4D00`, grafite `#14151C`, papel `#F3F0EA`, céu `#8FB4FF`)
- `src/main.js` — mensagens do WhatsApp, orçamento, análise e o que muda com a rolagem
- `src/cena/` — a abertura em cubos: `modelos.js` (objetos), `motor.js` (desenho em WebGL2) e `cena.js` (rolagem)
- `scripts/imagens.mjs` — gera as imagens paradas de `public/cena/` e o cartão do link `public/brand/og-2027.jpg`
- `scripts/scrollshot.mjs` — validação visual em 1440px e 390px (`node scripts/scrollshot.mjs dist`)
- `public/demos/` — demos navegáveis (Express, Loja e Catálogo WhatsApp)
- `public/portfolio/` — case Seibel Engenharia
- `public/previas/` — prévias navegáveis temporárias (`noindex`)
- `public/trabalhos/` — capturas usadas na página inicial
- `public/previews/` — capturas da página antiga, sem uso hoje
- `public/brand/` — arquivos vetoriais SVG da identidade visual AS Pixel

## Como editar contato e conteúdos

Abra `src/content.js` e atualize o bloco `BRAND` (valores atuais):

```js
export const BRAND = {
  whatsappNumber: '5527999197322', // 55 + DDD + número (apenas dígitos)
  whatsappDisplay: '(27) 99919-7322',
  email: 'contato@aspixel.com.br',
};
```

## Desenvolvimento local

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```
