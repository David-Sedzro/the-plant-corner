import { categories, currentSeason, products } from "../data/products";
import type {
  CategoryId,
  GhanaSeason,
  OneOff,
  Placement,
  Plant,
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

/** The sentence under the price on a product page: is it in the shop this week? */
export function stockNote(availability: Regular | Seasonal | OneOff): string {
  switch (availability.kind) {
    case "regular":
      return availability.inStockThisWeek
        ? "In the shop this week."
        : "Not in the shop this week. Ama restocks it regularly.";
    case "seasonal":
      return availability.inStockThisWeek
        ? "In the shop this week."
        : "Not in the shop this week.";
    case "one-off":
      return availability.sold
        ? "Sold. It was one of a kind, so it won't be restocked."
        : "One of a kind and won't be restocked, so it may not be here for long.";
    default: {
      const unhandled: never = availability;
      return unhandled;
    }
  }
}

/** One season tag on a plant's page, such as "Dry season". */
export type SeasonTag = {
  readonly season: GhanaSeason;
  readonly label: string;
};

function seasonTag(season: GhanaSeason): SeasonTag {
  const name = seasonNames[season];
  return { season, label: name.charAt(0).toUpperCase() + name.slice(1) };
}

/**
 * The seasons Ama has a plant in: both for regular stock, one for a seasonal
 * plant. A one-off is a single plant, so seasons do not apply to it.
 */
export function plantSeasons(
  availability: Regular | Seasonal,
): readonly SeasonTag[] {
  return availability.kind === "regular"
    ? [seasonTag("dry-season"), seasonTag("rainy-season")]
    : [seasonTag(availability.season)];
}

/**
 * The short stock label on a shop card and a product page, and whether a
 * customer can buy it now. The product page gives the full story below it.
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

/** True for a one-off nobody has bought yet: there is exactly one to sell. */
export function isOnlyOneAvailable(
  availability: Regular | Seasonal | OneOff,
): boolean {
  return availability.kind === "one-off" && !availability.sold;
}

function placementText(placement: readonly Placement[]): string {
  const indoor = placement.includes("indoor");
  const outdoor = placement.includes("outdoor");
  if (indoor && outdoor) return "Indoor and outdoor spaces.";
  return indoor
    ? "Indoor spaces."
    : "Outdoor spaces such as balconies, verandas and gardens.";
}

/** One line of the care details on a plant's page. */
export type Fact = { readonly label: string; readonly value: string };

/** Where a plant can live and how to look after it. */
export function plantFacts(plant: Plant): readonly Fact[] {
  const suitableFor: Fact = {
    label: "Suitable for",
    value: placementText(plant.placement),
  };

  switch (plant.care.level) {
    case "easy":
      return [suitableFor, { label: "Care", value: plant.care.note }];
    case "particular":
      return [
        suitableFor,
        { label: "Watering", value: plant.care.watering },
        { label: "Sunlight", value: plant.care.light },
        { label: "Soil", value: plant.care.soil },
        {
          label: "Care recommendation",
          value: plant.care.warnings.join(" "),
        },
      ];
    default: {
      const unhandled: never = plant.care;
      return unhandled;
    }
  }
}
