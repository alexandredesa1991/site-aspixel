// Conteúdo central da AS Pixel — edite este arquivo para trocar WhatsApp, textos, pacotes ou projetos.

export const BRAND = {
  name: 'AS Pixel',
  domain: 'aspixel.com.br',
  instagram: '@aspixel',
  // PLACEHOLDER: substitua pelo seu número real de WhatsApp Business (apenas dígitos, com 55 + DDD)
  whatsappNumber: '5511999999999',
  whatsappDisplay: '(11) 99999-9999',
  email: 'contato@aspixel.com.br',
  cityLabel: 'Brasil · Atendimento 100% Online',
};

export const COMPARISON = {
  without: {
    tag: 'HOJE · SÓ INSTAGRAM OU WHATSAPP',
    title: 'Como a maioria perde vendas sem perceber',
    points: [
      'Quem busca seu serviço no Google encontra o concorrente primeiro.',
      'Cliente desiste de perguntar preço no direct e fecha com quem mostra tudo claro.',
      'Perfil sem site parece improvisado e dificulta cobrar o valor justo pelo seu trabalho.',
      'Você depende do algoritmo entregar seus posts — ou paga taxas altas em aplicativos.',
      'As vendas travam sempre que você não consegue responder cada mensagem na hora.',
    ],
  },
  withAsPixel: {
    tag: 'COM A ESTRUTURA AS PIXEL',
    title: 'O que muda quando você tem casa própria na internet',
    points: [
      'Encontrado na hora certa: seu negócio aparece no Google e no Google Maps para quem já quer comprar.',
      'Atende e vende 24h por dia: serviços, cardápio, catálogo ou checkout (Pix, cartão ou WhatsApp) sempre abertos.',
      'Autoridade imediata: visual de empresa grande que passa confiança antes mesmo do primeiro contato.',
      'Mais margem no bolso: canal próprio no seu domínio .com.br, sem comissão de aplicativo por venda.',
      'Cliente chega pronto: quem clica no seu WhatsApp vindo do site já sabe o que você faz e como fechar.',
    ],
  },
};

export const VALUE_BENEFITS = [
  {
    num: '01 · RETORNO RÁPIDO',
    title: 'Se paga nos primeiros clientes',
    body: 'Em vez de gastar todo mês com agência cara, você faz um investimento único acessível (a partir de R$ 690) que continua trazendo orçamentos o ano inteiro.',
  },
  {
    num: '02 · FEITO PARA O 4G',
    title: 'Abre rápido na tela do celular',
    body: 'A maior parte das buscas locais acontece no celular. Criamos páginas leves que carregam em segundos com o botão do WhatsApp sempre ao alcance do polegar.',
  },
  {
    num: '03 · MENOS CURIOSO',
    title: 'Filtra e qualifica quem chama',
    body: 'Endereço, horários, serviços e diferenciais explicados com clareza — você para de perder tempo respondendo as mesmas perguntas básicas todo dia.',
  },
  {
    num: '04 · GOOGLE MAPS',
    title: 'Visibilidade no seu bairro e cidade',
    body: 'Google Perfil da Empresa otimizado e conectado ao site para transformar pesquisas locais em rotas no mapa, ligações e mensagens reais.',
  },
  {
    num: '05 · SEM BUROCRACIA',
    title: 'No ar em poucos dias',
    body: 'Briefing direto de 10 minutos e entrega média de 3 a 7 dias. Você continua tocando seu negócio enquanto a gente coloca tudo no ar.',
  },
  {
    num: '06 · TERRA PRÓPRIA',
    title: 'Sem prisão nem letra miúda',
    body: 'O domínio fica no seu nome, a mensalidade de suporte é 100% opcional e você só paga os 50% finais depois de aprovar o site pronto.',
  },
];


