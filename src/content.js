// Conteúdo central da AS Pixel — edite este arquivo para trocar WhatsApp, textos, pacotes, segmentos ou projetos.

export const BRAND = {
  name: 'AS Pixel',
  domain: 'aspixel.com.br',
  instagram: '@aspixeldigital',
  whatsappNumber: '5527999197322',
  whatsappDisplay: '(27) 99919-7322',
  email: 'contato@aspixel.com.br',
  cityLabel: 'Brasil · Atendimento 100% Online',
};

export const HERO_METRICS = [
  { label: 'Entrega média', value: '3 a 7 dias' },
  { label: 'Projetos a partir de', value: 'R$ 690' },
  { label: 'Domínio .com.br', value: '1º ano grátis' },
  { label: 'Pagamento', value: '50% / 50%' },
];

export const SEGMENTS = [
  {
    id: 'saude',
    tag: 'SAÚDE & CLÍNICAS',
    title: 'Consultórios, nutrição, odontologia e clínicas',
    body: 'Site institucional que passa autoridade imediata, facilita o agendamento e coloca sua clínica no topo do Google Maps.',
    links: [
      { label: 'Ver caso real: nutrilizi.com.br ↗', url: 'https://nutrilizi.com.br/', external: true },
    ],
  },
  {
    id: 'engenharia',
    tag: 'ENGENHARIA & SERVIÇOS TÉCNICOS',
    title: 'Engenharia, arquitetura, reformas e serviços B2B',
    body: 'Direção visual sob medida, portfólio técnico de obras e pedido de orçamento qualificado direto para o WhatsApp.',
    links: [
      { label: 'Ver caso real: seibelengenharia.com.br ↗', url: 'https://seibelengenharia.com.br/', external: true },
    ],
  },
  {
    id: 'esportes',
    tag: 'ESPORTES & LOJAS DE CHUTEIRAS',
    title: 'Artigos esportivos, chuteiras e vitrines por numeração',
    body: 'Vitrine veloz no celular com filtro por modelo/tamanho e fechamento rápido do pedido sem perder o impulso da compra.',
    links: [
      { label: 'Abrir prévia FJR Chuteiras ↗', url: './previas/fjr-chuteiras/', external: true },
    ],
  },
  {
    id: 'gastronomia',
    tag: 'GASTRONOMIA & DELIVERY',
    title: 'Hamburguerias, pizzarias, restaurantes e cafés',
    body: 'Cardápio digital leve no 4G com sacola interativa e pedido pronto no WhatsApp — venda direto sem pagar comissão de app.',
    links: [
      { label: 'Testar cardápio ao vivo ↗', url: './demos/express/', external: true },
    ],
  },
  {
    id: 'moda',
    tag: 'MODA & VAREJO LOCAL',
    title: 'Lojas de roupas, acessórios, presentes e cosméticos',
    body: 'Escolha entre loja virtual completa com Pix/cartão ou catálogo rápido por cor e tamanho com fechamento no WhatsApp.',
    links: [
      { label: 'Loja completa ↗', url: './demos/loja/', external: true },
      { label: 'Catálogo WhatsApp ↗', url: './demos/catalogo-whatsapp/', external: true },
    ],
  },
  {
    id: 'comercio',
    tag: 'ESTÉTICA, OFICINAS & COMÉRCIO LOCAL',
    title: 'Barbearias, salões, oficinas, pet shops e serviços',
    body: 'Estrutura local completa (site + Google Perfil da Empresa) para transformar pesquisas do bairro em mensagens todos os dias.',
    links: [
      { label: 'Simular para meu negócio →', url: '#orcamento', external: false },
    ],
  },
];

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

