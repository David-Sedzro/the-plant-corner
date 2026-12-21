# EE06: Front-End Testing Basics

**Team:** Alvin Etornam Laryea and David Sedzro

**Live site:** [david-sedzro.github.io/the-plant-corner](https://david-sedzro.github.io/the-plant-corner/)

## 1. Investigation: did the product page really go empty?

### What the customer reported

Ama heard that a page had come up empty, but did not get the product, link, device or time. That is not enough to reproduce the customer's exact visit, so I traced the product-page lookup and tested the failure we could identify: a product ID that is no longer in the catalogue.

### What we checked

| What I checked                                                              | What I found                                                                                                                                               |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How a product page chooses a product in [`shop.ts`](../../js/pages/shop.ts) | It looks up the `id` query parameter first, then the URL hash.                                                                                             |
| What happens when neither ID matches                                        | The page replaces the product area with “Choose a product from the shop to see its details.” and a “Back to shop” link. It does not leave that area empty. |
| A valid hash with an unknown query ID                                       | The page still shows the hash-matched plant; the test added for this case is described in section 5.                                                       |

### Finding

We could not confirm a product-lookup fault from the report. With JavaScript running, an unknown or removed ID displays a recovery message rather than a blank product area. The closest testable explanation is an old product link; the customer may have called the missing plant details “empty.” If the whole area was literally blank, a script that failed to start is another possibility, but this test does not simulate that. Without the URL or device details, I cannot say which happened or rule out a different fault.

**Verdict:** no empty-page fault reproduced for an unknown product ID; the customer's incident remains unconfirmed, not dismissed. If it happens again, Ama should ask for the link and device so the exact route can be checked.

## 2. Tests I wrote for David's work (PR #46)

My [PR #46](https://github.com/David-Sedzro/the-plant-corner/pull/46) added tests across five parts of the site. These tests exercise the behavior rather than changing the production code to make a test pass.

| Area and test file                                                                      | Behaviors covered                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Plant Diagnosis** — [`plant-doctor.test.ts`](../../js/pages/plant-doctor.test.ts)     | Requires a symptom before continuing; caps selections at three without accepting a fourth; uses wet soil and symptoms to rank overwatering and show advice; restores a saved diagnosis and resets it to a blank first step.                                                                                                                                                |
| **Shop** — [`shop.test.ts`](../../js/pages/shop.test.ts)                                | Combines search and category filters; includes products priced exactly at the minimum; shows feedback when nothing matches; and links a product card to its matching detail page.                                                                                                                                                                                          |
| **Newsletter** — [`script.test.ts`](../../js/script.test.ts)                            | Rejects an email without a dotted domain, allows a valid signup, and does not send until consent is checked.                                                                                                                                                                                                                                                               |
| **Web3Forms** — [`web3forms.test.ts`](../../js/lib/web3forms.test.ts)                   | Checks success and form clearing, required-field and duplicate-submit protection, failure feedback that preserves the visitor's input, rejection of an HTTP error even if the body says success, and that the sent callback runs only after acceptance and never after failure.                                                                                            |
| **Pickup requests** — [`pickup-requests.test.ts`](../../js/lib/pickup-requests.test.ts) | Checks valid requests are returned once and soonest-first; expired, malformed, unknown-product and invalid-quantity entries are excluded; corrupted storage is rejected; cancellation closes at the slot's start; saving dispatches a change event; removing one request keeps others; references use the expected format; and date-only values resolve to local midnight. |

The unknown-product fallback test for Ama's report is a separate addition in [PR #48](https://github.com/David-Sedzro/the-plant-corner/pull/48), not part of the PR #46 coverage above.

## 3. What my tests protect, and what they do not

**They protect:** the five areas in the table—Plant Doctor progression and diagnosis, shop filtering and routing, newsletter validation, Web3Forms response handling, and pickup request storage and deadlines—plus the product-page recovery paths added in PR #48 and section 5.

**They do not protect:** every browser or device, a Web3Forms outage or whether a real email reaches Ama (the API is mocked), or how a screen reader experiences the whole site. The pickup suite does not cover every invalid pickup date/hour form scenario; those gaps were explicitly left out of PR #46. The unknown-ID test mocks the catalogue lookup and cannot detect a module that fails to load on the deployed site. A passing suite is evidence for the cases above, not proof that nothing else can break.

## 4. Review of David's accessibility tests

I reviewed David's [PR #47](https://github.com/David-Sedzro/the-plant-corner/pull/47) against the question: would each test fail if the behavior it checks stopped working?

| Test                                                                    | Would it fail if the behavior broke?                                                                                                              |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Favourite button names the plant and changes between “Add” and “Remove” | Yes. Removing or failing to update either accessible name breaks the expected pair of labels.                                                     |
| Product-card images use catalogue alt text                              | Yes. A missing or different `alt` value no longer matches the expected text. This checks consistency, not whether the description itself is good. |
| Product name is a heading, details link is named, heart icon is hidden  | Yes. The test checks each expected element and attribute on a rendered card.                                                                      |
| Contact fields have labels                                              | Yes. It reads the real `index.html`; a removed or unassociated field label changes the collected names.                                           |
| Contact result has `role="status"`                                      | Yes. Removing the role makes the assertion fail.                                                                                                  |
| Send button is busy during submission                                   | Yes. The test holds the request open and checks both `disabled` and `aria-busy`.                                                                  |
| Send button is restored after failure                                   | Yes. It checks that the button is enabled, no longer busy, and has its original text.                                                             |

**Review outcome:** I found no test that passes regardless of the behavior it covers, and no blocking comment was needed. I approved the PR with a written review ([review comment](https://github.com/David-Sedzro/the-plant-corner/pull/47#pullrequestreview-6443925249)).
David's PR also reports deliberate break checks for the new assertions.

**What remains outside these tests:** DOM assertions cannot prove how every screen reader announces a page, whether keyboard navigation works throughout the site, or whether alt descriptions are meaningful. The product-card structure check uses one example card; the per-image alt check covers all catalogue products.

## 5. Alvin's Improvement: a product-page test for unknown query IDs.

The product page supports both `?id=...` and `#...`. The first test checked when both IDs were unknown, but neither of us had checked what happens when the query ID is stale and the hash still points to a real plant. I added **“uses a valid hash when the query contains an unknown product ID”** to [`shop.test.ts`](../../js/pages/shop.test.ts).

It protects the fallback order: an old query parameter must not hide a valid product identified by the hash. The test would fail if the page stopped checking the hash after an unsuccessful query lookup.

## 6. David's side: further test and review of my PRs

### David's additional test: accessibility (Create)

**The case neither of us covered.** Every test either of us wrote checked what a visitor sees.
None checked what a visitor who cannot see the page gets: a screen-reader user hears names,
roles and states, and none of those had been tested. The investigation made this matter more:
a page that looks empty to a sighted customer can also be empty to a screen-reader user when a
name or role is missing.

The tests cover the two customer-facing components visitors rely on most, the product card and
the contact form. David added them in [commit b89a9dc](https://github.com/David-Sedzro/the-plant-corner/commit/b89a9dc)
and [PR #47](https://github.com/David-Sedzro/the-plant-corner/pull/47):

| Test                                                                 | What it protects                                                                                                               | File                                                           |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Names the favourite button to add or remove its plant                | The heart says which plant it saves and whether it is saved, rather than being announced as an unnamed button.                 | [`shop.test.ts:233`](../../js/pages/shop.test.ts#L233)         |
| Uses the product's alt text for each card image                      | Each product photo has its own description from `photo.alt` in the catalogue.                                                  | [`shop.test.ts:246`](../../js/pages/shop.test.ts#L246)         |
| Marks the name as a heading, names the link and hides the heart icon | Visitors can navigate by product heading, the link identifies its destination, and the decorative icon is not announced twice. | [`shop.test.ts:258`](../../js/pages/shop.test.ts#L258)         |
| Labels each field the visitor fills in                               | Every contact field, read from the real `index.html`, has a spoken label.                                                      | [`script.test.ts:112`](../../js/script.test.ts#L112)           |
| Marks the result message as a status                                 | “Thanks” or an error is announced without moving focus, so the visitor knows whether Ama received the message.                 | [`script.test.ts:128`](../../js/script.test.ts#L128)           |
| Marks the send button busy while sending                             | The button is disabled and marked `aria-busy` while sending, preventing a second submission and communicating the wait.        | [`web3forms.test.ts:189`](../../js/lib/web3forms.test.ts#L189) |
| Restores the send button after sending fails                         | After a failure, the visitor can try again; the button does not stay disabled.                                                 | [`web3forms.test.ts:205`](../../js/lib/web3forms.test.ts#L205) |

**Why it was worth adding.** These attributes have no visible effect, so removing one may
break nothing a sighted tester notices. Before these tests, nothing in the suite would notice
either. David reports break-checking the behaviors: removing an attribute or label covered by
these checks makes the matching test fail.

**What it does not protect.** The tests check DOM attributes in jsdom, not what a screen reader
actually says. They do not test keyboard focus, colour contrast or the contact form's
`autocomplete` hints. Those still need a manual check in a real browser.

### His review of my tests

David reviewed my [test PR #46](https://github.com/David-Sedzro/the-plant-corner/pull/46).
His comments asked whether the tests would still pass if the behavior they claimed to cover
broke:

| His finding                                                                                                                              | What changed                                                                     | Outcome                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Blocking:** a pickup test relied on the real date, so its “PU-KEEP” booking would expire and make CI fail later.                       | I fixed the clock with Jest fake timers so the booking stays valid for the test. | Resolved; David approved after the fix.                               |
| **Optional:** the pickup fixtures were already sorted and had no expired booking, so the test did not prove sorting or expiry filtering. | I changed the data so the test checks sorting and removal of past bookings.      | Updated; David's approval says the new data catches both regressions. |
| **Optional:** the selected shop category had only one product, so the test did not prove search and category filters work together.      | I changed the scenario to exercise both filters against multiple products.       | Updated; the combined-filter behavior is now observable by the test.  |

His [initial blocking comment](https://github.com/David-Sedzro/the-plant-corner/pull/46#discussion_r4994005395), [optional test-quality review](https://github.com/David-Sedzro/the-plant-corner/pull/46#issuecomment-7891448487), and [final approval](https://github.com/David-Sedzro/the-plant-corner/pull/46#pullrequestreview-6438281128) show the review and how I addressed it.
