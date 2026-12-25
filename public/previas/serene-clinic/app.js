/**
 * Serene Clinic — Estética Responsável & Harmonização (Vila Velha - ES)
 * Prévia interativa desenvolvida pela AS Pixel.
 */

const SERENE_CONFIG = {
  clinicName: "Serene Clinic",
  location: "Coqueiral de Itaparica / Costa Azul — Vila Velha - ES",
  // Vincule o número oficial da recepção no formato 5527999999999 ao publicar o site oficial.
  whatsappNumber: "",
};

const JOURNEY_DATA = {
  faciais: {
    step: "ETAPA 01 DE 04",
    title: "Injetáveis Faciais",
    tag: "ESTÉTICA FACIAL · PRECISÃO ANATÔMICA",
    quote:
      "“Realçar traços com leveza, respeitando a anatomia e a expressão natural de cada rosto.”",
    desc:
      "Protocolos injetáveis planejados milimetricamente para suavizar sinais do tempo, restaurar sustentação e valorizar a harmonia facial sem excessos.",
    points: [
      "Mapeamento facial individual respeitando proporções e dinâmica muscular",
      "Protocolos para firmeza, hidratação profunda e qualidade de pele",
      "Harmonização sutil de contornos com foco em naturalidade",
      "Aplicação delicada com acompanhamento pós-procedimento",
    ],
    metrics: [
      { label: "Planejamento", value: "Mapeamento facial sob medida" },
      { label: "Foco clínico", value: "Naturalidade e proporção" },
      { label: "Experiência", value: "Sessão calma e sem pressa" },
    ],
    buttonLabel: "Agendar Injetáveis Faciais",
    stickyLabel: "Injetáveis Faciais · Vila Velha",
    emblemSvg: `
      <svg viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="110" cy="110" r="96" stroke="#5D6E60" stroke-width="1" stroke-dasharray="3 5" opacity="0.5"/>
        <circle cx="110" cy="110" r="68" stroke="#3E4D41" stroke-width="1.1" opacity="0.28"/>
        <path d="M110 42C80 42 64 72 64 106C64 146 86 176 110 176C134 176 156 146 156 106C156 72 140 42 110 42Z" stroke="#3E4D41" stroke-width="1.5"/>
        <path d="M110 34V186" stroke="#5D6E60" stroke-width="0.9" stroke-dasharray="2 4" opacity="0.6"/>
        <path d="M74 104H146" stroke="#5D6E60" stroke-width="0.9" stroke-dasharray="2 4" opacity="0.6"/>
        <path d="M84 96C91 91 99 91 104 96" stroke="#3E4D41" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M116 96C121 91 129 91 136 96" stroke="#3E4D41" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M97 142C104 147 116 147 123 142" stroke="#3E4D41" stroke-width="1.35" stroke-linecap="round"/>
        <circle cx="110" cy="68" r="3" fill="#5D6E60"/>
        <circle cx="80" cy="124" r="3" fill="#5D6E60"/>
        <circle cx="140" cy="124" r="3" fill="#5D6E60"/>
        <circle cx="110" cy="166" r="3" fill="#3E4D41"/>
      </svg>
    `,
  },
  corporais: {
    step: "ETAPA 02 DE 04",
    title: "Protocolos Corporais",
    tag: "ESTÉTICA CORPORAL · QUALIDADE TECIDUAL",
    quote:
      "“Cuidar do contorno e da firmeza da pele com técnica segura e evolução progressiva.”",
    desc:
      "Injetáveis corporais e associações estratégicas voltadas à firmeza, textura da pele e definição de contornos, construídos conforme a necessidade real de cada região.",
    points: [
      "Avaliação da qualidade de pele, firmeza e áreas de atenção",
      "Protocolos injetáveis corporais com ativos de alta performance",
      "Sequência de sessões organizada conforme a sua rotina",
      "Orientações integradas para potencializar e preservar resultados",
    ],
    metrics: [
      { label: "Abordagem", value: "Personalizada por região" },
      { label: "Objetivo", value: "Firmeza, textura e contorno" },
      { label: "Acompanhamento", value: "Evolução monitorada" },
    ],
    buttonLabel: "Agendar Protocolos Corporais",
    stickyLabel: "Protocolos Corporais · Vila Velha",
    emblemSvg: `
      <svg viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="110" cy="110" r="96" stroke="#5D6E60" stroke-width="1" stroke-dasharray="3 5" opacity="0.5"/>
        <path d="M78 44C90 76 92 94 84 116C74 142 74 162 84 182" stroke="#3E4D41" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M142 44C130 76 128 94 136 116C146 142 146 162 136 182" stroke="#3E4D41" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M62 110C82 96 138 96 158 110" stroke="#5D6E60" stroke-width="1.2" opacity="0.6"/>
        <path d="M60 144C84 130 136 130 160 144" stroke="#5D6E60" stroke-width="1.2" opacity="0.6"/>
        <path d="M110 54C99 70 96 86 110 104C124 86 121 70 110 54Z" fill="#5D6E60" fill-opacity="0.2" stroke="#3E4D41" stroke-width="1.2"/>
        <circle cx="84" cy="116" r="3.2" fill="#5D6E60"/>
        <circle cx="136" cy="116" r="3.2" fill="#5D6E60"/>
        <circle cx="110" cy="144" r="3.2" fill="#3E4D41"/>
      </svg>
    `,
  },
  glutea: {
    step: "ETAPA 03 DE 04",
    title: "Harmonização Glútea",
    tag: "ASSINATURA CORPORAL · CONTORNO & FIRMEZA",
    quote:
      "“Proporção, sustentação e pele mais uniforme — respeitando a identidade de cada corpo.”",
    desc:
      "Uma das frentes de destaque da Serene Clinic: protocolos individualizados para melhorar contorno, projeção harmônica, firmeza e textura glútea com critério técnico rigoroso.",
    points: [
      "Análise anatômica de formato, simetria e qualidade da pele",
      "Plano sob medida para firmeza, contorno ou volume proporcional",
      "Técnica responsável executada em ambiente clínico preparado",
      "Acompanhamento próximo da evolução e cuidados pós-sessão",
    ],
    metrics: [
      { label: "Critério", value: "Proporção e segurança clínica" },
      { label: "Personalização", value: "Plano adaptado ao biotipo" },
      { label: "Suporte", value: "Retorno e orientação dedicados" },
    ],
    buttonLabel: "Agendar Harmonização Glútea",
    stickyLabel: "Harmonização Glútea · Vila Velha",
    emblemSvg: `
      <svg viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="110" cy="110" r="96" stroke="#5D6E60" stroke-width="1" stroke-dasharray="3 5" opacity="0.5"/>
        <circle cx="110" cy="110" r="74" fill="#E8EDE8" fill-opacity="0.55" stroke="#5D6E60" stroke-width="1" opacity="0.4"/>
        <path d="M74 52C82 80 76 102 64 128C54 150 66 174 94 176C104 176 108 168 110 158C112 168 116 176 126 176C154 174 166 150 156 128C144 102 138 80 146 52" stroke="#3E4D41" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M110 66V158" stroke="#5D6E60" stroke-width="1" stroke-dasharray="3 4" opacity="0.65"/>
        <path d="M72 136C86 144 100 144 108 138" stroke="#5D6E60" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M148 136C134 144 120 144 112 138" stroke="#5D6E60" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="88" cy="138" r="3" fill="#3E4D41"/>
        <circle cx="132" cy="138" r="3" fill="#3E4D41"/>
      </svg>
    `,
  },
  avaliacao: {
    step: "ETAPA 04 DE 04",
    title: "Avaliação Personalizada",
    tag: "PONTO DE PARTIDA · ESCUTA CLÍNICA",
    quote:
      "“O melhor resultado começa antes da primeira aplicação: em uma conversa honesta e técnica.”",
    desc:
      "Ideal para quem deseja orientação segura antes de escolher um protocolo. Avaliamos prioridades faciais e corporais para desenhar um roteiro claro, ético e realista.",
    points: [
      "Escuta atenta dos seus objetivos estéticos e expectativas",
      "Diagnóstico técnico das áreas faciais e corporais de interesse",
      "Roteiro transparente com etapas, cuidados e investimento",
      "Liberdade total para decidir o seu ritmo de tratamento",
    ],
    metrics: [
      { label: "Indicação", value: "Primeira visita ou novo plano" },
      { label: "Transparência", value: "Etapas e valores claros" },
      { label: "Atendimento", value: "Hora marcada em Vila Velha" },
    ],
    buttonLabel: "Agendar Avaliação Personalizada",
    stickyLabel: "Avaliação Personalizada · Vila Velha",
    emblemSvg: `
      <svg viewBox="0 0 220 220" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="110" cy="110" r="96" stroke="#5D6E60" stroke-width="1" stroke-dasharray="3 5" opacity="0.5"/>
        <circle cx="110" cy="110" r="64" stroke="#3E4D41" stroke-width="1.25"/>
        <circle cx="110" cy="110" r="32" stroke="#5D6E60" stroke-width="1.1" opacity="0.7"/>
        <path d="M110 30V190" stroke="#5D6E60" stroke-width="1" opacity="0.45"/>
        <path d="M30 110H190" stroke="#5D6E60" stroke-width="1" opacity="0.45"/>
        <path d="M110 68C101 84 98 98 110 118C122 98 119 84 110 68Z" fill="#5D6E60" fill-opacity="0.24" stroke="#3E4D41" stroke-width="1.35"/>
        <circle cx="110" cy="110" r="4.5" fill="#3E4D41"/>
      </svg>
    `,
  },
};

