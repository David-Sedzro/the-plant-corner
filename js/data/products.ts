import type { Category, Product } from "../types/catalogue";

// Image paths are relative to /public. product-catalog adds the site's base URL.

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
    id: "pots-planters",
    category: "pots-planters",
    name: "Pots & Planters",
    pricing: { kind: "single", cedis: 15 },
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
      "Find a planter for your plant and space. The photo is illustrative; ask Ama about the material, sizes and drainage of the pots currently in the shop.",
    availability: { kind: "regular", inStockThisWeek: true },
  },
  {
    id: "potting-soil",
    category: "soil-accessories",
    name: "Potting Soil",
    pricing: { kind: "single", cedis: 10 },
    photo: {
      src: "images/products/product1-image.jpg",
      alt: "Potting soil in an orange terracotta pot",
    },
    summary: "Soil for planting and repotting.",
    description:
      "For planting and repotting. Ask Ama which soil mix is in the shop, its bag size, and whether it suits your plant.",
    availability: { kind: "regular", inStockThisWeek: true },
  },
];
