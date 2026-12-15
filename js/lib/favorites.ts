export const favoritesStorageKey = "amas-plant-corner-favorites";
export const favoritesChangeEvent = "favoriteschange";

/** Reads the saved product IDs, rejecting malformed browser data explicitly. */
export function getFavoriteProductIds(): string[] {
  const savedFavorites = localStorage.getItem(favoritesStorageKey);
  if (savedFavorites === null) {
    return [];
  }

  const parsed: unknown = JSON.parse(savedFavorites);
  if (
    !Array.isArray(parsed) ||
    !parsed.every((productId) => typeof productId === "string")
  ) {
    throw new Error("Saved favorites are not a list of product IDs.");
  }

  return [...new Set(parsed)];
}

/** Adds or removes one product, then notifies the current page. */
export function toggleFavoriteProduct(productId: string): void {
  const favorites = getFavoriteProductIds();
  const nextFavorites = favorites.includes(productId)
    ? favorites.filter((favoriteId) => favoriteId !== productId)
    : [...favorites, productId];

  localStorage.setItem(favoritesStorageKey, JSON.stringify(nextFavorites));
  window.dispatchEvent(
    new CustomEvent(favoritesChangeEvent, { detail: nextFavorites }),
  );
}
