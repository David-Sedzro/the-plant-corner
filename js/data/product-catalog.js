import catalog from "./products.json";

const diagnosisProductIds = {
  "snake-plant": "indoor",
  "money-tree": "outdoor",
  "pots-planters": "pots",
  "potting-soil": "soil",
};

function getImageUrl(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

export const categories = catalog.categories;
export const products = catalog.products.map((product) => ({
  ...product,
  image: getImageUrl(product.image),
  detailImage: product.detailImage
    ? getImageUrl(product.detailImage)
    : undefined,
}));

export function getProductById(id) {
  const catalogueId = diagnosisProductIds[id] ?? id;
  const product = products.find((item) => item.id === catalogueId);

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
