(function () {
  'use strict';

  var WHATSAPP_NUMBER = '5527999793568';
  var CLINIC_ADDRESS = 'Rua Monsenhor Pedrinha, 1483 (Pavimento 01) - Centro, Linhares - ES, CEP 29900-161';

  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildWhatsAppUrl(message) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) {
          resolve();
        } else {
          reject(new Error('Copy command failed'));
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  /* ========================================================================
     1. Triagem Interativa de Especialidade
     ======================================================================== */
  var triageState = {
    specialtyId: 'ortodontia',
    specialtyTitle: 'Ortodontia e Alinhadores',
    specialtyGoal: 'alinhar meu sorriso (Ortodontia e Alinhadores)',
    period: 'Manhã',
    patientName: ''
  };

  var specialtyCards = Array.prototype.slice.call(document.querySelectorAll('.triage-card'));
  var periodPills = Array.prototype.slice.call(document.querySelectorAll('.period-pill'));
  var patientNameInput = document.getElementById('patient-name');
  var summarySpecialtyEl = document.getElementById('summary-specialty');
  var summaryPeriodEl = document.getElementById('summary-period');
  var messagePreviewEl = document.getElementById('triage-message-preview');
  var triageWhatsappLink = document.getElementById('triage-whatsapp-link');
  var syncedWhatsappLinks = Array.prototype.slice.call(document.querySelectorAll('[data-wa-sync]'));
  var copyTriageBtn = document.getElementById('copy-triage-btn');
  var copyTriageLabel = document.getElementById('copy-triage-label');

  function formatTriageMessage() {
    var cleanName = triageState.patientName.trim();
    var greeting = cleanName ? 'Olá! Me chamo ' + cleanName + ' e gostaria' : 'Olá! Gostaria';
    var periodPhrase = triageState.period === 'Sábado'
      ? 'Tenho preferência para atendimento no Sábado (conforme disponibilidade).'
      : 'Meu melhor período para atendimento é ' + triageState.period + '.';

    return (
      greeting +
      ' de agendar uma avaliação na Leal Clinic Odontologia para ' +
      triageState.specialtyGoal +
      '. ' +
      periodPhrase
    );
  }

  function updateTriageUI() {
    var message = formatTriageMessage();
    var waUrl = buildWhatsAppUrl(message);

    if (summarySpecialtyEl) {
      summarySpecialtyEl.textContent = triageState.specialtyTitle;
    }
    if (summaryPeriodEl) {
      summaryPeriodEl.textContent = triageState.period;
    }
    if (messagePreviewEl) {
      messagePreviewEl.textContent = message;
    }
    if (triageWhatsappLink) {
      triageWhatsappLink.setAttribute('href', waUrl);
    }

    syncedWhatsappLinks.forEach(function (link) {
      link.setAttribute('href', waUrl);
    });
  }

  function selectSpecialtyByCard(card) {
    if (!card) return;
    specialtyCards.forEach(function (item) {
      var active = item === card;
      item.classList.toggle('is-selected', active);
      item.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    triageState.specialtyId = card.getAttribute('data-specialty-id') || 'ortodontia';
    triageState.specialtyTitle = card.getAttribute('data-specialty-title') || 'Ortodontia e Alinhadores';
    triageState.specialtyGoal = card.getAttribute('data-specialty-goal') || 'alinhar meu sorriso (Ortodontia e Alinhadores)';
    updateTriageUI();
  }

  function selectPeriodByPill(pill) {
    if (!pill) return;
    periodPills.forEach(function (item) {
      var active = item === pill;
      item.classList.toggle('is-selected', active);
      item.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    triageState.period = pill.getAttribute('data-period') || 'Manhã';
    updateTriageUI();
  }

  specialtyCards.forEach(function (card, index) {
    card.addEventListener('click', function () {
      selectSpecialtyByCard(card);
    });

    card.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        var next = specialtyCards[(index + 1) % specialtyCards.length];
        selectSpecialtyByCard(next);
        next.focus();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        var prev = specialtyCards[(index - 1 + specialtyCards.length) % specialtyCards.length];
        selectSpecialtyByCard(prev);
        prev.focus();
      }
    });
  });

  periodPills.forEach(function (pill, index) {
    pill.addEventListener('click', function () {
      selectPeriodByPill(pill);
    });

    pill.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        var next = periodPills[(index + 1) % periodPills.length];
        selectPeriodByPill(next);
        next.focus();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        var prev = periodPills[(index - 1 + periodPills.length) % periodPills.length];
        selectPeriodByPill(prev);
        prev.focus();
      }
    });
  });

  if (patientNameInput) {
    patientNameInput.addEventListener('input', function (event) {
      triageState.patientName = event.target.value || '';
      updateTriageUI();
    });
  }

  // Botões "Selecionar na triagem" na grade de Especialidades
  var specialtyShortcutBtns = Array.prototype.slice.call(document.querySelectorAll('[data-select-specialty]'));
  specialtyShortcutBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-select-specialty');
      var matchingCard = specialtyCards.find(function (card) {
        return card.getAttribute('data-specialty-id') === targetId;
      });
      if (matchingCard) {
        selectSpecialtyByCard(matchingCard);
      }
      var triageSection = document.getElementById('triagem');
      if (triageSection) {
        triageSection.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    });
  });

  if (copyTriageBtn && copyTriageLabel) {
    var copyTriageTimer = null;
    copyTriageBtn.addEventListener('click', function () {
      var message = formatTriageMessage();
      copyToClipboard(message)
        .then(function () {
          copyTriageLabel.textContent = 'Mensagem copiada!';
          clearTimeout(copyTriageTimer);
          copyTriageTimer = setTimeout(function () {
            copyTriageLabel.textContent = 'Copiar mensagem';
          }, 2400);
        })
        .catch(function () {
          copyTriageLabel.textContent = 'Use o botão do WhatsApp acima';
          clearTimeout(copyTriageTimer);
          copyTriageTimer = setTimeout(function () {
            copyTriageLabel.textContent = 'Copiar mensagem';
          }, 2600);
        });
    });
  }

  // Inicializa estado padrão
  updateTriageUI();

  /* ========================================================================
     2. Copiar Endereço
     ======================================================================== */
  var copyAddressBtn = document.getElementById('copy-address-btn');
  var copyAddressLabel = document.getElementById('copy-address-label');
  if (copyAddressBtn && copyAddressLabel) {
    var copyAddressTimer = null;
    copyAddressBtn.addEventListener('click', function () {
      copyToClipboard(CLINIC_ADDRESS)
        .then(function () {
          copyAddressLabel.textContent = 'Endereço copiado!';
          clearTimeout(copyAddressTimer);
          copyAddressTimer = setTimeout(function () {
            copyAddressLabel.textContent = 'Copiar endereço';
          }, 2400);
        })
        .catch(function () {
          copyAddressLabel.textContent = 'R. Monsenhor Pedrinha, 1483';
        });
    });
  }

  /* ========================================================================
     3. Menu Mobile Acessível
     ======================================================================== */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  function closeMobileMenu() {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
    mobileNav.hidden = true;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      menuToggle.setAttribute('aria-label', isOpen ? 'Abrir menu de navegação' : 'Fechar menu de navegação');
      mobileNav.hidden = isOpen;
    });

    var mobileNavLinks = Array.prototype.slice.call(mobileNav.querySelectorAll('a'));
    mobileNavLinks.forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        closeMobileMenu();
        menuToggle.focus();
      }
    });
  }

  /* ========================================================================
     4. Scroll: Header + Barra Sticky Mobile
     ======================================================================== */
  var siteHeader = document.getElementById('site-header');
  var mobileSticky = document.getElementById('mobile-sticky');
  var scrollTicking = false;

  function handleScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', y > 24);
    }
    if (mobileSticky) {
      mobileSticky.classList.toggle('is-visible', y > 320);
    }
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(handleScroll);
      }
    },
    { passive: true }
  );
  handleScroll();

  /* ========================================================================
     5. Staggered Editorial Reveal (Seguro com Anti-FOUC)
     ======================================================================== */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  function revealAll() {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      }
    );

    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ========================================================================
     6. Ano Atual no Rodapé
     ======================================================================== */
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
