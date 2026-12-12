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

The site is static, but the contact and newsletter forms send submissions to Web3Forms. The newsletter validates the email and consent checkbox before sending; the page confirms only after the API accepts the request and shows an error if it fails. Its separate Web3Forms access key routes signup submissions to that key's configured recipient. Web3Forms delivers submissions but does not maintain a mailing list or handle unsubscribe requests.

## 2. What we built together (Understand)

| Feature                                                                                     | What was wrong before                                                                                                                                                                                                                                                     | What happens now                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Shop** ([products.js](../../js/products.js), [products.ts](../../js/data/products.ts))    | The search box, category dropdown and price slider did nothing. Each product was hard-coded in both `shop.html` and `product-details.html`, so changing a price meant editing two files ([PR #11](https://github.com/David-Sedzro/the-plant-corner/pull/11) description). | Typing, picking a category or moving the price slider filters the list straight away without a reload given you what you're looking at, and if nothing matches you get a message instead of an empty grid. |
| **Newsletter** ([footer.html](../../partials/footer.html), [script.js](../../js/script.js)) | There was no newsletter signup at all.                                                                                                                                                                                                                                    | Every page has a signup form in the footer. A mistyped email or missing consent is rejected; valid details are sent to Web3Forms, with success or retry feedback shown to the visitor.                     |

How it works underneath, and why we did it this way:

- **One typed product file.** Product names, prices, images and categories live in [products.ts](../../js/data/products.ts) and follow [types.ts](../../js/data/types.ts). Shop cards, product details and Plant Diagnosis use the compatibility adapter in [product-catalog.js](../../js/data/product-catalog.js).
- **Filters that work together.** `updateShopResults()` ([products.js:188-221](../../js/products.js#L188-L221)) checks each card against the search, the category and the minimum price at the same time, then hides the ones that don't match. The cards are built once and only shown or hidden, so typing doesn't rebuild the page, and one filter doesn't undo another.
- **Always some feedback.** The result count and the "no products" message mean the customer never stares at a blank grid wondering if the page broke.
- **The footer is written once.** The newsletter form lives in [partials/footer.html](../../partials/footer.html), which every page includes, so it looks and works the same on every page.
- **Better email checking.** `type="email"` on its own accepts `person@example`, which can't receive mail. The script adds a rule that the domain needs a dot, using `setCustomValidity()` and `reportValidity()` ([script.js:59-86](../../js/script.js#L59-L86)), so someone who forgets the `.com` is told straight away in the browser's own error bubble.
- **Screen reader support.** The message under the form has `role="status"`, so screen readers announce the result. It confirms when Web3Forms accepts the signup, gives retry guidance if sending fails, and clears when the visitor edits the form.

## 3. We both built the same two features: what we kept and why

We both built the shop (PR #7 and PR #11) and the newsletter (PR #10 and PR #12).

The one upside was that we could compare the two versions and keep the better one:

| Feature    | David's version                                                                                                                                                                         | Alvin's version                                                                                                                                                                                                                                       | What we kept                                                                                                                                                                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Shop       | [PR #7](https://github.com/David-Sedzro/the-plant-corner/pull/7): product data in JS modules (`js/data/products.js`, `js/data/product-details.js`) plus `js/pages/shop.js`              | [PR #11](https://github.com/David-Sedzro/the-plant-corner/pull/11): one `products.json` file, `js/products.js`, and images moved to `public/images/` so the production build includes them                                                            | **PR #11.** I then cleaned up in [PR #15](https://github.com/David-Sedzro/the-plant-corner/pull/15) (`aea365d`): I deleted the four PR #7 files and pointed the Plant Doctor at the same product file.                                           |
| Newsletter | [PR #10](https://github.com/David-Sedzro/the-plant-corner/pull/10): `js/pages/newsletter.js` with an email field and a consent checkbox; on submit it said "Thank you for subscribing!" | [PR #12](https://github.com/David-Sedzro/the-plant-corner/pull/12): its original `js/script.js` implementation had the dot-in-domain rule, a local-only demo message saying it did not send or store the email, and a status that cleared when edited | Both: we merged the relevant features of PR #12 and PR #10. PR #12's form and email checking, plus PR #10's consent checkbox, added in [PR #18](https://github.com/David-Sedzro/the-plant-corner/pull/18). Web3Forms submission was added later. |

**Why we kept PR #11 for the shop:** At the time, PR #11 centralized every product's name, price, image and category in one JSON file, feeding the shop, product details and Plant Doctor. That catalogue is now typed in `js/data/products.ts`; the adapter keeps the existing page data shape. The PR #7 modules mixed data and code across two files, so they would have kept the duplication we were trying to get rid of. PR #11 also fixed a real bug in the production build: images outside `public/` were missing from `dist/`.

**Why we kept PR #12 for the newsletter:** both versions checked the email and showed a message; at that stage, neither sent a submission to a service. PR #12 was better in three ways. It catches the common typo of a missing `.com`, which my PR #10 didn't because it relied on `type="email"` alone. One handler also works for every `.newsletter-form`, so adding another signup form needs no new code. The consent checkbox from PR #10 is retained and included with the submitted details; the later Web3Forms integration now sends the form data to its configured recipient.

**Why we combined both for the newsletter:** the original PR versions checked the email and showed a message but did not submit the form to a service. We used PR #12 as the base because it catches the common typo of a missing `.com`, which my PR #10 didn't because it relied on `type="email"` alone, and one handler works for every `.newsletter-form`. PR #10 also had a consent checkbox. Since the form collects an email address, the customer should agree before sending it; we added that checkbox to the PR #12 form in [PR #18](https://github.com/David-Sedzro/the-plant-corner/pull/18). The current Web3Forms integration submits the checked consent along with the email.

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

### Alvin: improvement: Plant Recommendation

_Built on the [`feature/find-perfect-plant`](https://github.com/David-Sedzro/the-plant-corner/tree/feature/find-perfect-plant) branch and added in [PR #13](https://github.com/David-Sedzro/the-plant-corner/pull/13). Code: [shop.html](../../shop.html), [plant-quiz.html](../../plant-quiz.html), [plant-quiz.js](../../js/plant-quiz.js), [plant-recommendations.js](../../js/plant-recommendations.js), and [plant-quiz.json](../../js/data/plant-quiz.json)._

#### The problem

The Shop page already lets customers search by name, choose a category and set a minimum price. Those controls help someone find a product they already have in mind, but they do not compare a plant with the customer's space or care routine. For example, the current listings include a GH₵ 25 Snake Plant, whose notes describe bright indirect light and letting the soil dry between waterings, and a GH₵ 15 Money Tree, whose care notes are broader and recommend regular soil checks. A customer looking only at the prices cannot tell which is more suitable for their home or habits.

That gap is particularly difficult for beginners. They may not know which care details to compare, or that light and watering are more than small differences between product descriptions. Someone who sometimes forgets to water may choose the cheaper listing without noticing that its notes call for regular soil checks; someone with a bright, sunny spot may need to know that the Snake Plant profile advises against prolonged harsh direct sun. A poor fit can make care frustrating, while too much uncertainty can stop the customer from choosing at all.

I added a quiz invitation to the Shop page so unsure customers can start with what they know—their light, routine, experience, intended placement and budget—instead of needing to know a plant's name or care terms first. It narrows the available choices and shows why a plant ranked well, while still making trade-offs visible rather than promising a perfect answer.

#### What I built

The Shop page's "Not Sure Which Plant to Choose?" panel links to a separate Plant quiz page. It asks five single-choice questions, one at a time:

| Question      | What the customer chooses                                                      | Why I ask                                                                                                  |
| ------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| 1. Sunlight   | How much light reaches the spot where the plant will live                      | A plant can be a poor fit if its light needs do not match that spot                                        |
| 2. Watering   | Whether they sometimes forget, water about weekly, or prefer regular attention | The routine should be manageable for the person caring for it                                              |
| 3. Experience | Whether they are new to plants, have some experience, or are experienced       | A beginner may prefer forgiving care, while an experienced owner may be comfortable checking in more often |
| 4. Placement  | Bedroom, living room, office or an outdoor space                               | This checks whether the listing's indoor or outdoor guidance fits the intended location                    |
| 5. Budget     | Up to GH₵ 15, GH₵ 16–25, over GH₵ 25, or no preference                         | Price is part of choosing a plant, so the customer can include it in the match                             |

#### Why it's worth keeping: value to Ama's business

- **It helps customers choose without needing Ama's assistance.** Instead of browsing the whole catalogue, customers answer five simple questions about sunlight, watering, experience, placement and budget to find a plant that suits their circumstances.
- **It explains the recommendation instead of making a bare suggestion.** The customer can compare the reasons and care notes with their own answers, including a warning when a match has a drawback. That is more useful and more honest than calling every result a perfect fit.
- **It takes the customer back to a real product.** The quiz uses the shared catalogue for its product card and links to the product details, so the recommendation can lead directly to the next step in shopping.
- **It can be maintained as the range changes.** Questions, answer options, scoring weights and explanations are stored in plant-quiz.json, while product details come from the shared catalogue. This avoids duplicating product information and makes future updates easier.

**Limitations.** This is a fixed guide, not an actual botanical assessment: the scores are hand-written, and the quiz does not inspect a customer's room or ask Ama to confirm the result.