const state = {
  activeTab: "faciais",
  selectedService: "Injetáveis Faciais",
  selectedPeriod: "Manhã",
  patientName: "",
  toastTimer: null,
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function buildBookingMessage(overrideService) {
  const service = overrideService || state.selectedService;
  const nameClean = state.patientName.trim();
  const greeting = nameClean
    ? `Olá, equipe da ${SERENE_CONFIG.clinicName}! Meu nome é ${nameClean}.`
    : `Olá, equipe da ${SERENE_CONFIG.clinicName}!`;

  if (service === "Corpo Clínico / Trabalhe Conosco") {
    return `${greeting} Sou profissional da área de estética avançada e gostaria de saber mais sobre oportunidades na clínica em Vila Velha.`;
  }

  return `${greeting} Gostaria de agendar uma avaliação com foco em ${service}, preferencialmente no período: ${state.selectedPeriod}. Podem me informar os próximos horários disponíveis em Vila Velha?`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    showToast("Mensagem copiada com sucesso.");
  } catch {
    showToast("Selecione e copie a mensagem diretamente no quadro.");
  }
}

/* ==========================================================================
   1. Jornada de Experiência Serene (Abas Interativas)
   ========================================================================== */
function renderJourneyTab(tabKey, animate = true) {
  const data = JOURNEY_DATA[tabKey];
  if (!data) return;

  state.activeTab = tabKey;

  const tabs = document.querySelectorAll("[data-journey-tab]");
  tabs.forEach((btn) => {
    const isActive = btn.dataset.journeyTab === tabKey;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-selected", String(isActive));
    btn.tabIndex = isActive ? 0 : -1;
  });

  const panel = document.getElementById("journey-panel");
  if (!panel) return;
  panel.setAttribute("aria-labelledby", `tab-${tabKey}`);

  const applyContent = () => {
    const emblem = document.getElementById("journey-emblem");
    const tag = document.getElementById("journey-tag");
    const quote = document.getElementById("journey-quote");
    const stepLabel = document.getElementById("journey-step-label");
    const title = document.getElementById("journey-title");
    const desc = document.getElementById("journey-desc");
    const points = document.getElementById("journey-points");
    const metrics = document.getElementById("journey-metrics");
    const bookBtn = document.getElementById("journey-book-btn");
    const bookLabel = document.getElementById("journey-book-label");
    const stickyLabel = document.getElementById("sticky-service-label");
    const stickyBtn = document.getElementById("mobile-sticky-btn");

    if (emblem) emblem.innerHTML = data.emblemSvg;
    if (tag) tag.textContent = data.tag;
    if (quote) quote.textContent = data.quote;
    if (stepLabel) stepLabel.textContent = data.step;
    if (title) title.textContent = data.title;
    if (desc) desc.textContent = data.desc;

    if (points) {
      points.innerHTML = data.points.map((item) => `<li>${item}</li>`).join("");
    }

    if (metrics) {
      metrics.innerHTML = data.metrics
        .map(
          (metric) => `
            <div class="journey-metric">
              <dt>${metric.label}</dt>
              <dd>${metric.value}</dd>
            </div>
          `
        )
        .join("");
    }

    if (bookBtn) bookBtn.dataset.openBooking = data.title;
    if (bookLabel) bookLabel.textContent = data.buttonLabel;
    if (stickyLabel) stickyLabel.textContent = data.stickyLabel;
    if (stickyBtn) stickyBtn.dataset.openBooking = data.title;

    syncServiceSelection(data.title);
  };

  if (animate && !prefersReducedMotion()) {
    panel.classList.add("is-switching");
    window.setTimeout(() => {
      applyContent();
      panel.classList.remove("is-switching");
    }, 120);
  } else {
    applyContent();
  }
}

