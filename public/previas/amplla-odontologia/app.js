(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5527998814824';

  const PROTOCOLS = {
    protocolo: {
      tabId: 'tab-protocolo',
      kicker: 'REABILITAÇÃO TOTAL FIXA · COLATINA',
      title: 'Prótese Protocolo sobre Implantes',
      summary:
        'Indicado para pacientes que perderam todos ou a maioria dos dentes de uma arcada ou buscam substituir a prótese removível (dentadura) por uma reabilitação fixa sobre implantes, com foco em conforto mastigatório e estabilidade ao falar e sorrir.',
      focus: 'CONDUÇÃO INTEGRADA',
      indications: [
        'Usuários de prótese móvel que relatam desconforto ou insegurança ao mastigar',
        'Pacientes com múltiplas perdas dentárias ou comprometimento avançado da arcada',
        'Quem busca reabilitação funcional e estética planejada em uma única equipe'
      ],
      checks: [
        'Estrutura óssea e exames de imagem',
        'Saúde gengival e sistêmica',
        'Harmonia labial e mordida'
      ],
      steps: [
        {
          title: 'Escuta & Diagnóstico Inicial',
          desc: 'Avaliação clínica detalhada, histórico de saúde e solicitação de exames de imagem necessários.'
        },
        {
          title: 'Planejamento Reabilitador',
          desc: 'Definição personalizada do posicionamento dos implantes, proporção dos dentes e linha do sorriso.'
        },
        {
          title: 'Etapa Cirúrgica & Provas',
          desc: 'Instalação planejada dos implantes e provas estéticas/funcionais para ajustar conforto e fonética.'
        },
        {
          title: 'Instalação & Acompanhamento',
          desc: 'Entrega da prótese definitiva, orientações de higienização e revisões periódicas programadas.'
        }
      ],
      ctaCopy: 'Agende sua consulta para avaliar o protocolo de reabilitação fixa.',
      waLabel: 'Agendar avaliação · Prótese Protocolo',
      waMessage:
        'Olá, equipe da Amplla Odontologia! Vi o comparador de protocolos e gostaria de agendar uma avaliação para Prótese Protocolo em Colatina.'
    },

    implantes: {
      tabId: 'tab-implantes',
      kicker: 'IMPLANTODONTIA INDIVIDUALIZADA',
      title: 'Implantes Dentários Unitários e Múltiplos',
      summary:
        'Planejado para repor um ou mais dentes ausentes de forma estável, preservando os dentes vizinhos saudáveis e devolvendo equilíbrio mastigatório com coroas projetadas para acompanhar cor e formato naturais.',
      focus: 'FUNÇÃO & PRECISÃO',
      indications: [
        'Pacientes que perderam um dente ou utilizam ponte móvel parcial',
        'Casos em que é preciso repor a raiz dentária sem desgastar dentes ao lado',
        'Quem deseja estabilidade na mastigação e estética harmoniosa no sorriso'
      ],
      checks: [
        'Volume ósseo na região ausente',
        'Alinhamento e espaço da mordida',
        'Tonalidade e perfil gengival'
      ],
      steps: [
        {
          title: 'Avaliação Clínica & Imagem',
          desc: 'Análise do espaço protético, saúde periodontal e avaliação radiográfica ou tomográfica.'
        },
        {
          title: 'Desenho do Plano Cirúrgico',
          desc: 'Escolha do tipo de implante e planejamento da futura coroa conforme a anatomia do paciente.'
        },
        {
          title: 'Instalação & Cicatrização',
          desc: 'Procedimento cirúrgico cuidadoso e acompanhamento do período de osseointegração.'
        },
        {
          title: 'Coroa Definitiva & Revisão',
          desc: 'Instalação da prótese sobre o implante com ajuste de mordida e orientações de manutenção.'
        }
      ],
      ctaCopy: 'Converse com a recepção e agende sua avaliação de implantes.',
      waLabel: 'Agendar avaliação · Implantes Dentários',
      waMessage:
        'Olá, equipe da Amplla Odontologia! Vi o site e gostaria de agendar uma avaliação para Implantes Dentários em Colatina.'
    },

    estetica: {
      tabId: 'tab-estetica',
      kicker: 'ODONTOLOGIA ESTÉTICA & HARMONIZAÇÃO DO SORRISO',
      title: 'Estética, Lentes & Facetas',
      summary:
        'Voltado para quem deseja aprimorar proporção, cor, textura ou fechamento de espaços mantendo a naturalidade dos traços. O planejamento define a abordagem mais conservadora indicada para cada sorriso.',
      focus: 'NATURALIDADE & PROPORÇÃO',
      indications: [
        'Alterações de cor, forma, desgaste incisal ou pequenos espaços entre dentes',
        'Pacientes que buscam um sorriso mais harmônico sem aspecto artificial',
        'Casos que podem combinar clareamento supervisionado, restaurações ou lentes/facetas'
      ],
      checks: [
        'Saúde prévia do esmalte e gengiva',
        'Proporção dental e expressão facial',
        'Simetria da linha do sorriso'
      ],
      steps: [
        {
          title: 'Conversa Estética & Diagnóstico',
          desc: 'Entendimento detalhado das suas expectativas e análise clínica completa da saúde bucal.'
        },
        {
          title: 'Planejamento & Teste Visual',
          desc: 'Estudo de proporções faciais e possibilidades de cor e formato antes de qualquer intervenção.'
        },
        {
          title: 'Preparo Conservador & Execução',
          desc: 'Condução criteriosa das etapas estéticas respeitando a estrutura dentária natural.'
        },
        {
          title: 'Acabamento & Preservação',
          desc: 'Polimento final, checagem oclusal e protocolo de acompanhamento para longevidade.'
        }
      ],
      ctaCopy: 'Agende uma avaliação estética personalizada com a Dra. Gabriela.',
      waLabel: 'Agendar avaliação · Estética & Lentes',
      waMessage:
        'Olá, equipe da Amplla Odontologia! Gostaria de agendar uma avaliação para Odontologia Estética / Lentes e Facetas em Colatina.'
    },

    avaliacao: {
      tabId: 'tab-avaliacao',
      kicker: 'DIAGNÓSTICO GLOBAL & REABILITAÇÃO ORAL',
      title: 'Avaliação Odontológica Completa',
      summary:
        'Ponto de partida ideal para quem busca um olhar amplo sobre saúde bucal, função mastigatória e estética — integrando prioridades em um cronograma organizado e transparente, sem pressa.',
      focus: 'VISÃO 360° DO CASO',
      indications: [
        'Pacientes que desejam revisar a saúde bucal e mapear necessidades atuais',
        'Casos complexos que combinam implantes, próteses, desgaste e estética',
        'Quem prefere esclarecer todas as opções antes de decidir o melhor caminho'
      ],
      checks: [
        'Exame clínico detalhado e histórico',
        'Saúde periodontal e oclusão',
        'Prioridades funcionais e estéticas'
      ],
      steps: [
        {
          title: 'Recepção & Escuta Atenta',
          desc: 'Tempo reservado para entender sua rotina, histórico odontológico e objetivos pessoais.'
        },
        {
          title: 'Exame Clínico Completo',
          desc: 'Avaliação criteriosa de dentes, gengiva, mordida e restaurações ou próteses já existentes.'
        },
        {
          title: 'Exames Complementares (se indicados)',
          desc: 'Solicitação criteriosa de imagens apenas quando agregam segurança ao diagnóstico.'
        },
        {
          title: 'Apresentação do Plano por Etapas',
          desc: 'Explicação clara das opções clínicas recomendadas, ordem de prioridades e próximos passos.'
        }
      ],
      ctaCopy: 'Comece com uma consulta diagnóstica completa no Edifício Santa Rita.',
      waLabel: 'Agendar Avaliação Completa',
      waMessage:
        'Olá, equipe da Amplla Odontologia! Gostaria de agendar uma Avaliação Odontológica Completa na clínica em Colatina.'
    }
  };

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* ========================================================================
     1. Comparador Interativo de Protocolos
     ======================================================================== */
  const tabs = Array.from(document.querySelectorAll('.comparator__tab'));
  const panel = document.getElementById('panel-protocolo');
  const elKicker = document.getElementById('proto-kicker');
  const elTitle = document.getElementById('proto-title');
  const elSummary = document.getElementById('proto-summary');
  const elFocus = document.getElementById('proto-focus');
  const elIndications = document.getElementById('proto-indications');
  const elChecks = document.getElementById('proto-checks');
  const elSteps = document.getElementById('proto-steps');
  const elCtaCopy = document.getElementById('proto-cta-copy');
  const elWaLink = document.getElementById('proto-wa-link');
  const elWaLabel = document.getElementById('proto-wa-label');

  let activeProtocol = 'protocolo';
  let switchTimer = null;

  function renderProtocol(key, animate = true) {
    const data = PROTOCOLS[key];
    if (!data || !panel) return;

    activeProtocol = key;

    tabs.forEach((tab) => {
      const isSelected = tab.dataset.protocol === key;
      tab.classList.toggle('is-active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    panel.setAttribute('aria-labelledby', data.tabId);

    const applyContent = () => {
      elKicker.textContent = data.kicker;
      elTitle.textContent = data.title;
      elSummary.textContent = data.summary;
      elFocus.textContent = data.focus;

      elIndications.innerHTML = '';
      data.indications.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        elIndications.appendChild(li);
      });

      elChecks.innerHTML = '';
      data.checks.forEach((text) => {
        const span = document.createElement('span');
        span.textContent = text;
        elChecks.appendChild(span);
      });

      elSteps.innerHTML = '';
      data.steps.forEach((step, idx) => {
        const li = document.createElement('li');
        li.className = 'steps-list__item';

        const num = document.createElement('span');
        num.className = 'steps-list__num';
        num.textContent = String(idx + 1).padStart(2, '0');

        const body = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = step.title;
        const p = document.createElement('p');
        p.textContent = step.desc;

        body.appendChild(strong);
        body.appendChild(p);
        li.appendChild(num);
        li.appendChild(body);
        elSteps.appendChild(li);
      });

      elCtaCopy.textContent = data.ctaCopy;
      elWaLabel.textContent = data.waLabel;
      elWaLink.href = buildWhatsAppUrl(data.waMessage);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!animate || reducedMotion) {
      applyContent();
      return;
    }

    window.clearTimeout(switchTimer);
    panel.classList.add('is-switching');
    switchTimer = window.setTimeout(() => {
      applyContent();
      panel.classList.remove('is-switching');
    }, 140);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      if (tab.dataset.protocol !== activeProtocol) {
        renderProtocol(tab.dataset.protocol, true);
      }
    });

    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (index + direction + tabs.length) % tabs.length;
      const nextTab = tabs[nextIndex];
      nextTab.focus();
      renderProtocol(nextTab.dataset.protocol, true);
    });
  });

  // Botões de atalho nos cards de especialidades -> abre protocolo correspondente
  document.querySelectorAll('[data-jump-protocol]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetKey = btn.getAttribute('data-jump-protocol');
      if (targetKey && PROTOCOLS[targetKey]) {
        renderProtocol(targetKey, true);
        const section = document.getElementById('protocolos');
        if (section) {
          section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  /* ========================================================================
     2. Staggered Editorial Reveal (Protegido por .js e reduced-motion)
     ======================================================================== */
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    revealItems.forEach((el) => observer.observe(el));

    // Garantia de segurança: elementos já acima da dobra são revelados imediatamente
    window.requestAnimationFrame(() => {
      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.classList.add('is-revealed');
        }
      });
    });
  }

  /* ========================================================================
     3. Menu Mobile Acessível
     ======================================================================== */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileMenu.hidden = !isOpen;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ========================================================================
     4. Barra Sticky Discreta no Mobile (após rolar o Hero)
     ======================================================================== */
  const mobileSticky = document.getElementById('mobile-sticky');

  if (mobileSticky) {
    let ticking = false;

    const updateSticky = () => {
      const shouldShow = window.scrollY > 340;
      mobileSticky.classList.toggle('is-visible', shouldShow);
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateSticky);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateSticky();
  }
})();
