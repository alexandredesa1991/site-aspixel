/**
 * Enlace Odontologia — Interações, Jornada do Sorriso, FAQ e Conversão WhatsApp
 * WhatsApp oficial: (27) 99826-8554
 */
(() => {
  'use strict';

  const WA_NUMBER = '5527998268554';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildWaUrl(message) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  /* -------------------------------------------------------------------------
     1. Normalização de todos os links WhatsApp [data-wa-link]
     ------------------------------------------------------------------------- */
  function initWhatsAppLinks() {
    const waLinks = document.querySelectorAll('[data-wa-link]');
    waLinks.forEach((link) => {
      const msg =
        link.getAttribute('data-wa-message') ||
        'Olá! Gostaria de agendar uma avaliação na Enlace Odontologia em Laranjeiras.';
      link.setAttribute('href', buildWaUrl(msg));
    });
  }

  /* -------------------------------------------------------------------------
     2. Cabeçalho com estado de scroll (.is-scrolled)
     ------------------------------------------------------------------------- */
  function initHeaderScroll() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
  }

  /* -------------------------------------------------------------------------
     3. Menu Mobile Drawer (#menu-toggle / #mobile-drawer)
     ------------------------------------------------------------------------- */
  function initMobileMenu() {
    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggle || !drawer) return;

    const setOpen = (isOpen) => {
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute(
        'aria-label',
        isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      drawer.hidden = !isOpen;
    };

    toggle.addEventListener('click', () => {
      const currentlyOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!currentlyOpen);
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
        if (window.innerWidth >= 960 && !drawer.hidden) {
          setOpen(false);
        }
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------------------------
     4. Jornada do Sorriso em 4 Pilares (Abas + Teclado + Atalhos)
     ------------------------------------------------------------------------- */
  const PILLARS = {
    implantes: {
      tabId: 'tab-implantes',
      tag: 'PILAR 01 / 04 · REABILITAÇÃO ORAL',
      title: 'Implantes Dentários',
      summary:
        'Reposição fixa de um ou mais dentes perdidos com foco em mastigação segura, conforto e estética fiel ao sorriso natural.',
      indications: [
        'Quem perdeu um ou mais dentes e deseja recuperar segurança ao sorrir e mastigar.',
        'Pacientes que buscam uma alternativa fixa e confortável no lugar de pontes móveis.',
        'Pessoas que precisam preservar o equilíbrio da mordida e a saúde dos dentes vizinhos.'
      ],
      note: 'Cada indicação depende de avaliação clínica presencial e exames complementares para definir o planejamento seguro ao seu caso.',
      steps: [
        {
          title: 'Escuta clínica e exame detalhado',
          desc: 'Conversa reservada sobre suas queixas, rotina e expectativas, somada ao exame bucal completo.'
        },
        {
          title: 'Avaliação de exames e planejamento',
          desc: 'Análise de radiografias ou tomografia quando indicadas para estruturar cada etapa com clareza.'
        },
        {
          title: 'Apresentação do plano e acompanhamento',
          desc: 'Explicação transparente dos prazos, cuidados pós-operatórios e retornos de manutenção.'
        }
      ],
      waLabel: 'Agendar avaliação de Implantes no WhatsApp',
      waMessage:
        'Olá! Gostaria de agendar uma avaliação para Implantes Dentários na Enlace Odontologia em Laranjeiras.',
      svg: `
        <svg viewBox="0 0 96 96" width="76" height="76" fill="none">
          <circle cx="48" cy="48" r="44" stroke="#E2D7C5" stroke-width="1.2" />
          <path d="M36 27c0-5 5.4-8 12-8s12 3 12 8c0 5.5-2.2 10-4.2 13.5H40.2C38.2 37 36 32.5 36 27Z" fill="#FFFFFF" stroke="#162032" stroke-width="1.8" />
          <path d="M41 44h14l-2.4 27.5c-.2 2.2-2.1 3.5-4.6 3.5s-4.4-1.3-4.6-3.5L41 44Z" stroke="#162032" stroke-width="1.8" />
          <path d="M41.5 51h13M42 58h12M42.8 65h10.4" stroke="#B8935A" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      `
    },
    protocolo: {
      tabId: 'tab-protocolo',
      tag: 'PILAR 02 / 04 · ARCADA FIXA SOBRE IMPLANTES',
      title: 'Prótese Protocolo Fixa',
      summary:
        'Reabilitação completa da arcada superior ou inferior fixada sobre implantes, devolvendo firmeza ao falar, mastigar e sorrir sem medo de deslocamentos.',
      indications: [
        'Pacientes que usam prótese total removível (dentadura) e sentem insegurança ou desconforto.',
        'Quem precisa reabilitar múltiplos dentes comprometidos com uma solução estável e natural.',
        'Pessoas que desejam voltar a se alimentar com liberdade e recuperar o suporte labial.'
      ],
      note: 'Na consulta nas Salas 905/906 apresentamos modelos reais em mãos e esclarecemos todas as etapas cirúrgicas e protéticas com calma.',
      steps: [
        {
          title: 'Diagnóstico funcional e estético',
          desc: 'Avaliação da arcada, da mordida e das expectativas quanto ao formato e naturalidade do sorriso.'
        },
        {
          title: 'Planejamento sobre exames de imagem',
          desc: 'Definição criteriosa da quantidade e posição dos implantes de acordo com sua estrutura óssea.'
        },
        {
          title: 'Reabilitação fixa e manutenção guiada',
          desc: 'Acompanhamento próximo da instalação da prótese protocolo e orientações claras de higienização.'
        }
      ],
      waLabel: 'Agendar avaliação de Prótese Protocolo',
      waMessage:
        'Olá! Gostaria de agendar uma avaliação para Prótese Protocolo Fixa na Enlace Odontologia em Laranjeiras.',
      svg: `
        <svg viewBox="0 0 96 96" width="76" height="76" fill="none">
          <circle cx="48" cy="48" r="44" stroke="#E2D7C5" stroke-width="1.2" />
          <path d="M22 44c3-14 14-21 26-21s23 7 26 21c.6 3-1.4 5.5-4.4 5.5H26.4c-3 0-5-2.5-4.4-5.5Z" fill="#FFFFFF" stroke="#162032" stroke-width="1.8" />
          <path d="M32 32v17M42 26v23M54 26v23M64 32v17" stroke="#E2D7C5" stroke-width="1.4" />
          <path d="M31 50v18M48 50v20M65 50v18" stroke="#B8935A" stroke-width="2.2" stroke-linecap="round" />
          <path d="M27 56h8M44 58h8M61 56h8" stroke="#162032" stroke-width="1.5" stroke-linecap="round" />
        </svg>
      `
    },
    alinhadores: {
      tabId: 'tab-alinhadores',
      tag: 'PILAR 03 / 04 · ORTODONTIA ESTÉTICA',
      title: 'Alinhadores Estéticos',
      summary:
        'Correção ortodôntica com placas transparentes, removíveis e discretas — pensada para quem busca alinhar o sorriso com praticidade na rotina.',
      indications: [
        'Adultos e jovens que desejam corrigir dentes apinhados, girados ou com espaços sem bráquetes metálicos.',
        'Pacientes que valorizam facilidade para se alimentar e manter a higiene bucal no dia a dia.',
        'Quem já usou aparelho no passado e percebeu pequena movimentação dos dentes ao longo dos anos.'
      ],
      note: 'A indicação dos alinhadores e o tempo estimado de uso são definidos individualmente após a avaliação ortodôntica presencial.',
      steps: [
        {
          title: 'Avaliação da mordida e do alinhamento',
          desc: 'Exame clínico detalhado para verificar o encaixe dentário e a viabilidade dos alinhadores.'
        },
        {
          title: 'Planejamento digital das movimentações',
          desc: 'Mapeamento progressivo da sequência de placas transparentes sob medida para o seu sorriso.'
        },
        {
          title: 'Trocas guiadas e revisões periódicas',
          desc: 'Acompanhamento em consultório para validar a evolução e garantir estabilidade ao final.'
        }
      ],
      waLabel: 'Agendar avaliação de Alinhadores Estéticos',
      waMessage:
        'Olá! Gostaria de agendar uma avaliação para Alinhadores Estéticos na Enlace Odontologia em Laranjeiras.',
      svg: `
        <svg viewBox="0 0 96 96" width="76" height="76" fill="none">
          <circle cx="48" cy="48" r="44" stroke="#E2D7C5" stroke-width="1.2" />
          <path d="M21 48c3.5-15 14-23 27-23s23.5 8 27 23c1 4.2-2.2 8-6.4 8H27.4c-4.2 0-7.4-3.8-6.4-8Z" fill="#FFFFFF" stroke="#162032" stroke-width="1.8" />
          <path d="M26 49c3-10.5 11.2-16 22-16s19 5.5 22 16" stroke="#B8935A" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round" />
          <path d="M35 39l4-4M58 37l4-4" stroke="#B8935A" stroke-width="1.6" stroke-linecap="round" />
          <path d="M28 65h40" stroke="#162032" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.35" />
        </svg>
      `
    },
    orofacial: {
      tabId: 'tab-orofacial',
      tag: 'PILAR 04 / 04 · EQUILÍBRIO E NATURALIDADE',
      title: 'Harmonização Orofacial',
      summary:
        'Procedimentos planejados com olhar anatômico e conservador para valorizar a moldura do sorriso e suavizar sinais do tempo sem exageros.',
      indications: [
        'Quem busca realçar a harmonia entre sorriso, lábios e contornos faciais mantendo a própria identidade.',
        'Pacientes em reabilitação oral que desejam complementar o suporte estético da região perioral.',
        'Pessoas que preferem resultados naturais, sutis e planejados com critérios clínicos rigorosos.'
      ],
      note: 'Cada protocolo facial respeita sua anatomia, histórico de saúde e limites seguros, definidos exclusivamente em consulta presencial.',
      steps: [
        {
          title: 'Análise facial e escuta dos objetivos',
          desc: 'Avaliação das proporções entre face e sorriso para alinhar expectativas de forma realista.'
        },
        {
          title: 'Plano conservador e personalizado',
          desc: 'Seleção criteriosa dos procedimentos mais adequados, priorizando leveza e segurança.'
        },
        {
          title: 'Execução cuidadosa e revisão',
          desc: 'Atendimento sem pressa em ambiente reservado, com orientações claras e retorno de acompanhamento.'
        }
      ],
      waLabel: 'Agendar avaliação de Harmonização Orofacial',
      waMessage:
        'Olá! Gostaria de agendar uma avaliação de Harmonização Orofacial na Enlace Odontologia em Laranjeiras.',
      svg: `
        <svg viewBox="0 0 96 96" width="76" height="76" fill="none">
          <circle cx="48" cy="48" r="44" stroke="#E2D7C5" stroke-width="1.2" />
          <path d="M48 21c12.5 0 21 10.5 21 25.5C69 62 59.5 74 48 74S27 62 27 46.5C27 31.5 35.5 21 48 21Z" fill="#FFFFFF" stroke="#162032" stroke-width="1.8" />
          <path d="M48 21v53" stroke="#E2D7C5" stroke-width="1.2" stroke-dasharray="3 3" />
          <path d="M36 45c2.2-1.8 4.8-1.8 7 0M53 45c2.2-1.8 4.8-1.8 7 0" stroke="#162032" stroke-width="1.6" stroke-linecap="round" />
          <path d="M39 57c3 3.2 15 3.2 18 0" stroke="#B8935A" stroke-width="2" stroke-linecap="round" />
        </svg>
      `
    }
  };

  function initJourney() {
    const tabs = Array.from(document.querySelectorAll('.journey-tab[data-pillar]'));
    const panel = document.getElementById('panel-jornada');
    const svgWrap = document.getElementById('journey-svg');
    const tagEl = document.getElementById('journey-tag');
    const titleEl = document.getElementById('journey-title');
    const summaryEl = document.getElementById('journey-summary');
    const indicationsEl = document.getElementById('journey-indications');
    const noteEl = document.getElementById('journey-note');
    const stepsEl = document.getElementById('journey-steps');
    const waBtn = document.getElementById('journey-wa-btn');
    const waLabel = document.getElementById('journey-wa-label');

    if (!tabs.length || !panel) return;

    let switchTimer = null;

    function renderPillar(pillarKey, focusTab) {
      const data = PILLARS[pillarKey] || PILLARS.implantes;

      tabs.forEach((tab) => {
        const active = tab.getAttribute('data-pillar') === pillarKey;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
        tab.setAttribute('tabindex', active ? '0' : '-1');
        if (active && focusTab) {
          tab.focus();
        }
      });

      const applyContent = () => {
        panel.setAttribute('aria-labelledby', data.tabId);
        if (svgWrap) svgWrap.innerHTML = data.svg;
        if (tagEl) tagEl.textContent = data.tag;
        if (titleEl) titleEl.textContent = data.title;
        if (summaryEl) summaryEl.textContent = data.summary;
        if (noteEl) noteEl.textContent = data.note;

        if (indicationsEl) {
          indicationsEl.innerHTML = '';
          data.indications.forEach((item) => {
            const li = document.createElement('li');
            li.textContent = item;
            indicationsEl.appendChild(li);
          });
        }

        if (stepsEl) {
          stepsEl.innerHTML = '';
          data.steps.forEach((step, idx) => {
            const li = document.createElement('li');
            li.className = 'journey-step';

            const numSpan = document.createElement('span');
            numSpan.className = 'journey-step__idx';
            numSpan.textContent = String(idx + 1).padStart(2, '0');

            const bodyDiv = document.createElement('div');
            const strong = document.createElement('strong');
            strong.textContent = step.title;
            const p = document.createElement('p');
            p.textContent = step.desc;

            bodyDiv.appendChild(strong);
            bodyDiv.appendChild(p);
            li.appendChild(numSpan);
            li.appendChild(bodyDiv);
            stepsEl.appendChild(li);
          });
        }

        if (waBtn) {
          waBtn.setAttribute('href', buildWaUrl(data.waMessage));
        }
        if (waLabel) {
          waLabel.textContent = data.waLabel;
        }
      };

      if (prefersReducedMotion) {
        applyContent();
        return;
      }

      if (switchTimer) window.clearTimeout(switchTimer);
      panel.classList.add('is-switching');
      switchTimer = window.setTimeout(() => {
        applyContent();
        panel.classList.remove('is-switching');
      }, 110);
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-pillar');
        if (key) renderPillar(key, false);
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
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
          const key = tabs[nextIndex].getAttribute('data-pillar');
          if (key) renderPillar(key, true);
        }
      });
    });

    // Atalhos rápidos no Hero e seção de Reabilitação
    const jumpLinks = document.querySelectorAll('[data-jump-pillar]');
    jumpLinks.forEach((link) => {
      link.addEventListener('click', () => {
        const key = link.getAttribute('data-jump-pillar');
        if (key && PILLARS[key]) {
          renderPillar(key, false);
        }
      });
    });
  }

  /* -------------------------------------------------------------------------
     5. Copiar endereço em Laranjeiras (#copy-address-btn / #copy-feedback)
     ------------------------------------------------------------------------- */
  function initCopyAddress() {
    const btn = document.getElementById('copy-address-btn');
    const feedback = document.getElementById('copy-feedback');
    if (!btn) return;

    let clearTimer = null;

    const showFeedback = (text) => {
      if (feedback) feedback.textContent = text;
      if (clearTimer) window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => {
        if (feedback) feedback.textContent = '';
      }, 3600);
    };

    const fallbackCopy = (text) => {
      const temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'fixed';
      temp.style.opacity = '0';
      document.body.appendChild(temp);
      temp.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (_err) {
        ok = false;
      }
      document.body.removeChild(temp);
      return ok;
    };

    btn.addEventListener('click', async () => {
      const address = btn.getAttribute('data-address');
      if (!address) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(address);
          showFeedback('Endereço copiado! Cole no GPS ou WhatsApp.');
        } else if (fallbackCopy(address)) {
          showFeedback('Endereço copiado! Cole no GPS ou WhatsApp.');
        } else {
          showFeedback('Selecione e copie: ' + address);
        }
      } catch (_err) {
        if (fallbackCopy(address)) {
          showFeedback('Endereço copiado! Cole no GPS ou WhatsApp.');
        } else {
          showFeedback('Não foi possível copiar automaticamente.');
        }
      }
    });
  }

  /* -------------------------------------------------------------------------
     6. FAQ Accordion suave (mantém um item aberto por vez)
     ------------------------------------------------------------------------- */
  function initFaq() {
    const items = Array.from(document.querySelectorAll('details.faq-item'));
    if (!items.length) return;

    items.forEach((item) => {
      item.addEventListener('toggle', () => {
        if (!item.open) return;
        items.forEach((other) => {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      });
    });
  }

  /* -------------------------------------------------------------------------
     7. Scroll Reveal (.js [data-reveal] -> .is-visible)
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

  /* -------------------------------------------------------------------------
     Inicialização segura
     ------------------------------------------------------------------------- */
  function boot() {
    initWhatsAppLinks();
    initHeaderScroll();
    initMobileMenu();
    initJourney();
    initCopyAddress();
    initFaq();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
