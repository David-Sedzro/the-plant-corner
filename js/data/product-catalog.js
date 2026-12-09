import catalog from "./products.json";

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
  const product = products.find((item) => item.id === id);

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
