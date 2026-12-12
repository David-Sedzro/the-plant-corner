import type { Product } from "./types";

export const products: readonly Product[] = [
  {
    id: "snake-plant",
    category: "houseplants",
    name: "Snake Plant",
    photo: {
      src: "images/products/product3-image.jpg",
      alt: "Illustrative photo of indoor plants grouped beside a bright window",
    },
    summary: "Indoor plants.",
    description: "Snake Plant for indoor spaces.",
    cedis: 25,
    // TODO(confirm with Ama): Confirm availability, restocking, seasonal status, and this week's stock.
    availability: { kind: "regular", inStockThisWeek: false },
    // TODO(confirm with Ama): Confirm whether the detailed care notes indicate a particular care level.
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
    careGuide: "houseplants",
    placement: ["indoor"],
  },
  {
    id: "money-tree",
    category: "houseplants",
    name: "Money Tree",
    photo: {
      src: "images/products/product4-image.jpg",
      alt: "Illustrative photo of leafy plants arranged in pots on a patio",
    },
    summary: "A plant for indoor spaces.",
    description:
      "Add greenery to patios, balconies, and gardens. Outdoor plants have different care needs, so adjust watering and placement to the plant and local conditions.",
    cedis: 15,
    // TODO(confirm with Ama): Confirm availability, restocking, seasonal status, and this week's stock.
    availability: { kind: "regular", inStockThisWeek: false },
    // TODO(confirm with Ama): Confirm whether the broad care notes indicate a particular care level.
    care: {
      level: "particular",
      watering:
        "Check the soil regularly and water when the top 2–3 cm feels dry. Water deeply, then allow excess to drain; check more often during hot, dry weather and less during rainy periods.",
      light:
        "Needs depend on the plant: sun-loving varieties need several hours of direct sun, while many leafy plants prefer bright indirect light or partial shade.",
      soil: "Use loose, well-draining soil. For container plants, choose a potting mix and a pot with drainage holes to prevent waterlogged roots.",
      warnings: [
        "Protect plants from conditions they do not tolerate, and adjust watering to rainfall, heat, and how quickly the soil dries.",
      ],
    },
    careGuide: "houseplants",
    // TODO(confirm with Ama): Resolve the indoor-only shop summary versus indoor/outdoor display category and outdoor detail description.
    placement: ["indoor", "outdoor"],
  },
  {
    id: "pots-planters",
    category: "pots-planters",
    name: "Pots & Planters",
    photo: {
      src: "images/category/pots-planter.jpg",
      alt: "Assorted plant pots and planters",
    },
    detailPhoto: {
      src: "images/products/product2-image.jpg",
      alt: "Assorted plant pots and planters",
    },
    summary: "3 set Tile Pot for your plants.",
    description:
      "Find a planter for your plant and space. The catalogue image is illustrative; ask Ama about the specific pots currently available.",
    // TODO(confirm with Ama): Confirm stock/restocking status, whether this is one-off or seasonal, and available sizes.
    availability: { kind: "regular", inStockThisWeek: false },
    pricing: { kind: "single", cedis: 15 },
  },
  {
    id: "potting-soil",
    category: "soil-accessories",
    name: "Potting Soil",
    photo: {
      src: "images/products/product1-image.jpg",
      alt: "Potting soil in an orange terracotta pot",
    },
    summary: "Soil for planting and repotting.",
    description:
      "Listed for planting and repotting. Ask Ama which soil mix is available and whether it is suitable for your plant.",
    // TODO(confirm with Ama): Confirm regular restocking, this week's stock, and whether package sizes or weights are available.
    availability: { kind: "regular", inStockThisWeek: false },
    pricing: { kind: "single", cedis: 10 },
  },
];
