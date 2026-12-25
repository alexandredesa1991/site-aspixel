(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5527998016447';

  // 1. Header elevation on scroll
  const header = document.getElementById('site-header');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  // 2. Mobile drawer navigation
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuToggle && mobileDrawer) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
      mobileDrawer.hidden = true;
    };

    const toggleMenu = () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMenu();
      } else {
        menuToggle.setAttribute('aria-expanded', 'true');
        menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
        mobileDrawer.hidden = false;
      }
    };

    menuToggle.addEventListener('click', toggleMenu);
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  // 3. Scroll reveal (safe fallback for reduced motion / no IO)
  const revealItems = document.querySelectorAll('[data-reveal]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  // 4. Auto-Checagem Rápida de Sintomas do Sono & DTM
  const QUESTIONS = {
    ronco: { label: 'Ronco frequente / pausas respiratórias', domain: 'sono' },
    cansaco: { label: 'Acordar cansado(a) / sono não reparador', domain: 'sono' },
    mandibula: { label: 'Dor na mandíbula ou cabeça ao acordar', domain: 'dtm' },
    ranger: { label: 'Ranger ou apertar os dentes', domain: 'dtm' }
  };

  const ANSWER_TEXT = {
    sim: 'com frequência',
    'as-vezes': 'às vezes',
    nao: 'não percebido'
  };

  const state = {
    answers: {
      ronco: null,
      cansaco: null,
      mandibula: null,
      ranger: null
    },
    city: 'Linhares - ES'
  };

  const countEl = document.getElementById('checker-count');
  const barEl = document.getElementById('checker-bar');
  const badgeEl = document.getElementById('summary-badge');
  const titleEl = document.getElementById('summary-title');
  const bodyEl = document.getElementById('summary-body');
  const tagsEl = document.getElementById('summary-tags');
  const cityEl = document.getElementById('summary-city');
  const waBtnEl = document.getElementById('checker-wa-btn');
  const resetBtnEl = document.getElementById('checker-reset');

  const optionBtns = document.querySelectorAll('.option-btn');
  const cityBtns = document.querySelectorAll('.city-btn');

  function updateSummary() {
    const keys = Object.keys(state.answers);
    const answeredKeys = keys.filter((k) => state.answers[k] !== null);
    const totalAnswered = answeredKeys.length;

    if (countEl) countEl.textContent = `${totalAnswered} / ${keys.length}`;
    if (barEl) barEl.style.width = `${(totalAnswered / keys.length) * 100}%`;
    if (cityEl) cityEl.textContent = state.city;

    // Classify active signals (sim or as-vezes)
    const activeSignals = keys.filter(
      (k) => state.answers[k] === 'sim' || state.answers[k] === 'as-vezes'
    );
    const sonoScore = ['ronco', 'cansaco'].reduce((acc, k) => {
      if (state.answers[k] === 'sim') return acc + 2;
      if (state.answers[k] === 'as-vezes') return acc + 1;
      return acc;
    }, 0);

    const dtmScore = ['mandibula', 'ranger'].reduce((acc, k) => {
      if (state.answers[k] === 'sim') return acc + 2;
      if (state.answers[k] === 'as-vezes') return acc + 1;
      return acc;
    }, 0);

    let badgeText = 'AGUARDANDO RESPOSTAS';
    let titleText = 'Seu resumo informativo aparece aqui em tempo real.';
    let bodyText =
      'Marque os sinais ao lado para visualizar quais frentes — Odontologia do Sono, DTM/Dor Facial ou Bruxismo — podem ser investigadas na sua avaliação presencial com a Dra. Emanuele Polese.';
    let focusSummary = 'Avaliação em Odontologia do Sono e DTM';

    if (totalAnswered > 0) {
      if (sonoScore > 0 && dtmScore > 0) {
        badgeText = 'AVALIAÇÃO INTEGRADA · SONO + DTM';
        titleText = 'Seus sinais envolvem tanto a qualidade do sono quanto a região mandibular.';
        bodyText =
          'Ronco, cansaço ao acordar, tensão na mandíbula e apertamento dental frequentemente caminham juntos. Uma avaliação clínica presencial permite investigar as duas frentes com precisão e definir a conduta mais segura para o seu caso.';
        focusSummary = 'Avaliação Integrada (Odontologia do Sono + DTM/Bruxismo)';
      } else if (sonoScore > 0) {
        badgeText = 'FOCO INFORMATIVO · ODONTOLOGIA DO SONO';
        titleText = 'Vale investigar a qualidade do seu sono e das vias aéreas.';
        bodyText =
          'Os sinais marcados são comuns em quadros de ronco ou distúrbios respiratórios do sono. Na consulta presencial, a Dra. Emanuele avalia se há indicação de investigação do sono e se o aparelho intraoral sob medida pode ser uma opção para você.';
        focusSummary = 'Avaliação em Odontologia do Sono (Ronco / Apneia)';
      } else if (dtmScore > 0) {
        badgeText = 'FOCO INFORMATIVO · DTM & BRUXISMO';
        titleText = 'Seus sinais apontam sobrecarga na mandíbula ou nos dentes.';
        bodyText =
          'Desconforto facial ao acordar, estalos e apertamento dental merecem exame clínico da articulação temporomandibular (ATM) e da musculatura para proteger seus dentes e buscar mais conforto no dia a dia.';
        focusSummary = 'Avaliação de DTM, Dor Facial e Bruxismo';
      } else {
        badgeText = 'PREVENÇÃO & ACOMPANHAMENTO';
        titleText = 'Sem sinais marcantes informados até o momento.';
        bodyText =
          'Mesmo sem desconfortos frequentes, você pode agendar uma consulta preventiva para cuidar da sua saúde bucal, da mordida ou tirar dúvidas sobre qualidade do sono.';
        focusSummary = 'Consulta preventiva / esclarecimento de dúvidas';
      }
    }

    if (badgeEl) badgeEl.textContent = badgeText;
    if (titleEl) titleEl.textContent = titleText;
    if (bodyEl) bodyEl.textContent = bodyText;

    // Render tags
    if (tagsEl) {
      tagsEl.innerHTML = '';
      if (activeSignals.length === 0) {
        const span = document.createElement('span');
        span.className = 'summary-tag summary-tag--muted';
        span.textContent =
          totalAnswered === 0
            ? 'Nenhum sinal marcado ainda'
            : 'Nenhum sinal positivo marcado';
        tagsEl.appendChild(span);
      } else {
        activeSignals.forEach((k) => {
          const span = document.createElement('span');
          span.className = 'summary-tag';
          const intensity = ANSWER_TEXT[state.answers[k]];
          span.textContent = `${QUESTIONS[k].label} (${intensity})`;
          tagsEl.appendChild(span);
        });
      }
    }

    // Build pre-filled WhatsApp message
    let messageLines = [
      `Olá, Dra. Emanuele Polese! Fiz a auto-checagem educativa no site e gostaria de agendar uma avaliação em ${state.city}.`
    ];

    if (activeSignals.length > 0) {
      messageLines.push('');
      messageLines.push('Sinais que marquei:');
      activeSignals.forEach((k) => {
        messageLines.push(`• ${QUESTIONS[k].label}: ${ANSWER_TEXT[state.answers[k]]}`);
      });
      messageLines.push(`Interesse inicial: ${focusSummary}.`);
    } else if (totalAnswered > 0) {
      messageLines.push(`Interesse inicial: ${focusSummary}.`);
    }

    messageLines.push('Quais horários estão disponíveis?');

    if (waBtnEl) {
      const encoded = encodeURIComponent(messageLines.join('\n'));
      waBtnEl.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`;
    }
  }

  optionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const q = btn.dataset.q;
      const val = btn.dataset.val;
      if (!q || !val) return;

      state.answers[q] = val;

      // Update pressed state inside same fieldset
      const fieldset = btn.closest('.question-card');
      if (fieldset) {
        fieldset.classList.add('is-answered');
        fieldset.querySelectorAll('.option-btn').forEach((sibling) => {
          const isMatch = sibling === btn;
          sibling.classList.toggle('is-selected', isMatch);
          sibling.setAttribute('aria-pressed', String(isMatch));
        });
      }

      updateSummary();
    });
  });

  cityBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.dataset.city;
      if (!chosen) return;
      state.city = chosen;

      cityBtns.forEach((sibling) => {
        const isMatch = sibling === btn;
        sibling.classList.toggle('is-selected', isMatch);
        sibling.setAttribute('aria-pressed', String(isMatch));
      });

      updateSummary();
    });
  });

  if (resetBtnEl) {
    resetBtnEl.addEventListener('click', () => {
      Object.keys(state.answers).forEach((k) => {
        state.answers[k] = null;
      });
      optionBtns.forEach((btn) => {
        btn.classList.remove('is-selected');
        btn.setAttribute('aria-pressed', 'false');
      });
      document.querySelectorAll('.question-card').forEach((card) => {
        card.classList.remove('is-answered');
      });
      updateSummary();
    });
  }

  // Initial state sync
  updateSummary();

  // Dynamic year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
