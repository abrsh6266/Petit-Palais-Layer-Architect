const DEFAULT_STACK = ["puff", "chantilly", "strawberry"];

const LAYER_LIBRARY = [
  {
    id: "puff",
    name: "Caramelized Puff Pastry",
    category: "Pastry",
    calories: 122,
    height: 6,
    width: 100,
    preview:
      "linear-gradient(180deg, #f7deb1 0%, #d7a25e 38%, #f7e9c5 70%, #c8883d 100%)",
    note: "Crisp, lacquered pastry with a toasted caramel finish."
  },
  {
    id: "chantilly",
    name: "Vanilla Chantilly Cream",
    category: "Cream",
    calories: 95,
    height: 8,
    width: 98,
    preview:
      "linear-gradient(180deg, #fffdf6 0%, #f5ead9 55%, #fff7ea 100%)",
    note: "Airy cream folded with vanilla bean perfume."
  },
  {
    id: "pistachio",
    name: "Pistachio Cream",
    category: "Cream",
    calories: 112,
    height: 9,
    width: 97,
    preview:
      "linear-gradient(180deg, #cfdb9b 0%, #9ab26f 58%, #dbe6b1 100%)",
    note: "Silky pistachio cream with a roasted nut finish."
  },
  {
    id: "raspberry",
    name: "Raspberry Coulis",
    category: "Fruit",
    calories: 62,
    height: 5,
    width: 96,
    preview:
      "linear-gradient(180deg, #e26378 0%, #b71e43 72%, #f18999 100%)",
    note: "Bright berry acidity wrapped in a glossy jewel tone."
  },
  {
    id: "strawberry",
    name: "Fresh Strawberry Insert",
    category: "Fruit",
    calories: 58,
    height: 7,
    width: 95,
    preview:
      "linear-gradient(180deg, #f8a8ab 0%, #d64657 65%, #ffced1 100%)",
    note: "Strawberry layers that bring freshness and a satin finish."
  },
  {
    id: "ganache",
    name: "Chocolate Ganache",
    category: "Glaze",
    calories: 128,
    height: 7,
    width: 99,
    preview:
      "linear-gradient(180deg, #4c2b20 0%, #2a160f 56%, #6c4033 100%)",
    note: "Mirror-dark ganache with a deep cocoa finish."
  },
  {
    id: "lemon",
    name: "Lemon Curd",
    category: "Fruit",
    calories: 83,
    height: 6,
    width: 95,
    preview:
      "linear-gradient(180deg, #ffe88d 0%, #efca4a 60%, #fff2bf 100%)",
    note: "Silken citrus curd with polished brightness."
  },
  {
    id: "praline",
    name: "Hazelnut Praline",
    category: "Crunch",
    calories: 116,
    height: 6,
    width: 94,
    preview:
      "linear-gradient(180deg, #c88b4b 0%, #8b5327 58%, #e0b06d 100%)",
    note: "Caramelized nut crunch for warmth and texture."
  },
  {
    id: "mango",
    name: "Mango Cream",
    category: "Cream",
    calories: 90,
    height: 8,
    width: 96,
    preview:
      "linear-gradient(180deg, #ffd070 0%, #f29e2e 62%, #ffe2ab 100%)",
    note: "Velvet mango cream with a tropical glow."
  },
  {
    id: "almond",
    name: "Almond Custard",
    category: "Custard",
    calories: 101,
    height: 8,
    width: 97,
    preview:
      "linear-gradient(180deg, #f2e3c9 0%, #dbbd9c 60%, #fbf0dd 100%)",
    note: "Soft almond custard finished with vanilla flecks."
  }
];

const PRESET_RECIPES = [
  {
    id: "versailles-blush",
    name: "Versailles Blush",
    stack: ["puff", "chantilly", "raspberry", "strawberry", "puff"],
    note: "A rose-tinted build with crisp pastry edges and vivid berry lift."
  },
  {
    id: "jardin-lumiere",
    name: "Jardin Lumiere",
    stack: ["puff", "pistachio", "lemon", "mango", "chantilly", "puff"],
    note: "Green and gold tones with a bright citrus finish."
  },
  {
    id: "noir-palais",
    name: "Noir Palais",
    stack: ["puff", "ganache", "praline", "chantilly", "ganache", "puff"],
    note: "A darker, more dramatic composition with polished cocoa depth."
  }
];

const NAME_PARTS = {
  openers: ["Atelier", "Maison", "Salon", "Lumiere", "Galerie", "Velours"],
  middles: ["Dore", "Rose", "Noir", "Crisp", "Verte", "Eclat"],
  endings: ["Signature", "Prelude", "Reserve", "Composition", "Nocturne", "Edition"]
};

window.PetitPalaisData = {
  DEFAULT_STACK,
  LAYER_LIBRARY,
  PRESET_RECIPES,
  NAME_PARTS
};
