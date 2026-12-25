(() => {
  'use strict';

  /**
   * Configuração centralizada do WhatsApp da recepção.
   * Na publicação definitiva, substitua `phone` pelo número oficial no formato 55DDDNUMERO
   * (ex.: '5527999999999') e altere `isPlaceholder` para false.
   */
  const WHATSAPP_CONFIG = {
    phone: '5527999999999', // PLACEHOLDER: vincular número oficial da recepção (Unique Centro Médico - Vila Velha)
    isPlaceholder: true,
    clinicName: 'Unique Centro Médico — Vila Velha - ES',
    doctorName: 'Dra. Patrícia Friço'
  };

  /**
   * Dados do Mapa Interativo de Cuidados da Pele (4 frentes reais)
   */
  const SKIN_MAP_DATA = {
    'rosto-colageno': {
      tabLabel: 'Rosto & Colágeno',
      visualTag: 'Frente 01 · Estética Facial Natural',
      badge: 'Estética Facial com Naturalidade',
      title: 'Sustentação e qualidade de pele sem aspecto artificial',
      desc: 'Planejamento dermatológico focado em preservar seus traços individuais, estimular colágeno de forma gradual e restaurar firmeza e luminosidade com leveza.',
      bookingTopic: 'Rosto & Colágeno (Estética Facial Natural)',
      ctaLabel: 'Agendar avaliação para Rosto & Colágeno',
      concerns: [
        'Perda progressiva de firmeza, colágeno e elasticidade facial',
        'Suavização de linhas e sinais de cansaço preservando a expressão',
        'Melhora de textura, poros, viço e uniformidade da pele'
      ],
      resources: [
        'Bioestimuladores de colágeno',
        'Injetáveis de sustentação natural',
        'Tecnologias de firmeza dérmica',
        'Rotina dermatológica personalizada'
      ],
      cfmNote: 'Indicação médica individual: a escolha, combinação e ordem dos procedimentos dependem exclusivamente de avaliação presencial com a dermatologista.',
      svg: `
        <circle cx="180" cy="180" r="144" stroke="#6D2E3B" stroke-opacity="0.16" stroke-width="1.2"/>
        <circle cx="180" cy="180" r="102" stroke="#6D2E3B" stroke-opacity="0.11" stroke-width="1" stroke-dasharray="4 6"/>
        <path d="M180 58C228 58 258 104 256 164C254 224 222 286 180 298C138 286 106 224 104 164C102 104 132 58 180 58Z" stroke="#6D2E3B" stroke-width="1.8" fill="#FFFFFF" fill-opacity="0.72"/>
        <path d="M132 142C148 134 164 134 180 140C196 134 212 134 228 142" stroke="#6D2E3B" stroke-opacity="0.38" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M126 184C144 218 164 236 180 240C196 236 216 218 234 184" stroke="#6D2E3B" stroke-opacity="0.46" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M148 258C160 268 170 272 180 272C190 272 200 268 212 258" stroke="#6D2E3B" stroke-opacity="0.35" stroke-width="1.3" stroke-linecap="round"/>
      `,
      hotspots: [
        {
          id: '01',
          x: 50,
          y: 35,
          eyebrow: 'Ponto 01 · Terço Superior & Expressão',
          title: 'Leveza e descanso do olhar',
          text: 'Avaliação da dinâmica muscular e qualidade da pele na testa e região periocular, respeitando a naturalidade das expressões.'
        },
        {
          id: '02',
          x: 68,
          y: 52,
          eyebrow: 'Ponto 02 · Sustentação Malar & Colágeno',
          title: 'Firmeza sem excesso de volume',
          text: 'Estudo das áreas de sustentação do terço médio para estimular colágeno e preservar a harmonia anatômica sem pesar o rosto.'
        },
        {
          id: '03',
          x: 37,
          y: 72,
          eyebrow: 'Ponto 03 · Contorno Mandibular',
          title: 'Definição suave da linha do rosto',
          text: 'Análise de flacidez cutânea e definição do terço inferior para planejar associações graduais conforme necessidade clínica.'
        }
      ]
    },

    'pos-emagrecimento': {
      tabLabel: 'Pós-Emagrecimento',
      visualTag: 'Frente 02 · Rejuvenescimento Pós-Emagrecimento',
      badge: 'Rejuvenescimento Natural Pós-Emagrecimento',
      title: 'Associação contra flacidez e perda de contorno facial',
      desc: 'Cuidado dermatológico dedicado a quem passou por emagrecimento importante e nota redução de sustentação, pele mais fina ou perda de definição no rosto e pescoço.',
      bookingTopic: 'Rejuvenescimento Pós-Emagrecimento',
      ctaLabel: 'Agendar avaliação pós-emagrecimento',
      concerns: [
        'Flacidez facial e cervical após redução significativa de peso',
        'Perda de contorno mandibular e sensação de rosto “derretido”',
        'Afinamento cutâneo e necessidade de estímulo estrutural de colágeno'
      ],
      resources: [
        'Bioestimuladores de colágeno',
        'Injetáveis de reposição estratégica',
        'Tecnologias de retração e firmeza',
        'Planejamento em etapas graduais'
      ],
      cfmNote: 'Indicação médica individual: o momento ideal de início e a associação entre bioestimuladores, injetáveis e tecnologias são definidos em consulta presencial.',
      svg: `
        <circle cx="180" cy="180" r="144" stroke="#6D2E3B" stroke-opacity="0.16" stroke-width="1.2"/>
        <path d="M180 62C224 62 254 102 252 162C250 220 220 278 180 292C140 278 110 220 108 162C106 102 136 62 180 62Z" stroke="#6D2E3B" stroke-width="1.8" fill="#FFFFFF" fill-opacity="0.72"/>
        <!-- Vetores ascendentes sutis de sustentação -->
        <path d="M126 232C140 202 152 178 158 144" stroke="#6D2E3B" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="5 5"/>
        <path d="M234 232C220 202 208 178 202 144" stroke="#6D2E3B" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="5 5"/>
        <path d="M138 286C154 300 166 306 180 308C194 306 206 300 222 286" stroke="#6D2E3B" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M152 126L158 144L172 134" stroke="#6D2E3B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M208 126L202 144L188 134" stroke="#6D2E3B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      `,
      hotspots: [
        {
          id: '01',
          x: 34,
          y: 44,
          eyebrow: 'Ponto 01 · Têmporas & Vetores Laterais',
          title: 'Reposicionamento de sustentação',
          text: 'Avaliação da perda de suporte estrutural lateral que frequentemente acompanha o emagrecimento acelerado.'
        },
        {
          id: '02',
          x: 66,
          y: 62,
          eyebrow: 'Ponto 02 · Flacidez & Densidade Dérmica',
          title: 'Estímulo intenso de colágeno',
          text: 'Planejamento de bioestimuladores e tecnologias para melhorar espessura, firmeza e resposta elástica da pele.'
        },
        {
          id: '03',
          x: 50,
          y: 83,
          eyebrow: 'Ponto 03 · Contorno Mandibular & Pescoço',
          title: 'Transição rosto-pescoço harmônica',
          text: 'Cuidado integrado entre linha da mandíbula e região cervical para devolver definição sem exageros.'
        }
      ]
    },

    'harmonizacao-glutea': {
      tabLabel: 'Harmonização Glútea',
      visualTag: 'Frente 03 · Harmonização Glútea Personalizada',
      badge: 'Harmonização Glútea Personalizada',
      title: 'Formato, firmeza e contorno respeitando a sua anatomia',
      desc: 'Protocolos médicos individualizados para melhorar qualidade da pele, firmeza tecidual, irregularidades de superfície e harmonia do contorno glúteo com segurança.',
      bookingTopic: 'Harmonização Glútea Personalizada',
      ctaLabel: 'Agendar avaliação de Harmonização Glútea',
      concerns: [
        'Flacidez cutânea e perda de firmeza na região glútea',
        'Irregularidades de textura, depressões e aspectos de celulite',
        'Busca por contorno e formato proporcionais à estrutura corporal'
      ],
      resources: [
        'Bioestimuladores corporais de colágeno',
        'Protocolos de firmeza e textura',
        'Planejamento anatômico individual',
        'Acompanhamento médico seguro'
      ],
      cfmNote: 'Indicação médica individual: toda conduta corporal requer exame físico presencial para avaliar pele, proporções e segurança do procedimento.',
      svg: `
        <circle cx="180" cy="180" r="144" stroke="#6D2E3B" stroke-opacity="0.16" stroke-width="1.2"/>
        <circle cx="180" cy="180" r="108" stroke="#6D2E3B" stroke-opacity="0.1" stroke-width="1" stroke-dasharray="4 6"/>
        <!-- Curvas anatômicas editoriais minimalistas -->
        <path d="M126 78C136 112 132 136 114 166C92 204 96 254 134 282" stroke="#6D2E3B" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M234 78C224 112 228 136 246 166C268 204 264 254 226 282" stroke="#6D2E3B" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M180 124V248" stroke="#6D2E3B" stroke-opacity="0.34" stroke-width="1.3" stroke-linecap="round" stroke-dasharray="4 6"/>
        <path d="M116 218C138 240 160 248 180 236C200 248 222 240 244 218" stroke="#6D2E3B" stroke-opacity="0.52" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M132 154C150 144 210 144 228 154" stroke="#6D2E3B" stroke-opacity="0.28" stroke-width="1.2" stroke-linecap="round"/>
      `,
      hotspots: [
        {
          id: '01',
          x: 34,
          y: 48,
          eyebrow: 'Ponto 01 · Contorno Lateral',
          title: 'Transição suave e proporcional',
          text: 'Análise do desenho lateral e equilíbrio entre cintura, quadril e região glútea respeitando o biotipo individual.'
        },
        {
          id: '02',
          x: 66,
          y: 54,
          eyebrow: 'Ponto 02 · Firmeza & Colágeno Corporal',
          title: 'Qualidade e sustentação da pele',
          text: 'Estímulo de colágeno voltado à melhora da firmeza tecidual, textura e uniformidade da superfície cutânea.'
        },
        {
          id: '03',
          x: 50,
          y: 71,
          eyebrow: 'Ponto 03 · Harmonia & Simetria',
          title: 'Projeção natural e segura',
          text: 'Planejamento personalizado em etapas para resultados coerentes com a anatomia e o movimento corporal.'
        }
      ]
    },

    'dermatologia-clinica': {
      tabLabel: 'Dermatologia Clínica',
      visualTag: 'Frente 04 · Dermatologia Clínica & Tecnologias',
      badge: 'Dermatologia Clínica & Tecnologias',
      title: 'Saúde da pele, lasers e peelings com critério médico',
      desc: 'Diagnóstico preciso e tratamento de alterações clínicas da pele integrados a tecnologias de renovação, controle de manchas e melhora global da textura cutânea.',
      bookingTopic: 'Dermatologia Clínica & Tecnologias (Lasers / Peelings)',
      ctaLabel: 'Agendar consulta de Dermatologia Clínica',
      concerns: [
        'Manchas, melasma, fotoenvelhecimento e alteração de uniformidade',
        'Acne, cicatrizes, poros dilatados, sensibilidade e rosácea',
        'Avaliação clínica preventiva e rotina dermocosmética assertiva'
      ],
      resources: [
        'Lasers dermatológicos',
        'Peelings químicos médicos',
        'Diagnóstico e prescrição clínica',
        'Prevenção e manutenção cutânea'
      ],
      cfmNote: 'Indicação médica individual: o uso de lasers, peelings e prescrições clínicas exige diagnóstico presencial do fototipo, sensibilidade e condição da pele.',
      svg: `
        <circle cx="180" cy="180" r="144" stroke="#6D2E3B" stroke-opacity="0.16" stroke-width="1.2"/>
        <!-- Camadas da pele (Epiderme, Derme, Subcutâneo) + feixe de tecnologia -->
        <rect x="64" y="106" width="232" height="156" rx="22" fill="#FFFFFF" fill-opacity="0.78" stroke="#6D2E3B" stroke-opacity="0.28" stroke-width="1.4"/>
        <path d="M64 152C112 140 156 164 204 152C242 142 268 148 296 154" stroke="#6D2E3B" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M64 204C116 192 162 214 214 202C248 194 274 200 296 206" stroke="#6D2E3B" stroke-opacity="0.5" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M180 62V178" stroke="#6D2E3B" stroke-width="1.5" stroke-dasharray="4 5"/>
        <circle cx="180" cy="178" r="18" fill="#6D2E3B" fill-opacity="0.1" stroke="#6D2E3B" stroke-opacity="0.4"/>
      `,
      hotspots: [
        {
          id: '01',
          x: 50,
          y: 36,
          eyebrow: 'Camada 01 · Superfície & Renovação',
          title: 'Peelings e uniformidade do tom',
          text: 'Cuidado focado em viço, renovação celular controlada, manchas superficiais e melhora da textura.'
        },
        {
          id: '02',
          x: 50,
          y: 52,
          eyebrow: 'Camada 02 · Derme & Tecnologias',
          title: 'Lasers e estímulo profundo',
          text: 'Atuação direcionada a pigmentos, vasos, poros e fibras de colágeno respeitando o fototipo da pele.'
        },
        {
          id: '03',
          x: 72,
          y: 67,
          eyebrow: 'Camada 03 · Saúde & Barreira Cutânea',
          title: 'Acompanhamento clínico contínuo',
          text: 'Diagnóstico dermatológico completo e prescrição personalizada para manter a pele saudável o ano inteiro.'
        }
      ]
    }
  };

  /* ========================================================================
     1. Reveal Editorial (IntersectionObserver com fallback seguro)
     ======================================================================== */
  function initReveal() {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revealInView = () => {
      const limit = (window.innerHeight || 900) + 60;
      elements.forEach((el) => {
        if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top <= limit) {
          el.classList.add('is-visible');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 60px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
    revealInView();
    window.addEventListener('scroll', revealInView, { passive: true });
  }

  /* ========================================================================
     2. Header scrolled + Menu Mobile + Barra Sticky Mobile
     ======================================================================== */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const mobileSticky = document.getElementById('mobile-sticky');

    function closeMobileNav() {
      if (!toggle || !mobileNav) return;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu de navegação');
      mobileNav.hidden = true;
    }

    if (toggle && mobileNav) {
      toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Abrir menu de navegação' : 'Fechar menu de navegação');
        mobileNav.hidden = isOpen;
      });

      document.querySelectorAll('[data-close-mobile]').forEach((el) => {
        el.addEventListener('click', closeMobileNav);
      });
    }

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY || window.pageYOffset;
        if (header) {
          header.classList.toggle('is-scrolled', y > 24);
        }
        if (mobileSticky) {
          const shouldShow = y > 360 && window.innerWidth < 900;
          mobileSticky.hidden = !shouldShow;
        }
        ticking = false;
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  /* ========================================================================
     3. Mapa Interativo de Cuidados da Pele (Abas + Hotspots + Atalhos)
     ======================================================================== */
  function initSkinMap() {
    const tabs = Array.from(document.querySelectorAll('.map-tab'));
    const panel = document.getElementById('map-panel');
    if (!tabs.length || !panel) return;

    const elVisualTag = document.getElementById('map-visual-tag');
    const elDiagramSvg = panel.querySelector('.map-diagram__svg');
    const elHotspots = document.getElementById('map-hotspots');
    const elHotspotEyebrow = document.getElementById('hotspot-eyebrow');
    const elHotspotTitle = document.getElementById('hotspot-title');
    const elHotspotText = document.getElementById('hotspot-text');

    const elBadge = document.getElementById('map-badge');
    const elTitle = document.getElementById('map-title');
    const elDesc = document.getElementById('map-desc');
    const elConcerns = document.getElementById('map-concerns');
    const elResources = document.getElementById('map-resources');
    const elCfmNote = document.getElementById('map-cfm-note');
    const elCta = document.getElementById('map-cta');

    let currentKey = 'rosto-colageno';

    function renderHotspotDetail(hotspot) {
      if (!hotspot) return;
      elHotspotEyebrow.textContent = hotspot.eyebrow;
      elHotspotTitle.textContent = hotspot.title;
      elHotspotText.textContent = hotspot.text;
    }

    function selectHotspot(index, hotspots) {
      const buttons = elHotspots.querySelectorAll('.hotspot-btn');
      buttons.forEach((btn, idx) => {
        const active = idx === index;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      renderHotspotDetail(hotspots[index]);
    }

    function renderTab(key, animate = true) {
      const data = SKIN_MAP_DATA[key];
      if (!data) return;
      currentKey = key;

      tabs.forEach((tab) => {
        const active = tab.dataset.tab === key;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        if (active) {
          panel.setAttribute('aria-labelledby', tab.id);
        }
      });

      const applyContent = () => {
        elVisualTag.textContent = data.visualTag;
        elDiagramSvg.innerHTML = data.svg;

        elHotspots.innerHTML = '';
        data.hotspots.forEach((spot, index) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hotspot-btn' + (index === 0 ? ' is-active' : '');
          btn.style.left = `${spot.x}%`;
          btn.style.top = `${spot.y}%`;
          btn.setAttribute('aria-label', `${spot.eyebrow}: ${spot.title}`);
          btn.setAttribute('aria-pressed', String(index === 0));
          btn.innerHTML = `<span class="hotspot-btn__core">${spot.id}</span>`;
          btn.addEventListener('click', () => selectHotspot(index, data.hotspots));
          elHotspots.appendChild(btn);
        });
        renderHotspotDetail(data.hotspots[0]);

        elBadge.textContent = data.badge;
        elTitle.textContent = data.title;
        elDesc.textContent = data.desc;

        elConcerns.innerHTML = data.concerns.map((item) => `<li>${item}</li>`).join('');
        elResources.innerHTML = data.resources.map((item) => `<span class="chip">${item}</span>`).join('');
        elCfmNote.innerHTML = `<strong>Indicação médica individual:</strong> ${data.cfmNote.replace(/^Indicação médica individual:\s*/i, '')}`;

        if (elCta) {
          const ctaSpan = elCta.querySelector('span');
          if (ctaSpan) ctaSpan.textContent = data.ctaLabel;
          elCta.setAttribute('data-booking-topic', data.bookingTopic);
        }
      };

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!animate || prefersReduced) {
        applyContent();
        return;
      }

      panel.classList.add('is-switching');
      window.setTimeout(() => {
        applyContent();
        panel.classList.remove('is-switching');
      }, 120);
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        if (tab.dataset.tab !== currentKey) {
          renderTab(tab.dataset.tab, true);
        }
      });

      tab.addEventListener('keydown', (event) => {
        let nextIdx = null;
        if (event.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        if (event.key === 'Home') nextIdx = 0;
        if (event.key === 'End') nextIdx = tabs.length - 1;

        if (nextIdx !== null) {
          event.preventDefault();
          tabs[nextIdx].focus();
          renderTab(tabs[nextIdx].dataset.tab, true);
        }
      });
    });

    // Atalhos da faixa inicial de 4 pilares
    document.querySelectorAll('[data-jump-tab]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const targetTab = trigger.getAttribute('data-jump-tab');
        if (targetTab && SKIN_MAP_DATA[targetTab]) {
          renderTab(targetTab, true);
          const section = document.getElementById('mapa-pele');
          if (section) {
            section.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          }
        }
      });
    });

    renderTab('rosto-colageno', false);
  }

  /* ========================================================================
     4. Curva de Colágeno Animada no Scroll (SVG leve no 4G)
     ======================================================================== */
  function initScrollCurve() {
    const path = document.getElementById('collagen-curve-path');
    const section = document.getElementById('pos-emagrecimento');
    if (!path || !section) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const totalLength = path.getTotalLength();

    if (prefersReduced || !totalLength) {
      path.style.strokeDasharray = 'none';
      path.style.strokeDashoffset = '0';
      return;
    }

    path.style.strokeDasharray = `${totalLength}`;
    path.style.strokeDashoffset = `${totalLength}`;

    let rafId = null;
    function updateCurve() {
      rafId = null;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.92;
      const end = vh * 0.22;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height * 0.35)));
      path.style.strokeDashoffset = String(totalLength * (1 - progress));
    }

    function requestUpdate() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateCurve);
    }

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate, { passive: true });
    updateCurve();
  }

  /* ========================================================================
     5. Acordeão de Dúvidas Frequentes
     ======================================================================== */
  function initFaq() {
    const triggers = document.querySelectorAll('.faq-trigger');
    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const targetId = btn.getAttribute('aria-controls');
        const panel = targetId ? document.getElementById(targetId) : null;

        triggers.forEach((other) => {
          if (other !== btn) {
            other.setAttribute('aria-expanded', 'false');
            const otherPanel = document.getElementById(other.getAttribute('aria-controls') || '');
            if (otherPanel) otherPanel.hidden = true;
          }
        });

        btn.setAttribute('aria-expanded', String(!expanded));
        if (panel) panel.hidden = expanded;
      });
    });
  }

  /* ========================================================================
     6. Modal de Agendamento + Mensagem WhatsApp Configurável
     ======================================================================== */
  function initBookingModal() {
    const modal = document.getElementById('booking-modal');
    const closeBtn = document.getElementById('booking-close');
    const form = document.getElementById('booking-form');
    const inputName = document.getElementById('booking-name');
    const selectTopic = document.getElementById('booking-topic');
    const selectPeriod = document.getElementById('booking-period');
    const selectType = document.getElementById('booking-type');
    const previewText = document.getElementById('booking-preview-text');
    const copyBtn = document.getElementById('booking-copy-btn');
    const feedback = document.getElementById('booking-feedback');
    const configNote = document.getElementById('booking-config-note');

    if (!modal || !form) return;

    if (configNote && !WHATSAPP_CONFIG.isPlaceholder) {
      configNote.hidden = true;
    }

    let lastFocused = null;

    function buildMessage() {
      const name = (inputName.value || '').trim();
      const greeting = name ? `Olá! Meu nome é ${name}.` : 'Olá!';
      const topic = selectTopic.value || 'Avaliação Dermatológica';
      const period = selectPeriod.value || 'Indiferente';
      const type = selectType.value || 'Primeira avaliação';

      return `${greeting} Gostaria de solicitar agendamento com a ${WHATSAPP_CONFIG.doctorName} (${WHATSAPP_CONFIG.clinicName}). Interesse principal: ${topic}. Tipo: ${type}. Período de preferência: ${period}.`;
    }

    function updatePreview() {
      previewText.textContent = buildMessage();
    }

    function openModal(topic) {
      lastFocused = document.activeElement;
      if (topic && selectTopic) {
        const hasOption = Array.from(selectTopic.options).some((opt) => opt.value === topic);
        if (hasOption) {
          selectTopic.value = topic;
        }
      }
      feedback.textContent = '';
      updatePreview();
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => {
        if (inputName) inputName.focus();
      }, 30);
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    document.querySelectorAll('[data-open-booking]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const topic = trigger.getAttribute('data-booking-topic') || 'Avaliação Dermatológica';
        openModal(topic);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });

    [inputName, selectTopic, selectPeriod, selectType].forEach((field) => {
      if (!field) return;
      field.addEventListener('input', updatePreview);
      field.addEventListener('change', updatePreview);
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const message = buildMessage();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(message);
            feedback.textContent = 'Mensagem copiada! Pronta para colar no WhatsApp da recepção.';
          } else {
            feedback.textContent = 'Selecione e copie a mensagem acima para enviar à recepção.';
          }
        } catch {
          feedback.textContent = 'Selecione e copie a mensagem acima para enviar à recepção.';
        }
      });
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const message = buildMessage();
      const waUrl = `https://wa.me/${WHATSAPP_CONFIG.phone}?text=${encodeURIComponent(message)}`;

      if (WHATSAPP_CONFIG.isPlaceholder) {
        feedback.textContent = 'Prévia interativa pronta! Na publicação oficial, este botão abre direto o WhatsApp da recepção no Unique Centro Médico com sua mensagem preenchida.';
        return;
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');
      feedback.textContent = 'Abrindo o WhatsApp da recepção...';
    });

    updatePreview();
  }

  /* ========================================================================
     7. Ano Atual + Inicialização
     ======================================================================== */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  initReveal();
  initNavigation();
  initSkinMap();
  initScrollCurve();
  initFaq();
  initBookingModal();
})();
