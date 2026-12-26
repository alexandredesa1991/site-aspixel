(() => {
  'use strict';

  const WHATSAPP_NUMBER = '5527999661999';
  const ADDRESS_TEXT = 'Av. João XXIII, 1105 — Boa Vista, São Mateus - ES, CEP 29931-225';
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const HOTSPOTS = {
    injecao: {
      tag: 'DIAGNÓSTICO 01 · SCANNER AUTOMOTIVO',
      title: 'Injeção Eletrônica & Diagnóstico',
      desc: 'Leitura computadorizada para identificar falhas no painel, perda de desempenho ou consumo elevado — diagnóstico preciso antes de trocar qualquer peça.',
      service: 'Luz no Painel / Injeção'
    },
    oleo: {
      tag: 'MANUTENÇÃO 02 · MOTOR & FILTROS',
      title: 'Troca de Óleo & Filtros',
      desc: 'Lubrificante na viscosidade recomendada para o seu motor junto de filtros de óleo, ar, combustível e cabine para preservar a durabilidade do conjunto.',
      service: 'Troca de Óleo'
    },
    freios: {
      tag: 'SEGURANÇA 03 · RODAGEM & CHASSI',
      title: 'Freios, Suspensão & Alinhamento',
      desc: 'Inspeção no elevador hidráulico para eliminar barulhos, folgas e puxões na direção — pastilhas, discos, amortecedores, pneus e alinhamento.',
      service: 'Barulho em Freios/Suspensão'
    },
    pecas: {
      tag: 'AGILIDADE 04 · BALCÃO INTEGRADO',
      title: 'Auto Peças no Local',
      desc: 'Peças de reposição disponíveis no próprio endereço da oficina na Av. João XXIII: aplicação conferida pelo mecânico e menos tempo de carro parado.',
      service: 'Orçamento de Peças'
    }
  };

  /* ------------------------------------------------------------------
     Utilidades
  ------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function buildWhatsAppUrl(text) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  async function copyToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(successMsg);
    } catch (_err) {
      showToast('Não foi possível copiar automaticamente.');
    }
  }

  /* ------------------------------------------------------------------
     Ano atual no rodapé
  ------------------------------------------------------------------ */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------
     Reveal progressivo + Contadores
  ------------------------------------------------------------------ */
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    revealNodes.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealNodes.forEach((el) => revealObserver.observe(el));
  }

  const counters = document.querySelectorAll('[data-counter]');
  if (!REDUCED_MOTION && 'IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.getAttribute('data-counter') || '0');
          const prefix = el.getAttribute('data-prefix') || '';
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 900;
          const start = performance.now();

          function tick(now) {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);
            const formatted = current >= 1000 ? current.toLocaleString('pt-BR') : String(current);
            el.textContent = `${prefix}${formatted}${suffix}`;
            if (progress < 1) {
              window.requestAnimationFrame(tick);
            }
          }

          window.requestAnimationFrame(tick);
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ------------------------------------------------------------------
     Header Scroll + Barra Sticky Mobile
  ------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const stickyBar = document.getElementById('mobile-sticky-bar');
  const hero = document.getElementById('topo');

  function updateScrollState() {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
    }
    if (stickyBar && hero) {
      const heroBottom = hero.offsetTop + hero.offsetHeight - 120;
      stickyBar.classList.toggle('is-visible', y > heroBottom);
    }
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  /* ------------------------------------------------------------------
     Drawer Mobile
  ------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const closeDrawerEls = document.querySelectorAll('[data-close-drawer]');

  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.hidden = !open;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      setDrawerOpen(mobileDrawer.hidden);
    });
    closeDrawerEls.forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
     Hotspots interativos sobre a fotografia da oficina
  ------------------------------------------------------------------ */
  const hotspotButtons = document.querySelectorAll('[data-hotspot]');
  const hotspotTagEl = document.getElementById('hotspot-tag');
  const hotspotTitleEl = document.getElementById('hotspot-title');
  const hotspotDescEl = document.getElementById('hotspot-desc');
  const hotspotAddBtn = document.getElementById('hotspot-add-btn');

  function selectHotspot(key) {
    const info = HOTSPOTS[key];
    if (!info) return;

    hotspotButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-hotspot') === key);
    });

    if (hotspotTagEl) hotspotTagEl.textContent = info.tag;
    if (hotspotTitleEl) hotspotTitleEl.textContent = info.title;
    if (hotspotDescEl) hotspotDescEl.textContent = info.desc;
    if (hotspotAddBtn) hotspotAddBtn.setAttribute('data-add-service', info.service);
  }

  hotspotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectHotspot(btn.getAttribute('data-hotspot'));
    });
  });

  /* ------------------------------------------------------------------
     Checklist de Revisão & Pré-Orçamento Rápido
  ------------------------------------------------------------------ */
  const serviceCheckboxes = Array.from(
    document.querySelectorAll('#checklist-options input[type="checkbox"]')
  );
  const urgencyRadios = Array.from(document.querySelectorAll('input[name="urgencia"]'));
  const carModelInput = document.getElementById('car-model');
  const carNotesInput = document.getElementById('car-notes');
  const quickCarChips = document.querySelectorAll('[data-car-example]');

  const summaryCountEl = document.getElementById('summary-count');
  const summaryServicesEl = document.getElementById('summary-services');
  const summaryCarEl = document.getElementById('summary-car');
  const summaryUrgencyEl = document.getElementById('summary-urgency');
  const summaryMessageEl = document.getElementById('summary-message');
  const whatsappSendBtn = document.getElementById('whatsapp-send-btn');
  const mobileStickyWa = document.getElementById('mobile-sticky-wa');
  const copySummaryBtn = document.getElementById('copy-summary-btn');
  const resetChecklistBtn = document.getElementById('reset-checklist-btn');

  let currentMessage = '';

  function getSelectedServices() {
    return serviceCheckboxes.filter((cb) => cb.checked).map((cb) => cb.value);
  }

  function getSelectedUrgency() {
    const checked = urgencyRadios.find((r) => r.checked);
    return checked ? checked.value : 'Hoje';
  }

  function syncCheckedVisualState() {
    serviceCheckboxes.forEach((cb) => {
      const tile = cb.closest('.check-tile');
      if (tile) tile.classList.toggle('is-checked', cb.checked);
    });
    urgencyRadios.forEach((radio) => {
      const pill = radio.closest('.urgency-pill');
      if (pill) pill.classList.toggle('is-checked', radio.checked);
    });
  }

  function composeMessage(services, carModel, notes, urgency) {
    const lines = [
      'Olá, equipe da CP Mecânica & Auto Peças!',
      'Montei um pré-orçamento rápido pelo site:'
    ];

    if (services.length > 0) {
      lines.push('');
      lines.push('Serviços / Itens:');
      services.forEach((item) => lines.push(`• ${item}`));
    } else {
      lines.push('');
      lines.push('• Gostaria de agendar uma avaliação para o meu carro.');
    }

    if (carModel) {
      lines.push(`• Veículo: ${carModel}`);
    }
    if (notes) {
      lines.push(`• Detalhe: ${notes}`);
    }
    lines.push(`• Urgência: ${urgency}`);
    lines.push('');
    lines.push('Podem me passar uma orientação ou horário disponível?');

    return lines.join('\n');
  }

  function updateChecklistSummary() {
    syncCheckedVisualState();

    const services = getSelectedServices();
    const carModel = carModelInput ? carModelInput.value.trim() : '';
    const notes = carNotesInput ? carNotesInput.value.trim() : '';
    const urgency = getSelectedUrgency();

    if (summaryCountEl) {
      const n = services.length;
      summaryCountEl.textContent = n === 1 ? '1 item' : `${n} itens`;
    }

    if (summaryServicesEl) {
      summaryServicesEl.innerHTML = '';
      if (services.length === 0) {
        const empty = document.createElement('span');
        empty.className = 'summary-empty';
        empty.textContent = 'Marque ao lado o que o seu carro precisa (ou envie mensagem livre).';
        summaryServicesEl.appendChild(empty);
      } else {
        services.forEach((item) => {
          const tag = document.createElement('span');
          tag.className = 'summary-tag';
          tag.textContent = item;
          summaryServicesEl.appendChild(tag);
        });
      }
    }

    if (summaryCarEl) {
      summaryCarEl.textContent = carModel || 'A informar no WhatsApp';
    }

    if (summaryUrgencyEl) {
      summaryUrgencyEl.textContent = urgency;
    }

    currentMessage = composeMessage(services, carModel, notes, urgency);

    if (summaryMessageEl) {
      summaryMessageEl.textContent = currentMessage;
    }

    const waUrl = buildWhatsAppUrl(currentMessage);
    if (whatsappSendBtn) {
      whatsappSendBtn.setAttribute('href', waUrl);
    }
    if (mobileStickyWa && services.length > 0) {
      mobileStickyWa.setAttribute('href', waUrl);
    }
  }

  serviceCheckboxes.forEach((cb) => {
    cb.addEventListener('change', updateChecklistSummary);
  });

  urgencyRadios.forEach((radio) => {
    radio.addEventListener('change', updateChecklistSummary);
  });

  if (carModelInput) {
    carModelInput.addEventListener('input', updateChecklistSummary);
  }
  if (carNotesInput) {
    carNotesInput.addEventListener('input', updateChecklistSummary);
  }

  quickCarChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!carModelInput) return;
      carModelInput.value = chip.getAttribute('data-car-example') || '';
      updateChecklistSummary();
      carModelInput.focus();
    });
  });

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', () => {
      copyToClipboard(currentMessage, 'Pré-orçamento copiado! Agora é só colar no WhatsApp.');
    });
  }

  if (resetChecklistBtn) {
    resetChecklistBtn.addEventListener('click', () => {
      serviceCheckboxes.forEach((cb) => {
        cb.checked = false;
      });
      if (carModelInput) carModelInput.value = '';
      if (carNotesInput) carNotesInput.value = '';
      const firstUrgency = urgencyRadios[0];
      if (firstUrgency) firstUrgency.checked = true;
      updateChecklistSummary();
      showToast('Seleção limpa.');
    });
  }

  // Botões nos cards de serviço e no Hero que adicionam item ao Checklist
  const addServiceButtons = document.querySelectorAll('[data-add-service]');
  const checklistSection = document.getElementById('checklist');

  addServiceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetService = btn.getAttribute('data-add-service');
      const checkbox = serviceCheckboxes.find((cb) => cb.value === targetService);
      if (checkbox) {
        checkbox.checked = true;
        updateChecklistSummary();
        showToast(`"${targetService}" adicionado ao pré-orçamento!`);
      }
      if (checklistSection) {
        checklistSection.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      }
    });
  });

  updateChecklistSummary();

  /* ------------------------------------------------------------------
     Copiar endereço na seção de localização
  ------------------------------------------------------------------ */
  const copyAddressBtn = document.getElementById('copy-address-btn');
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener('click', () => {
      copyToClipboard(ADDRESS_TEXT, 'Endereço copiado!');
    });
  }

  /* ------------------------------------------------------------------
     FAQ Accordion acessível
  ------------------------------------------------------------------ */
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!item || !panel) return;

      const willOpen = !item.classList.contains('is-open');

      document.querySelectorAll('.faq-item.is-open').forEach((openItem) => {
        if (openItem === item) return;
        openItem.classList.remove('is-open');
        const otherBtn = openItem.querySelector('.faq-trigger');
        const otherPanelId = otherBtn ? otherBtn.getAttribute('aria-controls') : null;
        const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.hidden = true;
      });

      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      panel.hidden = !willOpen;
    });
  });
})();