export const SHOWCASE_ITEMS = [
  {
    id: 'eliziani',
    kind: 'real',
    kindLabel: 'Projeto Real',
    packageLabel: 'Site Profissional Local + Agendamento',
    title: 'Dra. Eliziani Andrade — Nutricionista',
    domain: 'nutrilizi.com.br',
    url: 'https://nutrilizi.com.br/',
    image: './previews/preview-eliziani.jpg',
    alt: 'Captura real do site publicado da nutricionista Dra. Eliziani Andrade em nutrilizi.com.br.',
    summary: 'Site institucional completo com serviços, modalidades presencial e online, modal interativo de agendamento, estrutura para aparecer no Google da cidade e botão direto pro WhatsApp.',
    metrics: ['4G Ultrarrápido', 'Busca Local no Google', 'Agendamento Interativo', 'WhatsApp Direto'],
    cta: 'Abrir nutrilizi.com.br ↗',
  },
  {
    id: 'eduardo',
    kind: 'real',
    kindLabel: 'Projeto Real',
    packageLabel: 'Profissional Premium · Sob Medida',
    title: 'Seibel Engenharia — Eng. Eduardo Seibel',
    domain: 'seibelengenharia.com.br',
    url: 'https://seibelengenharia.com.br/',
    image: './previews/preview-eduardo.jpg',
    alt: 'Captura real do site publicado da Seibel Engenharia do engenheiro civil Eduardo Seibel em seibelengenharia.com.br.',
    summary: 'Experiência visual em camadas (do terreno à obra pronta) para engenharia civil, com direção de arte sob medida, portfólio técnico e orçamento rápido.',
    metrics: ['Design Sob Medida', '4G Ultrarrápido', 'Busca Local no Google', 'Orçamento Rápido'],
    cta: 'Abrir seibelengenharia.com.br ↗',
  },
  {
    id: 'demo-express',
    kind: 'demo',
    kindLabel: 'Demo Navegável',
    packageLabel: 'Presença Express · R$ 690 – R$ 990',
    title: 'Brasa & Malte — Cardápio & Pedido WhatsApp',
    domain: 'aspixel.com.br/demos/express',
    url: './demos/express/',
    image: './previews/preview-express.jpg',
    alt: 'Captura real da demonstração navegável do pacote Presença Express com cardápio interativo e pedido no WhatsApp.',
    summary: 'Teste no seu celular o que entregamos no pacote de entrada: página única rápida com cardápio interativo, sacola de pedido pro WhatsApp, horários e mapa.',
    metrics: ['4G Ultrarrápido', 'Pedido WhatsApp', 'Entrega 3–5 dias', 'Zero Taxa de App'],
    cta: 'Testar demo ao vivo ↗',
  },
  {
    id: 'demo-loja',
    kind: 'demo',
    kindLabel: 'Demo Navegável',
    packageLabel: 'Loja Virtual · R$ 2.190 – R$ 2.990',
    title: 'Ateliê Linho & Couro — Loja & Checkouts',
    domain: 'aspixel.com.br/demos/loja',
    url: './demos/loja/',
    image: './previews/preview-loja.jpg',
    alt: 'Captura real da demonstração navegável do pacote Loja Virtual com carrinho, cupom e checkouts variados.',
    summary: 'Navegue por uma loja completa: filtros, seleção de cor/tamanho, cupom PRIMEIRACOMPRA, frete/retirada e simulador de checkouts (Pix -5%, Cartão 3x e WhatsApp).',
    metrics: ['Checkouts Variados', 'Cupom & Frete', 'Variações Cor/Tam', 'Pix -5% / Cartão'],
    cta: 'Testar loja ao vivo ↗',
  },
  {
    id: 'demo-catalogo',
    kind: 'demo',
    kindLabel: 'Demo Navegável',
    packageLabel: 'Catálogo com Pedido no WhatsApp',
    title: 'Algodão & Sol — Moda Infantil',
    domain: 'aspixel.com.br/demos/catalogo-whatsapp',
    url: './demos/catalogo-whatsapp/',
    image: './previews/preview-catalogo.jpg',
    alt: 'Captura real da demonstração navegável de loja de roupas infantis com escolha de tamanho, cor e pedido direto no WhatsApp.',
    summary: 'Sem checkout no site: a cliente filtra por idade/tamanho, escolhe cor, monta a sacola e envia o pedido pronto no WhatsApp para combinar entrega e pagamento.',
    metrics: ['Pedido WhatsApp', 'Filtro por Tamanho', '4G Ultrarrápido', 'Catálogo Leve'],
    cta: 'Testar catálogo ao vivo ↗',
  },
];

