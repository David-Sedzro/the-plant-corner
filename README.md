# Ama's Plant Corner

Ama's Plant Corner is a multi-page website for a small plant shop in Accra. Customers can browse plants, pots and soil, reserve items to collect from the shop, and get help choosing and caring for their plants. The site is written in TypeScript and built with Vite.

**Repository:** [David-Sedzro/the-plant-corner](https://github.com/David-Sedzro/the-plant-corner)

## Features

- **Shop:** Search products, filter by category and set a minimum price. Each product shows whether it is in the shop this week, which season it is around in, and when it is one of a kind.
- **Reserve for pickup:** On an in-stock product, customers pick a date and time slot and send a pickup request to Ama.
- **Your basket:** Lists the customer's pickup requests and saved products. A request can be cancelled until its pickup slot starts and disappears after the pickup date. The header basket shows how many requests are open.
- **Saved products:** The heart button saves a product to the basket page for later.
- **Contact and newsletter forms:** Both send to Web3Forms, check the details first, and show a clear message when sending works or fails.
- **Plant quiz:** Five questions about light, watering, experience, placement and budget suggest plants from the shop and explain each match.
- **Plant care:** The Plant Doctor helps customers find the likely cause of a problem, and the searchable care guide gives practical advice with links to products.
- **Light and dark theme:** The visitor's choice is saved for later visits.

## Run locally

```bash
npm ci
npm run dev
```

Checks, tests and build:

```bash
npm run check         # type check, lint, formatting and tests
npm test              # run the tests
npm run test:random   # run the tests in random order
npm run build         # type check, then build into dist/
npm run preview       # serve the built site
```

The tests use Jest with jsdom and sit beside the code they test, one `*.test.ts` file for each source file.

A pre-commit hook runs lint-staged and the type check, and CI runs lint, formatting, the tests and the build on every push and pull request. Pushes to `main` deploy to GitHub Pages.

## Project structure

```text
.
├── css/                  # tokens.css holds the design tokens
├── docs/                 # write-ups and audits
├── js/
│   ├── data/             # products, plant care and quiz data
│   ├── lib/              # shared code: catalogue, forms, favorites, pickup requests
│   ├── pages/            # one script per page
│   ├── types/            # the data model
│   ├── script.ts         # header basket, hero carousel and forms
│   ├── theme.ts
│   └── **/*.test.ts      # tests, beside the code they test
├── partials/             # shared header and footer
├── public/images/
├── index.html
├── shop.html
├── product-details.html
├── favorites.html        # Your Basket
├── plant-quiz.html
├── care-tips.html
├── jest.config.js
├── tsconfig.json
└── vite.config.js
```

## Further reading.

- [Testing write-up](docs/ee06/write-up.md): the "page came up empty" investigation, what the tests protect and what they don't, the review of each other's tests, and the added product-page and accessibility tests.
