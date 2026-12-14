# Ama's Plant Corner — Applied JavaScript (EE04)

Ama's Plant Corner is a multi-page plant shop website for customers in Accra. This applied-JavaScript project adds working shop filters, Web3Forms contact and newsletter submissions, a plant recommendation quiz, and interactive plant-care tools.

**Repository:** [David-Sedzro/the-plant-corner](https://github.com/David-Sedzro/the-plant-corner)

## Features

- **Shop and favorites:** Search products, filter by category, and set a minimum price. Save products with the heart button; favorites persist in browser storage and use the shared product catalogue.
- **Contact and newsletter forms:** The contact form and shared footer signup submit to Web3Forms. Browser validation checks required fields, email addresses, phone numbers, and newsletter consent. Sending, success, and failure messages are announced through status regions; failed contact submissions include Ama's phone number as an alternative.
- **Plant recommendation quiz:** Five questions cover sunlight, watering habits, experience, placement, and budget. The results rank available plants and explain the match, using the shared product catalogue.
- **Plant care:** The Plant Doctor helps customers identify common problems, while the searchable care guide provides practical advice and product links.
- **Theme preference:** Visitors can choose a light or dark theme, and their selection is saved for later visits.

## Run locally

```bash
npm ci
npm run dev
```

Useful checks and build commands:

```bash
npm run lint
npm run format:check
npm run build
npm run preview
```

## Project structure

```text
.
├── css/
│   ├── components.css
│   ├── layout.css
│   ├── newsletter.css
│   ├── plant-quiz.css
│   ├── styles.css
│   └── tokens.css
├── docs/
│   └── ee04/
│       └── write-up.md
├── images/
├── js/
│   ├── data/
│   │   ├── plant-care.json
│   │   ├── plant-quiz.json
│   │   ├── product-catalog.js
│   │   ├── products.ts
│   │   └── types.ts
│   ├── pages/
│   │   ├── care-guide.js
│   │   └── plant-doctor.js
│   ├── plant-quiz.js
│   ├── plant-recommendations.js
│   ├── products.js
│   ├── script.js
│   └── theme.js
├── partials/
│   ├── footer.html
│   └── header.html
├── public/
│   └── images/
├── care-tips.html
├── index.html
├── plant-quiz.html
├── product-details.html
├── shop.html
├── package.json
└── vite.config.js
```

## My improvement: plant recommendations

The shop links to a standalone quiz for customers who are unsure which plant will suit their home and routine. It scores answers against plant profiles, ranks the matching products, and gives reasons for each recommendation. The quiz uses the same catalogue as the shop, so recommendations link to real product details without duplicating product data.

The quiz is a guide rather than a botanical assessment: its scores are authored in the quiz data and it cannot inspect a customer's space. The implementation and the reasoning behind the improvement are documented in the [EE04 write-up](docs/ee04/write-up.md); the feature was introduced in [PR #13](https://github.com/David-Sedzro/the-plant-corner/pull/13).
