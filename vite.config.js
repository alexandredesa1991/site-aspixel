import { defineConfig } from 'vite';

// O conteúdo entra no HTML já na geração: quem abre sem JavaScript, ou um buscador, vê a página inteira.
export default defineConfig({
  build: { target: 'es2021', assetsInlineLimit: 0, rollupOptions: { input: { inicio: 'index.html', bio: 'bio/index.html' } } },
  plugins: [{
    name: 'conteudo-no-html',
    transformIndexHtml: { order: 'pre', async handler(html, ctx) {
      const { preencher } = ctx.server ? await ctx.server.ssrLoadModule('/src/paginas.js') : await import('./src/paginas.js');
      return preencher(html);
    } },
  }],
});