function initJourneyTabs() {
  const tabs = Array.from(document.querySelectorAll("[data-journey-tab]"));
  if (!tabs.length) return;

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      renderJourneyTab(tab.dataset.journeyTab, true);
    });

    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        tabs[nextIndex].focus();
        renderJourneyTab(tabs[nextIndex].dataset.journeyTab, true);
      }
    });
  });

  // Links do rodapé que pulam direto para uma aba da Jornada
  document.querySelectorAll("[data-jump-tab]").forEach((link) => {
    link.addEventListener("click", () => {
      const targetTab = link.dataset.jumpTab;
      if (JOURNEY_DATA[targetTab]) {
        renderJourneyTab(targetTab, false);
      }
    });
  });

  renderJourneyTab("faciais", false);
}

/* ==========================================================================
   2. Concierge de Agendamento & Modal WhatsApp Configurável
   ========================================================================== */
function updateBookingPreview() {
  const preview = document.getElementById("booking-preview-text");
  if (preview) {
    preview.textContent = buildBookingMessage();
  }
}

function syncServiceSelection(serviceName) {
  const serviceChips = document.querySelectorAll("#booking-service-chips .chip");
  let matched = false;
  serviceChips.forEach((chip) => {
    const isMatch = chip.dataset.service === serviceName;
    if (isMatch) matched = true;
    chip.classList.toggle("is-selected", isMatch);
  });

  if (matched) {
    state.selectedService = serviceName;
    updateBookingPreview();
  }
}

