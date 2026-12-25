# site-aspixel — Regras Locais do Repositório

> Regras globais da marca, preços e equipe vêm do plugin `aspixel`. Aqui ficam apenas restrições específicas deste repositório.

- **Papel:** Site institucional oficial da AS Pixel (`https://aspixel.com.br` via GitHub Pages + `public/CNAME`).
- **Stack:** Vite 6 + HTML5/CSS3/ES Modules + Lenis (zero frameworks pesados). Não adicionar React/Tailwind neste repositório.
- **Fonte única de conteúdo:** Todo texto, preço, pacote, vitrine e contato (`5527999197322`) fica centralizado em `src/content.js`.
- **Sistema visual:** Manter tokens de `src/styles.css` (paleta **Faísca & Movimento**: `#0B0C10`, `#F3F0EA`, `#FF4D00` e fontes `Space Grotesk`, `Instrument Serif`, `Inter`, `JetBrains Mono`).
- **Validação obrigatória antes de push na `main`:**
  1. Rodar `npm run build` sem erros.
  2. Rodar `node scripts/scrollshot.mjs dist` (ou `/qa-entrega`) garantindo zero erros de console/HTTP, zero imagens quebradas e zero overflow horizontal em `1440px` e `390px`.
- **Demos embutidas:** `public/demos/` espelha as demos navegáveis; alterações de vitrine devem manter links e previews em `public/previews/` íntegros.
