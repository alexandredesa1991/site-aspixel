(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5527998721977';

  const SERVICES = {
    avaliacao: {
      label: 'Avaliação / Limpeza',
      phrase: 'uma Avaliação / Limpeza',
      guidance:
        'A recepção confirma o melhor dia e horário disponível para sua avaliação ou limpeza de rotina direto pelo WhatsApp.'
    },
    implante: {
      label: 'Implante ou Prótese',
      phrase: 'uma avaliação de Implante ou Prótese',
      guidance:
        'Todo planejamento de implante ou prótese começa com avaliação clínica presencial para analisar seu caso com calma.'
    },
    ortodontia: {
      label: 'Aparelho / Ortodontia',
      phrase: 'atendimento de Aparelho / Ortodontia',
      guidance:
        'Informe no WhatsApp se você busca iniciar o tratamento ortodôntico ou fazer acompanhamento/manutenção.'
    },
    urgencia: {
      label: 'Dor ou Urgência',
      phrase: 'um encaixe para Dor ou Urgência',
      guidance:
        'Em casos de dor ou desconforto agudo, nossa equipe prioriza verificar o encaixe mais rápido possível no Centro.'
    }
  };

  const SHIFTS = {
    manha: {
      label: 'Início da Manhã',
      phrase: 'no Início da Manhã (antes do expediente)'
    },
    almoco: {
      label: 'Horário de Almoço',
      phrase: 'no Horário de Almoço'
    },
    'fim-expediente': {
      label: 'Fim do Expediente',
      phrase: 'no Fim do Expediente (após o trabalho)'
    }
  };

  const state = {
    service: 'avaliacao',
    shift: 'almoco',
    name: ''
  };

  const serviceButtons = Array.from(document.querySelectorAll('[data-service]'));
  const shiftButtons = Array.from(document.querySelectorAll('[data-shift]'));
  const pickServiceButtons = Array.from(document.querySelectorAll('[data-pick-service]'));
  const nameInput = document.getElementById('patientName');

  const summaryServiceEl = document.getElementById('summaryService');
  const summaryShiftEl = document.getElementById('summaryShift');
  const previewTextEl = document.getElementById('waPreviewText');
  const guidanceEl = document.getElementById('serviceGuidance');
  const waSendBtn = document.getElementById('waSendBtn');
  const mobileStickyWa = document.getElementById('mobileStickyWa');
  const copyMsgBtn = document.getElementById('copyMsgBtn');
  const copyMsgLabel = document.getElementById('copyMsgLabel');

  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  function sanitizeName(raw) {
    return raw.replace(/\s+/g, ' ').trim();
  }

  function buildMessage() {
    const service = SERVICES[state.service] || SERVICES.avaliacao;
    const shift = SHIFTS[state.shift] || SHIFTS.almoco;
    const cleanName = sanitizeName(state.name);
    const intro = cleanName
      ? `Olá, equipe da DTL Odontologia! Meu nome é ${cleanName} e gostaria de verificar um horário para`
      : 'Olá, equipe da DTL Odontologia! Gostaria de verificar um horário para';

    return `${intro} ${service.phrase} ${shift.phrase}, aí no Centro de Linhares.`;
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function renderScheduler() {
    const service = SERVICES[state.service] || SERVICES.avaliacao;
    const shift = SHIFTS[state.shift] || SHIFTS.almoco;
    const message = buildMessage();
    const waUrl = buildWhatsAppUrl(message);

    serviceButtons.forEach((btn) => {
      const selected = btn.dataset.service === state.service;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
    });

    shiftButtons.forEach((btn) => {
      const selected = btn.dataset.shift === state.shift;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
    });

    if (summaryServiceEl) summaryServiceEl.textContent = service.label;
    if (summaryShiftEl) summaryShiftEl.textContent = shift.label;
    if (previewTextEl) previewTextEl.textContent = message;
    if (guidanceEl) guidanceEl.textContent = service.guidance;
    if (waSendBtn) waSendBtn.setAttribute('href', waUrl);
    if (mobileStickyWa) mobileStickyWa.setAttribute('href', waUrl);
  }

  serviceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.service;
      if (next && SERVICES[next]) {
        state.service = next;
        renderScheduler();
      }
    });
  });

  shiftButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.shift;
      if (next && SHIFTS[next]) {
        state.shift = next;
        renderScheduler();
      }
    });
  });

  if (nameInput) {
    nameInput.addEventListener('input', (event) => {
      state.name = event.target.value;
      renderScheduler();
    });
  }

  // Botões nos cards de especialidades selecionam automaticamente no Agendador Expresso
  pickServiceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetService = btn.dataset.pickService;
      if (targetService && SERVICES[targetService]) {
        state.service = targetService;
        renderScheduler();
      }
      const schedulerEl = document.getElementById('agendador');
      if (schedulerEl) {
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        schedulerEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  // Copiar mensagem pronta
  let copyTimer = null;
  if (copyMsgBtn && copyMsgLabel) {
    copyMsgBtn.addEventListener('click', async () => {
      const message = buildMessage();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(message);
        } else {
          const temp = document.createElement('textarea');
          temp.value = message;
          temp.setAttribute('readonly', '');
          temp.style.position = 'absolute';
          temp.style.left = '-9999px';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        copyMsgLabel.textContent = 'Texto copiado!';
      } catch (_err) {
        copyMsgLabel.textContent = 'Selecione e copie acima';
      }

      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        copyMsgLabel.textContent = 'Copiar texto';
      }, 2400);
    });
  }

  // Menu mobile acessível
  function setMobileMenu(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileMenu.hidden = !open;
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMobileMenu(false);
        navToggle.focus();
      }
    });
  }

  // Reveal suave com IntersectionObserver e fallback reduced-motion
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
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
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  renderScheduler();
})();
