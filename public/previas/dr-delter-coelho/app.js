/* ==========================================================================
   Dr. Delter Coelho Goldner — Interações & Dados Verificados
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Dados Reais das 4 Clínicas (Extraídos do Linktree Oficial)
     ------------------------------------------------------------------------ */
  const UNITS = {
    'nova-venecia': {
      id: 'nova-venecia',
      indexLabel: 'NOROESTE DO ES · UNIDADE 01 DE 04',
      city: 'Nova Venécia',
      clinic: 'Clínica Schwab',
      address: 'Av. Dr. Antônio dos Santos Neves, 46 - Margareth, Nova Venécia - ES',
      phone: '(27) 99959-2980',
      whatsappUrl:
        'https://api.whatsapp.com/send?phone=5527999592980&text=Ol%C3%A1!%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr%20Delter%20em%20Nova%20Ven%C3%A9cia.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica+Schwab+Av.+Dr.+Ant%C3%B4nio+dos+Santos+Neves+46+Margareth+Nova+Ven%C3%A9cia+ES',
      pin: { x: 176, y: 124 },
    },
    'sao-mateus': {
      id: 'sao-mateus',
      indexLabel: 'LITORAL NORTE DO ES · UNIDADE 02 DE 04',
      city: 'São Mateus',
      clinic: 'Clínica Bella Derm',
      address: 'Rua Coronel Constantino Cunha, 1729 - Fátima, São Mateus - ES',
      phone: '(27) 99514-6185',
      whatsappUrl:
        'https://api.whatsapp.com/send?phone=5527995146185&text=Ol%C3%A1!%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr%20Delter%20em%20S%C3%A3o%20Mateus.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica+Bella+Derm+Rua+Coronel+Constantino+Cunha+1729+F%C3%A1tima+S%C3%A3o+Mateus+ES',
      pin: { x: 312, y: 118 },
    },
    linhares: {
      id: 'linhares',
      indexLabel: 'NORTE DO ES · UNIDADE 03 DE 04',
      city: 'Linhares',
      clinic: 'Clínica Espaço 146',
      address: 'Rua Conceição, 146 - Centro, Linhares - ES',
      phone: '(27) 99734-7502',
      whatsappUrl:
        'https://api.whatsapp.com/send?phone=5527997347502&text=Ol%C3%A1!%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr%20Delter%20em%20Linhares.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Cl%C3%ADnica+Espa%C3%A7o+146+Rua+Concei%C3%A7%C3%A3o+146+Centro+Linhares+ES',
      pin: { x: 270, y: 278 },
    },
    'sao-gabriel': {
      id: 'sao-gabriel',
      indexLabel: 'NOROESTE DO ES · UNIDADE 04 DE 04',
      city: 'São Gabriel da Palha',
      clinic: 'UNICLIN',
      address: 'Rua Senador Atílio Vivacqua, 161 - Jardim da Infância, São Gabriel da Palha - ES',
      phone: '(27) 99695-6912',
      whatsappUrl:
        'https://api.whatsapp.com/send?phone=5527996956912&text=Ol%C3%A1!%20Gostaria%20de%20agendar%20uma%20consulta%20com%20o%20Dr%20Delter%20em%20S%C3%A3o%20Gabriel%20da%20Palha.',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=UNICLIN+Rua+Senador+At%C3%ADlio+Vivacqua+161+Jardim+da+Inf%C3%A2ncia+S%C3%A3o+Gabriel+da+Palha+ES',
      pin: { x: 138, y: 214 },
    },
  };

  let activeCityId = 'nova-venecia';

  /* ------------------------------------------------------------------------
     2. Seletor Interativo Multi-Cidade + Mapa Esquemático SVG
     ------------------------------------------------------------------------ */
  const tabButtons = Array.from(document.querySelectorAll('[data-city-tab]'));
  const mapPins = Array.from(document.querySelectorAll('[data-map-city]'));
  const mapRoutes = Array.from(document.querySelectorAll('[data-route]'));
  const heroJumpButtons = Array.from(document.querySelectorAll('[data-jump-city]'));

  const unitStage = document.getElementById('panel-unidade');
  const unitDetail = document.getElementById('unit-detail');
  const elRegion = document.getElementById('unit-region');
  const elCity = document.getElementById('unit-city');
  const elClinic = document.getElementById('unit-clinic');
  const elAddress = document.getElementById('unit-address');
  const elPhone = document.getElementById('unit-phone');
  const elWaLink = document.getElementById('unit-wa-link');
  const elWaText = document.getElementById('unit-wa-text');
  const elMapsLink = document.getElementById('unit-maps-link');
  const elMapGlow = document.getElementById('map-active-glow');
  const elMapCaption = document.getElementById('map-caption');
  const copyAddressBtn = document.getElementById('copy-address-btn');
  const copyAddressLabel = document.getElementById('copy-address-label');

  let copyResetTimer = null;

  function selectCity(cityId, { animate = true } = {}) {
    const unit = UNITS[cityId];
    if (!unit) return;
    activeCityId = cityId;

    // Atualiza abas
    tabButtons.forEach((btn) => {
      const isSelected = btn.dataset.cityTab === cityId;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
      if (isSelected && unitStage) {
        unitStage.setAttribute('aria-labelledby', btn.id);
      }
    });

    // Atualiza pins no mapa SVG
    mapPins.forEach((pin) => {
      const isSelected = pin.dataset.mapCity === cityId;
      pin.classList.toggle('is-active', isSelected);
      pin.setAttribute('aria-pressed', String(isSelected));
    });

    // Destaca rotas conectadas à cidade selecionada
    mapRoutes.forEach((route) => {
      const cities = (route.dataset.route || '').split(' ');
      route.classList.toggle('is-highlighted', cities.includes(cityId));
    });

    if (elMapGlow) {
      elMapGlow.setAttribute('cx', String(unit.pin.x));
      elMapGlow.setAttribute('cy', String(unit.pin.y));
    }

    if (elMapCaption) {
      elMapCaption.textContent = `Unidade ativa: ${unit.clinic} · ${unit.city}`;
    }

    const applyContent = () => {
      if (elRegion) elRegion.textContent = unit.indexLabel;
      if (elCity) elCity.textContent = unit.city;
      if (elClinic) elClinic.textContent = unit.clinic;
      if (elAddress) elAddress.textContent = unit.address;
      if (elPhone) elPhone.textContent = unit.phone;
      if (elWaLink) elWaLink.href = unit.whatsappUrl;
      if (elWaText) elWaText.textContent = `Agendar em ${unit.city}`;
      if (elMapsLink) elMapsLink.href = unit.mapsUrl;
      if (copyAddressLabel) copyAddressLabel.textContent = 'Copiar endereço';
    };

    if (animate && !prefersReducedMotion && unitDetail) {
      unitDetail.classList.add('is-switching');
      window.setTimeout(() => {
        applyContent();
        unitDetail.classList.remove('is-switching');
      }, 120);
    } else {
      applyContent();
    }
  }

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      selectCity(btn.dataset.cityTab);
    });

    btn.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIdx = (idx + 1) % tabButtons.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
      } else if (e.key === 'Home') {
        nextIdx = 0;
      } else if (e.key === 'End') {
        nextIdx = tabButtons.length - 1;
      }

      if (nextIdx !== null) {
        e.preventDefault();
        tabButtons[nextIdx].focus();
        selectCity(tabButtons[nextIdx].dataset.cityTab);
      }
    });
  });

  mapPins.forEach((pin) => {
    const activate = () => selectCity(pin.dataset.mapCity);
    pin.addEventListener('click', activate);
    pin.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  heroJumpButtons.forEach((chip) => {
    chip.addEventListener('click', () => {
      const targetCity = chip.dataset.jumpCity;
      selectCity(targetCity, { animate: false });
      const section = document.getElementById('unidades');
      if (section) {
        section.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  });

  if (copyAddressBtn && copyAddressLabel) {
    copyAddressBtn.addEventListener('click', async () => {
      const unit = UNITS[activeCityId];
      if (!unit) return;
      const fullText = `${unit.clinic} — ${unit.address}`;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(fullText);
        } else {
          const area = document.createElement('textarea');
          area.value = fullText;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        copyAddressLabel.textContent = 'Endereço copiado ✓';
      } catch {
        copyAddressLabel.textContent = 'Endereço selecionado';
      }

      if (copyResetTimer) window.clearTimeout(copyResetTimer);
      copyResetTimer = window.setTimeout(() => {
        copyAddressLabel.textContent = 'Copiar endereço';
      }, 2400);
    });
  }

  // Inicializa estado padrão (Nova Venécia)
  selectCity(activeCityId, { animate: false });

  /* ------------------------------------------------------------------------
     3. Onda Serena de Respiração / Equilíbrio no Scroll (SVG + rAF)
     ------------------------------------------------------------------------ */
  const pillarsSection = document.getElementById('abordagem');
  const waveLivePath = document.getElementById('breath-wave-live');
  const waveDot = document.getElementById('breath-wave-dot');
  const waveStageLabel = document.getElementById('breath-stage-label');
  const waveNodes = Array.from(document.querySelectorAll('[data-wave-node]'));
  const pillarCards = Array.from(document.querySelectorAll('[data-pillar]'));

  const PILLAR_STAGES = [
    '01 · Escuta Sem Pressa',
    '02 · Diagnóstico Preciso',
    '03 · Plano Terapêutico Individualizado',
  ];

  if (pillarsSection && waveLivePath && typeof waveLivePath.getTotalLength === 'function') {
    const totalLength = waveLivePath.getTotalLength();
    waveLivePath.style.strokeDasharray = `${totalLength}`;

    const setWaveProgress = (progress) => {
      const clamped = Math.max(0.18, Math.min(1, progress));
      const drawLength = totalLength * clamped;
      waveLivePath.style.strokeDashoffset = `${totalLength - drawLength}`;

      if (waveDot && typeof waveLivePath.getPointAtLength === 'function') {
        const pt = waveLivePath.getPointAtLength(drawLength);
        waveDot.setAttribute('cx', pt.x.toFixed(1));
        waveDot.setAttribute('cy', pt.y.toFixed(1));
      }

      const activeStage = clamped < 0.48 ? 0 : clamped < 0.8 ? 1 : 2;
      if (waveStageLabel) {
        waveStageLabel.textContent = PILLAR_STAGES[activeStage];
      }

      waveNodes.forEach((node, index) => {
        const threshold = index === 0 ? 0.18 : index === 1 ? 0.5 : 0.82;
        node.classList.toggle('is-reached', clamped >= threshold);
      });

      pillarCards.forEach((card, index) => {
        card.classList.toggle('is-active', index === activeStage);
      });
    };

    if (prefersReducedMotion) {
      // Estado calmo e completo quando o usuário prefere movimento reduzido
      waveLivePath.style.strokeDashoffset = '0';
      if (waveDot) {
        const endPt = waveLivePath.getPointAtLength(totalLength * 0.84);
        waveDot.setAttribute('cx', endPt.x.toFixed(1));
        waveDot.setAttribute('cy', endPt.y.toFixed(1));
      }
      waveNodes.forEach((node) => node.classList.add('is-reached'));
      pillarCards.forEach((card) => card.classList.add('is-active'));
      if (waveStageLabel) waveStageLabel.textContent = 'Escuta · Diagnóstico · Plano Individualizado';
    } else {
      let ticking = false;

      const updateOnScroll = () => {
        ticking = false;
        const rect = pillarsSection.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const start = vh * 0.85;
        const end = -rect.height * 0.12;
        const rawProgress = (start - rect.top) / (start - end);
        setWaveProgress(rawProgress);
      };

      const requestWaveTick = () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateOnScroll);
        }
      };

      window.addEventListener('scroll', requestWaveTick, { passive: true });
      window.addEventListener('resize', requestWaveTick, { passive: true });
      updateOnScroll();
    }
  }

  /* ------------------------------------------------------------------------
     4. Header scrolled + Barra Sticky Mobile
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById('site-header');
  const mobileStickyBar = document.getElementById('mobile-sticky-bar');
  const heroSection = document.querySelector('.hero');

  let uiTicking = false;
  function updateHeaderAndSticky() {
    uiTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 18);
    }

    if (mobileStickyBar && heroSection) {
      const heroBottom = heroSection.getBoundingClientRect().bottom;
      const shouldShow = heroBottom < 80;
      mobileStickyBar.classList.toggle('is-visible', shouldShow);
      mobileStickyBar.setAttribute('aria-hidden', String(!shouldShow));
    }
  }

  function requestUiTick() {
    if (!uiTicking) {
      uiTicking = true;
      window.requestAnimationFrame(updateHeaderAndSticky);
    }
  }

  window.addEventListener('scroll', requestUiTick, { passive: true });
  window.addEventListener('resize', requestUiTick, { passive: true });
  updateHeaderAndSticky();

  /* ------------------------------------------------------------------------
     5. Drawer Mobile Acessível
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const closeDrawerEls = Array.from(document.querySelectorAll('[data-close-drawer]'));

  function setDrawerOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) {
      menuToggle.focus();
    }
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });

    closeDrawerEls.forEach((el) => {
      el.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Acordeão de Dúvidas Frequentes (FAQ)
     ------------------------------------------------------------------------ */
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));

  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-item__trigger');
    const panel = item.querySelector('.faq-item__panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', () => {
      const willOpen = trigger.getAttribute('aria-expanded') !== 'true';

      faqItems.forEach((other) => {
        const otherTrigger = other.querySelector('.faq-item__trigger');
        const otherPanel = other.querySelector('.faq-item__panel');
        if (!otherTrigger || !otherPanel) return;
        const isTarget = other === item && willOpen;
        other.classList.toggle('is-open', isTarget);
        otherTrigger.setAttribute('aria-expanded', String(isTarget));
        otherPanel.hidden = !isTarget;
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. Staggered Editorial Reveal (Anti-FOUC Seguro)
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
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
      { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }
})();
