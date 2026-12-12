import { categories, currentSeason, products } from "../data/products";
import type {
  CategoryId,
  GhanaSeason,
  OneOff,
  Placement,
  Pricing,
  Product,
  Regular,
  Seasonal,
} from "../types/catalogue";

export { categories };

/** Finds the item with this id in any list of items that have one. */
export function findById<T extends { readonly id: string }>(
  items: readonly T[],
  id: string,
): T | undefined {
  return items.find((item) => item.id === id);
}

/** Looks a product up by an id from outside the code, such as a URL. */
export function findProduct(id: string): Product | undefined {
  return findById(products, id);
}

export function categoryName(id: CategoryId): string {
  return findById(categories, id)?.name ?? id;
}

/** Adds the site's base URL, so image paths also work on GitHub Pages. */
export function imageUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

export function formatPrice(cedis: number): string {
  return `GH₵ ${cedis}`;
}

/** The lowest price a customer can pay for this product. */
export function startingPrice(product: Product): number {
  return product.category === "houseplants"
    ? product.cedis
    : lowestPrice(product.pricing);
}

/** The price as a customer reads it: "From …" when it comes in sizes. */
export function priceLabel(product: Product): string {
  const price = formatPrice(startingPrice(product));
  const comesInSizes =
    product.category !== "houseplants" && product.pricing.kind === "by-size";
  return comesInSizes ? `From ${price}` : price;
}

function lowestPrice(pricing: Pricing): number {
  switch (pricing.kind) {
    case "single":
      return pricing.cedis;
    case "by-size":
      return Math.min(...pricing.sizes.map((size) => size.cedis));
    default: {
      const unhandled: never = pricing;
      return unhandled;
    }
  }
}

const seasonNames: Record<GhanaSeason, string> = {
  "dry-season": "dry season",
  "rainy-season": "rainy season",
};

function availabilityText(availability: Regular | Seasonal | OneOff): string {
  switch (availability.kind) {
    case "regular":
      return availability.inStockThisWeek
        ? "In stock this week."
        : "Out of stock this week. Ama restocks it regularly.";
    case "seasonal": {
      const season = seasonNames[availability.season];
      return availability.inStockThisWeek
        ? `In stock this week. Available in the ${season}.`
        : `Out of stock this week. Available in the ${season}.`;
    }
    case "one-off":
      return availability.sold
        ? "Sold. This was a one-of-a-kind piece."
        : "One of a kind: there is only one.";
    default: {
      const unhandled: never = availability;
      return unhandled;
    }
  }
}

/**
 * The short stock label on a shop card, and whether a customer can buy it now.
 * The product page gives the full story (season, one of a kind).
 */
export type StockBadge = { readonly text: string; readonly available: boolean };

const inStock: StockBadge = { text: "In stock", available: true };
const outOfStock: StockBadge = { text: "Out of stock", available: false };

export function stockBadge(
  availability: Regular | Seasonal | OneOff,
): StockBadge {
  switch (availability.kind) {
    case "regular":
    case "seasonal":
      return availability.inStockThisWeek ? inStock : outOfStock;
    case "one-off":
      // A sold one-off never comes back, so "Out of stock" would mislead.
      return availability.sold ? { text: "Sold", available: false } : inStock;
    default: {
      const unhandled: never = availability;
      return unhandled;
    }
  }
}

/** True when a seasonal item's season is the season it is now. */
export function isInSeasonNow(
  availability: Regular | Seasonal | OneOff,
): boolean {
  return (
    availability.kind === "seasonal" && availability.season === currentSeason
  );
}

function placementText(placement: readonly Placement[]): string {
  const indoor = placement.includes("indoor");
  const outdoor = placement.includes("outdoor");
  if (indoor && outdoor) return "Indoor and outdoor spaces.";
  return indoor
    ? "Indoor spaces."
    : "Outdoor spaces such as balconies, verandas and gardens.";
}

/** One line of the details list on a product page. */
export type Fact = { readonly label: string; readonly value: string };

export function detailsHeading(product: Product): string {
  return product.category === "houseplants"
    ? "Care and suitability"
    : "Product information";
}

/** The details list for a product, built from its availability, price and care. */
export function productFacts(product: Product): readonly Fact[] {
  const availability: Fact = {
    label: "Availability",
    value: availabilityText(product.availability),
  };

  if (product.category !== "houseplants") {
    if (product.pricing.kind === "single") return [availability];
    const sizes = product.pricing.sizes
      .map((size) => `${size.label}: ${formatPrice(size.cedis)}`)
      .join(", ");
    return [availability, { label: "Sizes", value: sizes }];
  }

  const suitableFor: Fact = {
    label: "Suitable for",
    value: placementText(product.placement),
  };

  switch (product.care.level) {
    case "easy":
      return [
        availability,
        suitableFor,
        { label: "Care", value: product.care.note },
      ];
    case "particular":
      return [
        availability,
        suitableFor,
        { label: "Watering", value: product.care.watering },
        { label: "Sunlight", value: product.care.light },
        { label: "Soil", value: product.care.soil },
        {
          label: "Care recommendation",
          value: product.care.warnings.join(" "),
        },
      ];
    default: {
      const unhandled: never = product.care;
      return unhandled;
    }
  }
}