export const PROCESS_STEPS = [
  {
    num: '01 · 10 MINUTOS',
    title: 'Briefing rápido',
    body: 'Você envia nome, WhatsApp, fotos e serviços em um formulário curto — sem reuniões demoradas.',
  },
  {
    num: '02 · 3 A 7 DIAS',
    title: 'Criação sob medida',
    body: 'Montamos seu site ou loja em código moderno, leve e pensado primeiro para a tela do celular.',
  },
  {
    num: '03 · ATÉ 2 RODADAS',
    title: 'Aprovação e ajustes',
    body: 'Você testa tudo no link de prévia e pede os ajustes finais de texto, cores e fotos antes de publicar.',
  },
  {
    num: '04 · NO AR',
    title: 'Publicação + Google',
    body: 'Subimos no seu domínio com cadeado SSL, WhatsApp integrado e Google Perfil da Empresa configurado.',
  },
];

export const XRAY_SCOPES = [
  { id: 'Ambos', label: 'Site + Google Maps' },
  { id: 'Google Maps', label: 'Só Google Maps' },
  { id: 'Site', label: 'Só meu Site' },
];

export const GUARANTEES = [
  {
    code: '01',
    title: '50% entrada + 50% só na aprovação',
    desc: 'Você testa o projeto real no seu celular e só quita a segunda parcela quando aprovar.',
  },
  {
    code: '02',
    title: '1º ano de .com.br grátis no seu nome',
    desc: 'Registramos e configuramos com SSL. Renovações a partir do 2º ano direto no Registro.br.',
  },
  {
    code: '03',
    title: 'Até 2 rodadas de ajustes',
    desc: 'Ajustamos textos, fotos, cores e detalhes antes da publicação oficial no seu domínio.',
  },
  {
    code: '04',
    title: 'Sem fidelidade obrigatória',
    desc: 'Seu site e seu domínio pertencem a você. A mensalidade de suporte é 100% opcional.',
  },
];

