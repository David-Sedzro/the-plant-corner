import { categories, products as catalogue } from "./products";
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
  return findById(catalogue, id);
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
      const seasons = availability.seasons
        .map((season) => seasonNames[season])
        .join(" and ");
      return availability.inStockThisWeek
        ? `In stock this week. Available in the ${seasons}.`
        : `Out of stock this week. Available in the ${seasons}.`;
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

// ── TEMPORARY: the shape the pages still written in JavaScript read ─────
// plant-quiz.js and pages/plant-doctor.js were built on the old
// products.json fields. This view keeps them working while each one is
// converted to read `Product` directly; it is deleted, together with
// products.json, once the last of them is converted.

type LegacyProduct = {
  readonly id: Product["id"];
  readonly shopId: Product["id"];
  readonly category: Product["category"];
  readonly displayCategory: string;
  readonly name: string;
  readonly price: number;
  readonly image: string;
  readonly detailImage: string | undefined;
  readonly imageAlt: string;
  readonly shopDescription: string;
  readonly description: string;
  readonly detailsHeading: string;
  readonly facts: readonly Fact[];
};

function toLegacy(product: Product): LegacyProduct {
  return {
    id: product.id,
    shopId: product.id,
    category: product.category,
    displayCategory: categoryName(product.category),
    name: product.name,
    price: startingPrice(product),
    image: imageUrl(product.photo.src),
    detailImage: product.detailPhoto
      ? imageUrl(product.detailPhoto.src)
      : undefined,
    imageAlt: product.photo.alt,
    shopDescription: product.summary,
    description: product.description,
    detailsHeading: detailsHeading(product),
    facts: productFacts(product),
  };
}

export const products: readonly LegacyProduct[] = catalogue.map(toLegacy);

export function getProductById(
  id: string,
): (LegacyProduct & { readonly detailsUrl: string }) | null {
  const product = findById(products, id);
  if (!product) return null;
  return { ...product, detailsUrl: `product-details.html#${product.id}` };
}
