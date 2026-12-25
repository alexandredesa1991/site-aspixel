/**
 * CEONCO — Centro de Oncologia de Colatina
 * Interações leves, acessíveis e orientadas ao acolhimento.
 */
(function () {
  'use strict';

  /* ========================================================================
     1. Configuração Centralizada de Atendimento (WhatsApp Configurável)
     ======================================================================== */
  var CEONCO_CONFIG = {
    whatsappNumber: '552737210782',
    messages: {
      geral:
        'Olá, equipe do CEONCO Colatina! Gostaria de receber informações sobre atendimento e agendamento.',
      acolhimento:
        'Olá, equipe do CEONCO Colatina! Gostaria de falar com o atendimento acolhedor para tirar algumas dúvidas.',
      oncologia:
        'Olá, equipe do CEONCO Colatina! Gostaria de orientações sobre consulta e acompanhamento em Oncologia.',
      autoimunes:
        'Olá, equipe do CEONCO Colatina! Gostaria de orientações sobre terapias para doenças autoimunes.',
      'primeira-consulta':
        'Olá, equipe do CEONCO Colatina! Estou organizando a primeira consulta e gostaria de confirmar os documentos e horários disponíveis.',
      tratamentos:
        'Olá, equipe do CEONCO Colatina! Gostaria de mais informações sobre o funcionamento dos tratamentos de alta complexidade.',
      familiar:
        'Olá, equipe do CEONCO Colatina! Sou familiar/acompanhante de um paciente e gostaria de receber orientações para o atendimento.'
    }
  };

  function buildWaUrl(message) {
    return (
      'https://wa.me/' +
      CEONCO_CONFIG.whatsappNumber +
      '?text=' +
      encodeURIComponent(message)
    );
  }

  /* ========================================================================
     2. Links Diretos de Atendimento (WhatsApp pré-preenchido)
     ======================================================================== */
  function initWhatsAppLinks() {
    var links = document.querySelectorAll('[data-wa-link]');
    links.forEach(function (link) {
      var ctx = link.getAttribute('data-wa-context') || 'geral';
      var msg = CEONCO_CONFIG.messages[ctx] || CEONCO_CONFIG.messages.geral;
      link.setAttribute('href', buildWaUrl(msg));
    });
  }

  /* ========================================================================
     3. Menu Mobile Acessível
     ======================================================================== */
  function initMobileMenu() {
    var toggle = document.getElementById('menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute(
        'aria-label',
        open ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      if (open) {
        drawer.removeAttribute('hidden');
      } else {
        drawer.setAttribute('hidden', '');
      }
    }

    toggle.addEventListener('click', function () {
      var isExpanded = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isExpanded);
    });

    drawer.querySelectorAll('a').forEach(function (anchor) {
      anchor.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ========================================================================
     4. Interação Assinatura: Guia do Paciente & Familiar (3 Abas Claras)
     ======================================================================== */
  function initGuideTabs() {
    var tabs = Array.prototype.slice.call(
      document.querySelectorAll('[data-guide-tab]')
    );
    var panels = Array.prototype.slice.call(
      document.querySelectorAll('[data-guide-panel]')
    );
    if (!tabs.length || !panels.length) return;

    function activateTab(tab, moveFocus) {
      var targetId = tab.getAttribute('data-guide-tab');

      tabs.forEach(function (item) {
        var isActive = item === tab;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-selected', isActive ? 'true' : 'false');
        item.setAttribute('tabindex', isActive ? '0' : '-1');
      });

      panels.forEach(function (panel) {
        var isMatch = panel.getAttribute('data-guide-panel') === targetId;
        panel.classList.toggle('is-active', isMatch);
        if (isMatch) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
      });

      if (moveFocus) {
        tab.focus();
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', function (event) {
        var nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });
  }

  /* ========================================================================
     5. Checklist Interativo da 1ª Consulta (Aba 1)
     ======================================================================== */
  function initConsultationChecklist() {
    var inputs = Array.prototype.slice.call(
      document.querySelectorAll('[data-check-item]')
    );
    var countEl = document.getElementById('checklist-count');
    var barEl = document.getElementById('checklist-bar');
    var fillEl = document.getElementById('checklist-fill');
    if (!inputs.length || !countEl || !barEl || !fillEl) return;

    function updateProgress() {
      var total = inputs.length;
      var checked = 0;

      inputs.forEach(function (input) {
        var label = input.closest('.checklist-item');
        if (input.checked) {
          checked += 1;
        }
        if (label) {
          label.classList.toggle('is-checked', input.checked);
        }
      });

      var pct = Math.round((checked / total) * 100);
      fillEl.style.width = pct + '%';
      barEl.setAttribute('aria-valuenow', String(checked));

      if (checked === total) {
        countEl.textContent = 'Tudo pronto! ' + checked + ' de ' + total + ' itens separados';
      } else if (checked === 1) {
        countEl.textContent = '1 de ' + total + ' item separado';
      } else {
        countEl.textContent = checked + ' de ' + total + ' itens separados';
      }
    }

    inputs.forEach(function (input) {
      input.addEventListener('change', updateProgress);
    });

    updateProgress();
  }

  /* ========================================================================
     6. Acordeão de Dúvidas Frequentes para Familiares (Aba 3)
     ======================================================================== */
  function initFaqAccordion() {
    var container = document.querySelector('[data-accordion]');
    if (!container) return;

    var triggers = Array.prototype.slice.call(
      container.querySelectorAll('.faq-trigger')
    );

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var item = trigger.closest('.faq-item');
        var panelId = trigger.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        if (!item || !panel) return;

        var isOpen = trigger.getAttribute('aria-expanded') === 'true';

        // Fecha os demais para manter a leitura serena e organizada
        triggers.forEach(function (other) {
          if (other !== trigger) {
            var otherItem = other.closest('.faq-item');
            var otherPanelId = other.getAttribute('aria-controls');
            var otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
            other.setAttribute('aria-expanded', 'false');
            if (otherItem) otherItem.classList.remove('is-open');
            if (otherPanel) otherPanel.setAttribute('hidden', '');
          }
        });

        trigger.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        item.classList.toggle('is-open', !isOpen);
        if (isOpen) {
          panel.setAttribute('hidden', '');
        } else {
          panel.removeAttribute('hidden');
        }
      });
    });
  }

  /* ========================================================================
     7. Formulário Rápido de Acolhimento -> Atendimento WhatsApp
     ======================================================================== */
  function initIntakeForm() {
    var form = document.getElementById('intake-form');
    var feedback = document.getElementById('form-feedback');
    if (!form || !feedback) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var nomeInput = form.querySelector('#nome-contato');
      var perfilInput = form.querySelector('#perfil-contato');
      var assuntoInput = form.querySelector('#assunto-contato');
      var msgInput = form.querySelector('#mensagem-contato');

      var nome = nomeInput ? nomeInput.value.trim() : '';
      var perfil = perfilInput ? perfilInput.value : 'Paciente';
      var assunto = assuntoInput ? assuntoInput.value : 'Agendamento de 1ª consulta';
      var observacao = msgInput ? msgInput.value.trim() : '';

      if (nome.length < 2) {
        feedback.classList.remove('is-ok');
        feedback.textContent = 'Por favor, informe seu nome para iniciarmos o atendimento.';
        if (nomeInput) nomeInput.focus();
        return;
      }

      var lines = [
        'Olá, equipe do CEONCO Colatina!',
        'Meu nome é ' + nome + ' (' + perfil + ').',
        'Assunto: ' + assunto + '.'
      ];

      if (observacao) {
        lines.push('Observação: ' + observacao);
      }

      var url = buildWaUrl(lines.join('\n'));

      feedback.classList.add('is-ok');
      feedback.textContent = 'Abrindo o atendimento acolhedor do CEONCO...';

      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  /* ========================================================================
     8. Reveal Suave (respeitando prefers-reduced-motion)
     ======================================================================== */
  function initReveal() {
    var items = Array.prototype.slice.call(
      document.querySelectorAll('[data-reveal]')
    );
    if (!items.length) return;

    var reduceMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ========================================================================
     9. Barra Sticky Mobile após rolar o Hero
     ======================================================================== */
  function initMobileStickyBar() {
    var bar = document.getElementById('mobile-sticky-bar');
    if (!bar) return;

    function updateBar() {
      var shouldShow = window.scrollY > 240;
      bar.classList.toggle('is-visible', shouldShow);
    }

    window.addEventListener('scroll', updateBar, { passive: true });
    updateBar();
  }

  /* Inicialização */
  initWhatsAppLinks();
  initMobileMenu();
  initGuideTabs();
  initConsultationChecklist();
  initFaqAccordion();
  initIntakeForm();
  initReveal();
  initMobileStickyBar();
})();
