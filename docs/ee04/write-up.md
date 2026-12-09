# EE04: Shared features and my improvement

**Team:** Alvin Etornam Laryea and David Sedzro

LIVE SITE: [david-sedzro.github.io/the-plant-corner](https://david-sedzro.github.io/the-plant-corner/)

## 1. What we found on the site and what we chose to fix

We went through every page of the site the way a customer would. It looked finished, but most of it didn't do anything when you used it.

| What we found                                                                                                   | Why it mattered to a customer                                                                                                                                              | What we did                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| The shop's search box, category filter and price slider were static HTML, and every product was typed out twice | You couldn't narrow down the products, and a price could be different on the card and the details page                                                                     | Moved products into one JSON catalogue and wired up live search, category, and price filtering (see "What we built together")       |
| There was no way to stay in touch with someone who visited but didn't buy                                       | Once they left the site, the shop had no way to reach them again                                                                                                           | Added a shared footer newsletter form with dot-in-domain email validation and screen-reader feedback (see "What we built together") |
| The Plant Care page was four short text sections with no search and no way to go from a problem to a fix        | To help users easily find what may be wrong with their plant and what steps to take. Before, someone with a struggling plant had to phone Ama, and only during shop hours. | Built a 4-step Plant Doctor diagnosis tool and a searchable Care Guide with photos, linked to shop products (Plant Diagnosis")      |

This project is front end only. The newsletter form checks the email in JavaScript and shows a message when you submit it. Nothing is sent or stored, and that is how it is meant to work.

## 2. What we built together (Understand)

| Feature                                                                                             | What was wrong before                                                                                                                                                                                                                                                     | What happens now                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Shop** ([products.js](../../js/products.js), [products.json](../../js/data/products.json))        | The search box, category dropdown and price slider did nothing. Each product was hard-coded in both `shop.html` and `product-details.html`, so changing a price meant editing two files ([PR #11](https://github.com/David-Sedzro/the-plant-corner/pull/11) description). | Typing, picking a category or moving the price slider filters the list straight away without a reload given you what you're looking at, and if nothing matches you get a message instead of an empty grid. |
| **Newsletter** ([footer.html](../../partials/footer.html), [script.js](../../js/script.js#L43-L96)) | There was no newsletter signup at all.                                                                                                                                                                                                                                    | Every page has a signup form in the footer. A mistyped email is rejected with a clear message, and a valid one gets a message that says honestly this is a demo.                                           |

How it works underneath, and why we did it this way:

- **One product file.** Every product's name, price, image and category is in one JSON file. The shop cards, the product details page and the Plant Diagnosis all read from it through [product-catalog.js](../../js/data/product-catalog.js).
- **Filters that work together.** `updateShopResults()` ([products.js:188-221](../../js/products.js#L188-L221)) checks each card against the search, the category and the minimum price at the same time, then hides the ones that don't match. The cards are built once and only shown or hidden, so typing doesn't rebuild the page, and one filter doesn't undo another.
- **Always some feedback.** The result count and the "no products" message mean the customer never stares at a blank grid wondering if the page broke.
- **The footer is written once.** The newsletter form lives in [partials/footer.html](../../partials/footer.html), which every page includes, so it looks and works the same on every page.
- **Better email checking.** `type="email"` on its own accepts `person@example`, which can't receive mail. The script adds a rule that the domain needs a dot, using `setCustomValidity()` and `reportValidity()` ([script.js:59-86](../../js/script.js#L59-L86)), so someone who forgets the `.com` is told straight away in the browser's own error bubble.
- **Screen reader support.** The message under the form has `role="status"`, so screen readers read it out. It says "This demo doesn't send or store your email yet" and disappears when you start editing the field again.

## 3. We both built the same two features: what we kept and why

We both built the shop (PR #7 and PR #11) and the newsletter (PR #10 and PR #12).

The one upside was that we could compare the two versions and keep the better one:

| Feature    | David's version                                                                                                                                                                         | Alvin's version                                                                                                                                                                                                            | What we kept                                                                                                                                                                                               |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shop       | [PR #7](https://github.com/David-Sedzro/the-plant-corner/pull/7): product data in JS modules (`js/data/products.js`, `js/data/product-details.js`) plus `js/pages/shop.js`              | [PR #11](https://github.com/David-Sedzro/the-plant-corner/pull/11): one `products.json` file, `js/products.js`, and images moved to `public/images/` so the production build includes them                                 | **PR #11.** I then cleaned up in [PR #15](https://github.com/David-Sedzro/the-plant-corner/pull/15) (`aea365d`): I deleted the four PR #7 files and pointed the Plant Doctor at the same product file.     |
| Newsletter | [PR #10](https://github.com/David-Sedzro/the-plant-corner/pull/10): `js/pages/newsletter.js` with an email field and a consent checkbox; on submit it said "Thank you for subscribing!" | [PR #12](https://github.com/David-Sedzro/the-plant-corner/pull/12): checking in `js/script.js` with the dot-in-domain rule, a "this demo doesn't send or store your email" message, and a status that clears when you edit | Both: we merged the relevant features of PR #12 and PR #10. PR #12's form and email checking, plus PR #10's consent checkbox, added in [PR #18](https://github.com/David-Sedzro/the-plant-corner/pull/18). |

**Why we kept PR #11 for the shop:** Every product's name, price, image and category is in one JSON file, One file feeds three pages (shop, product details and Plant Doctor). The PR #7 modules mixed data and code across two files, so they would have kept the duplication we were trying to get rid of. PR #11 also fixed a real bug in the production build: images outside `public/` were missing from `dist/`.

**Why we kept PR #12 for the newsletter:** both versions checked the email and showed a message, which is all a front-end-only site needs. PR #12 was better in three ways. It catches the most common typo, a missing `.com`, which my PR #10 didn't because it relied on `type="email"` alone. And one handler works for every `.newsletter-form`, so adding another signup form needs no new code. The consent checkbox in PR #10 made the customer tick a box for no reason, because nothing is stored.

**Why we combined both for the newsletter:** both versions checked the email and showed a message, which is all a front-end-only site needs. We used PR #12 as the base because it was better in two ways. It catches the most common typo, a missing `.com`, which my PR #10 didn't because it relied on `type="email"` alone. And one handler works for every `.newsletter-form`, so adding another signup form needs no new code. But PR #10 had one thing PR #12 didn't: a consent checkbox. The form collects an email address, so the customer should agree to receive emails before subscribing. We added PR #10's consent checkbox to the PR #12 form in [PR #18](https://github.com/David-Sedzro/the-plant-corner/pull/18), so the final newsletter uses the best part of each.

## 4. Conflicts and reviews (Analyse)

Because we worked in parallel, our branches kept changing the same files (`care-tips.html`, `product-details.html`, `css/components.css`, `partials/footer.html`). We had two conflicts.

**Conflict 1: the shop pull request (PR #11) couldn't merge.** By the time PR #11 was ready, PR #7 (shop) and PR #9 (care guide) had already been merged into `develop` and had changed the same files. I left a **blocking** comment asking Alvin to update his branch ([comment](https://github.com/David-Sedzro/the-plant-corner/pull/11#issuecomment-7477855134)). He merged `develop` into his branch in [`74a620a`](https://github.com/David-Sedzro/the-plant-corner/commit/74a620a), and that merge kept the Plant Doctor and care guide files. I then tested search, category, the price filter, the result count and the empty message before approving ([approval](https://github.com/David-Sedzro/the-plant-corner/pull/11#pullrequestreview-6220456808)).

**Conflict 2: the newsletter pull request (PR #12).** I left the same blocking conflict comment, plus a non-blocking suggestion: the Home page had **two** newsletter forms ([comment](https://github.com/David-Sedzro/the-plant-corner/pull/12#issuecomment-7477873523)).

**Reviews**

**PR #13 (Alvin's plant quiz).** I ran the branch instead of only reading the code. The page loaded but showed _"We couldn't load the shop plants just now. Please try again or browse the shop."_, so nobody would get a recommendation. I marked it **blocking** and requested changes ([review](https://github.com/David-Sedzro/the-plant-corner/pull/13)), because the main thing the PR was for didn't work. After Alvin's fix I tested it again, the quiz loaded the shop plants and gave recommendations, and I approved it ([comment](https://github.com/David-Sedzro/the-plant-corner/pull/13)).

**PR #11 (Alvin's shop).** I left a **blocking** comment because the branch had merge conflicts with `develop` ([comment](https://github.com/David-Sedzro/the-plant-corner/pull/11#issuecomment-7477855134)). After Alvin merged `develop` in, I ran the branch and tested search, the category filter, the price filter, the result count and the empty message. Everything worked, so I left a praise comment that the JSON file keeps all product data in one place ([comment](https://github.com/David-Sedzro/the-plant-corner/pull/11#issuecomment-7480721133)) and approved it ([approval](https://github.com/David-Sedzro/the-plant-corner/pull/11#pullrequestreview-6220456808)).

**PR #12 (Alvin's newsletter).** I left the same **blocking** conflict comment, plus a **non-blocking** suggestion: the Home page showed two newsletter forms, one in the page and one in the footer ([comment](https://github.com/David-Sedzro/the-plant-corner/pull/12#issuecomment-7477873523)). Alvin removed the extra form. I tested again, confirmed the signup now appears only in the footer ([comment](https://github.com/David-Sedzro/the-plant-corner/pull/12#issuecomment-7498772724)), and approved it ([approval](https://github.com/David-Sedzro/the-plant-corner/pull/12#pullrequestreview-6231085656)).

## 5. Blocking or not, and why (Evaluate)

| Review point                            | My call                       | Why                                                                                                                                                                                       |
| --------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PR #11 and PR #12 merge conflicts       | **Blocking**                  | GitHub couldn't merge either one. If I had merged anyway, I would have been fixing conflicts in Alvin's code without him. The author should fix them, and the reviewer should test again. |
| PR #12 two newsletter forms on Home     | **Non-blocking (suggestion)** | Nothing was broken. The page just asked people to sign up twice, which felt repetitive. Worth fixing, but not worth holding the feature back for.                                         |
| PR #16 footer spacing (Alvin's comment) | **Non-blocking, agreed**      | The footer is still readable and works; it's a layout tidy-up. It's still open and should be fixed in a follow-up.                                                                        |

## 6. Production and Accessibility Testing

All the new build features or fucntionalities were I tested on against the production build (`npm run build`, then `npm run preview`) in browser, driving the real pages and recording what happened. `npm run lint` and `npm run build` pass, and CI (lint, format check, build) passed on `develop`. Accessibility testing was carried out using keyboard-only navigation and screen-reader interaction. Both tests passed, confirming that the feature remains usable for keyboard users and users who rely on speech or screen-reader technologies.

## 7. Our improvements (Create)

### David: my improvement: Plant Diagnosis

_Added in [PR #9](https://github.com/David-Sedzro/the-plant-corner/pull/9) and connected to the shared product file in [PR #15](https://github.com/David-Sedzro/the-plant-corner/pull/15). Code: [plant-doctor.js](../../js/pages/plant-doctor.js), [plant-care.json](../../js/data/plant-care.json)._

#### The problem

Ama's Plant Corner provides plant products and care information, but plant owners may still struggle to identify the specific causes of problems affecting their plants. Many can recognise symptoms such as yellow leaves, brown leaf tips, wilting or drooping, but may not know what these symptoms mean or how to address them.

As a result, they may become frustrated, apply the wrong treatment or give up on caring for their plants. They may also struggle to know which products could help resolve the problem.

The Plant Diagnosis feature addresses this gap by helping anyone identify possible causes of common plant problems, suggesting practical solutions, recommending relevant products and linking users to related care resources. For plant owners, this means easier access to reliable guidance and greater confidence in caring for their plants. For Ama's Plant Corner, it extends Ama's expertise beyond the physical shop, increases product visibility by recommending products that can address the symptoms, and creates opportunities to attract new customers and build lasting relationships with existing ones.

#### What I built

A 4-step diagnosis on the Plant Care page ([care-tips.html](../../care-tips.html), [plant-doctor.js](../../js/pages/plant-doctor.js)):

| Step         | What the customer does                                                                   | Why I designed it this way                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1. Plant     | Can type the plant's name (optional)                                                     | The result is personalised ("Plant Diagnosis: Snake Plant"), but you can skip it if you don't know the name |
| 2. Symptoms  | Ticks up to 3 of 7 symptoms                                                              | Plants usually show more than one symptom; capping it at 3 keeps the result focused                         |
| 3. Soil      | Does the finger test or by sight: normal / wet / very dry                                | This is the step that tells overwatering and underwatering apart, and anyone can do it                      |
| 4. Diagnosis | Reads the likely cause, numbered steps, prevention, products that can solve such problem | Gives them something to actually do                                                                         |

**Products from the shop.** The result recommends products (Potting Soil, Pots & Planters, Snake Plant) taken from the **same product file as the shop**. Each card shows the price and why the product helps, and links to its real product page. Under that there are up to three related problems in collapsible `<details>` sections, prevention tips, and a card with Ama's address that opens her location in Google Maps.

#### Why it's worth keeping: value to Ama's business

- **It helps when Ama isn't available.** The Plant Doctor gives the shop's care advice at any time, including evenings and Sundays when the shop is closed, and it should mean fewer "why is my plant yellow?" calls to Ama's phone.
- **It recommends products only when they help.** A product only appears if it fixes the cause that was diagnosed, for example a pot with drainage holes for overwatering, or the low-light Snake Plant when there isn't enough light, and the card says why. It also gives the cheaper accessories (GH₵ 10–15) a reason to be bought.
- 9 of the 16 causes recommend a product and 7 don't, on purpose. I didn't want it to push a product where none would help, because then customers wouldn't trust the recommendations.
- **It points people to the shop.** Every result ends with Ama's address and a map link, for customers who want to bring the plant in.
- **Ama can add to it without a developer.** New symptoms, causes and products are just new entries in the JSON file, and the scoring and the page pick them up automatically.

**Limitations.** The diagnosis follows fixed rules. It only knows the 7 symptoms and 16 causes in the data, and it says "likely cause", not a certain one. The business benefits above are what I expect, not something I've measured.
