/* ==========================================================================
   DRA. THAÍS REIS MONTEIRO — MÉDICA · CRM-ES 18.826
   Interações leves 4G:
   1. Vitrine Interativa de Tecnologias & Protocolos (5 abas + sync cidade)
   2. Seletor Interativo das 3 Cidades (Nova Venécia · São Mateus · Vila Valério)
   3. Reveal Editorial Anti-FOUC + Menu Mobile + Barra Sticky Discreta
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5527998261891';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CITIES = {
    'nova-venecia': {
      name: 'Nova Venécia',
      ufName: 'Nova Venécia - ES',
      tag: 'CLÍNICA DRA. THAÍS REIS · UNIDADE SEDE',
      address: 'Rua Leopoldo Ayres de Farias, 29, Sala 01 — Bairro Filomena, CEP 29830-000, Nova Venécia - ES',
      note: 'Atendimento presencial na clínica principal mediante agendamento prévio pelo WhatsApp oficial.',
      mapsLabel: 'Ver clínica no Google Maps',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Rua+Leopoldo+Ayres+de+Farias,+29,+Bairro+Filomena,+Nova+Ven%C3%A9cia+-+ES,+29830-000'
    },
    'sao-mateus': {
      name: 'São Mateus',
      ufName: 'São Mateus - ES',
      tag: 'ATENDIMENTO PRESENCIAL PROGRAMADO',
      address: 'Atendimentos presenciais programados em São Mateus - ES.',
      note: 'Consulte pelo WhatsApp as próximas datas disponíveis na agenda de São Mateus e o endereço de atendimento.',
      mapsLabel: 'Abrir região de São Mateus no Maps',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=S%C3%A3o+Mateus+-+ES'
    },
    'vila-valerio': {
      name: 'Vila Valério',
      ufName: 'Vila Valério - ES',
      tag: 'ATENDIMENTO PRESENCIAL PROGRAMADO',
      address: 'Atendimentos presenciais programados em Vila Valério - ES.',
      note: 'Consulte pelo WhatsApp as próximas datas disponíveis na agenda de Vila Valério e reserve seu horário.',
      mapsLabel: 'Abrir região de Vila Valério no Maps',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Vila+Val%C3%A9rio+-+ES'
    }
  };

  const PROTOCOLS = {
    xerf: {
      index: 'PROTOCOLO 01 / 05',
      category: 'Tecnologia Facial',
      title: 'XERF',
      shortLabel: 'XERF',
      tagline: 'Tecnologia de ponta em rejuvenescimento facial sem descaracterizar sua expressão.',
      how:
        'O XERF é uma tecnologia moderna voltada ao estímulo térmico controlado nas camadas da pele, promovendo melhora progressiva da firmeza, textura e qualidade cutânea com foco em naturalidade e conforto durante a sessão.',
      indications: [
        'Pacientes que buscam rejuvenescimento facial global com aspecto descansado e natural.',
        'Sinais iniciais ou moderados de flacidez facial, pescoço e contorno mandibular.',
        'Quem deseja tecnologia de alta precisão integrada a um plano médico personalizado.'
      ],
      recovery: 'Retorno rápido à rotina, conforme avaliação',
      conduct: 'Planejamento presencial individualizado',
      svg: `
        <svg viewBox="0 0 180 180" width="160" height="160" fill="none">
          <circle cx="90" cy="90" r="74" stroke="#C6A797" stroke-width="1" stroke-dasharray="4 4"/>
          <circle cx="90" cy="90" r="52" stroke="#9B735E" stroke-width="1.2"/>
          <circle cx="90" cy="90" r="28" fill="#DFC7B9" fill-opacity="0.35" stroke="#33231D" stroke-width="1"/>
          <path d="M90 16V44M90 136V164M16 90H44M136 90H164" stroke="#9B735E" stroke-width="1.2" stroke-linecap="round"/>
        </svg>
      `
    },
    hipro: {
      index: 'PROTOCOLO 02 / 05',
      category: 'Ultrassom Microfocado',
      title: 'HIPRO',
      shortLabel: 'HIPRO',
      tagline: 'Ultrassom microfocado para estímulo profundo de colágeno, firmeza e contorno.',
      how:
        'O HIPRO entrega energia de ultrassom microfocado em pontos precisos e diferentes profundidades, estimulando a neocolagênese e auxiliando na definição do contorno facial sem necessidade de cortes cirúrgicos.',
      indications: [
        'Melhora da firmeza da face, linha da mandíbula, região submentoniana e pescoço.',
        'Prevenção e tratamento de flacidez leve a moderada com efeito progressivo.',
        'Pacientes que priorizam protocolos minimamente invasivos e resultado elegante.'
      ],
      recovery: 'Atividades habituais no mesmo dia, conforme orientação médica',
      conduct: 'Mapeamento anatômico individual em consulta',
      svg: `
        <svg viewBox="0 0 180 180" width="160" height="160" fill="none">
          <path d="M26 116C48 74 72 56 90 56C108 56 132 74 154 116" stroke="#33231D" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M38 128C56 94 74 78 90 78C106 78 124 94 142 128" stroke="#9B735E" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M54 140C68 114 80 102 90 102C100 102 112 114 126 140" stroke="#C6A797" stroke-width="1.2" stroke-linecap="round"/>
          <circle cx="90" cy="40" r="6" fill="#DFC7B9" stroke="#33231D" stroke-width="1.2"/>
          <line x1="90" y1="46" x2="90" y2="146" stroke="#C6A797" stroke-dasharray="3 4"/>
        </svg>
      `
    },
    'fios-aptos': {
      index: 'PROTOCOLO 03 / 05',
      category: 'Sustentação Facial',
      title: 'Fios Aptos',
      shortLabel: 'Fios Aptos',
      tagline: 'Reposicionamento suave dos tecidos e estímulo de colágeno com naturalidade.',
      how:
        'Os Fios Aptos são fios absorvíveis de alta tecnologia desenvolvidos para promover sustentação mecânica delicada e bioestímulo progressivo, preservando a mobilidade e a identidade natural da expressão facial.',
      indications: [
        'Reposicionamento sutil do terço médio, contorno facial e região mandibular.',
        'Pacientes que buscam sustentação sem excesso de volume artificial.',
        'Associação estratégica com tecnologias de estímulo de colágeno após diagnóstico.'
      ],
      recovery: 'Cuidados locais leves nos primeiros dias após o procedimento',
      conduct: 'Avaliação facial detalhada e técnica médica específica',
      svg: `
        <svg viewBox="0 0 180 180" width="160" height="160" fill="none">
          <path d="M40 140C62 112 76 74 140 38" stroke="#33231D" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M54 148C74 120 92 84 148 54" stroke="#9B735E" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M32 124C56 96 72 62 126 30" stroke="#C6A797" stroke-width="1.2" stroke-linecap="round"/>
          <circle cx="90" cy="90" r="64" stroke="#DFC7B9" stroke-width="1" stroke-dasharray="3 5"/>
        </svg>
      `
    },
    pellets: {
      index: 'PROTOCOLO 04 / 05',
      category: 'Implantes Subcutâneos',
      title: 'Pellets',
      shortLabel: 'Pellets',
      tagline: 'Implantes subcutâneos conduzidos exclusivamente sob avaliação médica individualizada.',
      how:
        'Os implantes subcutâneos (Pellets) são planejados apenas após consulta médica detalhada, investigação clínica e exames laboratoriais, visando uma conduta criteriosa, segura e alinhada às necessidades de cada paciente.',
      indications: [
        'Indicação estritamente médica baseada em sintomas clínicos e exames atualizados.',
        'Acompanhamento contínuo com revisão periódica de metas e segurança.',
        'Protocolo personalizado sem fórmulas padronizadas ou indicações genéricas.'
      ],
      recovery: 'Procedimento ambulatorial com orientações simples no local',
      conduct: 'Exige consulta médica e análise criteriosa de exames',
      svg: `
        <svg viewBox="0 0 180 180" width="160" height="160" fill="none">
          <rect x="64" y="42" width="52" height="96" rx="26" fill="#DFC7B9" fill-opacity="0.32" stroke="#33231D" stroke-width="1.2"/>
          <rect x="78" y="60" width="24" height="60" rx="12" stroke="#9B735E" stroke-width="1.2"/>
          <circle cx="90" cy="90" r="72" stroke="#C6A797" stroke-width="1" stroke-dasharray="4 4"/>
        </svg>
      `
    },
    cirurgias: {
      index: 'PROTOCOLO 05 / 05',
      category: 'Procedimentos Médicos',
      title: 'Lipoenxertia & Cirurgias Íntimas',
      shortLabel: 'Lipoenxertia e Cirurgias Íntimas',
      tagline: 'Ninfoplastia e lipoenxertia planejadas com rigor técnico, acolhimento e total discrição.',
      how:
        'Procedimentos cirúrgicos como Ninfoplastia e Lipoenxertia são conduzidos em ambiente adequado, com escuta sensível às queixas funcionais e estéticas, preparo pré-operatório completo e acompanhamento próximo em todo o pós-operatório.',
      indications: [
        'Ninfoplastia e procedimentos íntimos voltados ao conforto, bem-estar e autoestima.',
        'Lipoenxertia planejada sob avaliação anatômica e indicação médica criteriosa.',
        'Atendimento sigiloso, acolhedor e com orientações claras do preparo à recuperação.'
      ],
      recovery: 'Tempo de repouso e retorno definidos conforme o procedimento',
      conduct: 'Consulta reservada, exames pré-operatórios e seguimento próximo',
      svg: `
        <svg viewBox="0 0 180 180" width="160" height="160" fill="none">
          <path d="M90 28C118 54 134 80 134 104C134 128 114 148 90 148C66 148 46 128 46 104C46 80 62 54 90 28Z" fill="#DFC7B9" fill-opacity="0.28" stroke="#33231D" stroke-width="1.2"/>
          <path d="M90 52C106 70 116 88 116 104C116 118 104 130 90 130C76 130 64 118 64 104C64 88 74 70 90 52Z" stroke="#9B735E" stroke-width="1.2"/>
          <circle cx="90" cy="90" r="74" stroke="#C6A797" stroke-width="1" stroke-dasharray="3 5"/>
        </svg>
      `
    }
  };

  const state = {
    city: 'nova-venecia',
    protocol: 'xerf',
    interest: 'XERF'
  };

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function buildCityInterestMessage(cityKey, interest) {
    const city = CITIES[cityKey] || CITIES['nova-venecia'];
    if (!interest || interest === 'Avaliação Médica Geral') {
      return `Olá! Gostaria de agendar uma avaliação médica com a Dra. Thaís Reis em ${city.name}.`;
    }
    return `Olá! Gostaria de agendar uma avaliação com a Dra. Thaís Reis em ${city.name} sobre ${interest}.`;
  }

  /* ------------------------------------------------------------------------
     1. Editorial Reveal (Anti-FOUC seguro)
     ------------------------------------------------------------------------ */
  function initReveal() {
    const elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -28px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     2. Menu Mobile Acessível
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;

    function closeMenu() {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu de navegação');
      menu.hidden = true;
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Fechar menu de navegação');
        menu.hidden = false;
      }
    });

    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !menu.hidden) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Sincronização Global de Cidade & Links WhatsApp
     ------------------------------------------------------------------------ */
  function syncGlobalCityUI() {
    const city = CITIES[state.city] || CITIES['nova-venecia'];
    const protocol = PROTOCOLS[state.protocol] || PROTOCOLS.xerf;

    // Pills rápidas no Hero
    document.querySelectorAll('[data-city-trigger]').forEach((btn) => {
      const active = btn.dataset.cityTrigger === state.city;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // Opções rádio no Seletor das 3 Cidades
    document.querySelectorAll('[data-city-select]').forEach((btn) => {
      const active = btn.dataset.citySelect === state.city;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    // Cartão resumo das 3 Cidades
    const detailTag = document.getElementById('city-detail-tag');
    const detailName = document.getElementById('city-detail-name');
    const detailAddress = document.getElementById('city-detail-address');
    const detailNote = document.getElementById('city-detail-note');
    const waPreview = document.getElementById('wa-message-preview');
    const conciergeBtn = document.getElementById('concierge-wa-btn');
    const conciergeLabel = document.getElementById('concierge-wa-label');
    const mapsBtn = document.getElementById('city-maps-btn');
    const mapsLabel = document.getElementById('city-maps-label');

    const conciergeMessage = buildCityInterestMessage(state.city, state.interest);

    if (detailTag) detailTag.textContent = city.tag;
    if (detailName) detailName.textContent = city.ufName;
    if (detailAddress) detailAddress.textContent = city.address;
    if (detailNote) detailNote.textContent = city.note;
    if (waPreview) waPreview.textContent = `“${conciergeMessage}”`;
    if (conciergeBtn) conciergeBtn.href = buildWhatsAppUrl(conciergeMessage);
    if (conciergeLabel) conciergeLabel.textContent = `Agendar em ${city.name}`;
    if (mapsBtn) mapsBtn.href = city.mapsUrl;
    if (mapsLabel) mapsLabel.textContent = city.mapsLabel;

    // Atualiza botão & dica de cidade no Painel de Protocolos
    const protoWaBtn = document.getElementById('proto-wa-btn');
    const protoWaLabel = document.getElementById('proto-wa-label');
    const protoCityHint = document.getElementById('proto-city-hint');
    const protoMessage = buildCityInterestMessage(state.city, protocol.shortLabel);

    if (protoWaBtn) protoWaBtn.href = buildWhatsAppUrl(protoMessage);
    if (protoWaLabel) protoWaLabel.textContent = `Agendar avaliação para ${protocol.title}`;
    if (protoCityHint) {
      protoCityHint.innerHTML = `Cidade selecionada: <strong>${city.ufName}</strong> · <a href="#atendimento">trocar cidade</a>`;
    }

    // Atualiza CTAs gerais e Barra Sticky Mobile
    const genericCityMsg = buildCityInterestMessage(state.city, 'Avaliação Médica Geral');
    document.querySelectorAll('[data-wa-sync]').forEach((link) => {
      link.href = buildWhatsAppUrl(genericCityMsg);
    });

    const stickyCityLabel = document.getElementById('sticky-city-label');
    const stickyWaBtn = document.getElementById('sticky-wa-btn');
    if (stickyCityLabel) stickyCityLabel.textContent = `${city.name} · ES`;
    if (stickyWaBtn) stickyWaBtn.href = buildWhatsAppUrl(genericCityMsg);
  }

  /* ------------------------------------------------------------------------
     4. Vitrine Interativa de Tecnologias & Protocolos
     ------------------------------------------------------------------------ */
  function initProtocols() {
    const tabs = Array.from(document.querySelectorAll('[data-protocol]'));
    const panel = document.getElementById('panel-protocol');
    if (!tabs.length || !panel) return;

    const elIndex = document.getElementById('proto-index');
    const elCategory = document.getElementById('proto-category');
    const elEmblem = document.getElementById('proto-emblem');
    const elTitle = document.getElementById('proto-title');
    const elTagline = document.getElementById('proto-tagline');
    const elHow = document.getElementById('proto-how');
    const elIndications = document.getElementById('proto-indications');
    const elRecovery = document.getElementById('proto-recovery');
    const elConduct = document.getElementById('proto-conduct');

    function renderProtocol(key, animate = true) {
      const data = PROTOCOLS[key];
      if (!data) return;

      state.protocol = key;

      tabs.forEach((tab) => {
        const isCurrent = tab.dataset.protocol === key;
        tab.classList.toggle('is-active', isCurrent);
        tab.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        tab.setAttribute('tabindex', isCurrent ? '0' : '-1');
      });

      const activeTab = tabs.find((tab) => tab.dataset.protocol === key);
      if (activeTab) {
        panel.setAttribute('aria-labelledby', activeTab.id);
      }

      const applyContent = () => {
        if (elIndex) elIndex.textContent = data.index;
        if (elCategory) elCategory.textContent = data.category;
        if (elEmblem) elEmblem.innerHTML = data.svg;
        if (elTitle) elTitle.textContent = data.title;
        if (elTagline) elTagline.textContent = data.tagline;
        if (elHow) elHow.textContent = data.how;
        if (elRecovery) elRecovery.textContent = data.recovery;
        if (elConduct) elConduct.textContent = data.conduct;

        if (elIndications) {
          elIndications.innerHTML = '';
          data.indications.forEach((item) => {
            const li = document.createElement('li');
            li.textContent = item;
            elIndications.appendChild(li);
          });
        }

        syncGlobalCityUI();
      };

      if (!animate || prefersReducedMotion) {
        applyContent();
        return;
      }

      panel.classList.add('is-switching');
      window.setTimeout(() => {
        applyContent();
        panel.classList.remove('is-switching');
      }, 130);
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        renderProtocol(tab.dataset.protocol, true);
      });

      tab.addEventListener('keydown', (event) => {
        let nextIdx = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIdx = (idx + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIdx = (idx - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIdx = 0;
        } else if (event.key === 'End') {
          nextIdx = tabs.length - 1;
        }

        if (nextIdx !== null) {
          event.preventDefault();
          tabs[nextIdx].focus();
          renderProtocol(tabs[nextIdx].dataset.protocol, true);
        }
      });
    });

    renderProtocol(state.protocol, false);
  }

  /* ------------------------------------------------------------------------
     5. Seletor Interativo das 3 Cidades + Interesses
     ------------------------------------------------------------------------ */
  function initCityConcierge() {
    // Atalhos de cidade no Hero
    document.querySelectorAll('[data-city-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.cityTrigger;
        if (!CITIES[key]) return;
        state.city = key;
        syncGlobalCityUI();
      });
    });

    // Cartões de cidade no Seletor das 3 Cidades
    document.querySelectorAll('[data-city-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.citySelect;
        if (!CITIES[key]) return;
        state.city = key;
        syncGlobalCityUI();
      });
    });

    // Chips de interesse
    const interestChips = Array.from(document.querySelectorAll('[data-interest]'));
    interestChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const value = chip.dataset.interest;
        state.interest = value;
        interestChips.forEach((item) => {
          const active = item.dataset.interest === value;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        syncGlobalCityUI();
      });
    });

    syncGlobalCityUI();
  }

  /* ------------------------------------------------------------------------
     6. Barra Sticky Discreta no Mobile (após rolar o Hero)
     ------------------------------------------------------------------------ */
  function initStickyMobileBar() {
    const bar = document.getElementById('mobile-sticky-bar');
    const hero = document.querySelector('.hero');
    if (!bar || !hero) return;

    function updateVisibility() {
      const rect = hero.getBoundingClientRect();
      const shouldShow = rect.bottom < 120;
      bar.classList.toggle('is-visible', shouldShow);
    }

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(() => {
            updateVisibility();
            ticking = false;
          });
        }
      },
      { passive: true }
    );

    updateVisibility();
  }

  /* Inicialização */
  initReveal();
  initMobileMenu();
  initProtocols();
  initCityConcierge();
  initStickyMobileBar();
})();