function handleBookingAction(overrideService) {
  const service = overrideService || state.selectedService;
  const message = buildBookingMessage(service);
  const cleanNumber = (SERENE_CONFIG.whatsappNumber || "").replace(/\D/g, "");

  if (cleanNumber.length >= 12) {
    const waUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    return;
  }

  openBookingModal(message);
}

let lastFocusedElement = null;

function openBookingModal(message) {
  const modal = document.getElementById("booking-modal");
  const modalText = document.getElementById("modal-message-text");
  if (!modal || !modalText) return;

  lastFocusedElement = document.activeElement;
  modalText.textContent = message;
  modal.hidden = false;
  document.body.style.overflow = "hidden";

  const closeBtn = modal.querySelector(".modal__close");
  if (closeBtn) closeBtn.focus();
}

function closeBookingModal() {
  const modal = document.getElementById("booking-modal");
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = "";
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function initBookingConcierge() {
  const form = document.getElementById("booking-form");
  const nameInput = document.getElementById("booking-name");
  const copyBtn = document.getElementById("booking-copy-btn");
  const modalCopyBtn = document.getElementById("modal-copy-btn");

  if (nameInput) {
    nameInput.addEventListener("input", (event) => {
      state.patientName = event.target.value;
      updateBookingPreview();
    });
  }

  document.querySelectorAll("#booking-service-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.selectedService = chip.dataset.service;
      document
        .querySelectorAll("#booking-service-chips .chip")
        .forEach((c) => c.classList.toggle("is-selected", c === chip));
      updateBookingPreview();
    });
  });

  document.querySelectorAll("#booking-period-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.selectedPeriod = chip.dataset.period;
      document
        .querySelectorAll("#booking-period-chips .chip")
        .forEach((c) => c.classList.toggle("is-selected", c === chip));
      updateBookingPreview();
    });
  });

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      handleBookingAction();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      copyText(buildBookingMessage());
    });
  }

  if (modalCopyBtn) {
    modalCopyBtn.addEventListener("click", () => {
      const modalText = document.getElementById("modal-message-text");
      if (modalText) copyText(modalText.textContent);
    });
  }

  // Botões de agendamento espalhados pela página
  document.querySelectorAll("[data-open-booking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const service = btn.dataset.openBooking;
      syncServiceSelection(service);
      handleBookingAction(service);
    });
  });

  // Fechamento do modal
  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", closeBookingModal);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeBookingModal();
      closeMobileMenu();
    }
  });

  updateBookingPreview();
}

