const SERVICE_NAMES = {
  design: "Дизайн готовой презентации",
  presentationFromScratch: "Презентация под ключ",
  powerpointTemplate: "Шаблон PowerPoint",
  audit: "Аудит презентации",
  salesStructure: "Структура продающей презентации",
  visualConcept: "Визуальная концепция"
};

const FIXED_SERVICE_NOTES = {
  audit: {
    title: "Профессиональный аудит презентации",
    text: "Разбор существующей презентации с рекомендациями по улучшению структуры, логики и визуальной подачи. Если после аудита вы закажете разработку или редизайн презентации, стоимость аудита может быть зачтена в стоимость проекта."
  },
  salesStructure: {
    title: "Отдельная работа со структурой",
    text: "Разработка смысловой структуры, логики и последовательности подачи материала. Дизайн в эту услугу не входит."
  },
  visualConcept: {
    title: "Одна утверждённая дизайн-концепция",
    text: "Разработка стиля, цветовой системы, типографики, композиционных принципов и дизайн-подхода."
  }
};

const state = {
  service: "design",
  templateType: "standard"
};

const elements = {
  form: document.querySelector("#calculator-form"),
  serviceCards: [...document.querySelectorAll("[data-service]")],
  templateCards: [...document.querySelectorAll("[data-template]")],
  slideParameters: document.querySelector("#slide-parameters"),
  templateParameters: document.querySelector("#template-parameters"),
  fixedServiceNote: document.querySelector("#fixed-service-note"),
  serviceParameters: document.querySelector("#service-parameters"),
  extrasPanel: document.querySelector("#extras-panel"),
  animationOption: document.querySelector("#animation-option"),
  animationField: document.querySelector("#animation-field"),
  imagesField: document.querySelector("#images-field"),
  slides: document.querySelector("#slides"),
  complexSlides: document.querySelector("#complex-slides"),
  animationSlides: document.querySelector("#animation-slides"),
  imageCount: document.querySelector("#image-count"),
  hasAiWork: document.querySelector("#ai-work"),
  hasAnimation: document.querySelector("#has-animation"),
  hasMetaphor: document.querySelector("#has-metaphor"),
  hasImages: document.querySelector("#has-images"),
  hasBrandbook: document.querySelector("#has-brandbook"),
  conceptChange: document.querySelector("#concept-change"),
  printPreparation: document.querySelector("#print-preparation"),
  summaryContent: document.querySelector("#summary-content"),
  finalPrice: document.querySelector("#final-price"),
  individualWarning: document.querySelector("#individual-warning"),
  scenarioSummary: document.querySelector("#scenario-summary"),
  copyButton: document.querySelector("#copy-calculation"),
  copyStatus: document.querySelector("#copy-status")
};

let lastResult = null;
let copyStatusTimer = null;

elements.serviceCards.forEach((card) => {
  card.addEventListener("click", () => selectService(card.dataset.service));
});

elements.templateCards.forEach((card) => {
  card.addEventListener("click", () => {
    state.templateType = card.dataset.template;
    setSelectedCard(elements.templateCards, card);
    updateCalculation();
  });
});

elements.form.addEventListener("input", (event) => {
  if (event.target.matches('input[type="number"]')) {
    normalizeNumberInput(event.target);
  }

  elements.animationField.classList.toggle(
    "is-hidden",
    !elements.hasAnimation.checked
  );
  elements.imagesField.classList.toggle("is-hidden", !elements.hasImages.checked);
  updateCalculation();
});

elements.form.addEventListener("keydown", (event) => {
  if (
    event.target.matches('input[type="number"]') &&
    [".", ",", "-", "+", "e", "E"].includes(event.key)
  ) {
    event.preventDefault();
  }
});

document.querySelectorAll("[data-stepper]").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.querySelector(`#${button.dataset.stepper}`);
    const direction = Number(button.dataset.direction);
    const current = Number.parseInt(input.value, 10) || 0;
    input.value = current + direction;
    normalizeNumberInput(input);
    updateCalculation();
  });
});

elements.copyButton.addEventListener("click", copyCalculation);

