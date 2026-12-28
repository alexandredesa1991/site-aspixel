// Conteúdo central da AS Pixel. Mude textos, preços e contato só aqui: a página é montada a partir deste arquivo.

export const BRAND = {
  name: 'AS Pixel',
  instagram: 'aspixeldigital',
  whatsappNumber: '5527992443205',
  whatsappDisplay: '(27) 99244-3205',
  email: 'contato@aspixel.com.br',
};

// Ramos da abertura. "figura" é o objeto de cubos em src/cena/modelos.js; "tenho" entra na mensagem do WhatsApp.
export const RAMOS = [
  { figura: 'cachorro', nome: 'Pet shop', tenho: 'um pet shop' },
  { figura: 'dente', nome: 'Consultório', tenho: 'um consultório' },
  { figura: 'hamburguer', nome: 'Lanchonete', tenho: 'uma lanchonete' },
  { figura: 'carro', nome: 'Oficina', tenho: 'uma oficina' },
  { figura: 'camiseta', nome: 'Loja', tenho: 'uma loja' },
  { figura: 'casa', nome: 'Construção', tenho: 'uma empresa de construção' },
];

export const PASSOS = [
  {
    id: 'site', tom: 'grafite', imagem: 'celular', titulo: 'Ele vira um site.',
    texto: 'Com as suas fotos, os seus preços e o seu jeito de falar. Desenhamos do zero e pensamos primeiro em quem abre pelo celular.',
  },
  {
    id: 'mapa', tom: 'ceu', imagem: 'mapa', titulo: 'Entra no mapa da cidade.',
    texto: 'Arrumamos a sua empresa no Google: endereço, horário, fotos, serviços e o botão que leva para o site novo.',
  },
  {
    id: 'conversa', tom: 'papel', imagem: 'conversa', titulo: 'E a conversa começa.',
    texto: 'A pessoa toca no botão e chama no seu WhatsApp, já dizendo o que procura.',
  },
];

export const TRABALHOS = [
  {
    id: 'nutrilizi', nome: 'Nutrilizi', quem: 'Dra. Eliziani Andrade, nutricionista em Nova Venécia',
    url: 'https://nutrilizi.com.br/', endereco: 'nutrilizi.com.br',
    texto: 'O retrato dela abre a página. Mais abaixo, uma linha se desenha e mostra os quatro passos da consulta.',
    alt: ['Abertura do site Nutrilizi, com o retrato da nutricionista', 'Trecho escuro do site com quatro retratos', 'Linha que mostra os quatro passos da consulta'],
  },
  {
    id: 'seibel', nome: 'Seibel Engenharia', quem: 'Eduardo Seibel, engenheiro civil em Nova Venécia',
    url: 'https://seibelengenharia.com.br/', endereco: 'seibelengenharia.com.br',
    texto: 'Uma casa sai do desenho técnico e fica pronta, com as luzes acesas, enquanto a pessoa rola a tela.',
    alt: ['Abertura do site Seibel Engenharia', 'Casa em linhas de desenho técnico', 'A mesma casa pronta, com as luzes acesas'],
  },
];

// "min" é o valor inicial de cada formato. "sobe" diz o que muda o valor.
export const FORMATOS = [
  {
    id: 'express', nome: 'Presença Express', min: 690, prazo: '3 a 5 dias', tipo: 'site',
    resumo: 'Uma página só, para quem precisa sair do improviso.',
    itens: ['Uma página com até 5 partes: apresentação, serviços ou cardápio, avaliações e contato', 'Botão de WhatsApp com a mensagem pronta', 'Mapa, horários e redes sociais'],
    sobe: 'O valor muda conforme a quantidade de partes, de textos para escrever e de fotos para arrumar.',
    exemplo: { pasta: 'chaveiro', nome: 'Um chaveiro de plantão', texto: 'Role a tela, gire a chave e a porta abre.' },
  },
  {
    id: 'profissional', nome: 'Site Profissional', min: 1290, prazo: '5 a 7 dias', tipo: 'site',
    resumo: 'O site completo, com a sua empresa arrumada no Google.',
    itens: ['Até 5 páginas ou partes completas: início, sobre, serviços, galeria e contato', 'Perfil da empresa no Google organizado', 'Formulário para pedir orçamento a qualquer hora', 'Página de links para a bio do Instagram, no seu endereço', 'Medição de visitas e de anúncios, se você quiser'],
    sobe: 'O valor muda conforme o número de páginas, os textos para escrever e as animações.',
    exemplo: { pasta: 'marcenaria', nome: 'Uma marcenaria', texto: 'A pilha de tábuas vira mesa, e o cliente desenha a dele.' },
  },
  {
    id: 'loja', nome: 'Loja Virtual', min: 2190, prazo: '7 a 12 dias', tipo: 'site',
    resumo: 'Sua loja aberta o dia inteiro, com carrinho e pagamento.',
    itens: ['Vitrine, busca, categorias e página de cada produto', 'Até 25 produtos já cadastrados', 'Pix, cartão ou pedido pelo WhatsApp', 'Entrega, frete ou retirada no balcão', 'Painel para você mudar preço e estoque, com vídeo que ensina', 'Perfil da empresa no Google organizado'],
    sobe: 'O valor muda conforme a quantidade de produtos, as formas de entrega e o meio de pagamento.',
    exemplo: { pasta: 'ceramica', nome: 'Um ateliê de cerâmica', texto: 'O barro sobe no torno. Depois, encha a sacola e mude os preços.' },
  },
  {
    id: 'google', nome: 'Só o Google', min: 290, prazo: 'até 48 horas úteis, depois do acesso', tipo: 'avulso',
    resumo: 'Para quem ainda não quer site, mas quer a ficha em ordem.',
    itens: ['Nome, endereço, telefone e horários corrigidos', 'Categorias, descrição e serviços', 'Fotos organizadas', 'Acompanhamento mensal separado, com valor definido depois de uma análise'],
    sobe: 'O valor muda conforme o estado da ficha e a quantidade de serviços e fotos.',
    exemplo: { pasta: 'google', nome: 'A mesma ficha, antes e depois', texto: 'Arraste a divisão e compare.' },
  },
  {
    id: 'sistema', nome: 'Sistema sob medida', min: null, prazo: 'combinado em etapas', tipo: 'conversa',
    resumo: 'Quando planilha e caderno já não dão conta.',
    itens: ['Agenda própria, estoque, encomendas ou cadastro de clientes', 'Acesso com senha para cada pessoa da equipe', 'Preço fechado por etapa, depois de entender a sua rotina'],
    exemplo: { pasta: 'sistema', nome: 'O caderno de uma confeiteira', texto: 'As encomendas saem do papel e viram agenda, compras e caixa.' },
  },
];

