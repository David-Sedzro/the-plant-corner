import type { Category, GhanaSeason, Product } from "../types/catalogue";

// Image paths are relative to /public. product-catalog adds the site's base URL.

/**
 * The season it is now. Ama switches this when the rains start or stop,
 * because the real start dates move from year to year.
 */
export const currentSeason: GhanaSeason = "dry-season";

export const categories: readonly Category[] = [
  { id: "houseplants", name: "Houseplants" },
  { id: "pots-planters", name: "Pots & Planters" },
  { id: "soil-accessories", name: "Soil & Plant Accessories" },
];

export const products: readonly Product[] = [
  {
    id: "snake-plant",
    category: "houseplants",
    name: "Snake Plant",
    cedis: 25,
    photo: {
      src: "images/products/product3-image.jpg",
      alt: "Illustrative photo of indoor plants grouped beside a bright window",
    },
    summary: "Indoor plants.",
    description: "Snake Plant for indoor spaces.",
    availability: { kind: "regular", inStockThisWeek: true },
    careGuide: "houseplants",
    placement: ["indoor"],
    care: {
      level: "particular",
      watering:
        "Let the potting mix dry out completely before watering again. Water thoroughly, then let excess drain; water less often in low light or cooler weather.",
      light:
        "Bright, indirect light is ideal. Snake Plants tolerate lower light, but avoid prolonged harsh direct sun.",
      soil: "Use a loose, fast-draining potting mix, such as a cactus and succulent mix.",
      warnings: [
        "Use a pot with drainage holes and do not leave the roots standing in water.",
      ],
    },
  },
  {
    id: "money-tree",
    category: "houseplants",
    name: "Money Tree",
    cedis: 15,
    photo: {
      src: "images/products/product4-image.jpg",
      alt: "Illustrative photo of leafy plants arranged in pots",
    },
    summary: "A plant for indoor spaces.",
    description:
      "An easy-going indoor plant that brings fresh greenery to a bright room.",
    availability: { kind: "regular", inStockThisWeek: true },
    careGuide: "houseplants",
    placement: ["indoor"],
    care: {
      level: "easy",
      note: "Bright, indirect light. Water when the top 2–3 cm of soil is dry, and empty the saucer afterwards.",
    },
  },
  {
    id: "poinsettia",
    category: "houseplants",
    name: "Poinsettia",
    cedis: 30,
    photo: {
      src: "images/hero/hero-image2.jpg",
      alt: "Illustrative photo of a woman watering houseplants, with pink flowering plants on a table",
    },
    summary: "A festive flowering plant for the dry season.",
    description:
      "The Christmas plant: its top leaves turn bright red as the days get shorter. Ama only has it in the dry season.",
    availability: {
      kind: "seasonal",
      season: "dry-season",
      inStockThisWeek: true,
    },
    careGuide: "houseplants",
    placement: ["indoor"],
    care: {
      level: "particular",
      watering:
        "Water when the top 2 cm of soil is dry, then empty the saucer. It never likes standing water.",
      light:
        "Bright, indirect light near a window, out of the hot afternoon sun.",
      soil: "A light, well-draining potting mix.",
      warnings: [
        "Keep it away from air-conditioning vents and cold draughts: a sudden chill makes the leaves drop.",
        "The milky sap can irritate skin, so keep it away from pets and small children.",
      ],
    },
  },
  {
    id: "tall-monstera",
    category: "houseplants",
    name: "Tall Monstera (about 2.5 m)",
    cedis: 150,
    photo: {
      src: "images/hero/hero-image1.jpg",
      alt: "Illustrative photo of a large Monstera in a cream pot beside a bright window",
    },
    summary: "A 2.5 m Monstera, and the only one Ama has.",
    description:
      "A mature Monstera about 2.5 metres (8 ft) tall, with the split leaves it is known for. There is only one, so once it is sold it is gone.",
    availability: { kind: "one-off", sold: false },
    careGuide: "houseplants",
    placement: ["indoor"],
    care: {
      level: "easy",
      note: "Bright, indirect light. Water when the top 5 cm of soil is dry, and give it a pole to climb as it grows.",
    },
  },
  {
    id: "pots-planters",
    category: "pots-planters",
    name: "Pots & Planters",
    pricing: {
      kind: "by-size",
      sizes: [
        { label: "Small", cedis: 15 },
        { label: "Medium", cedis: 25 },
        { label: "Large", cedis: 40 },
      ],
    },
    photo: {
      src: "images/category/pots-planter.jpg",
      alt: "Assorted plant pots and planters",
    },
    detailPhoto: {
      src: "images/products/product2-image.jpg",
      alt: "Assorted plant pots and planters",
    },
    summary: "Pots and planters for your plants.",
    description:
      "Find a planter for your plant and space, in small, medium or large. The photo is illustrative; ask Ama about the material and drainage of the pots currently in the shop.",
    availability: { kind: "regular", inStockThisWeek: true },
  },
  {
    id: "potting-soil",
    category: "soil-accessories",
    name: "Potting Soil",
    pricing: {
      kind: "by-size",
      sizes: [
        { label: "5 L bag", cedis: 10 },
        { label: "10 L bag", cedis: 18 },
      ],
    },
    photo: {
      src: "images/products/product1-image.jpg",
      alt: "Potting soil in an orange terracotta pot",
    },
    summary: "Soil for planting and repotting.",
    description:
      "For planting and repotting, in 5 or 10 litre bags. Ask Ama which soil mix is in the shop and whether it suits your plant.",
    availability: { kind: "regular", inStockThisWeek: true },
  },
];