export const PACKAGES = [
  {
    id: 'express',
    code: '01',
    name: 'Presença Express',
    subtitle: 'Landing page, cardápio ou catálogo rápido',
    priceMin: 690,
    priceMax: 990,
    priceLabel: 'R$ 690 – R$ 990',
    delivery: '3 a 5 dias',
    featured: false,
    idealFor: 'Autônomos, restaurantes, delivery e prestadores de serviço',
    features: [
      'Página única focada em conversão no celular',
      'Botão flutuante e CTAs diretos para o WhatsApp',
      'Mapa de localização, horários e redes integradas',
      'Velocidade otimizada e SEO local básico',
      'Até 2 rodadas de ajustes antes de publicar',
    ],
  },
  {
    id: 'profissional',
    code: '02',
    name: 'Site Profissional Local',
    subtitle: 'Site institucional completo + Google Maps',
    priceMin: 1290,
    priceMax: 1790,
    priceLabel: 'R$ 1.290 – R$ 1.790',
    delivery: '5 a 7 dias',
    featured: true,
    idealFor: 'Clínicas, escritórios, oficinas e comércios consolidados',
    features: [
      'Até 5 seções ou páginas completas sob medida',
      'Configuração e otimização do Google Perfil da Empresa',
      'Formulário inteligente + botão de WhatsApp',
      'Galeria de serviços/portfólio e link na bio próprio',
      'Código moderno ultrarrápido com certificado SSL',
    ],
  },
  {
    id: 'ecommerce',
    code: '03',
    name: 'Loja Virtual / E-commerce',
    subtitle: 'Venda online com checkouts variados',
    priceMin: 2190,
    priceMax: 2990,
    priceLabel: 'R$ 2.190 – R$ 2.990',
    delivery: '7 a 12 dias',
    featured: false,
    idealFor: 'Lojas locais, moda, presentes, alimentação e encomendas',
    features: [
      'Nuvemshop, Shopify ou loja leve em código próprio',
      'Checkouts variados: Pix, Mercado Pago, Stripe, Asaas, Yampi ou WhatsApp',
      'Cadastro inicial de até 25 produtos e categorias',
      'Cálculo de frete/retirada local e painel simples',
      'Treinamento rápido em vídeo para gerenciar pedidos',
    ],
  },
];

export const MONTHLY_PLANS = [
  {
    id: 'none',
    name: 'Apenas a criação',
    price: 0,
    priceLabel: 'Sem mensalidade',
    summary: 'Entregamos o projeto pronto na sua conta de domínio e hospedagem.',
  },
  {
    id: 'essencial',
    name: 'Plano Essencial',
    price: 79,
    priceLabel: 'R$ 79/mês',
    summary: 'Hospedagem ultrarrápida, SSL, monitoramento, backup e 1 pequena atualização por mês.',
  },
  {
    id: 'crescimento',
    name: 'Plano Crescimento',
    price: 129,
    priceLabel: 'R$ 129/mês',
    summary: 'Tudo do Essencial + até 3 atualizações/mês, manutenção no Google Maps e relatório de cliques.',
  },
];

export const EXTRAS = [
  { id: 'gmb', name: 'Otimização Google Perfil da Empresa', price: 290 },
  { id: 'email', name: 'E-mail profissional (@suaempresa.com.br)', price: 150 },
  { id: 'agenda', name: 'Integração de agendamento online', price: 250 },
];

export const CHECKOUT_PARTNERS = [
  'Pix Instantâneo',
  'Mercado Pago',
  'Stripe',
  'Asaas',
  'Yampi',
  'Nuvemshop',
  'Shopify',
  'Carrinho WhatsApp',
];

export const FAQ_ITEMS = [
  {
    q: 'Como funciona o pagamento do projeto?',
    a: 'Trabalhamos de forma simples e transparente: 50% na aprovação do briefing para iniciarmos a criação e 50% somente quando o site estiver aprovado e pronto para publicar no seu domínio. Também parcelamos no cartão.',
  },
  {
    q: 'A mensalidade de R$ 79 ou R$ 129 é obrigatória?',
    a: 'Não. Ela é opcional para quem quer zero dor de cabeça com hospedagem, segurança, renovação técnica e atualizações mensais de preços, fotos ou banners. Se preferir, entregamos os arquivos ou publicamos direto na sua conta.',
  },
  {
    q: 'Como funciona o domínio .com.br?',
    a: 'O registro oficial de um domínio .com.br custa R$ 40 por ano no Registro.br. Nós ajudamos você a escolher, registrar em seu nome e configurar tudo com segurança e certificado SSL (cadeado verde).',
  },
  {
    q: 'Quais meios de pagamento minha loja virtual pode aceitar?',
    a: 'Configuramos o checkout que fizer mais sentido para sua margem e operação: Pix, cartão via Mercado Pago, Stripe, Asaas ou Yampi, lojas completas em Nuvemshop/Shopify, ou catálogo leve com pedido fechado direto no WhatsApp.',
  },
  {
    q: 'Em quanto tempo meu site vai para o ar?',
    a: 'Após o envio das informações básicas no nosso briefing rápido (10 minutos), uma Presença Express fica pronta em 3 a 5 dias, um Site Profissional em 5 a 7 dias e uma Loja Virtual em 7 a 12 dias.',
  },
  {
    q: 'Posso pedir alterações depois de ver a primeira versão?',
    a: 'Sim! Todo projeto inclui até 2 rodadas completas de ajustes antes da publicação oficial para garantir que textos, fotos e detalhes fiquem exatamente com a cara do seu negócio.',
  },
];
