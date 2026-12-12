// ── Fixed lists: only these values can ever be written ──────────────

export type CategoryId = "houseplants" | "pots-planters" | "soil-accessories";

export type ProductId =
  "snake-plant" | "money-tree" | "pots-planters" | "potting-soil";

export type CareGuideId =
  "houseplants" | "succulents-cacti" | "tropical-plants" | "outdoor-plants";

/** Accra's seasons. */
export type GhanaSeason = "dry-season" | "rainy-season";

/** Where a plant can live: inside a home or office, or on a balcony, veranda or garden. */
export type Placement = "indoor" | "outdoor";

/** A list that always has at least one item. */
export type NonEmpty<T> = readonly [T, ...T[]];

// ── What every item has ─────────────────────────────────────────────

export type Photo = {
  readonly src: string;
  readonly alt: string; // required: a screen reader needs it (EE02 audit)
};

export type Category = {
  readonly id: CategoryId;
  readonly name: string;
};

type ItemBasics = {
  readonly id: ProductId;
  readonly name: string;
  readonly photo: Photo;
  readonly detailPhoto?: Photo; // may be missing: the page falls back to `photo`
  readonly summary: string; // shop card text
  readonly description: string; // detail page text
};

// ── How long it is around: exactly one of these ─────────────────────

/** Ama restocks it whenever it sells out. */
export type Regular = {
  readonly kind: "regular";
  readonly inStockThisWeek: boolean;
};

/**
 * Only around in one of Accra's two seasons. Exactly one: a plant that is
 */
export type Seasonal = {
  readonly kind: "seasonal";
  readonly inStockThisWeek: boolean;
  readonly season: GhanaSeason;
};

/** There will only ever be one. Once sold, it never comes back. */
export type OneOff = {
  readonly kind: "one-off";
  readonly sold: boolean;
};

// ── Price and care ──────────────────────────────────────────────────

export type Pricing =
  | { readonly kind: "single"; readonly cedis: number }
  | {
      readonly kind: "by-size";
      readonly sizes: NonEmpty<{
        readonly label: string;
        readonly cedis: number;
      }>;
    };

export type Care =
  | { readonly level: "easy"; readonly note: string }
  | {
      readonly level: "particular";
      readonly watering: string;
      readonly light: string;
      readonly soil: string;
      readonly warnings: NonEmpty<string>;
    };

// ── The three kinds of item Ama sells ───────────────────────────────

export type Plant = ItemBasics & {
  readonly category: "houseplants";
  readonly cedis: number;
  readonly availability: Regular | Seasonal | OneOff;
  readonly care: Care;
  readonly careGuide: CareGuideId;
  readonly placement: NonEmpty<Placement>; // ["indoor"], ["outdoor"] or both
  readonly amasTip?: string; // may be missing: the care guide still covers it
};

/** A handmade pot can be a one-off. A pot is never seasonal. */
export type Pot = ItemBasics & {
  readonly category: "pots-planters";
  readonly pricing: Pricing;
  readonly availability: Regular | OneOff;
};

/** Every bag of a mix is the same, so soil is only ever regular stock. */
export type Soil = ItemBasics & {
  readonly category: "soil-accessories";
  readonly pricing: Pricing;
  readonly availability: Regular;
};

/** `category` tells the page which kind it is holding. */
export type Product = Plant | Pot | Soil;