export const MENSAIS = [
  { id: 'nenhum', nome: 'Sem mensalidade', preco: 0, resumo: 'Entregamos o site na sua conta.' },
  { id: 'essencial', nome: 'Essencial', preco: 79, resumo: 'Site no ar, cópia de segurança e 1 pequena mudança por mês.' },
  { id: 'crescimento', nome: 'Crescimento', preco: 129, resumo: 'Tudo do Essencial, até 3 mudanças por mês, cuidados básicos no Google e relatório.' },
];

export const ADICIONAIS = [
  { id: 'google', nome: 'Perfil no Google organizado', preco: 290, inicial: true, so: ['express'] },
  { id: 'email', nome: 'E-mail com o nome da empresa', preco: 150 },
  { id: 'agenda', nome: 'Agendamento pelo site', preco: 250 },
];

export const CAMINHO = [
  { titulo: 'Conversa', tempo: '10 minutos', texto: 'Você manda nome, fotos e serviços em um formulário curto.', paga: 'Metade para começar' },
  { titulo: 'Criação', tempo: '3 a 12 dias', texto: 'O prazo depende do formato. Você recebe um link para abrir no seu celular.' },
  { titulo: 'Ajustes', tempo: 'até 2 rodadas', texto: 'Você pede as mudanças de texto, foto e cor. Teste aqui:', cores: true },
  { titulo: 'Aprovado e no ar', tempo: 'no seu endereço', texto: 'O .com.br é registrado no seu nome. O primeiro ano é por nossa conta.', paga: 'Metade só com o site aprovado' },
];

// Nota no Google: cada etapa acende uma parte da loja. Os pontos somam 50, de 44 a 94.
export const NOTA = [
  { pontos: 44, titulo: 'Hoje, a loja está apagada', texto: 'Horário antigo, nenhuma foto e o botão de site vazio. Quem procura passa direto.' },
  { pontos: 10, titulo: 'Endereço e horário certos', texto: 'A pessoa chega no lugar certo, na hora em que você está aberto.' },
  { pontos: 10, titulo: 'Fotos de verdade', texto: 'Fachada, produtos e equipe no lugar da imagem vazia.' },
  { pontos: 10, titulo: 'Serviços descritos', texto: 'O que você faz, na categoria certa e com as palavras do seu cliente.' },
  { pontos: 8, titulo: 'Avaliações respondidas', texto: 'Quem elogiou e quem reclamou recebem resposta.' },
  { pontos: 12, titulo: 'Site ligado à ficha', texto: 'O botão do Google abre a sua página, com tudo no lugar.' },
];

export const DUVIDAS = [
  { q: 'A mensalidade é obrigatória?', a: 'Não. Ela serve para quem prefere deixar com a gente o site no ar, a cópia de segurança e as pequenas mudanças. Sem ela, entregamos tudo na sua conta.' },
  { q: 'O site e o endereço ficam no meu nome?', a: 'Sim. O endereço .com.br é registrado no seu nome, e o site é seu. O primeiro ano do endereço é por nossa conta. Depois, a renovação custa cerca de R$ 40 por ano, paga direto ao Registro.br.' },
  { q: 'Já tenho Instagram. Preciso de site?', a: 'O Instagram continua. O site ajuda quem pesquisa no Google e quer ver serviços, preços, endereço e horário sem procurar entre as publicações.' },
  { q: 'Vocês garantem o primeiro lugar no Google?', a: 'Não, e desconfie de quem garante. Deixamos o site e o perfil completos, corretos e fáceis de entender. A posição depende também da concorrência, da distância e das avaliações.' },
  { q: 'E se eu não gostar da primeira versão?', a: 'Você tem até 2 rodadas de ajustes antes de publicar. A segunda metade só é paga quando você aprovar.' },
  { q: 'Dá para receber por Pix e cartão na loja?', a: 'Sim. Usamos o meio de pagamento que fizer sentido para você, como Mercado Pago, Asaas, Stripe ou Yampi. Também dá para fechar o pedido pelo WhatsApp.' },
  { q: 'Vocês atendem na minha cidade?', a: 'Sim. O atendimento é online, para todo o Brasil.' },
];
