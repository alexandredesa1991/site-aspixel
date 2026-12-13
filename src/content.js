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

export const ROUTE_STEPS = [
  {
    index: '01',
    label: 'Google Maps',
    title: 'Encontrado na primeira busca',
    body: 'Seu negócio aparece bem posicionado no Google Perfil da Empresa com horários, fotos, avaliações e link direto.',
    metric: '01 / 04 · Descoberta local',
  },
  {
    index: '02',
    label: 'Site AS Pixel',
    title: 'Abre rápido e passa autoridade',
    body: 'Código moderno e leve que carrega em menos de 1 segundo no 4G, com visual de estúdio pensado primeiro para o celular.',
    metric: '02 / 04 · Primeira impressão',
  },
  {
    index: '03',
    label: 'Vitrine & Checkout',
    title: 'Serviços, cardápio ou loja online',
    body: 'Catálogo claro para escolher sem dúvida — e, para quem vende online, checkouts flexíveis via Pix, cartão ou WhatsApp.',
    metric: '03 / 04 · Decisão sem atrito',
  },
  {
    index: '04',
    label: 'WhatsApp',
    title: 'Cliente pronto no seu celular',
    body: 'Botões estratégicos levam o pedido ou orçamento direto para o seu WhatsApp, trabalhando pelo seu negócio 24 horas por dia.',
    metric: '04 / 04 · Conversão ativa',
  },
];

// Projetos demonstrativos ilustrativos dos formatos que a AS Pixel entrega
export const REEL_PROJECTS = [
  {
    num: '01',
    segment: 'Gastronomia & Delivery',
    title: 'Brasa & Brioche',
    tag: 'Presença Express · 4 dias',
    summary: 'Cardápio digital rápido no celular, mapa interativo e pedido direto no WhatsApp sem taxa de aplicativo.',
    image: './media/restaurante.jpg',
    alt: 'Hambúrguer artesanal servido em pedra escura representando projeto modelo de site para restaurante local.',
    isDemo: true,
  },
  {
    num: '02',
    segment: 'Saúde & Estética',
    title: 'Clínica Lume Odonto',
    tag: 'Site Profissional · 6 dias',
    summary: 'Estrutura de alta confiança, especialidades organizadas, Google Perfil da Empresa otimizado e agenda online.',
    image: './media/clinica.jpg',
    alt: 'Recepção minimalista de clínica odontológica moderna com madeira clara e pedra travertino.',
    isDemo: true,
  },
  {
    num: '03',
    segment: 'Varejo & Moda Local',
    title: 'Casa Linho & Couro',
    tag: 'Loja Virtual · 10 dias',
    summary: 'E-commerce completo com vitrine limpa, cálculo de frete e checkout via Pix, Mercado Pago ou cartão.',
    image: './media/loja.jpg',
    alt: 'Bolsa de couro, tênis minimalista e peça de linho em bloco de pedra representando loja virtual local.',
    isDemo: true,
  },
  {
    num: '04',
    segment: 'Serviços Automotivos',
    title: 'Veloce Estética Auto',
    tag: 'Site + Google Maps · 5 dias',
    summary: 'Galeria de serviços, pacotes de polimento e orçamento em 1 clique direto no WhatsApp da oficina.',
    image: './media/oficina.jpg',
    alt: 'Estúdio automotivo moderno com sedã escuro sob iluminação LED linear representando site de serviços locais.',
    isDemo: true,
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