export const PACKAGES = [
  {
    id: 'express',
    code: '01',
    name: 'Presença Express',
    subtitle: 'Landing page, cardápio digital ou vitrine rápida',
    priceMin: 690,
    priceMax: 990,
    priceLabel: 'R$ 690 – R$ 990',
    delivery: '3 a 5 dias',
    featured: false,
    promoDomain: '1º ano de domínio .com.br grátis',
    demoUrl: './demos/express/',
    demoLabel: 'Testar exemplo ao vivo deste pacote ↗',
    idealFor: 'Ideal para autônomos, restaurantes, delivery, barbearias e prestadores de serviço que precisam sair do improviso rápido.',
    summary: 'Uma página única sob medida para apresentar o que você faz com clareza e levar o visitante do celular direto para o seu WhatsApp.',
    features: [
      '<strong>Página única completa (até 5 blocos):</strong> apresentação, serviços ou cardápio, diferenciais, avaliações e localização',
      '<strong>WhatsApp com mensagem pronta:</strong> botão flutuante e chamadas que já abrem a conversa com o pedido ou dúvida do cliente',
      '<strong>Mapa interativo e horários:</strong> botão "Como chegar" integrado ao Google Maps + links das suas redes sociais',
      '<strong>Ultrarrápido no 4G do celular:</strong> código leve pensado primeiro para telas pequenas, sem travar nem cortar',
      '<strong>1 ano de domínio .com.br grátis + SSL:</strong> registramos no seu nome e deixamos no ar (renovações por conta do cliente)',
      '<strong>Preparado para o Google:</strong> título, descrição e estrutura que ajudam o Google a identificar seu serviço na sua cidade',
      '<strong>Até 2 rodadas de ajustes:</strong> você revisa a prévia real no celular antes da publicação oficial',
    ],
  },
  {
    id: 'profissional',
    code: '02',
    name: 'Site Profissional Local',
    subtitle: 'Site completo multi-seção + Google Perfil da Empresa',
    priceMin: 1290,
    priceMax: 1790,
    priceLabel: 'R$ 1.290 – R$ 1.790',
    delivery: '5 a 7 dias',
    featured: true,
    promoDomain: '1º ano de domínio .com.br grátis',
    demoUrl: 'https://nutrilizi.com.br/',
    demoLabel: 'Ver projeto real no ar: nutrilizi.com.br ↗',
    idealFor: 'Ideal para clínicas, escritórios, oficinas, estética, academias e negócios locais que querem autoridade e liderança nas buscas do bairro.',
    summary: 'Estrutura completa de empresa consolidada: site aprofundado + Google Maps otimizado para captar clientes todos os dias.',
    features: [
      '<strong>Tudo do Presença Express</strong> + estrutura expandida de <strong>até 5 páginas ou seções completas</strong> (Início, Sobre, Serviços detalhados, Galeria e Contato)',
      '<strong>Google Perfil da Empresa (Maps) otimizado:</strong> categorias estratégicas, descrição, fotos, horários e site conectado',
      '<strong>Formulário inteligente + WhatsApp:</strong> capta pedidos de orçamento com nome e serviço mesmo fora do horário comercial',
      '<strong>Página exclusiva de "Link na Bio":</strong> no seu próprio domínio (substitui Linktree genérico no Instagram)',
      '<strong>Galeria de serviços, equipe ou estrutura:</strong> apresentação visual limpa para gerar confiança antes do primeiro "oi"',
      '<strong>Otimização para o Google da sua cidade e bairro:</strong> estrutura pensada para ranquear nas pesquisas da região',
      '<strong>Pronto para anúncios (opcional):</strong> instalação de Google Analytics e Pixel do Instagram/Meta inclusa se quiser',
      '<strong>1 ano de domínio .com.br grátis + SSL</strong> (renovações por conta do cliente) + <strong>até 2 rodadas de ajustes</strong>',
    ],
  },
  {
    id: 'ecommerce',
    code: '03',
    name: 'Loja Virtual / E-commerce',
    subtitle: 'Venda online 24h com checkouts variados',
    priceMin: 2190,
    priceMax: 2990,
    priceLabel: 'R$ 2.190 – R$ 2.990',
    delivery: '7 a 12 dias',
    featured: false,
    promoDomain: '1º ano de domínio .com.br grátis',
    demoUrl: './demos/loja/',
    demoLabel: 'Testar loja virtual e carrinho ao vivo ↗',
    idealFor: 'Ideal para lojas de roupas, presentes, docerias, suplementos, cosméticos, pet shops e negócios que vendem produtos físicos ou sob encomenda.',
    summary: 'Sua loja própria aberta 24h com catálogo organizado, cálculo de frete/retirada e o meio de pagamento que cabe na sua margem.',
    features: [
      '<strong>Estrutura completa de loja:</strong> vitrine principal, categorias, busca, página de produto (fotos, variações de cor/tamanho) e carrinho',
      '<strong>Plataforma certa para o seu porte:</strong> Nuvemshop, Shopify ou loja leve em código próprio — sem pagar mensalidade desnecessária',
      '<strong>Checkouts variados configurados:</strong> Pix instantâneo, Mercado Pago, Stripe, Asaas, Yampi ou pedido estruturado no WhatsApp',
      '<strong>Cadastro inicial de até 25 produtos:</strong> já entregamos sua vitrine organizada com fotos, preços e categorias prontas',
      '<strong>Frete e retirada local:</strong> Correios/Melhor Envio, taxa fixa por bairro ou retirada no balcão',
      '<strong>Painel simples + vídeo-treinamento:</strong> você mesmo cadastra novos produtos, ajusta estoque, cria cupons e acompanha pedidos',
      '<strong>1 ano de domínio .com.br grátis + SSL + Google Maps:</strong> loja segura no ar (renovações por conta do cliente)',
      '<strong>Até 2 rodadas de ajustes</strong> + teste completo de compra antes de inaugurar',
    ],
  },
];

