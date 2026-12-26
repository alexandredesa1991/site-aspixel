/**
 * Multiaço Produtos Siderúrgicos — Prancha Blueprint, Seletor de 5 Unidades e Montador B2B
 * WhatsApp oficial: (27) 99856-5951 | Secundário: (27) 99870-0510
 */
(() => {
  'use strict';

  const WA_PRIMARY = '5527998565951';
  const WA_SECONDARY = '5527998700510';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildWaUrl(phone, message) {
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  /* -------------------------------------------------------------------------
     Catálogo e Unidades Reais (ES & Sul da BA)
     ------------------------------------------------------------------------- */
  const UNITS = {
    'nova-venecia': {
      key: 'nova-venecia',
      city: 'Nova Venécia',
      label: 'Nova Venécia (ES)',
      badge: 'UNIDADE MATRIZ · ES',
      title: 'Multiaço Nova Venécia',
      address: 'Rua Hermogenia Franco Santos, 1409 — Nova Venécia, ES',
      phone: '(27) 2464-2670',
      phoneHref: 'tel:+552724642670',
      desc: 'Unidade sede no Noroeste do Espírito Santo, atendendo construtoras, engenheiros, serralherias e produtores rurais de Nova Venécia e região.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Rua+Hermogenia+Franco+Santos+1409+Nova+Venecia+ES'
    },
    serra: {
      key: 'serra',
      city: 'Serra',
      label: 'Serra (ES)',
      badge: 'FILIAL GRANDE VITÓRIA · ES',
      title: 'Multiaço Serra',
      address: 'Polo Industrial e Comercial — Serra, ES',
      phone: '(27) 3328-3434',
      phoneHref: 'tel:+552733283434',
      desc: 'Atendimento ágil para construtoras, serralherias e indústrias de Serra, Vitória, Vila Velha, Cariacica e toda a Grande Vitória.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Multiaco+Produtos+Siderurgicos+Serra+ES'
    },
    'sao-mateus': {
      key: 'sao-mateus',
      city: 'São Mateus',
      label: 'São Mateus (ES)',
      badge: 'FILIAL NORTE CAPIXABA · ES',
      title: 'Multiaço São Mateus',
      address: 'Litoral e Norte Capixaba — São Mateus, ES',
      phone: '(27) 3763-1688',
      phoneHref: 'tel:+552737631688',
      desc: 'Fornecimento siderúrgico completo para obras civis, galpões, serralherias e projetos no Litoral Norte do Espírito Santo.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Multiaco+Produtos+Siderurgicos+Sao+Mateus+ES'
    },
    pinheiros: {
      key: 'pinheiros',
      city: 'Pinheiros',
      label: 'Pinheiros (ES)',
      badge: 'FILIAL NORTE · ES',
      title: 'Multiaço Pinheiros',
      address: 'Atendimento Regional — Pinheiros, ES',
      phone: 'WhatsApp (27) 99856-5951',
      phoneHref: 'https://wa.me/5527998565951',
      desc: 'Suporte comercial próximo para obras residenciais, serralherias, estruturas metálicas e agronegócio em Pinheiros e cidades vizinhas.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Multiaco+Produtos+Siderurgicos+Pinheiros+ES'
    },
    'teixeira-de-freitas': {
      key: 'teixeira-de-freitas',
      city: 'Teixeira de Freitas',
      label: 'Teixeira de Freitas (BA)',
      badge: 'FILIAL EXTREMO SUL · BA',
      title: 'Multiaço Teixeira de Freitas',
      address: 'Extremo Sul da Bahia — Teixeira de Freitas, BA',
      phone: '(73) 3291-1248',
      phoneHref: 'tel:+557332911248',
      desc: 'Presença consolidada no Extremo Sul da Bahia levando aço estrutural, chapas, tubos, vergalhões e telhas com pronta resposta comercial.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Multiaco+Produtos+Siderurgicos+Teixeira+de+Freitas+BA'
    }
  };

  const ITEM_LABELS = {
    vergalhoes: 'Vergalhões & Colunas (CA-50 / CA-60 / Treliças)',
    perfis: 'Perfis Estruturais (U simples/enrijecido, Vigas I e W)',
    chapas: 'Chapas Metálicas (FF, FQ, Galvanizada, Xadrez, Grossa)',
    tubos: 'Tubos Redondos, Quadrados & Metalon',
    telhas: 'Telhas Metálicas & Termoacústicas (Sanduíche)',
    'arames-telas': 'Arames, Telas Soldadas & Barras / Cantoneiras'
  };

  const PRESETS = {
    obra: ['vergalhoes', 'arames-telas'],
    serralheria: ['tubos', 'chapas', 'arames-telas'],
    galpao: ['perfis', 'telhas', 'chapas'],
    limpar: []
  };

  const state = {
    unit: 'nova-venecia',
    delivery: 'A definir com vendedor'
  };

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  }

  /* -------------------------------------------------------------------------
     1. Menu Mobile Drawer (#menu-toggle / #mobile-drawer)
     ------------------------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    const setOpen = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute(
        'aria-label',
        open ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      drawer.hidden = !open;
    };

    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!open);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth >= 960 && !drawer.hidden) setOpen(false);
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------------------------
     2. Prancha Blueprint Interativa no Hero (.bp-tab / .bp-svg)
     ------------------------------------------------------------------------- */
  function initBlueprintBoard() {
    const tabs = Array.from(document.querySelectorAll('.bp-tab[data-bp-tab]'));
    const svgs = Array.from(document.querySelectorAll('.bp-svg[data-bp-svg]'));
    const codeEl = document.getElementById('bp-code');
    if (!tabs.length || !svgs.length) return;

    const activate = (key) => {
      tabs.forEach((tab) => {
        const isActive = tab.getAttribute('data-bp-tab') === key;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
        if (isActive && codeEl) {
          const code = tab.getAttribute('data-bp-code');
          if (code) codeEl.textContent = code;
        }
      });

      svgs.forEach((svg) => {
        svg.classList.toggle('is-active', svg.getAttribute('data-bp-svg') === key);
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-bp-tab');
        if (key) activate(key);
      });
    });
  }

  /* -------------------------------------------------------------------------
     3. Sincronização de Unidades + Montador B2B + Prévia WhatsApp
     ------------------------------------------------------------------------- */
  function initQuoteAndUnits() {
    const unitChips = Array.from(document.querySelectorAll('.unit-chip[data-unit]'));
    const heroUnitBtns = Array.from(document.querySelectorAll('[data-pick-unit]'));
    const mapNodes = Array.from(document.querySelectorAll('.map-node[data-map-unit]'));
    const unitRows = Array.from(document.querySelectorAll('.unit-row[data-unit-card]'));
    const checkboxes = Array.from(
      document.querySelectorAll('#builder-items input[type="checkbox"][name="item"]')
    );
    const catalogButtons = Array.from(document.querySelectorAll('.btn-add-quote[data-toggle-item]'));
    const deliveryPills = Array.from(document.querySelectorAll('.delivery-pill[data-delivery]'));
    const presetBtns = Array.from(document.querySelectorAll('[data-preset]'));
    const applyPresetBtns = Array.from(document.querySelectorAll('[data-apply-preset]'));

    const detailsInput = document.getElementById('quote-details');
    const nameInput = document.getElementById('quote-name');

    // Summary elements
    const summaryCount = document.getElementById('summary-count');
    const summaryUnitName = document.getElementById('summary-unit-name');
    const summaryUnitPhone = document.getElementById('summary-unit-phone');
    const summaryPreview = document.getElementById('summary-preview');
    const summaryAlert = document.getElementById('summary-alert');
    const btnPrimary = document.getElementById('btn-send-wa-primary');
    const btnSecondary = document.getElementById('btn-send-wa-secondary');
    const btnCopy = document.getElementById('btn-copy-quote');
    const stickyCount = document.getElementById('sticky-count');
    const stickyWaLink = document.getElementById('sticky-wa-link');

    // Unit directory card elements
    const udBadge = document.getElementById('ud-badge');
    const udTitle = document.getElementById('ud-title');
    const udAddress = document.getElementById('ud-address');
    const udPhone = document.getElementById('ud-phone');
    const udDesc = document.getElementById('ud-desc');
    const udQuoteBtn = document.getElementById('ud-quote-btn');
    const udMapsLink = document.getElementById('ud-maps-link');

    function getSelectedItems() {
      return checkboxes.filter((cb) => cb.checked).map((cb) => cb.value);
    }

    function syncItemVisuals() {
      const selected = new Set(getSelectedItems());

      checkboxes.forEach((cb) => {
        const label = cb.closest('.item-check');
        if (label) label.classList.toggle('is-checked', cb.checked);
      });

      catalogButtons.forEach((btn) => {
        const itemKey = btn.getAttribute('data-toggle-item');
        const isAdded = Boolean(itemKey && selected.has(itemKey));
        btn.classList.toggle('is-added', isAdded);
        btn.setAttribute('aria-pressed', String(isAdded));

        const iconEl = btn.querySelector('.btn-add-quote__icon');
        const labelEl = btn.querySelector('.btn-add-quote__label');
        if (iconEl) iconEl.textContent = isAdded ? '✓' : '+';
        if (labelEl) {
          labelEl.textContent = isAdded
            ? 'Incluído na Lista de Orçamento'
            : 'Incluir na Lista de Orçamento';
        }

        const card = btn.closest('.steel-card');
        if (card) card.classList.toggle('is-in-quote', isAdded);
      });
    }

    function buildQuoteMessage() {
      const unitData = UNITS[state.unit] || UNITS['nova-venecia'];
      const items = getSelectedItems();
      const details = detailsInput ? detailsInput.value.trim() : '';
      const customer = nameInput ? nameInput.value.trim() : '';

      const lines = [
        'Olá, equipe Multiaço! Gostaria de solicitar um orçamento de produtos siderúrgicos.',
        '',
        `• Unidade mais próxima: ${unitData.label}`
      ];

      if (items.length > 0) {
        lines.push('• Materiais selecionados:');
        items.forEach((key) => {
          lines.push(`  - ${ITEM_LABELS[key] || key}`);
        });
      }

      if (details) {
        lines.push(`• Medidas / quantidades / observações: ${details}`);
      }

      lines.push(`• Modalidade: ${state.delivery}`);

      if (customer) {
        lines.push(`• Solicitante: ${customer}`);
      }

      return {
        text: lines.join('\n'),
        itemCount: items.length,
        hasContent: items.length > 0 || Boolean(details)
      };
    }

    function updateSummary() {
      syncItemVisuals();

      const unitData = UNITS[state.unit] || UNITS['nova-venecia'];
      const { text, itemCount, hasContent } = buildQuoteMessage();

      if (summaryCount) {
        summaryCount.textContent = itemCount === 1 ? '1 item' : `${itemCount} itens`;
      }
      if (stickyCount) {
        stickyCount.textContent = String(itemCount);
      }
      if (summaryUnitName) {
        summaryUnitName.textContent = unitData.label;
      }
      if (summaryUnitPhone) {
        summaryUnitPhone.textContent = unitData.phone;
        summaryUnitPhone.setAttribute('href', unitData.phoneHref);
        if (unitData.phoneHref.startsWith('http')) {
          summaryUnitPhone.setAttribute('target', '_blank');
          summaryUnitPhone.setAttribute('rel', 'noopener noreferrer');
        } else {
          summaryUnitPhone.removeAttribute('target');
          summaryUnitPhone.removeAttribute('rel');
        }
      }

      if (summaryPreview) {
        summaryPreview.textContent = text;
      }
      if (summaryAlert) {
        summaryAlert.hidden = hasContent;
      }

      const primaryUrl = buildWaUrl(WA_PRIMARY, text);
      const secondaryUrl = buildWaUrl(WA_SECONDARY, text);

      if (btnPrimary) btnPrimary.setAttribute('href', primaryUrl);
      if (btnSecondary) btnSecondary.setAttribute('href', secondaryUrl);
      if (stickyWaLink) stickyWaLink.setAttribute('href', primaryUrl);
    }

    function selectUnit(unitKey) {
      const unitData = UNITS[unitKey];
      if (!unitData) return;
      state.unit = unitKey;

      // Builder chips
      unitChips.forEach((chip) => {
        const active = chip.getAttribute('data-unit') === unitKey;
        chip.classList.toggle('is-selected', active);
        chip.setAttribute('aria-checked', String(active));
      });

      // Corridor map nodes
      mapNodes.forEach((node) => {
        node.classList.toggle('is-active', node.getAttribute('data-map-unit') === unitKey);
      });

      // Units directory rows
      unitRows.forEach((row) => {
        const active = row.getAttribute('data-unit-card') === unitKey;
        row.classList.toggle('is-active', active);
        row.setAttribute('aria-selected', String(active));
      });

      // Unit detail card
      if (udBadge) udBadge.textContent = unitData.badge;
      if (udTitle) udTitle.textContent = unitData.title;
      if (udAddress) udAddress.textContent = unitData.address;
      if (udPhone) {
        udPhone.textContent = unitData.phone;
        udPhone.setAttribute('href', unitData.phoneHref);
        if (unitData.phoneHref.startsWith('http')) {
          udPhone.setAttribute('target', '_blank');
          udPhone.setAttribute('rel', 'noopener noreferrer');
        } else {
          udPhone.removeAttribute('target');
          udPhone.removeAttribute('rel');
        }
      }
      if (udDesc) udDesc.textContent = unitData.desc;
      if (udQuoteBtn) {
        udQuoteBtn.setAttribute('data-select-and-scroll', unitData.key);
        udQuoteBtn.textContent = `Cotar para ${unitData.city}`;
      }
      if (udMapsLink) {
        udMapsLink.setAttribute('href', unitData.mapsUrl);
      }

      updateSummary();
    }

    function applyPreset(presetKey) {
      const targetItems = PRESETS[presetKey];
      if (!Array.isArray(targetItems)) return;
      const set = new Set(targetItems);
      checkboxes.forEach((cb) => {
        cb.checked = set.has(cb.value);
      });
      updateSummary();
    }

    // Event bindings: Unit selectors
    unitChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.getAttribute('data-unit');
        if (key) selectUnit(key);
      });
    });

    heroUnitBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-pick-unit');
        if (key) {
          selectUnit(key);
          scrollToSection('orcamento');
        }
      });
    });

    mapNodes.forEach((node) => {
      const handleSelect = () => {
        const key = node.getAttribute('data-map-unit');
        if (key) selectUnit(key);
      };
      node.addEventListener('click', handleSelect);
      node.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleSelect();
        }
      });
    });

    unitRows.forEach((row) => {
      row.addEventListener('click', () => {
        const key = row.getAttribute('data-unit-card');
        if (key) selectUnit(key);
      });
    });

    if (udQuoteBtn) {
      udQuoteBtn.addEventListener('click', () => {
        const key = udQuoteBtn.getAttribute('data-select-and-scroll') || state.unit;
        selectUnit(key);
        scrollToSection('orcamento');
      });
    }

    // Event bindings: Catalog <-> Checkboxes
    checkboxes.forEach((cb) => {
      cb.addEventListener('change', updateSummary);
    });

    catalogButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-toggle-item');
        const cb = checkboxes.find((item) => item.value === key);
        if (cb) {
          cb.checked = !cb.checked;
          updateSummary();
        }
      });
    });

    // Event bindings: Presets
    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-preset');
        if (key) applyPreset(key);
      });
    });

    applyPresetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-apply-preset');
        if (key) {
          applyPreset(key);
          scrollToSection('orcamento');
        }
      });
    });

    // Event bindings: Delivery pills
    deliveryPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const mode = pill.getAttribute('data-delivery');
        if (!mode) return;
        state.delivery = mode;
        deliveryPills.forEach((p) => {
          const selected = p === pill;
          p.classList.toggle('is-selected', selected);
          p.setAttribute('aria-checked', String(selected));
        });
        updateSummary();
      });
    });

    // Event bindings: Text fields
    if (detailsInput) detailsInput.addEventListener('input', updateSummary);
    if (nameInput) nameInput.addEventListener('input', updateSummary);

    // Event binding: Copy quote message
    if (btnCopy) {
      let copyTimer = null;
      const originalLabel = btnCopy.textContent || 'Copiar Lista';

      btnCopy.addEventListener('click', async () => {
        const { text } = buildQuoteMessage();
        let copied = false;

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            copied = true;
          }
        } catch (_err) {
          copied = false;
        }

        if (!copied) {
          const temp = document.createElement('textarea');
          temp.value = text;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          try {
            copied = document.execCommand('copy');
          } catch (_err) {
            copied = false;
          }
          document.body.removeChild(temp);
        }

        btnCopy.textContent = copied ? 'Lista copiada! ✓' : 'Selecione a prévia';
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          btnCopy.textContent = originalLabel;
        }, 2600);
      });
    }

    // Initial render
    selectUnit(state.unit);
  }

  /* -------------------------------------------------------------------------
     4. Ano atual no rodapé (#footer-year)
     ------------------------------------------------------------------------- */
  function initFooterYear() {
    const yearEl = document.getElementById('footer-year');
    if (yearEl) {
      yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));
    }
  }

  /* -------------------------------------------------------------------------
     5. Scroll Reveal (.js [data-reveal] -> .is-visible)
     ------------------------------------------------------------------------- */
  function initScrollReveal() {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px'
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function boot() {
    initMobileMenu();
    initBlueprintBoard();
    initQuoteAndUnits();
    initFooterYear();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
