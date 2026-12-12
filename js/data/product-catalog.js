import { products as typedProducts } from "./products";

function getImageUrl(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

const legacyProductData = {
  "snake-plant": {
    shopId: "indoor",
    displayCategory: "Indoor plants",
    detailsHeading: "Care and suitability",
    facts: [
      { label: "Suitable for", value: "Indoor spaces." },
      {
        label: "Watering",
        value:
          "Let the potting mix dry out completely before watering again. Water thoroughly, then let excess drain; water less often in low light or cooler weather.",
      },
      {
        label: "Sunlight",
        value:
          "Bright, indirect light is ideal. Snake Plants tolerate lower light, but avoid prolonged harsh direct sun.",
      },
      {
        label: "Soil",
        value:
          "Use a loose, fast-draining potting mix, such as a cactus and succulent mix.",
      },
      {
        label: "Care recommendation",
        value:
          "Use a pot with drainage holes and do not leave the roots standing in water.",
      },
    ],
  },
  "money-tree": {
    shopId: "outdoor",
    displayCategory: "Indoor and Outdoor plants",
    detailsHeading: "Care and suitability",
    facts: [
      {
        label: "Suitable for",
        value:
          "Outdoor spaces such as patios, balconies, and gardens. Match the plant to the amount of sun, shade, and shelter available.",
      },
      {
        label: "Watering",
        value:
          "Check the soil regularly and water when the top 2–3 cm feels dry. Water deeply, then allow excess to drain; check more often during hot, dry weather and less during rainy periods.",
      },
      {
        label: "Sunlight",
        value:
          "Needs depend on the plant: sun-loving varieties need several hours of direct sun, while many leafy plants prefer bright indirect light or partial shade.",
      },
      {
        label: "Soil",
        value:
          "Use loose, well-draining soil. For container plants, choose a potting mix and a pot with drainage holes to prevent waterlogged roots.",
      },
      {
        label: "Care recommendation",
        value:
          "Protect plants from conditions they do not tolerate, and adjust watering to rainfall, heat, and how quickly the soil dries.",
      },
    ],
  },
  "pots-planters": {
    shopId: "accessories",
    displayCategory: "Plant pots",
    detailsHeading: "Product information",
    facts: [
      {
        label: "Material",
        value: "Confirm the material of the selected pot with Ama.",
      },
      {
        label: "Available sizes",
        value: "Confirm available sizes with Ama.",
      },
      {
        label: "Drainage",
        value: "Confirm whether the selected pot has drainage holes.",
      },
      {
        label: "Recommended use",
        value:
          "Confirm whether the pot is suitable for your intended indoor or outdoor use.",
      },
    ],
  },
  "potting-soil": {
    shopId: "soil",
    displayCategory: "Potting soil",
    detailsHeading: "Product information",
    facts: [
      {
        label: "Package size or weight",
        value: "Confirm the package size or weight with Ama.",
      },
      {
        label: "Suitable plants",
        value:
          "Confirm the mix type and its suitability for your plant with Ama.",
      },
      {
        label: "Usage instructions",
        value: "Ask Ama for instructions for the specific soil mix.",
      },
    ],
  },
};

export const categories = [
  { id: "houseplants", name: "Houseplants" },
  { id: "pots-planters", name: "Pots & Planters" },
  { id: "soil-accessories", name: "Soil & Plant Accessories" },
];

export const products = typedProducts.map((product) => {
  const legacy = legacyProductData[product.id];
  const price =
    product.category === "houseplants"
      ? product.cedis
      : product.pricing.kind === "single"
        ? product.pricing.cedis
        : product.pricing.sizes[0].cedis;

  return {
    id: product.id,
    shopId: legacy.shopId,
    category: product.category,
    displayCategory: legacy.displayCategory,
    name: product.name,
    price,
    image: getImageUrl(product.photo.src),
    detailImage: product.detailPhoto
      ? getImageUrl(product.detailPhoto.src)
      : undefined,
    imageAlt: product.photo.alt,
    shopDescription: product.summary,
    description: product.description,
    detailsHeading: legacy.detailsHeading,
    facts: legacy.facts,
  };
});

const legacyIdAliases = {
  indoor: "snake-plant",
  outdoor: "money-tree",
  pots: "pots-planters",
  accessories: "pots-planters",
  soil: "potting-soil",
};

export function getProductById(id) {
  const canonicalId = legacyIdAliases[id] || id;
  const product = products.find((item) => item.id === canonicalId);

  if (!product) {
    return null;
  }

  return {
    ...product,
    detailsUrl: `product-details.html#${product.id}`,
  };
}

export function formatPrice(amount) {
  return `GH₵ ${amount}`;
}