export const GBP_OFFERS = [
  {
    id: 'gbp-setup',
    tag: 'ENTREGA ÚNICA · ATÉ 48H ÚTEIS',
    name: 'Setup / Otimização Avulsa',
    priceLabel: 'R$ 290 – R$ 390',
    summary: 'Para colocar sua ficha do Google Maps nos trilhos, corrigir lacunas e aparecer melhor nas buscas do bairro e da cidade.',
    features: [
      'Revisão completa de categorias primária e secundárias',
      'Padronização de nome, endereço, telefone e horários',
      'Descrição persuasiva com palavras-chave que seus clientes buscam na cidade',
      'Cadastro estruturado de serviços/produtos com preços e links',
      'Banco inicial de Perguntas & Respostas e organização de fotos',
    ],
    ctaLabel: 'Solicitar Setup no WhatsApp',
    whatsappText: 'Olá, equipe da AS Pixel! Quero informações sobre o Setup / Otimização Avulsa do Google Perfil da Empresa (R$ 290 – R$ 390).',
    featured: false,
  },
  {
    id: 'gbp-gestao',
    tag: 'RECORRÊNCIA DEDICADA · SEPARADA DA HOSPEDAGEM',
    name: 'Gestão Mensal Dedicada do Google Maps',
    priceLabel: 'Sob diagnóstico',
    summary: 'Acompanhamento contínuo para empresas que querem dominar o topo do Google Maps todo mês e transformar buscas em ligações e rotas.',
    features: [
      'Calendário recorrente de postagens (Updates, ofertas e novidades)',
      'Respostas estratégicas às avaliações positivas, neutras e negativas',
      'Atualizações frequentes de fotos, serviços, Perguntas & Respostas e feriados',
      'Monitoramento de concorrência local e sugestões de melhoria',
      'Relatório executivo mensal em PDF (A4) com evolução de cliques e rotas',
    ],
    ctaLabel: 'Solicitar diagnóstico no WhatsApp',
    whatsappText: 'Olá, equipe da AS Pixel! Gostaria de solicitar um diagnóstico para a Gestão Mensal Dedicada do Google Perfil da Empresa (Google Maps).',
    featured: true,
  },
];

export const CUSTOM_SYSTEM = {
  eyebrow: 'Frente Especial · Engenharia Sob Medida',
  title: 'Sistemas Web Sob Medida para a operação do seu negócio',
  body: 'Precisa de painel administrativo, controle de estoque e encomendas, agendamento próprio, cadastro de clientes ou área restrita com login? Projetamos sistemas web rápidos, seguros e feitos exatamente para o seu fluxo — sem mensalidade cara de software engessado.',
  useCases: [
    'Painel administrativo & permissões',
    'Controle de estoque e encomendas',
    'Agendamento próprio & lembretes',
    'Área do cliente com login seguro',
  ],
  stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Cloudflare'],
  ctaLabel: 'Conversar sobre escopo no WhatsApp',
  whatsappText: 'Olá, equipe da AS Pixel! Tenho interesse em um Sistema Web Sob Medida e gostaria de conversar sobre o escopo.',
};

export const QUOTE_FORMATS = [
  ...PACKAGES.map((p) => ({
    id: p.id,
    name: p.name,
    priceLabel: p.priceLabel,
    priceMin: p.priceMin,
    priceMax: p.priceMax,
    delivery: p.delivery,
    mode: 'fixed',
  })),
  {
    id: 'gbp',
    name: 'Gestão / Setup Google Maps',
    priceLabel: 'R$ 290–390 · Mensal sob diag.',
    priceMin: 290,
    priceMax: 390,
    delivery: 'Até 48h úteis (setup)',
    mode: 'gbp',
  },
  {
    id: 'sistema',
    name: 'Sistema Web Sob Medida',
    priceLabel: 'Sob escopo',
    priceMin: null,
    priceMax: null,
    delivery: 'Definido no escopo',
    mode: 'custom',
  },
];

