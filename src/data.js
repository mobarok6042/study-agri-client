export const animals = [
  {
    icon: "🐄",
    name: "Cattle",
    feed: "Grass, hay, silage, and grain supplements.",
    nutrients: "Fiber, protein, energy, minerals (calcium & phosphorus).",
  },
  {
    icon: "🐓",
    name: "Poultry",
    feed: "Corn, soybean meal, and layer or broiler mash.",
    nutrients: "High protein, vitamins, and calcium for strong eggshells.",
  },
  {
    icon: "🐑",
    name: "Sheep & Goats",
    feed: "Pasture, legume hay, and small grain mixes.",
    nutrients: "Fiber, energy, and trace minerals like copper and selenium.",
  },
  {
    icon: "🐟",
    name: "Fish",
    feed: "Fish meal, plant proteins, and pellet feed.",
    nutrients: "High-quality protein, omega-3 fatty acids, and vitamins.",
  },
];

// Approximate typical values on a dry-matter basis, for study reference only.
// Breeds offered on the Add cattle form. The server checks against the same lists.
export const BREEDS = {
  cow: [
    "Sahiwal",
    "Holstein Friesian (HF)",
    "Jersey",
    "Red Sindhi",
    "Hariana",
    "Australian Friesian",
  ],
  goat: [
    "Beetal",
    "Boer",
    "Sirohi",
    "Tutapari",
    "Hariyani",
    "Jomunapari",
    "Ramchagol",
    "Native",
    "Blackbengal",
  ],
};

export const feeds = [
  { name: "Soybean meal", protein: 44, fiber: 6, energy: 13.4, fat: 2, calcium: 0.3, phosphorus: 0.7 },
  { name: "Fish meal", protein: 60, fiber: 1, energy: 13.0, fat: 9, calcium: 5.0, phosphorus: 2.8 },
  { name: "Alfalfa hay", protein: 18, fiber: 30, energy: 8.8, fat: 2.2, calcium: 1.4, phosphorus: 0.25 },
  { name: "Wheat bran", protein: 16, fiber: 10, energy: 9.0, fat: 4, calcium: 0.1, phosphorus: 1.0 },
  { name: "Oats", protein: 12, fiber: 11, energy: 11.0, fat: 5, calcium: 0.1, phosphorus: 0.35 },
  { name: "Corn grain", protein: 9, fiber: 2.5, energy: 14.0, fat: 4, calcium: 0.02, phosphorus: 0.28 },
  { name: "Green maize plant", protein: 8, fiber: 25, energy: 9.5, fat: 3, calcium: 0.3, phosphorus: 0.2 },
  { name: "Green grass", protein: 12, fiber: 30, energy: 10.0, fat: 3, calcium: 0.5, phosphorus: 0.35 },
  { name: "Lentil husk", protein: 9, fiber: 38, energy: 7.5, fat: 1.5, calcium: 0.5, phosphorus: 0.2 },
  { name: "Rice bran", protein: 13, fiber: 11, energy: 12.5, fat: 15, calcium: 0.1, phosphorus: 1.5 },
  { name: "Mustard cake", protein: 36, fiber: 10, energy: 11.5, fat: 8, calcium: 0.6, phosphorus: 1.2 },
];

export const nutrients = [
  { key: "protein", label: "Crude Protein (%)", unit: "%" },
  { key: "fiber", label: "Crude Fiber (%)", unit: "%" },
  { key: "energy", label: "Energy (MJ/kg)", unit: " MJ/kg" },
  { key: "fat", label: "Fat (%)", unit: "%" },
  { key: "calcium", label: "Calcium (%)", unit: "%" },
  { key: "phosphorus", label: "Phosphorus (%)", unit: "%" },
];

export const faqs = [
  {
    q: "What is a balanced animal diet?",
    a: "A balanced diet gives animals the right mix of protein, energy, fiber, vitamins, and minerals for their age, species, and purpose (growth, milk, eggs, or meat).",
  },
  {
    q: "Why is fiber important for cattle and sheep?",
    a: "Ruminants depend on fiber to keep their rumen working properly. Enough fiber supports digestion and prevents problems like bloating and acidosis.",
  },
  {
    q: "How much protein do poultry need?",
    a: "Protein needs change with age and production stage. Chicks and broilers need more protein than adult layers. Feed labels usually list the right level for each stage.",
  },
  {
    q: "Can animals be fed only one type of food?",
    a: "It is not recommended. A single feed rarely meets all nutritional needs. Mixing ingredients or using complete feeds gives better results.",
  },
  {
    q: "How can I store animal feed safely?",
    a: "Keep feed dry, cool, and off the ground. Protect it from rodents, moisture, and mold, and use older stock first.",
  },
];
