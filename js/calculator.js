function calculatePrice(options = {}) {
  const service = options.service || "design";
  const slides = clampInteger(
    options.slides,
    PRICES.limits.slides.min,
    PRICES.limits.slides.max,
    PRICES.limits.slides.min
  );
  const complexSlides = clampInteger(
    options.complexSlides,
    PRICES.limits.complexSlides.min,
    slides,
    0
  );
  const animationSlides = clampInteger(
    options.animationSlides,
    PRICES.limits.animationSlides.min,
    slides,
    0
  );
  const imageCount = clampInteger(
    options.imageCount,
    options.hasImageProcessing ? PRICES.limits.images.min : 0,
    PRICES.limits.images.max,
    options.hasImageProcessing ? PRICES.limits.images.min : 0
  );

  const basePrice = calculateBasePrice({
    service,
    slides,
    complexSlides,
    hasAiWork: Boolean(options.hasAiWork),
    templateType: options.templateType
  });

  const additionalServices = [];

  if (options.hasAnimation && isSlideService(service) && animationSlides > 0) {
    additionalServices.push({
      id: "animation",
      name: "Анимация",
      quantity: animationSlides,
      price: animationSlides * PRICES.extras.animation
    });
  }

  if (options.hasMetaphor && service !== "audit") {
    additionalServices.push({
      id: "metaphor",
      name: "Визуальная метафора",
      price: PRICES.extras.metaphor
    });
  }

  if (options.hasImageProcessing && service !== "audit" && imageCount > 0) {
    additionalServices.push({
      id: "imageProcessing",
      name: "Обработка изображений",
      quantity: imageCount,
      price: imageCount * PRICES.extras.imageProcessing
    });
  }

  const additionalPrice = additionalServices.reduce(
    (total, item) => total + item.price,
    0
  );
  const projectPrice = basePrice + additionalPrice;
  const urgentPrice = options.urgent
    ? percentageOf(projectPrice, PRICES.percentages.urgent)
    : 0;
  const priceBeforeIp = projectPrice + urgentPrice;
  const ipPrice = options.ipPayment
    ? percentageOf(priceBeforeIp, PRICES.percentages.ip)
    : 0;
  const finalPrice = priceBeforeIp + ipPrice;

  const scenarios = calculateScenarios({
    projectPrice,
    urgentPrice,
    ipPayment: Boolean(options.ipPayment),
    conceptChange: Boolean(options.conceptChange),
    printPreparation: Boolean(options.printPreparation)
  });

  return {
    service,
    slides,
    complexSlides,
    animationSlides,
    imageCount,
    basePrice,
    additionalServices,
    additionalPrice,
    projectPrice,
    urgentPrice,
    priceBeforeIp,
    ipPrice,
    finalPrice,
    scenarios,
    requiresIndividualCalculation:
      finalPrice > PRICES.limits.individualCalculation
  };
}

function calculateBasePrice(options) {
  if (isSlideService(options.service)) {
    const servicePrices = PRICES.services[options.service];
    const normalSlides = options.slides - options.complexSlides;
    const normalRate = options.hasAiWork
      ? servicePrices.normalSlideWithAi
      : servicePrices.normalSlide;

    return (
      normalSlides * normalRate +
      options.complexSlides * servicePrices.complexSlide
    );
  }

  if (options.service === "powerpointTemplate") {
    const templateType = options.templateType === "complex" ? "complex" : "standard";
    return PRICES.services.powerpointTemplate[templateType];
  }

  return PRICES.services[options.service] || 0;
}

function calculateScenarios(options) {
  const scenarioBase = options.projectPrice + options.urgentPrice;
  const scenarios = {};

  if (options.conceptChange) {
    scenarios.conceptChange = createScenario(
      "Смена утверждённой дизайн-концепции",
      scenarioBase,
      options.projectPrice,
      PRICES.percentages.conceptChange,
      options.ipPayment
    );
  }

  if (options.printPreparation) {
    scenarios.printPreparation = createScenario(
      "Допечатная подготовка",
      scenarioBase,
      options.projectPrice,
      PRICES.percentages.printPreparation,
      options.ipPayment
    );
  }

  if (options.conceptChange && options.printPreparation) {
    const combinedPercent =
      PRICES.percentages.conceptChange + PRICES.percentages.printPreparation;
    scenarios.combined = createScenario(
      "Оба изменения",
      scenarioBase,
      options.projectPrice,
      combinedPercent,
      options.ipPayment
    );
  }

  return scenarios;
}

function createScenario(name, scenarioBase, surchargeBase, percent, ipPayment) {
  const surcharge = percentageOf(surchargeBase, percent);
  const priceBeforeIp = scenarioBase + surcharge;
  const ipPrice = ipPayment
    ? percentageOf(priceBeforeIp, PRICES.percentages.ip)
    : 0;

  return {
    name,
    percent,
    surcharge,
    priceBeforeIp,
    ipPrice,
    finalPrice: priceBeforeIp + ipPrice
  };
}

function percentageOf(value, percent) {
  return Math.round((value * percent) / 100);
}

function clampInteger(value, min, max, fallback) {
  const number = Number.parseInt(value, 10);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(Math.max(number, min), max);
}

function isSlideService(service) {
  return service === "design" || service === "presentationFromScratch";
}

