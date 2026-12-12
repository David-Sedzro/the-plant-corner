import type { PlantCareData } from "./types";

const plantCareData: PlantCareData = {
  metadata: {
    version: "1.3.0",
    lastUpdated: "2026-12-04",
    description:
      "All content for the care guides grid and the Plant Doctor on the Plant Care Tips page. Metric units and Ghana seasons (Harmattan, rainy season).",
  },
  shopInfo: {
    name: "Ama's Plant Corner",
    address: "14 Okaishie Lane, Accra",
  },
  guideCategories: [
    {
      id: "all",
      label: "All",
    },
    {
      id: "problems",
      label: "Common Plant Symptoms",
    },
    {
      id: "guides",
      label: "Plant Care Guides",
    },
  ],
  plantProblems: [
    {
      id: "yellowing-leaves",
      title: "Yellowing Leaves",
      category: "Watering & Drainage",
      shortSummary:
        "Leaves turning pale or bright yellow, often starting from the bottom of the plant.",
      image: "symptoms/yellow-leaves-wet-soil.webp",
      imageAlt: "Wilted houseplant with yellowing leaves",
      tags: [
        "watering",
        "light",
        "nutrients",
        "stress",
        "yellow",
        "soggy",
        "overwatering",
        "drainage",
        "soil",
      ],
      quickCheck:
        "Push a finger 5 cm into the soil. Too much water is the most common cause.",
      possibleCauses: [
        {
          cause: "Overwatering",
          diagnosticCauseId: "overwatering",
          howToIdentify:
            "Soil stays wet for days, leaves feel soft or limp as they yellow, and lower leaves drop first.",
          solutions: [
            "Stop watering immediately and let the top 5–7 cm of soil dry out completely.",
            "Empty any water from the saucer or outer pot.",
            "Check drainage holes and repot into a faster-draining mix if soil stays soggy.",
          ],
        },
        {
          cause: "Underwatering",
          diagnosticCauseId: "underwatering",
          howToIdentify:
            "Soil is bone dry and pulling away from the pot edges; yellow leaves feel dry or crispy.",
          solutions: [
            "Water until it runs out of the bottom holes.",
            "If water runs straight through, stand the pot in a tray of water for 20–30 minutes.",
            "Check the soil on the same days each week. Don't wait for the plant to droop.",
          ],
        },
        {
          cause: "Insufficient Light",
          diagnosticCauseId: "insufficient-light",
          howToIdentify:
            "Yellowing occurs mainly on the side facing away from the window, accompanied by slow or leggy growth.",
          solutions: [
            "Move the plant closer to a bright, indirect light source.",
            "Rotate the pot a quarter turn every 1–2 weeks for even exposure.",
          ],
        },
        {
          cause: "Nutrient Deficiency (Nitrogen or Iron)",
          diagnosticCauseId: "nutrient-deficiency",
          howToIdentify:
            "Old leaves turn yellow all over, or new leaves turn yellow with green veins. The plant hasn't been fed or repotted for over a year.",
          solutions: [
            "Feed with a balanced liquid houseplant fertilizer diluted to half strength during the rainy seasons, when plants grow actively.",
            "Change old potting soil every 1–2 years.",
          ],
        },
        {
          cause: "Natural Aging",
          diagnosticCauseId: "natural-aging",
          howToIdentify:
            "Only 1–2 oldest bottom leaves yellow occasionally while new growth looks vibrant and healthy.",
          solutions: [
            "Cut the yellow leaf off at the base with clean scissors.",
            "No treatment needed—this is normal.",
          ],
        },
      ],
      preventionTips: [
        "Always check soil moisture with your finger or a moisture meter before watering.",
        "Use pots with drainage holes and loose potting mix.",
        "Fertilize lightly during active growing months.",
      ],
      amasTips: [
        "In the rainy season, soil dries slowly. Wait until the top 5 cm is dry before you water again.",
      ],
    },
    {
      id: "brown-leaf-tips",
      title: "Brown Leaf Tips & Crispy Edges",
      category: "Humidity & Air",
      shortSummary:
        "Dry, brown tips or edges on green leaves. Common on Calathea, ferns and spider plants.",
      image: "symptoms/crispy-brown-tips.jpg",
      imageAlt: "Calathea leaves with dry, crispy brown edges",
      tags: [
        "humidity",
        "water-quality",
        "fertilizer",
        "watering",
        "brown",
        "crispy",
        "tips",
        "harmattan",
        "dry",
        "ac",
      ],
      quickCheck:
        "Feel the brown area: dry and crispy points to low humidity, salts, or underwatering; mushy dark brown points to overwatering.",
      possibleCauses: [
        {
          cause: "Low Humidity",
          diagnosticCauseId: "low-humidity",
          howToIdentify:
            "Tips turn dry and crispy, especially during Harmattan, near air conditioners and fans, or in dry indoor air.",
          solutions: [
            "Group humidity-loving plants together, or place a humidifier nearby.",
            "Move the plant away from AC vents, fans, and drafty doors.",
          ],
        },
        {
          cause: "Tap Water Minerals & Salts",
          diagnosticCauseId: "tap-water-minerals",
          howToIdentify:
            "Sensitive plants develop brown tips despite good watering habits; white crust may appear on soil.",
          solutions: [
            "Use filtered, distilled, or rainwater when possible.",
            "Flush the soil every 2–3 months with clean water to wash out mineral buildup.",
          ],
        },
        {
          cause: "Fertilizer Burn",
          diagnosticCauseId: "fertilizer-burn",
          howToIdentify:
            "Sudden browning of tips and edges shortly after feeding, often with a salty crust on soil.",
          solutions: [
            "Pour plenty of plain water through the soil to wash out extra salts.",
            "Pause fertilizing for 4–6 weeks, then resume at half strength.",
          ],
        },
        {
          cause: "Uneven Watering",
          diagnosticCauseId: "inconsistent-watering",
          howToIdentify:
            "Plant alternates between bone-dry soil and heavy soaking.",
          solutions: [
            "Water each time the top 3–5 cm of soil feels dry.",
            "Trim dead brown tips along the natural leaf shape using clean scissors.",
          ],
        },
      ],
      preventionTips: [
        "Keep indoor humidity steady for prayer plants and ferns.",
        "Never fertilize dry soil.",
        "Trim crispy tips cleanly without cutting into healthy green tissue.",
      ],
      amasTips: [
        "Harmattan winds and AC dry out leaf edges fast. Keep plants 1–2 metres from AC vents and fans.",
      ],
    },
    {
      id: "drooping-plants",
      title: "Drooping & Wilting Plants",
      category: "Watering & Drainage",
      shortSummary:
        "Stems and leaves hang limply, losing their natural perkiness.",
      tags: [
        "watering",
        "root-health",
        "temperature",
        "shock",
        "drooping",
        "wilting",
        "thirsty",
        "harmattan",
      ],
      quickCheck:
        "Check soil immediately: dry soil means thirst; wet soil means suffocated or rotting roots.",
      possibleCauses: [
        {
          cause: "Severe Underwatering",
          diagnosticCauseId: "underwatering",
          howToIdentify:
            "Pot feels very light, soil is dry and cracked, and stems droop dramatically.",
          solutions: [
            "Water deeply until water drains out, or bottom-water for 20–30 minutes.",
            "Most thirsty plants perk back up within a few hours.",
          ],
        },
        {
          cause: "Overwatering",
          diagnosticCauseId: "overwatering",
          howToIdentify:
            "Soil is wet and heavy, yet the plant is still drooping because damaged roots cannot absorb water.",
          solutions: [
            "Stop watering and drain excess water.",
            "Inspect roots and repot into fresh, well-draining soil if rotted.",
          ],
        },
        {
          cause: "Temperature Shock or Drafts",
          diagnosticCauseId: "temperature-shock-or-drafts",
          howToIdentify:
            "Sudden droop after moving the plant or placing it near cold drafts or direct AC airflow.",
          solutions: [
            "Move to a steady, draft-free spot with comfortable indoor temperatures.",
            "Give the plant a few days to recover before fertilizing or repotting.",
          ],
        },
        {
          cause: "Rootbound Pot",
          diagnosticCauseId: "rootbound-pot",
          howToIdentify:
            "Roots circle tightly around the root ball or poke out of drainage holes; soil dries out very quickly.",
          solutions: [
            "Repot into a container 2–5 cm wider with fresh potting mix.",
            "Gently loosen tightly coiled roots before repotting.",
          ],
        },
      ],
      preventionTips: [
        "Learn how light your pot feels when dry vs. freshly watered.",
        "Keep plants out of direct AC blasts and harsh drafts.",
        "Check the roots every few months. Move to a bigger pot when they're crowded.",
      ],
      amasTips: [
        "Pots dry out much faster during Harmattan—check the soil every 3–5 days.",
        "If dry soil has pulled away from the pot, stand the pot in a bowl of water for 15–20 minutes, then drain.",
      ],
    },
    {
      id: "root-rot",
      title: "Root Rot",
      category: "Roots & Soil",
      shortSummary:
        "Roots rot when the soil stays soggy for too long and they can't breathe.",
      tags: [
        "watering",
        "fungal",
        "repotting",
        "emergency",
        "rot",
        "mushy",
        "smell",
      ],
      quickCheck:
        "Slip out the root ball: healthy roots are firm and light-colored; rotted roots are dark/black, mushy, and foul-smelling.",
      possibleCauses: [
        {
          cause: "Chronic Overwatering & Poor Drainage",
          diagnosticCauseId: "overwatering",
          howToIdentify:
            "Soil stays wet for over a week, pot lacks drainage, stems darken at the base, and leaves yellow/droop.",
          solutions: [
            "Remove the plant from its pot and gently rinse away soggy soil.",
            "Cut off all black, mushy roots with clean scissors. Keep only the firm roots.",
            "Repot into a clean pot with drainage holes and fresh, loose soil.",
          ],
        },
        {
          cause: "Oversized Pot",
          diagnosticCauseId: "oversized-pot",
          howToIdentify:
            "Small root system in a large pot where excess soil stays wet too long.",
          solutions: [
            "Downsize to a pot only 2–5 cm wider than the remaining root ball.",
            "Mix in bark chips or perlite (light white stones) so water drains faster.",
          ],
        },
      ],
      preventionTips: [
        "Always use pots with drainage holes.",
        "Empty standing water from saucers.",
        "Use chunky, well-draining soil mixes.",
      ],
    },
    {
      id: "pests-and-insects",
      title: "Pests & Insects",
      category: "Pests",
      shortSummary:
        "Small insects feeding on the leaves or living in damp soil.",
      tags: [
        "pests",
        "mealybugs",
        "spider-mites",
        "fungus-gnats",
        "quarantine",
        "bugs",
        "insects",
        "webbing",
        "sticky",
      ],
      quickCheck:
        "Check leaf undersides, stem joints, and soil surface for cottony white fuzz, fine webbing, sticky residue, or tiny flying insects.",
      possibleCauses: [
        {
          cause: "Mealybugs",
          diagnosticCauseId: "mealybugs",
          howToIdentify:
            "White, cottony clusters tucked into leaf joints and undersides; sticky residue.",
          solutions: [
            "Isolate the plant away from other houseplants immediately.",
            "Wipe off the bugs with a cotton bud dipped in alcohol. Then spray with soapy water or neem oil.",
          ],
        },
        {
          cause: "Spider Mites",
          diagnosticCauseId: "spider-mites",
          howToIdentify:
            "Fine webbing on undersides/stems and tiny yellow speckles on leaves.",
          solutions: [
            "Rinse and wipe the leaves. Spray with soapy water or neem oil every week for a few weeks.",
            "Keep the air around the plant less dry. Mites love dry air.",
          ],
        },
        {
          cause: "Fungus Gnats",
          diagnosticCauseId: "fungus-gnats",
          howToIdentify:
            "Tiny black flies hovering around the soil surface when disturbed.",
          solutions: [
            "Let the top 5 cm of soil dry out between waterings.",
            "Use sticky traps and treat soil pests appropriately.",
          ],
        },
        {
          cause: "Scale Insects",
          diagnosticCauseId: "scale-insects",
          howToIdentify:
            "Small, hard brown bumps stuck to stems and leaves, with a sticky coating.",
          solutions: [
            "Move the plant away from others. Scrape off the bumps and treat with neem oil.",
          ],
        },
      ],
      preventionTips: [
        "Keep new plants away from your others for 2 weeks and check them for bugs.",
        "Wipe leaves regularly so you spot pests early.",
        "Avoid chronically soggy topsoil.",
      ],
    },
    {
      id: "slow-growth",
      title: "Slow Growth",
      category: "Light & Growth",
      shortSummary:
        "Plant stays green, but produces very few new leaves or much smaller leaves than before.",
      tags: [
        "light",
        "nutrients",
        "rootbound",
        "environment-fit",
        "stunted",
        "small leaves",
      ],
      quickCheck:
        "Check light distance first—many plants that survive in dim spots grow very slowly without brighter light.",
      possibleCauses: [
        {
          cause: "Environment / Light Mismatch",
          diagnosticCauseId: "insufficient-light",
          howToIdentify:
            "The plant is in a dim corner far from windows and grows few or tiny leaves.",
          solutions: [
            "Move closer to a bright indirect light source or add a grow light.",
            "If the spot stays dim, choose a plant that likes low light.",
          ],
        },
        {
          cause: "Rootbound Pot",
          diagnosticCauseId: "rootbound-pot",
          howToIdentify:
            "Roots fill the pot tightly and growth stalls even with decent light.",
          solutions: [
            "Repot into a slightly larger pot with fresh potting mix.",
          ],
        },
        {
          cause: "Nutrient Deficiency",
          diagnosticCauseId: "nutrient-deficiency",
          howToIdentify: "Old soil with no feeding over a long period.",
          solutions: ["Feed lightly during active growth or refresh the soil."],
        },
      ],
      preventionTips: [
        "Match each plant to the light levels your home actually has.",
        "Keep dust off leaves so they can absorb light.",
      ],
    },
    {
      id: "roots-growing-out",
      title: "Roots Growing Out of the Pot",
      category: "Roots & Soil",
      shortSummary:
        "Roots poking out of the drainage hole or circling the soil surface—a sign your plant needs a roomier pot.",
      image: "symptoms/roots-out-bottom.jpg",
      imageAlt: "Exposed roots growing beneath a houseplant's pot",
      tags: ["roots", "repot", "pot", "drainage", "root-bound", "rootbound"],
      quickCheck:
        "Slide the plant out gently: if roots circle tightly around the soil, it's time for a bigger pot.",
      possibleCauses: [
        {
          cause: "Rootbound Pot",
          diagnosticCauseId: "rootbound-pot",
          howToIdentify:
            "Roots poke out of the drainage holes or wrap tightly around the root ball, and the soil dries out very quickly.",
          solutions: [
            "Slide the plant out gently to check whether roots circle the soil.",
            "Move up to a pot 2–5 cm wider with proper drainage holes.",
            "Loosen coiled roots, top up with fresh potting soil, and water lightly.",
          ],
        },
      ],
      preventionTips: [
        "Check the drainage holes every few months for roots poking through.",
        "Repot actively growing plants every 1–2 years.",
      ],
    },
  ],
  plantTypeGuides: [
    {
      id: "houseplants",
      name: "Houseplants",
      categoryLabel: "Indoor Guide",
      image: "hero/hero-image2.jpg",
      imageAlt: "Person watering indoor plants beside a bright window",
      light: "Bright, indirect light",
      watering: "Every 5–7 days (top 2–3 cm dry)",
      summary:
        "Everyday indoor favourites like Snake Plants and Money Trees that thrive away from harsh midday sun.",
      tips: [
        "Keep out of harsh afternoon sun so leaves do not scorch.",
        "Water until it drains out of the bottom, then empty the saucer.",
        "In Harmattan, check the soil every 4–5 days. In the rainy season, wait until the top 3 cm is dry.",
      ],
      keywords: [
        "indoor",
        "snake plant",
        "money tree",
        "houseplant",
        "beginner",
        "drainage",
        "harmattan",
        "rainy",
      ],
    },
    {
      id: "succulents-cacti",
      name: "Succulents & cacti",
      categoryLabel: "Succulents Guide",
      light: "Bright light / gentle direct sun",
      watering: "Every 2–3 weeks (dry completely)",
      summary:
        "Water-storing plants that prefer fast-draining soil, pots with holes, and plenty of light.",
      tips: [
        "Introduce stronger sunlight gradually to prevent leaf scorch.",
        "Use a loose, fast-draining mix and never leave roots sitting in water.",
        "In Harmattan, check every 10–14 days; during heavy rains, stretch to 2–3 weeks and keep pots under cover.",
      ],
      keywords: [
        "succulent",
        "cacti",
        "cactus",
        "sunny",
        "low water",
        "fast-draining",
        "harmattan",
        "rainy",
      ],
    },
    {
      id: "tropical-plants",
      name: "Tropical plants",
      categoryLabel: "Tropical Guide",
      image: "products/product3-image.jpg",
      imageAlt: "Tropical indoor foliage plants",
      light: "Warm, bright indirect light",
      watering: "Every 4–5 days (lightly moist)",
      summary:
        "Leafy plants that love warmth and moist air. Keep them away from cold AC air.",
      tips: [
        "Keep away from direct airflow from air-conditioning vents.",
        "Group plants together to hold gentle humidity around leaves.",
        "Dry Harmattan air can crisp leaf tips—keep out of drafts; in humid rainy weeks, skip misting and keep air moving.",
      ],
      keywords: [
        "tropical",
        "humidity",
        "ac",
        "brown tips",
        "misting",
        "foliage",
        "harmattan",
        "rainy",
      ],
    },
    {
      id: "outdoor-plants",
      name: "Outdoor plants",
      categoryLabel: "Outdoor Guide",
      light: "Partial shade to full sun",
      watering: "Morning or evening check",
      summary:
        "Patio, balcony, and garden pots exposed to Accra's sun, wind, and seasonal rain.",
      tips: [
        "Water early morning or evening to reduce heat evaporation.",
        "Feed lightly every 4–6 weeks during active growth; skip when stressed.",
        "Check pots every 2–3 days in Harmattan heat; during rainy months, rely on rainfall and keep drainage holes clear.",
      ],
      keywords: [
        "outdoor",
        "patio",
        "balcony",
        "garden",
        "sun",
        "fertilizer",
        "rain",
        "harmattan",
      ],
    },
  ],
  interactiveDiagnostic: {
    maxSymptoms: 3,
    symptomPoints: 2,
    soilPoints: 1,
    soilQuestion: {
      label: "How does the soil feel about 5 cm down?",
      options: [
        {
          id: "normal",
          label: "Normal, or not sure",
          supports: [],
          rulesOut: [],
        },
        {
          id: "wet",
          label: "Wet or soggy",
          supports: ["overwatering", "oversized-pot", "fungus-gnats"],
          rulesOut: ["underwatering"],
        },
        {
          id: "dry",
          label: "Very dry",
          supports: ["underwatering"],
          rulesOut: ["overwatering", "fungus-gnats"],
        },
      ],
    },
  },
  causes: {
    overwatering: {
      name: "Overwatering",
      explanation:
        "Too much water around the roots, so they can't get oxygen and the plant becomes stressed.",
      steps: [
        "Stop watering until the top 5 cm of soil is dry",
        "Empty any water from the saucer",
        "Make sure the drainage holes are clear",
        "Remove yellow or mushy leaves",
        "Repot into fresh, fast-draining soil if it stays wet",
      ],
      prevention: [
        "Water only when the top 5 cm of soil is dry",
        "Use pots with drainage holes and well-draining soil",
      ],
      products: [
        {
          id: "pots-planters",
          reason: "Stops soggy roots. Drainage holes let extra water out.",
        },
        {
          id: "potting-soil",
          reason: "Stops root rot. Loose soil dries out faster.",
        },
      ],
    },
    underwatering: {
      name: "Underwatering",
      explanation:
        "The roots aren't getting enough water, so the plant droops and its leaves dry out.",
      steps: [
        "Water slowly until water drains from the bottom",
        "If water runs straight through, stand the pot in water for 20–30 minutes",
        "Drain well, then check the soil again in 3–5 days",
      ],
      prevention: [
        "Check the soil every 3–5 days, more often during Harmattan",
        "Water when the top 3–5 cm of soil is dry",
      ],
      products: [
        {
          id: "potting-soil",
          reason: "Stops dry, thirsty roots. Holds water longer.",
        },
      ],
    },
    "insufficient-light": {
      name: "Not enough light",
      explanation:
        "In a dim spot the plant can't make enough food, so it grows slowly, stretches and turns pale.",
      steps: [
        "Move it closer to a bright window, out of harsh afternoon sun",
        "Turn the pot a quarter turn every 1–2 weeks",
        "Trim stretched stems to make it bushier",
      ],
      prevention: [
        "Match each plant to the light in the room",
        "Choose low-light plants for dim corners",
      ],
      products: [
        {
          id: "snake-plant",
          reason: "No bright spot? This plant grows well in low light.",
        },
      ],
    },
    "nutrient-deficiency": {
      name: "Hungry plant (low nutrients)",
      explanation:
        "Old soil has run out of food, so the leaves turn pale and growth slows down.",
      steps: [
        "Feed with liquid fertiliser at half strength",
        "Replace the top layer of soil, or repot into fresh potting mix",
        "Feed lightly every 4–6 weeks during the rainy seasons",
      ],
      prevention: [
        "Repot into fresh soil every 1–2 years",
        "Feed lightly while the plant is growing",
      ],
      products: [
        {
          id: "potting-soil",
          reason: "Fixes yellow leaves from hunger. Full of fresh food.",
        },
      ],
    },
    "natural-aging": {
      name: "Natural leaf ageing",
      explanation:
        "Old bottom leaves turn yellow and drop as the plant grows new ones. This is normal.",
      steps: [
        "Snip the yellow leaf off at the base with clean scissors",
        "Keep caring for the plant as usual",
      ],
      prevention: ["Only worry if many leaves, or new leaves, turn yellow"],
      products: [],
    },
    "low-humidity": {
      name: "Dry air",
      explanation:
        "Harmattan winds and air-conditioning pull moisture out of the leaves, so the tips turn brown and crispy.",
      steps: [
        "Move the plant 1–2 metres away from AC vents and fans",
        "Group plants together so they keep moisture around them",
        "Trim the brown tips, following the leaf's shape",
      ],
      prevention: [
        "Keep humidity-loving plants out of drafts",
        "Check the soil more often during Harmattan",
      ],
      products: [],
    },
    "tap-water-minerals": {
      name: "Minerals in tap water",
      explanation:
        "Salts from tap water build up in the soil and burn the leaf tips.",
      steps: [
        "Use filtered water or rainwater when you can",
        "Flush the soil with plenty of clean water",
        "Scrape off any white crust on top of the soil",
      ],
      prevention: [
        "Flush the soil every 2–3 months",
        "Use filtered or rainwater for sensitive plants",
      ],
      products: [
        {
          id: "potting-soil",
          reason: "Fixes brown tips. Replaces salty old soil.",
        },
      ],
    },
    "fertilizer-burn": {
      name: "Too much fertiliser",
      explanation:
        "Extra fertiliser salts burn the roots, so leaf tips and edges turn brown.",
      steps: [
        "Flush the soil with plenty of plain water",
        "Stop feeding for 4–6 weeks",
        "Then feed at half strength",
      ],
      prevention: [
        "Never feed a plant when its soil is dry",
        "Use half the strength shown on the label",
      ],
      products: [
        {
          id: "potting-soil",
          reason: "Fixes burnt roots. Replaces soil with too much fertiliser.",
        },
      ],
    },
    "inconsistent-watering": {
      name: "Uneven watering",
      explanation:
        "Going from bone-dry to soaking wet stresses the plant, so its leaf tips turn brown.",
      steps: [
        "Water when the top 3–5 cm of soil is dry",
        "Each time, water until it drains out of the bottom",
        "Trim brown tips with clean scissors",
      ],
      prevention: ["Check the soil on the same days each week"],
      products: [],
    },
    "temperature-shock-or-drafts": {
      name: "Temperature shock or drafts",
      explanation:
        "A sudden move, cold AC air or strong wind shocks the plant and it droops.",
      steps: [
        "Move it to a steady spot away from AC, fans and doors",
        "Give it a few days to recover",
        "Don't repot or feed until it perks up",
      ],
      prevention: [
        "Avoid moving plants around often",
        "Keep plants out of direct AC airflow",
      ],
      products: [],
    },
    "rootbound-pot": {
      name: "Rootbound (pot too small)",
      explanation:
        "The roots have filled the pot, so water runs straight through and the plant can't grow.",
      steps: [
        "Slide the plant out and check for circling roots",
        "Gently loosen the roots",
        "Repot into a pot 2–5 cm wider with fresh soil",
      ],
      prevention: [
        "Check the drainage holes for roots every few months",
        "Repot growing plants every 1–2 years",
      ],
      products: [
        {
          id: "pots-planters",
          reason: "Fixes crowded roots. More room to grow.",
        },
        {
          id: "potting-soil",
          reason: "Fresh food for your plant in its new pot.",
        },
      ],
    },
    "oversized-pot": {
      name: "Pot too big",
      explanation:
        "A small root system in a big pot leaves extra soil that stays wet for too long.",
      steps: [
        "Move the plant to a pot only 2–5 cm wider than its roots",
        "Mix in bark chips or perlite (light white stones) so water drains faster",
        "Water less often until the roots fill the pot",
      ],
      prevention: ["Only go up one pot size at a time"],
      products: [
        {
          id: "pots-planters",
          reason: "Stops wet soil sitting around the roots. Right-sized pots.",
        },
        {
          id: "potting-soil",
          reason: "Stops soggy roots. Drains fast.",
        },
      ],
    },
    mealybugs: {
      name: "Mealybugs",
      explanation:
        "Small white, cottony insects suck sap from the leaf joints and stems.",
      steps: [
        "Move the plant away from your other plants",
        "Wipe the bugs off with a cotton bud dipped in alcohol",
        "Spray with soapy water or neem oil every week until they're gone",
      ],
      prevention: [
        "Check new plants before putting them with your others",
        "Wipe the leaves regularly",
      ],
      products: [],
    },
    "spider-mites": {
      name: "Spider mites",
      explanation:
        "Tiny mites feed under the leaves, leaving fine webs and yellow speckles. They love dry air.",
      steps: [
        "Move the plant away from your other plants",
        "Rinse the leaves, especially underneath",
        "Spray with soapy water or neem oil every week for 3–4 weeks",
      ],
      prevention: [
        "Keep plants away from hot, dry drafts",
        "Check under the leaves when you water",
      ],
      products: [],
    },
    "fungus-gnats": {
      name: "Fungus gnats",
      explanation: "Tiny black flies breed in soil that stays wet.",
      steps: [
        "Let the top 5 cm of soil dry between waterings",
        "Use yellow sticky traps to catch the flies",
        "Remove dead leaves from the soil surface",
      ],
      prevention: ["Don't keep the soil wet all the time"],
      products: [
        {
          id: "potting-soil",
          reason: "Gets rid of gnats. Dries fast so they can't breed.",
        },
      ],
    },
    "scale-insects": {
      name: "Scale insects",
      explanation:
        "Small brown bumps stuck to stems and leaves suck sap and leave a sticky residue.",
      steps: [
        "Move the plant away from your other plants",
        "Gently scrape the bumps off with a soft brush or cloth",
        "Treat with neem oil every week until they're gone",
      ],
      prevention: ["Check stems and leaf veins regularly"],
      products: [],
    },
  },
};

export default plantCareData;
