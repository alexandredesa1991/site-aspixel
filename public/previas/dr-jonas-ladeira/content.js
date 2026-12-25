/**
 * Dr. Jonas Ladeira — Cardiologia & Ecocardiografia (Nova Venécia - ES)
 * Fonte única de conteúdo e dados clínicos (100% conformidade ética CFM).
 */
window.CARDIO_DATA = {
  preview: {
    label: "PRÉVIA CONCEITUAL AS PIXEL · DR. JONAS LADEIRA",
    backLabel: "Feito pela AS Pixel ↗",
    backHref: "https://aspixel.com.br/",
  },

  doctor: {
    shortName: "Dr. Jonas Ladeira",
    fullName: "Dr. Jonas Ladeira de Jesus",
    specialty: "Cardiologista & Ecocardiografista",
    crm: "CRM-ES 11.691",
    rqeCardio: "RQE 10.396 (Cardiologia)",
    rqeEco: "RQE 11.344 (Ecocardiografia)",
    rqeShort: "RQE 10.396 · 11.344",
    photo: "./media/dr-jonas-perfil.jpg",
    photoAlt: "Foto do Dr. Jonas Ladeira, cardiologista e ecocardiografista em Nova Venécia - ES",
  },

  contact: {
    whatsappDigits: "5527999319292",
    whatsappDisplay: "(27) 99931-9292",
    defaultMessage:
      "Olá! Gostaria de informações sobre horários disponíveis para agendamento com o Dr. Jonas Ladeira em Nova Venécia.",
    instagramHandle: "@dr.jonasladeira",
    instagramUrl: "https://www.instagram.com/dr.jonasladeira/",
    addressLine1: "R. Paraná, 164 - Sl 1 - Municipal",
    addressLine2: "Nova Venécia - ES, 29830-000",
    fullAddress: "R. Paraná, 164 - Sl 1 - Municipal, Nova Venécia - ES, 29830-000",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Dr.+Jonas+Ladeira+Cardiologista+R.+Paran%C3%A1+164+Municipal+Nova+Ven%C3%A9cia+ES",
    hoursShort: "Seg a Sex · 07h30–17h",
    hoursList: [
      { days: "Segunda a Sexta", time: "07h30 às 17h00", open: true },
      { days: "Sábado e Domingo", time: "Fechado", open: false },
    ],
    accessibility: [
      "Entrada acessível para cadeirantes",
      "Assento acessível na recepção",
      "Banheiro adaptado e acessível",
    ],
  },

  googleRating: {
    score: "5,0",
    count: 13,
    label: "5,0 ★ no Google (13 avaliações)",
    badgeShort: "5,0 ★ · Nova Venécia - ES",
    highlights: [
      {
        title: "Escuta atenta e sem pressa",
        text: "Consulta conduzida com calma para compreender o histórico, os sintomas e a rotina real de cada paciente.",
      },
      {
        title: "Explicação clara de exames",
        text: "Resultados de ecocardiograma, eletrocardiograma e exames laboratoriais traduzidos em linguagem acessível.",
      },
      {
        title: "Conduta baseada em evidências",
        text: "Orientação clínica criteriosa, respeitando protocolos atuais da cardiologia e evitando excessos desnecessários.",
      },
    ],
  },

  nav: [
    { label: "Na prática", href: "#na-pratica" },
    { label: "Exames", href: "#exames" },
    { label: "Jornada", href: "#jornada" },
    { label: "Sobre", href: "#sobre" },
    { label: "Avaliações", href: "#avaliacoes" },
    { label: "Dúvidas", href: "#duvidas" },
  ],

  hero: {
    eyebrow: "PRESENCIAL EM NOVA VENÉCIA - ES · CARDIOLOGIA & ECOCARDIOGRAFIA",
    headlineStart: "Cuidado cardiológico completo, com atenção ",
    headlineAccent: "real",
    headlineEnd: " ao seu coração.",
    lead: "Atendimento cardiológico ético, criterioso e acolhedor em Nova Venécia — unindo escuta clínica atenta, diagnóstico preciso por imagem e acompanhamento individualizado para prevenção e tratamento cardiovascular.",
    primaryCta: "Agendar minha consulta",
    secondaryCta: "Ver exames e serviços",
    credentials: [
      { label: "Registro", value: "CRM-ES 11.691" },
      { label: "Especialidades", value: "RQE 10.396 · 11.344" },
      { label: "Atendimento", value: "Seg a Sex · 07h30–17h" },
      { label: "Google Maps", value: "5,0 ★ (13 avaliações)" },
    ],
  },

  whenToSee: {
    eyebrow: "NA PRÁTICA",
    title: "Quando procurar um cardiologista?",
    subtitle:
      "Cuidar do coração não começa apenas diante de um sintoma urgente. A avaliação especializada orienta desde a prevenção de rotina até o controle seguro de condições crônicas.",
    items: [
      {
        icon: "shield",
        tag: "PREVENÇÃO",
        title: "Prevenção & Check-up Cardiológico",
        description:
          "Avaliação periódica do risco cardiovascular, especialmente a partir dos 35–40 anos, para quem tem histórico familiar de doenças cardíacas ou deseja iniciar atividades físicas com segurança.",
      },
      {
        icon: "gauge",
        tag: "CONTROLE CLÍNICO",
        title: "Pressão Arterial & Colesterol Alto",
        description:
          "Investigação e ajuste individualizado de hipertensão arterial e alterações de colesterol ou triglicerídeos, condições frequentemente silenciosas que exigem acompanhamento contínuo.",
      },
      {
        icon: "pulse",
        tag: "SINAIS DE ALERTA",
        title: "Arritmias & Palpitações",
        description:
          "Avaliação de batimentos acelerados, falhas no ritmo cardíaco, tonturas, cansaço fora do habitual ou desconforto no peito, com exames direcionados para diagnóstico preciso.",
      },
      {
        icon: "moon",
        tag: "SONO & CORAÇÃO",
        title: "Apneia do Sono & Risco Cardiovascular",
        description:
          "Ronco intenso, pausas respiratórias noturnas e sonolência diurna podem sobrecarregar a pressão arterial e o ritmo cardíaco, merecendo atenção integrada na consulta cardiológica.",
      },
    ],
    ethicalNote:
      "Em situações de emergência, como dor torácica intensa súbita ou falta de ar grave, procure imediatamente um serviço de pronto-socorro.",
  },

  services: {
    eyebrow: "CONSULTAS & EXAMES CARDIOLÓGICOS",
    title: "Diagnóstico claro e acompanhamento no mesmo cuidado",
    subtitle:
      "Consultas detalhadas e exames cardiológicos conduzidos com critério técnico, tempo adequado e explicação transparente de cada resultado.",
    items: [
      {
        icon: "stethoscope",
        tag: "ATENDIMENTO CLÍNICO",
        title: "Consulta Cardiológica Completa",
        description:
          "Avaliação clínica minuciosa com levantamento do histórico pessoal e familiar, exame físico completo, revisão de medicamentos e plano preventivo ou terapêutico individualizado.",
        modalService: "Consulta Cardiológica",
        modalNote: "",
      },
      {
        icon: "echo",
        tag: "EXAME DE IMAGEM · RQE 11.344",
        title: "Ecocardiograma",
        description:
          "Ultrassonografia do coração realizada por especialista com RQE em Ecocardiografia para avaliar câmaras, válvulas, função de bombeamento e fluxo sanguíneo sem radiação.",
        modalService: "Ecocardiograma",
        modalNote: "",
      },
      {
        icon: "treadmill",
        tag: "AVALIAÇÃO FUNCIONAL",
        title: "Teste Ergométrico",
        description:
          "Avaliação do comportamento do coração, da pressão arterial e do ritmo cardíaco sob esforço controlado, auxiliando na investigação de sintomas e liberação para exercícios.",
        modalService: "Teste Ergométrico",
        modalNote: "",
      },
      {
        icon: "ecg",
        tag: "EXAME RÁPIDO & INDOLOR",
        title: "Eletrocardiograma",
        description:
          "Registro da atividade elétrica do coração em repouso, fundamental para avaliação inicial de arritmias, alterações de condução e acompanhamento de rotina.",
        modalService: "Consulta Cardiológica",
        modalNote: "Gostaria de incluir ou agendar Eletrocardiograma.",
      },
      {
        icon: "clipboard",
        tag: "SEGURANÇA CLÍNICA",
        title: "Avaliação Pré-Operatória e Esportiva",
        description:
          "Estratificação criteriosa de risco cardiovascular antes de procedimentos cirúrgicos ou para prática esportiva regular, com laudo estruturado e recomendações claras.",
        modalService: "Avaliação Pré-Operatória / Esportiva",
        modalNote: "",
      },
      {
        icon: "heart",
        tag: "ACOMPANHAMENTO CONTÍNUO",
        title: "Acompanhamento de Hipertensão e Arritmias",
        description:
          "Seguimento estruturado para estabilidade da pressão arterial, controle de ritmo cardíaco, prevenção de complicações e ajuste seguro das medicações ao longo do tempo.",
        modalService: "Consulta Cardiológica",
        modalNote: "Acompanhamento de hipertensão arterial ou arritmias.",
      },
    ],
  },

  journey: {
    eyebrow: "O RITMO DO CUIDADO · EXPERIÊNCIA INTERATIVA",
    title: "Sua jornada cardiológica em ritmo seguro",
    subtitle:
      "Role para acompanhar o traçado do cuidado: do agendamento acolhedor e escuta preventiva ao diagnóstico preciso e acompanhamento contínuo em Nova Venécia.",
    steps: [
      {
        number: "01",
        kicker: "01 · PREVENÇÃO & ESCUTA",
        title: "Prevenção & Escuta",
        summary: "Identificação precoce de hipertensão, colesterol e apneia",
        description:
          "Tudo começa com um agendamento ágil pelo WhatsApp e uma consulta sem pressa. Mapeamos histórico familiar, qualidade do sono, pressão arterial, colesterol e estilo de vida para antecipar riscos antes que se tornem urgências.",
        tags: ["Agendamento rápido no WhatsApp", "Hipertensão & Colesterol", "Apneia do Sono"],
      },
      {
        number: "02",
        kicker: "02 · DIAGNÓSTICO PRECISO",
        title: "Diagnóstico Preciso",
        summary: "Ecocardiograma, Teste Ergométrico e Eletrocardiograma",
        description:
          "Quando indicados, os exames complementares são analisados em detalhe por especialista com RQE em Cardiologia e Ecocardiografia — traduzindo cada imagem, traçado e número em explicações claras e acessíveis.",
        tags: ["Ecocardiograma · RQE 11.344", "Teste Ergométrico", "Eletrocardiograma"],
      },
      {
        number: "03",
        kicker: "03 · CORAÇÃO EM RITMO SEGURO",
        title: "Coração em Ritmo Seguro",
        summary: "Conduta clara e acompanhamento contínuo em Nova Venécia",
        description:
          "Você recebe um plano individualizado, baseado em evidências científicas e compatível com a sua rotina — com revisões planejadas e suporte próximo para manter a saúde cardiovascular estável ao longo dos anos.",
        tags: ["Conduta baseada em evidências", "Acompanhamento contínuo", "Nova Venécia - ES"],
      },
    ],
  },

  about: {
    eyebrow: "SOBRE O MÉDICO",
    title: "Dr. Jonas Ladeira de Jesus",
    subtitle: "Cardiologista & Ecocardiografista em Nova Venécia - ES",
    paragraphs: [
      "Médico com registro de especialidade em Cardiologia (RQE 10.396) e Ecocardiografia (RQE 11.344), inscrito no Conselho Regional de Medicina do Espírito Santo sob o CRM-ES 11.691.",
      "Atua em Nova Venécia - ES no consultório particular localizado na Rua Paraná, 164 - Sala 1 (bairro Municipal) e integra o corpo clínico do Hospital São Marcos, unindo a prática ambulatorial preventiva à experiência hospitalar em cardiologia.",
      "Seu atendimento é guiado por medicina baseada em evidências, escuta ativa e comunicação transparente — explicando cada exame e decisão terapêutica de forma clara, ética e respeitosa.",
    ],
    pillars: [
      {
        label: "Consultório Particular",
        value: "R. Paraná, 164 - Sl 1 · Municipal, Nova Venécia - ES",
      },
      {
        label: "Atuação Hospitalar",
        value: "Corpo Clínico do Hospital São Marcos · Nova Venécia",
      },
      {
        label: "Qualificação Oficial",
        value: "CRM-ES 11.691 · RQE 10.396 (Cardiologia) · RQE 11.344 (Ecocardiografia)",
      },
    ],
  },

  faq: {
    eyebrow: "DÚVIDAS FREQUENTES",
    title: "Perguntas comuns antes da consulta",
    subtitle:
      "Reunimos as orientações mais solicitadas pela recepção para facilitar seu agendamento e preparo.",
    items: [
      {
        question: "O que devo levar na primeira consulta cardiológica?",
        answer:
          "Traga documento com foto, lista atualizada (ou foto das caixas) de todos os medicamentos em uso e seus exames mais recentes — como exames de sangue, eletrocardiograma, ecocardiograma, teste ergométrico ou relatórios médicos anteriores.",
      },
      {
        question: "Como funciona o agendamento pelo WhatsApp?",
        answer:
          "Clique em qualquer botão de agendamento nesta página, selecione o tipo de consulta ou exame e o período de preferência (manhã ou tarde). O WhatsApp abre já com uma mensagem pronta para a recepção no número (27) 99931-9292 confirmar o melhor horário.",
      },
      {
        question: "Há preparo prévio para exames como ecocardiograma ou teste ergométrico?",
        answer:
          "O ecocardiograma transtorácico em geral não exige jejum, apenas roupa confortável de duas peças. Para o teste ergométrico, costuma-se orientar uso de tênis, roupa leve e evitar cafeína ou esforço intenso antes do exame. A recepção envia as instruções exatas no momento da confirmação.",
      },
      {
        question: "Quais são os dias e horários de atendimento em Nova Venécia?",
        answer:
          "O consultório funciona de segunda a sexta-feira, das 07h30 às 17h00, na R. Paraná, 164 - Sl 1, bairro Municipal, em Nova Venécia - ES. Aos sábados e domingos não há expediente.",
      },
      {
        question: "Vale a pena fazer um check-up preventivo mesmo sem sentir sintomas?",
        answer:
          "Sim. Fatores importantes de risco cardiovascular — como pressão alta, alterações de colesterol, glicemia elevada e apneia do sono — frequentemente evoluem sem sintomas evidentes. A avaliação preventiva permite identificar riscos precocemente e definir hábitos e acompanhamentos adequados.",
      },
      {
        question: "O consultório possui estrutura de acessibilidade?",
        answer:
          "Sim. O espaço conta com entrada acessível para cadeirantes, assento adaptado na área de espera e banheiro acessível, oferecendo mais conforto a pacientes idosos ou com mobilidade reduzida.",
      },
    ],
  },

  modal: {
    eyebrow: "AGENDAMENTO VIA WHATSAPP",
    title: "Solicite seu horário em Nova Venécia",
    subtitle:
      "Preencha os dados abaixo para enviar uma mensagem organizada diretamente para a recepção do Dr. Jonas Ladeira.",
    services: [
      "Consulta Cardiológica",
      "Ecocardiograma",
      "Teste Ergométrico",
      "Check-up Preventivo",
      "Avaliação Pré-Operatória / Esportiva",
      "Retorno",
    ],
    periods: [
      { id: "manha", label: "Manhã · 07h30–12h" },
      { id: "tarde", label: "Tarde · 13h–17h" },
    ],
    submitLabel: "Enviar solicitação no WhatsApp (27) 99931-9292 ↗",
    privacyNote:
      "Atendimento presencial em Nova Venécia - ES · R. Paraná, 164 - Sl 1. A confirmação final do horário é feita pela recepção.",
  },

  footer: {
    ctaEyebrow: "ATENDIMENTO EM NOVA VENÉCIA - ES",
    ctaTitle: "Pronto para agendar sua avaliação cardiológica?",
    ctaText:
      "Escolha o melhor período pelo formulário rápido e fale diretamente com a recepção pelo WhatsApp.",
    ctaButton: "Agendar consulta agora",
    cfmNotice:
      "Conteúdo informativo em conformidade com as diretrizes éticas do Conselho Federal de Medicina (CFM). As informações desta página não substituem a avaliação médica presencial individualizada.",
    credit: "Prévia conceitual desenvolvida pela AS Pixel",
  },
};
