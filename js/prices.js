const PRICES = Object.freeze({
  services: {
    design: {
      normalSlide: 1600,
      normalSlideWithAi: 2200,
      complexSlide: 3000
    },
    presentationFromScratch: {
      normalSlide: 2650,
      normalSlideWithAi: 3000,
      complexSlide: 3000
    },
    powerpointTemplate: {
      standard: 25000,
      complex: 35000
    },
    audit: 1500,
    salesStructure: 16000,
    visualConcept: 25000
  },
  extras: {
    animation: 1000,
    metaphor: 5500,
    imageProcessing: 300
  },
  percentages: {
    urgent: 40,
    ip: 6,
    conceptChange: 50,
    printPreparation: 60
  },
  limits: {
    slides: { min: 1, max: 300 },
    complexSlides: { min: 0 },
    animationSlides: { min: 0 },
    images: { min: 1, max: 300 },
    individualCalculation: 300000
  }
});

