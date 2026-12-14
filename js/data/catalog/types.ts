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

export type Photo = {
  readonly src: string;
  readonly alt: string;
};

export type Category = {
  readonly id: CategoryId;
  readonly name: string;
};

type ItemBasics = {
  readonly id: ProductId;
  readonly name: string;
  readonly photo: Photo;
  readonly detailPhoto?: Photo;
  readonly summary: string;
  readonly description: string;
};

export type Regular = {
  readonly kind: "regular";
  readonly inStockThisWeek: boolean;
};

export type Seasonal = {
  readonly kind: "seasonal";
  readonly inStockThisWeek: boolean;
  readonly seasons: NonEmpty<GhanaSeason>;
};

export type OneOff = {
  readonly kind: "one-off";
  readonly sold: boolean;
};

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

export type Plant = ItemBasics & {
  readonly category: "houseplants";
  readonly cedis: number;
  readonly availability: Regular | Seasonal | OneOff;
  readonly care: Care;
  readonly careGuide: CareGuideId;
  readonly placement: NonEmpty<Placement>;
  readonly amasTip?: string;
};

export type Pot = ItemBasics & {
  readonly category: "pots-planters";
  readonly pricing: Pricing;
  readonly availability: Regular | OneOff;
};

export type Soil = ItemBasics & {
  readonly category: "soil-accessories";
  readonly pricing: Pricing;
  readonly availability: Regular;
};

export type Product = Plant | Pot | Soil;
