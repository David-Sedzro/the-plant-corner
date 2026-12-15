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
    summary: "Resilient greenery that tolerates lower light.",
    description:
      "This resilient houseplant tolerates lower light and does best in bright, indirect light. Let the potting mix dry out completely between waterings.",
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
      src: "images/products/poinsettia.png",
      alt: "A red poinsettia in a red pot on a sunny windowsill, beside a small cactus",
    },
    summary: "A festive plant with bright red leaves.",
    description:
      "The Christmas plant: its top leaves turn bright red as the days get shorter, around small yellow flowers at the centre.",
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
    id: "tall-fiddle-leaf-fig",
    category: "houseplants",
    name: "Tall Fiddle-Leaf Fig",
    cedis: 150,
    photo: {
      src: "images/products/tall-fiddle-leaf-fig.avif",
      alt: "A very tall fiddle-leaf fig tree in a plant nursery, with a woman reaching up towards its leaves",
    },
    summary: "A tree-sized fiddle-leaf fig with large, glossy leaves.",
    description:
      "A mature fiddle-leaf fig grown into a small tree, with a branching trunk and large, violin-shaped leaves. A striking centrepiece for a bright room with a high ceiling.",
    availability: { kind: "one-off", sold: false },
    careGuide: "houseplants",
    placement: ["indoor"],
    care: {
      level: "particular",
      watering:
        "Water when the top 5 cm of soil is dry, water thoroughly, then let the excess drain away.",
      light:
        "Bright, indirect light near a window. A little gentle morning sun is fine.",
      soil: "A well-draining potting mix, in a pot with drainage holes.",
      warnings: [
        "Choose its spot and leave it there: moving it, or a cold draught from air-conditioning, makes it drop leaves.",
        "The sap can irritate skin and is harmful to cats and dogs if chewed.",
      ],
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
      "Planters to suit your plant and your space, in small, medium and large.",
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
      "A potting mix for planting and repotting, in 5 or 10 litre bags.",
    availability: { kind: "regular", inStockThisWeek: true },
  },
];
