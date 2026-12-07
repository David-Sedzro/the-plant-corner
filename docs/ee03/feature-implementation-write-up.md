# Feature implementation and further improvement

## What I found on the site

The site already had a homepage, plant-care information, and a shop with plant
and accessory products. The main customer challenge was finding a suitable
product without having to scan the catalogue manually. Visitors also had no
simple way to ask for plant-care tips and shop updates, or to get guidance when
they were unsure which plant would suit their home and routine.

I chose to address product discovery and customer follow-up first, then add a
guided recommendation experience. These changes support the site's purpose:
helping customers choose plants and care for them.

## Features implemented

### Shop page functionality

The shop work makes the catalogue interactive. Product data drives the product
cards and their detail pages. Customers can search the catalogue, filter by
category, and set a minimum price; the active criteria are applied together.
The results count and empty state update when the catalogue changes, and each
product links to its own details.

Under the surface, JavaScript reads the shared product data, builds the
catalogue and product details, and updates which products are shown as the
search and filter controls change. Keeping the product information in one
source helps the shop and detail pages stay consistent.

### Newsletter sign-up

I added a newsletter form to the footer so customers can express interest in
plant-care notes and shop updates from across the site. The form checks that
the email looks valid and displays a status message after submission.

This branch is a front-end demonstration: it does **not** send or store email
addresses. A mailing-list service or backend integration is still needed
before the site can collect real subscriptions. The form is useful as a
customer-facing entry point, but it should not be presented as a completed
mailing-list service until that connection exists.

## Further improvement: Find Your Perfect Plant quiz

### The problem it solves

Browsing a catalogue does not tell a customer which plant fits their light,
watering routine, experience, placement, or budget. This can make choosing
difficult, especially for beginners, and can lead to a plant that is a poor
fit for the customer's space or care habits. I added a quiz invitation to the
Shop page to give those customers a guided starting point.

### How it works

The quiz asks five questions about sunlight, watering frequency, plant-care
experience, placement, and budget. It keeps answers while the customer moves
between questions, provides progress and back/restart controls, then scores
plant profiles against those answers. The highest-scoring plant is shown with
reasons for the match, care and suitability information, and a link to its
product details. If the catalogue cannot be loaded or no plant can be matched,
the quiz offers a clear message and a way back to the shop.

The matching rules and explanations are kept with the quiz data, while the
available plant details and links are read from the shop catalogue. This
connects recommendations to products customers can actually explore, rather
than suggesting unrelated plants. Answers are handled in the browser and are
not saved to an account or sent to the shop.

The current quiz does not ask a separate question about plant size; that could
be added if the catalogue includes reliable size information.

### Why it belongs on the site permanently

The quiz addresses a recurring customer need rather than a temporary campaign:
people choosing a plant often need to consider their home and the care they
can provide. Keeping this guidance alongside the catalogue reduces the effort
of choosing, helps beginners make a more informed decision, and connects
recommendations directly to product information. As the catalogue grows, the
quiz can be maintained with updated plant profiles and matching guidance.