export const PACKAGE_COMPARISON = [
  {
    item: 'Formato e estrutura de páginas',
    express: 'Página única (até 5 blocos)',
    profissional: 'Até 5 páginas / seções aprofundadas',
    ecommerce: 'Loja completa + páginas de produto',
  },
  {
    item: 'WhatsApp com mensagem pronta + botão flutuante',
    express: 'Incluso',
    profissional: 'Incluso',
    ecommerce: 'Incluso',
  },
  {
    item: 'Mapa interativo, horários e redes sociais',
    express: 'Incluso',
    profissional: 'Incluso',
    ecommerce: 'Incluso',
  },
  {
    item: 'Otimização do Google Perfil da Empresa (Maps)',
    express: 'Opcional (+R$ 290)',
    profissional: 'Incluso',
    ecommerce: 'Incluso',
  },
  {
    item: 'Formulário de orçamento + página Link na Bio própria',
    express: '—',
    profissional: 'Incluso',
    ecommerce: 'Incluso',
  },
  {
    item: 'Google Analytics & Pixel para anúncios',
    express: '—',
    profissional: 'Incluso',
    ecommerce: 'Incluso',
  },
  {
    item: 'Catálogo com carrinho, variações e até 25 produtos iniciais',
    express: '—',
    profissional: '—',
    ecommerce: 'Incluso',
  },
  {
    item: 'Checkouts variados (Pix, Mercado Pago, Stripe, Asaas, Yampi, WhatsApp)',
    express: '—',
    profissional: '—',
    ecommerce: 'Incluso',
  },
  {
    item: 'Cálculo de frete / retirada local + painel com treinamento em vídeo',
    express: '—',
    profissional: '—',
    ecommerce: 'Incluso',
  },
  {
    item: '1 ano de domínio .com.br grátis + SSL + 2 rodadas de ajustes',
    express: 'Incluso',
    profissional: 'Incluso',
    ecommerce: 'Incluso',
  },
  {
    item: 'Prazo médio de entrega',
    express: '3 a 5 dias',
    profissional: '5 a 7 dias',
    ecommerce: '7 a 12 dias',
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
    summary: 'Tudo do Essencial + até 3 atualizações/mês, manutenção básica no Google Maps e relatório de cliques.',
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
    q: 'Qual a diferença entre a otimização avulsa e a Gestão Mensal de Google Maps?',
    a: 'O Setup Avulso (R$ 290 – R$ 390) ajusta toda a estrutura inicial do seu Google Perfil da Empresa em entrega única. Já a Gestão Mensal Dedicada é um trabalho contínuo e separado da hospedagem (definido sob diagnóstico), com postagens recorrentes, respostas estratégicas às avaliações e relatório mensal em PDF.',
  },
  {
    q: 'Como funciona o domínio .com.br?',
    a: 'Como condição promocional, qualquer pacote de site ou loja inclui o 1º ano de registro do seu domínio .com.br grátis no seu nome, já configurado com certificado SSL (cadeado verde). As renovações anuais a partir do 2º ano ficam por conta do cliente (~R$ 40/ano direto no Registro.br).',
  },
  {
    q: 'Quais meios de pagamento minha loja virtual pode aceitar?',
    a: 'Configuramos o checkout que fizer mais sentido para sua margem e operação: Pix, cartão via Mercado Pago, Stripe, Asaas ou Yampi, lojas completas em Nuvemshop/Shopify, ou catálogo leve com pedido fechado direto no WhatsApp.',
  },
  {
    q: 'Em quanto tempo meu site vai para o ar?',
    a: 'Após o envio das informações básicas no nosso briefing rápido (10 minutos), uma Presença Express fica pronta em 3 a 5 dias, um Site Profissional em 5 a 7 dias e uma Loja Virtual em 7 a 12 dias. Sistemas sob medida têm prazo definido junto ao escopo.',
  },
  {
    q: 'Posso pedir alterações depois de ver a primeira versão?',
    a: 'Sim! Todo projeto inclui até 2 rodadas completas de ajustes antes da publicação oficial para garantir que textos, fotos e detalhes fiquem exatamente com a cara do seu negócio.',
  },
];
