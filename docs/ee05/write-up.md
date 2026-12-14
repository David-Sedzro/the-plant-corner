# EE05: TypeScript Fundamentals

**Team:** Alvin Etornam Laryea and David Sedzro

**Live site:** [david-sedzro.github.io/the-plant-corner](https://david-sedzro.github.io/the-plant-corner/)

The model is in [js/types/catalogue.ts](../../js/types/catalogue.ts) and Ama's products are in
[js/data/products.ts](../../js/data/products.ts).

## The problem

The site worked, but it had drifted from Ama's real stock: prices, stock labels and care details
were written into the code in several places, so every change needed a developer. Her stock also
doesn't fit one tidy record: some plants are regular, a few are seasonal, and some are one-offs
that never come back.

## 1. What Ama's data actually is (Understand)

Ama sells three kinds of thing: **plants**, **pots and planters**, and **soil**. They are not the
same kind of thing, so the model does not give them one shared record
([catalogue.ts:119](../../js/types/catalogue.ts#L119)):

```ts
export type Product = Plant | Pot | Soil; // `category` tells the page which one it holds
```

| Kind      | What makes it different                                                                                      | How long it is around                | How it is priced                    |
| --------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------ | ----------------------------------- |
| **Plant** | It needs care. Every plant has a care level, a care guide and a place it can live (indoor, outdoor or both). | Regular, seasonal or a one-off       | One price                           |
| **Pot**   | No care at all.                                                                                              | Regular or a one-off, never seasonal | One price, or a price for each size |
| **Soil**  | No care at all. Every bag of a mix is the same.                                                              | Regular only                         | One price, or a price for each size |

**Availability is where one tidy record did not fit.** Ama's plants behave in three different
ways, so availability is a union of three shapes
([catalogue.ts:52-71](../../js/types/catalogue.ts#L52-L71)):

```ts
type Regular = { kind: "regular"; inStockThisWeek: boolean };
type Seasonal = {
  kind: "seasonal";
  inStockThisWeek: boolean;
  season: GhanaSeason;
};
type OneOff = { kind: "one-off"; sold: boolean };
```

A one-off has no "in stock this week": it is either still there or sold, and once it is sold it
never comes back. The data has one of each: the Poinsettia is seasonal
([products.ts:77](../../js/data/products.ts#L77)) and the Tall Fiddle Leaf Fig is a one-off
([products.ts:108](../../js/data/products.ts#L108)).

### How we found this shape

Before writing any code, we described the shop in plain words, with no field names or types,
and agreed it as a pair. We marked every sentence that needed "usually", "sometimes" or "except":

- "Sometimes a regular plant is sold out for a week until the next delivery."
- "A few plants are only around for part of the year."
- "Occasionally Ama gets a piece where there will only ever be one."
- "Some plants need very particular care and others need almost none."
- "A pot is usually sold in several sizes"

Those sentences are the places where one record doesn't fit Ama's shop, and each became a union:
availability, care and pricing. Two answers changed once we looked closer:

- **Seasons:** we first planned calendar months. We switched to Ghana's dry and rainy seasons
  ([catalogue.ts:19](../../js/types/catalogue.ts#L19)), because the rains don't start on the same
  date every year, and Ama's care guides already talk that way.
- **Soil sizes:** we first gave soil one price. Soil now uses the same `Pricing` as pots, and the
  data lists a 5 L and a 10 L bag ([products.ts:154](../../js/data/products.ts#L154)).

## 2. What each decision prevents (Understand)

### Refused: the compiler rejects it

| Decision in the model                                                                                                                         | What it prevents                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `Product` is a union split by `category` ([L119](../../js/types/catalogue.ts#L119))                                                           | A bag of soil with watering instructions, or a plant with no care.                                   |
| Availability is exactly one of `Regular`, `Seasonal`, `OneOff` ([L97](../../js/types/catalogue.ts#L97))                                       | A plant that is seasonal **and** a one-off, or a one-off with a season or a restock.                 |
| `Seasonal` requires `season` ([L64](../../js/types/catalogue.ts#L64))                                                                         | A seasonal plant with no season, which would show all year: the exact problem Ama complained about.  |
| Pots are `Regular \| OneOff`, soil is `Regular` only ([L108](../../js/types/catalogue.ts#L108), [L115](../../js/types/catalogue.ts#L115))     | "Seasonal pots", or one-of-a-kind soil.                                                              |
| `careGuide: CareGuideId` ([L99](../../js/types/catalogue.ts#L99))                                                                             | A plant linked to a care guide that doesn't exist.                                                   |
| Separate id lists per kind, and `ItemBasics<Id>` ([L4-10](../../js/types/catalogue.ts#L4-L10), [L40-41](../../js/types/catalogue.ts#L40-L41)) | A typo in an id, a pot carrying a plant's id, or the quiz recommending something that isn't a plant. |
| `by-size` pricing needs at least one size ([L80](../../js/types/catalogue.ts#L80))                                                            | A pot "sold in sizes" with no sizes, which would show an empty price.                                |
| `placement` needs at least one place ([L100](../../js/types/catalogue.ts#L100))                                                               | A plant that can live nowhere.                                                                       |
| `Photo.alt` is required ([L31](../../js/types/catalogue.ts#L31))                                                                              | An image with no description, which our EE02 accessibility audit made a rule.                        |
| `readonly` throughout                                                                                                                         | A page script changing Ama's data while it shows it.                                                 |

### Proof: eight things Ama's shop could never have

I wrote each of these as a product and compiled it against the model with the same strict
settings as the project. Every one is rejected at the line where the mistake is:

| Tried to write                          | Compiler error                                                                                                  |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| A plant that is a one-off with a season | `'season' does not exist in type 'OneOff'`                                                                      |
| A seasonal plant with no season         | `Type '{ kind: "seasonal"; inStockThisWeek: true; }' is not assignable to type 'Regular \| Seasonal \| OneOff'` |
| Seasonal soil                           | `Type '"seasonal"' is not assignable to type '"regular"'`                                                       |
| A pot with the id `snake-plant`         | `Type '"snake-plant"' is not assignable to type '"pots-planters"'`                                              |
| A pot sold in sizes with no sizes       | `Type '[]' is not assignable to type 'NonEmpty<Size>'`                                                          |
| A plant that can live nowhere           | `Type '[]' is not assignable to type 'NonEmpty<Placement>'`                                                     |
| Soil with watering instructions         | `'care' does not exist in type 'Soil'`                                                                          |
| A photo with no description             | `Property 'alt' is missing in type '{ src: string; }' but required in type 'Photo'`                             |

### Where something may be missing, and why the page copes

| Field                                         | Why it is optional                                                                                             |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `detailPhoto?`                                | The product page falls back to the main photo ([shop.ts:196](../../js/pages/shop.ts#L196)), so nothing breaks. |
| `amasTip?`                                    | Ama doesn't have a personal tip for every plant.                                                               |
| Full care instructions, on an easy plant only | `{ level: "easy"; note }` asks for one note, so Ama isn't forced to write filler like "normal light".          |

### Data from outside the code

Anything the code didn't write itself starts as `unknown` and is checked before it is used:

- **Web3Forms replies** are read as `unknown` ([web3forms.ts:33](../../js/lib/web3forms.ts#L33))
  and checked by `readWeb3FormsReply` ([L5](../../js/lib/web3forms.ts#L5)), so the page only says
  "sent" when the reply really says success.
- **Plant Doctor's saved state** is parsed as `unknown`
  ([plant-doctor.ts:62](../../js/pages/plant-doctor.ts#L62)) and checked field by field, because an
  older version of the site could have written it.
- **Saved pickup requests** are checked the same way, including that the product id is still a
  real `ProductId` ([pickup-requests.ts:36-47](../../js/lib/pickup-requests.ts#L36-L47)).

ESLint refuses `any` and the non-null `!` ([eslint.config.js:19-20](../../eslint.config.js#L19-L20)),
and there is no `as` assertion in the site's code.

## 3. What the structured data now drives (Apply)

Stock used to be written by hand and drifted from Ama's notebook. Now every product page and shop
card reads its stock from the availability union, so the page can only say what the model allows.
These were added in [PR #28](https://github.com/David-Sedzro/the-plant-corner/pull/28):

| What the customer sees                                              | Why the old page couldn't                                                                                                     | Evidence                                                                                                            |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| "In stock", "Out of stock" or "Sold" on every card and product page | Stock was written by hand and drifted. A sold one-off is "Sold", never "Out of stock", which would suggest it is coming back. | [product-catalog.ts:129-144](../../js/lib/product-catalog.ts#L129-L144), [shop.ts:48](../../js/pages/shop.ts#L48)   |
| "In season now" on a seasonal plant whose season is the current one | The page had no idea which plants were seasonal.                                                                              | [product-catalog.ts:147-153](../../js/lib/product-catalog.ts#L147-L153), [shop.ts:100](../../js/pages/shop.ts#L100) |
| The seasons a plant is around in, on its page                       | Nothing said whether a plant would be back. A one-off shows no seasons, because it never comes back.                          | [shop.ts:151](../../js/pages/shop.ts#L151)                                                                          |
| "Only 1 available" on a one-off that hasn't sold                    | Nothing told the customer a piece was unique.                                                                                 | [product-catalog.ts:156-160](../../js/lib/product-catalog.ts#L156-L160), [shop.ts:105](../../js/pages/shop.ts#L105) |

All code is TypeScript with `allowJs` off ([tsconfig.json:18](../../tsconfig.json#L18)), and
`npm run typecheck`, `npm run lint` and `npm run build` pass. The build runs the type check first,
so a type error also stops the GitHub Pages deploy.

## 4. Review of Alvin's PR (Analyse)

**PR reviewed:** [PR #33](https://github.com/David-Sedzro/the-plant-corner/pull/33), migrate the data layer from JavaScript to TypeScript.

The PR adds typed product, care and quiz data. I reviewed whether its description of the data
matches Ama's shop.

**Finding 1: a seasonal plant can have two seasons.** Must change.
[`seasons`](https://github.com/David-Sedzro/the-plant-corner/blob/3c176f1/js/data/catalog/types.ts#L45) is a list, so a plant can be "seasonal" in both the dry and rainy
season. That is really regular stock, and "In season now" would show all year.

**Finding 2: `tsconfig.json` is empty.** Must change.
When the merge conflicts were resolved ([82c77ad](https://github.com/David-Sedzro/the-plant-corner/commit/82c77ad)), the file ended up empty,
so strict checking is off. The build would stay green even when the data is wrong.

**Finding 3: there are two product lists.** Must change.
[A second list](https://github.com/David-Sedzro/the-plant-corner/blob/3c176f1/js/data/catalog/products.ts#L15) sits next to `js/data/products.ts`, and they already disagree
about the Snake Plant's stock. Ama would edit one and the site would show the other.

**Finding 4: untyped JavaScript copies the care text.** Must change.
[`product-catalog.js`](https://github.com/David-Sedzro/the-plant-corner/blob/3c176f1/js/data/catalog/product-catalog.js#L7) is 172 lines the compiler doesn't check. Nothing
imports it, but its care text is a second copy that can drift from the typed data.

**What holds up:** nothing the page depends on can be missing; only `detailPhoto` and `amasTip`
are optional.

**Severity:** four points that must change. A follow-up PR restores `tsconfig.json` and removes
the duplicate folders.

## 5. Where the model is strict and where it is not (Evaluate)

### Strict, because getting it wrong costs Ama

| Strict about                      | What it would cost if it were loose                                                                       |
| --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| A seasonal plant's season         | It shows all year, and customers travel for a plant that isn't there.                                     |
| A sold one-off                    | It can't be shown as "Out of stock" (which suggests it will come back) or reserved; once sold it is gone. |
| Full advice on a particular plant | A fussy plant leaves the shop with no advice, dies, and Ama loses the customer.                           |
| Ids tied to the kind of item      | The quiz could recommend a bag of soil as a houseplant.                                                   |
| Alt text on every photo           | A screen-reader user hears nothing, or a file name.                                                       |

### Permissive on purpose, and what that lets through

These are not gaps I missed. Each one compiles today (checked with the same strict settings, exit
code 0), and each is a decision:

| Still allowed                                       | Why I accept the consequence                                                                                                                                                                                                               |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A price of 0 or a negative price                    | A type can't say "more than zero". The cost is a wrong price on one card, which Ama would see the same day; a runtime check would only move the same mistake to the browser.                                                               |
| Two products with the same id                       | Types can't check that values in a list are unique. The list has six products, and a duplicate shows straight away in the shop.                                                                                                            |
| "In stock" when only one is left                    | Ama asked to say "these are the plants I have this week" without it being a whole thing. A stock count she has to keep up to date would drift, just like the old site did, and a wrong number is worse than none.                          |
| A seasonal plant marked in stock outside its season | Ama sometimes has a few left after the season ends. Forcing "out of stock" when the season changes would hide plants that are on her shelf; she knows her stock better than a rule would.                                                  |
| `currentSeason` is set by hand                      | The rains don't start on the same date every year, so working the season out from the date would be wrong some weeks. Ama changes one line ([products.ts:9](../../js/data/products.ts#L9)) when the rains start or stop.                   |
| A free-text size `label`                            | "Small" and "5 L bag" are both real labels, so a fixed list would have to change for every new product.                                                                                                                                    |
| A one-off pot with several sizes                    | **This one is a real gap**, found when comparing my model with Alvin's. No pot in the data does it today. The fix is to split `Pot` so a one-off pot has a single price; I am recording it rather than changing the model on the due date. |

### Type aliases and the tsconfig settings

**Type aliases, not interfaces.** Most of the model is unions (`Product`, availability, `Care`,
`Pricing`), and an interface can't name a union. A type alias also can't be reopened from another
file, so the model is defined in one place. ESLint enforces it
([eslint.config.js:22](../../eslint.config.js#L22)).

| Setting ([tsconfig.json](../../tsconfig.json)) | What it prevents                                                                                   |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `strict`                                       | Using a value that may be `null` or `undefined`, such as a product that wasn't found.              |
| `noUncheckedIndexedAccess`                     | Treating `sizes[0]` or a lookup by key as always there.                                            |
| `noEmitOnError`                                | Producing code from files that don't type-check.                                                   |
| `noFallthroughCasesInSwitch`                   | One `case` running into the next by accident in the availability and care switches.                |
| `allowJs: false`                               | Unchecked JavaScript coming back into `js/`.                                                       |
| `verbatimModuleSyntax`                         | Type-only imports that don't say `import type`, which could leave stray imports in the built code. |
| `noEmit`, `moduleResolution: "bundler"`        | Vite builds the site; `tsc` only checks it, and resolves imports the way Vite does.                |
| `types: ["vite/client"]`                       | An untyped `import.meta.env.BASE_URL`, which images need to work on GitHub Pages.                  |

## 6. My improvement: reserve for pickup (Create)

### Why this improvement matters

Ama's customers can browse products online, but they still need to visit her shop to make purchases. This creates a challenge because customers cannot be certain that their preferred products will still be available when they arrive.

The **Reserve for Pickup** feature addresses this problem by allowing customers to reserve available products before visiting the shop. This saves customers unnecessary trips, reduces frequent stock enquiries, and allows Ama to prepare reservations in advance.

The old hand-written page couldn't offer this: it had no idea what was on Ama's shelf, so any
request form on it would accept a plant already sold, a size she doesn't sell, or five of a
one-of-a-kind pot. Most importantly, the feature uses the shop's structured product data to prevent customers from requesting unavailable products, unsupported sizes, or quantities beyond what Ama can provide.

Ultimately, this improvement makes shopping more convenient for customers while helping Ama manage her pickup requests more efficiently.

## 7. Alvin's improvement: saved products

Added in [PR #32](https://github.com/David-Sedzro/the-plant-corner/pull/32).

**The problem.** Before this, a customer could open a product, but there was no saved shortlist.
An unsure customer had to remember a plant or search for it again on a later visit.

**What he built.** A heart button on each shop card and product page saves the product. Saved
products appear under "Saved products" on the basket page, with a count, and changes show up on the
shop, product page and basket page straight away. When everything is removed, the page shows a
clear empty state with a link back to the shop.

**Why structured content makes it possible.** It only saves product ids. The name, photo, price
and stock all come from the typed catalogue, so nothing is copied, and a saved product never goes
out of date when Ama changes a price. Saved ids are treated as untrusted browser data: they must be
a list of strings, and duplicates are removed
([favorites.ts:4-18](../../js/lib/favorites.ts#L4-L18)).

**What it is worth to Ama.** A customer can save several plants or pots while comparing, and come
back to a real interest instead of starting again. That keeps an unsure customer's interest alive
between visits and shortens the path to a purchase.
