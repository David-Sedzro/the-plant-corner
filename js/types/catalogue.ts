// ── Fixed lists: only these values can ever be written ──────────────

export type CategoryId = "houseplants" | "pots-planters" | "soil-accessories";

export type PlantId =
  "snake-plant" | "money-tree" | "poinsettia" | "tall-fiddle-leaf-fig";
export type PotId = "pots-planters";
export type SoilId = "potting-soil";

/** Any item Ama sells. Use `PlantId` where only a plant makes sense, such as the quiz. */
export type ProductId = PlantId | PotId | SoilId;

export type CareGuideId =
  "houseplants" | "succulents-cacti" | "tropical-plants" | "outdoor-plants";

/**
 * Wet or dry, the difference that matters for plant stock. Accra has two
 * rainy periods (major and minor rains); "rainy-season" covers both.
 */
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

/** `Id` is the kind of id this item has, so a pot can never carry a plant's id. */
type ItemBasics<Id extends ProductId> = {
  readonly id: Id;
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
 * Only around in the dry season or only in the rainy season. A plant around
 * in both is around all year, so it is regular stock.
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

/** One size of a pot or bag of soil, with its own price. */
export type Size = { readonly label: string; readonly cedis: number };

export type Pricing =
  | { readonly kind: "single"; readonly cedis: number }
  | { readonly kind: "by-size"; readonly sizes: NonEmpty<Size> };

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

export type Plant = ItemBasics<PlantId> & {
  readonly category: "houseplants";
  readonly cedis: number;
  readonly availability: Regular | Seasonal | OneOff;
  readonly care: Care;
  readonly careGuide: CareGuideId;
  readonly placement: NonEmpty<Placement>; // ["indoor"], ["outdoor"] or both
  readonly amasTip?: string;
};

/** A handmade pot can be a one-off. A pot is never seasonal. */
export type Pot = ItemBasics<PotId> & {
  readonly category: "pots-planters";
  readonly pricing: Pricing;
  readonly availability: Regular | OneOff;
};

/** Every bag of a mix is the same, so soil is only ever regular stock. */
export type Soil = ItemBasics<SoilId> & {
  readonly category: "soil-accessories";
  readonly pricing: Pricing;
  readonly availability: Regular;
};

/** `category` tells the page which kind it is holding. */
export type Product = Plant | Pot | Soil;
