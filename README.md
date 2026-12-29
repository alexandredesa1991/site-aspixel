# AS Pixel — Site Institucional

Site oficial da **AS Pixel** — estúdio de criação de sites modernos, lojas virtuais com checkouts variados e presença local no Google Perfil da Empresa.

## Acesso online (GitHub Pages)

Após cada push na branch `main`, o workflow `.github/workflows/deploy.yml` publica automaticamente em:

- **URL:** https://aspixel.com.br/

## Estrutura do projeto

- `index.html` — estrutura da página: abertura em quatro passos, trabalhos, preços com orçamento, caminho do projeto, análise grátis, dúvidas e rodapé
- `bio/index.html`, `src/bio.css` e `src/bio.js` — página do link da bio do Instagram (https://aspixel.com.br/bio), com quatro botões
- `src/content.js` — arquivo central de dados (contato, ramos, trabalhos, formatos, mensalidades, adicionais e dúvidas)
- `src/paginas.js` e `vite.config.js` — transformam o `content.js` em HTML durante o build
- `src/styles.css` — sistema visual dos cubos (laranja `#FF4D00`, grafite `#14151C`, papel `#F3F0EA`, céu `#8FB4FF`)
- `src/main.js` — mensagens do WhatsApp, orçamento, análise e o que muda com a rolagem
- `src/cena/` — as cenas em cubos: `modelos.js` (objetos da abertura), `familias.js` (pagamento e loja do Google, por etapas), `motor.js` (desenho em WebGL2), `cena.js` e `etapas.js` (rolagem), `ajudante.js` (monta as etapas sem travar a página)
- `public/exemplos/` — um exemplo navegável para cada oferta: `chaveiro` (Presença Express), `marcenaria` (Site Profissional), `ceramica` (Loja Virtual), `google` (Só o Google) e `sistema` (Sistema sob medida). `cena3d.js` desenha as peças em 3D e `exemplo.js` traz a faixa e a janela de mensagem
- `scripts/exemplos.mjs` — gera as fotos das peças e as capas de `public/exemplos/capas/`
- `scripts/imagens.mjs` — gera as imagens paradas de `public/cena/` e o cartão do link `public/brand/og-2027.jpg`
- `scripts/scrollshot.mjs` — validação visual em 1440px e 390px (`node scripts/scrollshot.mjs dist`)
- `public/demos/` — demos antigas (Express, Loja e Catálogo WhatsApp), fora da página inicial desde 26/12/2026; os endereços continuam no ar
- `public/portfolio/` — case Seibel Engenharia
- `public/previas/` — prévias navegáveis temporárias (`noindex`), uma pasta por empresa. Só a página fica aqui: proposta, análise, mensagens e dados de contato internos ficam no repositório privado. Nunca são ligadas à página inicial
- `public/trabalhos/` — capturas usadas na página inicial
- `public/previews/` — capturas da página antiga, sem uso hoje
- `public/contatos/` e `public/passos/` — páginas internas, criptografadas e geradas pelo repositório privado. Não editar à mão nem criar link para elas
- `public/brand/` — arquivos vetoriais SVG da identidade visual AS Pixel

## Como editar contato e conteúdos

Abra `src/content.js` e atualize o bloco `BRAND` (valores atuais):

```js
export const BRAND = {
  whatsappNumber: '5527992443205', // 55 + DDD + número (apenas dígitos)
  whatsappDisplay: '(27) 99244-3205',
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
