import snakePlantImg from "../../images/products/product3-image.jpg";
import moneyTreeImg from "../../images/products/product4-image.jpg";
import potsPlantersImg from "../../images/category/pots-planter.jpg";
import pottingSoilImg from "../../images/products/product1-image.jpg";

export const CATEGORIES = [
  { id: "all", label: "All Products" },
  { id: "houseplants", label: "Houseplants" },
  { id: "pots-planters", label: "Pots & Planters" },
  { id: "soil-accessories", label: "Soil & Plant Accessories" },
];

export const PRODUCTS = [
  {
    id: "snake-plant",
    name: "Snake Plant",
    category: "houseplants",
    categoryLabel: "Indoor plants",
    price: 25,
    inStock: true,
    image: snakePlantImg,
    alt: "Illustrative photo of indoor plants grouped beside a bright window",
    description: "Indoor plants.",
    detailsUrl: "product-details.html?id=snake-plant",
    keywords: ["indoor", "houseplant", "low light", "beginner", "snake plant"],
  },
  {
    id: "money-tree",
    name: "Money Tree",
    category: "houseplants",
    categoryLabel: "Indoor and Outdoor plants",
    price: 15,
    inStock: true,
    image: moneyTreeImg,
    alt: "Illustrative photo of leafy plants arranged in pots on a patio",
    description: "A plant for indoor spaces.",
    detailsUrl: "product-details.html?id=money-tree",
    keywords: ["indoor", "outdoor", "houseplant", "money tree", "leafy"],
  },
  {
    id: "pots-planters",
    name: "Pots & Planters",
    category: "pots-planters",
    categoryLabel: "Plant pots",
    price: 15,
    inStock: true,
    image: potsPlantersImg,
    alt: "Assorted plant pots and planters",
    description: "3 set Tile Pot for your plants.",
    detailsUrl: "product-details.html?id=pots-planters",
    keywords: ["pot", "pots", "planter", "planters", "tile pot", "accessories"],
  },
  {
    id: "potting-soil",
    name: "Potting Soil",
    category: "soil-accessories",
    categoryLabel: "Potting soil",
    price: 10,
    inStock: true,
    image: pottingSoilImg,
    alt: "Potting soil in an orange terracotta pot",
    description: "Soil for planting and repotting.",
    detailsUrl: "product-details.html?id=potting-soil",
    keywords: ["soil", "potting", "repotting", "mix", "accessories"],
  },
  {
    id: "snake-plant",
    name: "Foliage PlantsSnake Plant",
    category: "houseplants",
    categoryLabel: "Indoor plants",
    price: 25,
    inStock: true,
    image: snakePlantImg,
    alt: "Illustrative photo of indoor plants grouped beside a bright window",
    description: "Indoor plants.",
    detailsUrl: "product-details.html?id=snake-plant",
    keywords: ["indoor", "houseplant", "low light", "beginner", "snake plant"],
  },
];

/**
 * Find a single product by its unique slug ID.
 * @param {string} id
 */
export function getProductById(id) {
  return PRODUCTS.find((product) => product.id === id) ?? null;
}

/**
 * Format a numeric price in Ghana Cedis for display.
 * @param {number} amount
 */
export function formatPrice(amount) {
  return `GH\u20B5 ${amount}`;
}