function selectService(service) {
  state.service = service;
  const selectedCard = elements.serviceCards.find(
    (card) => card.dataset.service === service
  );
  setSelectedCard(elements.serviceCards, selectedCard);
  resetIncompatibleOptions(service);
  updateParameterVisibility(service);
  updateCalculation();
}

function setSelectedCard(cards, selectedCard) {
  cards.forEach((card) => {
    const isSelected = card === selectedCard;
    card.classList.toggle("is-selected", isSelected);
    card.setAttribute("aria-pressed", String(isSelected));
  });
}

function resetIncompatibleOptions(service) {
  if (!isSlideService(service)) {
    elements.hasAnimation.checked = false;
    elements.animationSlides.value = 1;
    elements.animationField.classList.add("is-hidden");
  }

  if (service === "audit") {
    elements.hasAiWork.checked = false;
    elements.hasMetaphor.checked = false;
    elements.hasImages.checked = false;
    elements.hasBrandbook.checked = false;
    elements.imageCount.value = 1;
    elements.imagesField.classList.add("is-hidden");
  }
}

function updateParameterVisibility(service) {
  const slideService = isSlideService(service);
  const templateService = service === "powerpointTemplate";
  const fixedService = Boolean(FIXED_SERVICE_NOTES[service]);

  elements.slideParameters.classList.toggle("is-hidden", !slideService);
  elements.templateParameters.classList.toggle("is-hidden", !templateService);
  elements.fixedServiceNote.classList.toggle("is-hidden", !fixedService);
  elements.animationOption.classList.toggle("is-hidden", !slideService);
  elements.extrasPanel.classList.toggle("is-hidden", service === "audit");

  if (fixedService) {
    const note = FIXED_SERVICE_NOTES[service];
    elements.fixedServiceNote.replaceChildren(
      createElement("strong", note.title),
      createElement("p", note.text)
    );
  }
}

function normalizeNumberInput(input) {
  if (input.value === "") return;

  const slides = clamp(
    elements.slides.value,
    PRICES.limits.slides.min,
    PRICES.limits.slides.max
  );
  elements.slides.value = slides;
  elements.complexSlides.max = slides;
  elements.animationSlides.max = slides;

  if (input === elements.complexSlides) {
    input.value = clamp(input.value, 0, slides);
  } else if (input === elements.animationSlides) {
    input.value = clamp(input.value, 1, slides);
  } else if (input === elements.imageCount) {
    input.value = clamp(
      input.value,
      PRICES.limits.images.min,
      PRICES.limits.images.max
    );
  }

  elements.complexSlides.value = clamp(elements.complexSlides.value, 0, slides);
  elements.animationSlides.value = clamp(elements.animationSlides.value, 1, slides);
}

function collectOptions() {
  return {
    service: state.service,
    templateType: state.templateType,
    slides: elements.slides.value,
    complexSlides: elements.complexSlides.value,
    animationSlides: elements.hasAnimation.checked
      ? elements.animationSlides.value
      : 0,
    hasAiWork: elements.hasAiWork.checked,
    hasAnimation: elements.hasAnimation.checked,
    hasMetaphor: elements.hasMetaphor.checked,
    hasImageProcessing: elements.hasImages.checked,
    imageCount: elements.hasImages.checked ? elements.imageCount.value : 0,
    hasBrandbook: elements.hasBrandbook.checked,
    urgent:
      document.querySelector('input[name="deadline"]:checked').value === "urgent",
    ipPayment:
      document.querySelector('input[name="payment"]:checked').value === "ip",
    conceptChange: elements.conceptChange.checked,
    printPreparation: elements.printPreparation.checked
  };
}

function updateCalculation() {
  const options = collectOptions();
  lastResult = calculatePrice(options);
  renderSummary(lastResult, options);
  animatePrice();
}