/* ==========================================================================
   3. Menu Mobile, Header Scroll & Barra Sticky Mobile
   ========================================================================== */
function closeMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  if (!toggle || !drawer || drawer.hidden) return;
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Abrir menu de navegação");
  drawer.hidden = true;
}

function initNavigation() {
  const toggle = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");

  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      toggle.setAttribute(
        "aria-label",
        expanded ? "Abrir menu de navegação" : "Fechar menu de navegação"
      );
      drawer.hidden = expanded;
    });

    drawer.querySelectorAll("a, button").forEach((item) => {
      item.addEventListener("click", closeMobileMenu);
    });
  }

  const header = document.getElementById("site-header");
  const stickyBar = document.getElementById("mobile-sticky-bar");

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (stickyBar) stickyBar.classList.toggle("is-visible", y > 320);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ==========================================================================
   4. Reveal Editorial & Traço Botânico no Scroll
   ========================================================================== */
function initReveal() {
  const elements = document.querySelectorAll("[data-reveal]");
  if (!elements.length) return;

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    elements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

function initScrollBotanical() {
  const path = document.getElementById("scroll-botanical-path");
  if (!path) return;

  const totalLength = path.getTotalLength();
  if (prefersReducedMotion()) {
    path.style.strokeDasharray = "none";
    path.style.strokeDashoffset = "0";
    return;
  }

  path.style.strokeDasharray = `${totalLength}`;
  path.style.strokeDashoffset = `${totalLength}`;

  let ticking = false;
  const updatePath = () => {
    ticking = false;
    const rect = path.getBoundingClientRect();
    const viewH = window.innerHeight || 800;
    const progress = Math.min(
      1,
      Math.max(0, (viewH - rect.top) / (viewH * 0.72))
    );
    path.style.strokeDashoffset = `${totalLength * (1 - progress)}`;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updatePath);
      }
    },
    { passive: true }
  );

  updatePath();
}

/* ==========================================================================
   Inicialização
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initJourneyTabs();
  initBookingConcierge();
  initNavigation();
  initReveal();
  initScrollBotanical();
});
