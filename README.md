# AS Pixel — Site Institucional

Site oficial da **AS Pixel** — estúdio de criação de sites modernos, lojas virtuais com checkouts variados e presença local no Google Perfil da Empresa.

## Acesso online (GitHub Pages)

Após cada push na branch `main`, o workflow `.github/workflows/deploy.yml` publica automaticamente em:

- **URL:** https://aspixel.com.br/

## Estrutura do projeto

- `index.html` — estrutura semântica da página (Hero, Segmentos, Por que vale a pena + calculadora de retorno, Vitrine de projetos e demos, Processo em 4 passos, Raio-X gratuito, Planos + Google Maps + Sistemas, Simulador de Orçamento, FAQ e Rodapé)
- `src/content.js` — arquivo central de dados (contato, segmentos, vitrine, pacotes, ofertas de Google Maps, mensalidades e FAQ)
- `src/styles.css` — sistema visual "Faísca & Movimento" (`#0B0C10`, `#F3F0EA`, `#FF4D00`)
- `src/main.js` — monta as seções a partir do `content.js`: vitrine com filtros, calculadora de retorno, Raio-X, simulador de orçamento com link para WhatsApp e FAQ
- `src/scroll-engine.js` e `src/scroll-math.js` — rolagem suave (Lenis) e animações de entrada
- `scripts/scrollshot.mjs` — validação visual em 1440px e 390px (`node scripts/scrollshot.mjs dist`)
- `public/demos/` — demos navegáveis (Express, Loja e Catálogo WhatsApp)
- `public/portfolio/` — case Seibel Engenharia
- `public/previas/` — prévias navegáveis temporárias (`noindex`)
- `public/previews/` — capturas usadas na vitrine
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