function renderSummary(result, options) {
  const fragment = document.createDocumentFragment();
  const serviceGroup = createSummaryGroup("Основная услуга", [
    [SERVICE_NAMES[result.service], formatPrice(result.basePrice)]
  ]);
  fragment.append(serviceGroup);

  if (result.additionalServices.length || options.hasBrandbook) {
    const extraLines = result.additionalServices.map((item) => [
      item.name,
      `+${formatPrice(item.price)}`
    ]);
    if (options.hasBrandbook) extraLines.push(["Работа по брендбуку", "Да"]);
    fragment.append(createSummaryGroup("Дополнительные услуги", extraLines));
  }

  const conditionLines = [
    ["Срок", options.urgent ? "Срочный" : "Стандартный"],
    ["Срочность", options.urgent ? `+${formatPrice(result.urgentPrice)}` : "0 ₽"],
    ["Оплата", options.ipPayment ? "Через ИП" : "Другой способ"],
    ["ИП", options.ipPayment ? `+${formatPrice(result.ipPrice)}` : "0 ₽"]
  ];
  fragment.append(createSummaryGroup("Условия проекта", conditionLines));

  elements.summaryContent.replaceChildren(fragment);
  elements.finalPrice.textContent = formatPrice(result.finalPrice);
  elements.individualWarning.classList.toggle(
    "is-hidden",
    !result.requiresIndividualCalculation
  );
  renderScenarios(result.scenarios, options.ipPayment);
}

function createSummaryGroup(title, lines) {
  const group = createElement("div", "", "summary-group");
  group.append(createElement("h3", title));
  lines.forEach(([label, value]) => {
    const line = createElement("div", "", "summary-line");
    line.append(createElement("span", label), createElement("strong", value));
    group.append(line);
  });
  return group;
}

function renderScenarios(scenarios, ipPayment) {
  const entries = Object.values(scenarios);
  elements.scenarioSummary.classList.toggle("is-hidden", entries.length === 0);

  if (!entries.length) {
    elements.scenarioSummary.replaceChildren();
    return;
  }

  const title = createElement("h3", "Возможные изменения в процессе работы");
  const content = entries.map((scenario) => {
    const item = createElement("div", "", "scenario-result");
    item.append(
      createElement("strong", scenario.name),
      createElement(
        "span",
        `Стоимость после изменения: ${formatPrice(scenario.priceBeforeIp)}`
      )
    );
    if (ipPayment) {
      item.append(
        createElement(
          "span",
          `Стоимость через ИП: ${formatPrice(scenario.finalPrice)}`
        )
      );
    }
    return item;
  });
  elements.scenarioSummary.replaceChildren(title, ...content);
}

function animatePrice() {
  elements.finalPrice.classList.add("is-updating");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      elements.finalPrice.classList.remove("is-updating");
    });
  });
}

async function copyCalculation() {
  if (!lastResult) return;
  const options = collectOptions();
  const text = buildCopyText(lastResult, options);

  try {
    await navigator.clipboard.writeText(text);
    showCopyStatus("Расчёт скопирован");
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    showCopyStatus(copied ? "Расчёт скопирован" : "Не удалось скопировать");
  }
}

function buildCopyText(result, options) {
  const lines = [
    "Расчёт стоимости презентации",
    "",
    `Услуга: ${SERVICE_NAMES[result.service]}`
  ];

  if (isSlideService(result.service)) {
    lines.push(
      `Количество слайдов: ${result.slides}`,
      `Высоконагруженные слайды: ${result.complexSlides}`
    );
  }

  lines.push("", `Стоимость проекта: ${formatPrice(result.basePrice)}`, "");

  if (result.additionalServices.length) {
    lines.push("Дополнительные услуги:");
    result.additionalServices.forEach((item) => {
      lines.push(`${item.name}: +${formatPrice(item.price)}`);
    });
  } else {
    lines.push("Дополнительные услуги: нет");
  }

  if (options.hasBrandbook) lines.push("Работа по брендбуку: Да");
  lines.push(
    "",
    `Срок: ${options.urgent ? "Срочный" : "Стандартный"}`,
    `Оплата: ${options.ipPayment ? "Через ИП" : "Другой способ"}`,
    "",
    `Итог: ${formatPrice(result.finalPrice)}`
  );
  return lines.join("\n");
}

function showCopyStatus(message) {
  window.clearTimeout(copyStatusTimer);
  elements.copyStatus.textContent = message;
  copyStatusTimer = window.setTimeout(() => {
    elements.copyStatus.textContent = "";
  }, 2200);
}

function createElement(tag, text = "", className = "") {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function clamp(value, min, max) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number)) return min;
  return Math.min(Math.max(number, min), max);
}

function formatPrice(value) {
  return `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;
}

updateParameterVisibility(state.service);
updateCalculation();

