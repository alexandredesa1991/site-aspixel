# AS Pixel — Site Institucional

Site oficial da **AS Pixel** — estúdio de criação de sites modernos, lojas virtuais com checkouts variados e presença local no Google Perfil da Empresa.

## Acesso online (GitHub Pages)

Após cada push na branch `main`, o workflow `.github/workflows/deploy.yml` publica automaticamente em:

- **URL:** https://alexandredesa1991.github.io/site-aspixel/

## Estrutura do projeto

- `index.html` — estrutura semântica da página (Hero, Galeria automática com arraste, 4 passos do processo, Planos & Recorrência, Checkouts, Simulador de Orçamento, FAQ e Rodapé)
- `src/content.js` — arquivo central de dados (WhatsApp, textos, projetos demonstrativos, pacotes, mensalidades e FAQ)
- `src/styles.css` — sistema visual "Faísca & Movimento" (`#0B0C10`, `#F3F0EA`, `#FF4D00`)
- `src/main.js` — galeria com rolagem contínua + arraste/toque + setas, relógio de Brasília, simulador de orçamento com link para WhatsApp e FAQ
- `public/media/` — fotos otimizadas dos projetos demonstrativos
- `public/brand/` — arquivos vetoriais SVG da identidade visual AS Pixel

## Como editar seu WhatsApp e conteúdos

Abra `src/content.js` e atualize o bloco `BRAND`:

```js
export const BRAND = {
  whatsappNumber: '5511999999999', // 55 + DDD + número (apenas dígitos)
  whatsappDisplay: '(11) 99999-9999',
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
