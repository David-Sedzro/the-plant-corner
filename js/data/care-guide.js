import soilImg from "../../images/products/product1-image.jpg";
import potsImg from "../../images/products/product2-image.jpg";
import indoorPlantsImg from "../../images/products/product3-image.jpg";
import leafyPatioImg from "../../images/products/product4-image.jpg";
import indoorWindowImg from "../../images/category/indoor-plant.jpg";

export const CARE_GUIDE_DATA = {
  shopInfo: {
    name: "Ama's Plant Corner",
    address: "14 Okaishie Lane, Accra",
    whatsappNumber: "233244000000",
  },
  guideCategories: [
    { id: "all", label: "All" },
    { id: "problems", label: "Plant Problems" },
    { id: "indoor", label: "Indoor" },
    { id: "succulents", label: "Succulents & cacti" },
    { id: "tropical", label: "Tropical" },
    { id: "outdoor", label: "Outdoor" },
  ],
  plantGuides: [
    {
      id: "houseplants",
      name: "Houseplants",
      category: "indoor",
      categoryLabel: "Indoor Guide",
      image: indoorWindowImg,
      imageAlt: "Group of indoor plants beside a bright window",
      light: "Bright, indirect light",
      watering: "Every 5–7 days (top 2–3 cm dry)",
      wateringIntervalDays: 7,
      summary:
        "Everyday indoor favourites like Snake Plants and Money Trees that thrive away from harsh midday sun.",
      tips: [
        "Keep out of harsh afternoon sun so leaves do not scorch.",
        "Water thoroughly until excess drains, then empty the saucer.",
        "During dry Harmattan weeks, check soil every 4–5 days and wipe dust off leaves; in the rainy season, wait until the top 3 cm is dry.",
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
      category: "succulents",
      categoryLabel: "Succulents Guide",
      image: soilImg,
      imageAlt: "Potting soil and succulent care setup",
      light: "Bright light / gentle direct sun",
      watering: "Every 2–3 weeks (dry completely)",
      wateringIntervalDays: 14,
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
      category: "tropical",
      categoryLabel: "Tropical Guide",
      image: indoorPlantsImg,
      imageAlt: "Tropical indoor foliage plants",
      light: "Warm, bright indirect light",
      watering: "Every 4–5 days (lightly moist)",
      wateringIntervalDays: 5,
      summary:
        "Lush foliage plants that love warmth and steady humidity away from cold AC drafts.",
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
      category: "outdoor",
      categoryLabel: "Outdoor Guide",
      image: leafyPatioImg,
      imageAlt: "Leafy outdoor plants arranged in pots",
      light: "Partial shade to full sun",
      watering: "Morning or evening check",
      wateringIntervalDays: 3,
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
  symptoms: [
    {
      id: "yellow-leaves-wet-soil",
      label: "Yellow leaves & soggy soil",
      image: soilImg,
      imageAlt: "Potting soil in a terracotta pot",
      shortSummary:
        "Often triggered by soggy soil, blocked drainage holes, or watering too often.",
      category: "Watering & Drainage",
      plantTypes: ["indoor", "succulents", "tropical", "outdoor"],
      keywords: ["yellow", "soggy", "overwatering", "drainage", "soil"],
      diagnosis: "Overwatering or poor drainage may be the cause",
      amasAdvice:
        "Yellow leaves with consistently soggy soil mean roots are sitting in too much water. Pause watering until the top 2–3 cm dries out, and check that your pot drains freely.",
      followUp: {
        question: "How does the soil feel 3 cm down?",
        options: [
          {
            label: "Still wet or muddy",
            answer:
              "Hold off on watering completely and check that the pot's drainage holes aren't blocked.",
          },
          {
            label: "Dry on top, wet at bottom",
            answer:
              "Your soil may be too dense and holding water at the bottom — consider repotting into a looser mix.",
          },
        ],
      },
      actionSteps: [
        "Pause watering until the top 2–3 cm of soil feels dry.",
        "Empty any standing water in the saucer and check drainage holes.",
        "Trim fully yellow leaves near the base with clean scissors.",
      ],
      recommendedProduct: {
        name: "Well-Draining Potting Soil",
        shopCategory: "soil-accessories",
        reason: "A loose, well-draining mix prevents waterlogged roots.",
      },
    },
    {
      id: "crispy-brown-tips",
      label: "Crispy brown leaf tips or edges",
      image: indoorWindowImg,
      imageAlt: "Indoor plants grouped beside a window",
      shortSummary:
        "Usually linked to dry Harmattan air, AC drafts, or inconsistent watering.",
      category: "Humidity & Air",
      plantTypes: ["indoor", "tropical"],
      keywords: [
        "brown",
        "crispy",
        "tips",
        "harmattan",
        "dry",
        "ac",
        "humidity",
      ],
      diagnosis: "Dry Harmattan air, AC draft, or underwatering",
      amasAdvice:
        "Dry Harmattan winds or air-conditioning airflow pull moisture from leaf edges fast. Move the plant out of direct drafts and check that soil isn't bone-dry.",
      followUp: {
        question: "Is the plant near an AC vent or sunny window?",
        options: [
          {
            label: "Yes, near AC or fan",
            answer:
              "Move it 1–2 metres away from direct airflow and group it with other plants.",
          },
          {
            label: "No, in a warm dry spot",
            answer:
              "Check soil moisture slightly earlier during Harmattan and trim only the brown tips.",
          },
        ],
      },
      actionSteps: [
        "Move the plant away from direct AC vents and harsh afternoon sun.",
        "Group plants together so they hold natural humidity around their leaves.",
        "Trim only the brown tips following the natural leaf shape.",
      ],
      recommendedProduct: {
        name: "Pots & Planters + Moisture-Friendly Mix",
        shopCategory: "pots-planters",
        reason:
          "A breathable planter helps keep root moisture balanced during dry weather.",
      },
    },
    {
      id: "drooping-wilting-dry",
      label: "Drooping stems & dry, pulling-away soil",
      image: leafyPatioImg,
      imageAlt: "Leafy plants arranged in pots",
      shortSummary:
        "Signals a thirsty root ball when dry soil shrinks away from the pot.",
      category: "Watering & Drainage",
      plantTypes: ["indoor", "tropical", "outdoor"],
      keywords: ["drooping", "wilting", "dry", "thirsty", "water"],
      diagnosis: "The plant is thirsty and soil has shrunk from the pot",
      amasAdvice:
        "When dry soil pulls away from the pot edge, water runs straight down the sides without soaking the roots. Soak the pot slowly so the soil rehydrates evenly.",
      followUp: {
        question: "Does water run straight out the bottom immediately?",
        options: [
          {
            label: "Yes, straight through",
            answer:
              "Set the pot in a shallow bowl of water for 15–20 minutes so the soil absorbs moisture from below, then drain.",
          },
          {
            label: "No, it soaks in slowly",
            answer:
              "Water deeply in two passes and check the topsoil every 3–5 days during Harmattan.",
          },
        ],
      },
      actionSteps: [
        "Water slowly in stages until water drains from the bottom holes.",
        "If soil repels water, set the pot in a shallow bowl of water for 15–20 minutes, then drain fully.",
        "Check soil every few days—especially during Harmattan.",
      ],
      recommendedProduct: {
        name: "Fresh Potting Soil Mix",
        shopCategory: "soil-accessories",
        reason:
          "Fresh organic potting soil holds moisture evenly without turning soggy.",
      },
    },
    {
      id: "roots-out-bottom",
      label: "Roots growing out of the bottom hole",
      image: potsImg,
      imageAlt: "Assorted terracotta and ceramic plant pots",
      shortSummary:
        "Visible roots at the drainage hole suggest your plant needs a roomier pot.",
      category: "Potting & Growth",
      plantTypes: ["indoor", "succulents", "tropical", "outdoor"],
      keywords: ["roots", "repot", "pot", "drainage", "root-bound"],
      diagnosis: "Your plant is outgrowing its current pot",
      amasAdvice:
        "Roots poking out of the drainage hole usually mean the plant is ready for one size up. Gently check the root ball—if roots circle tightly, repot into a slightly wider container.",
      actionSteps: [
        "Slide the plant out gently to inspect if roots circle the soil.",
        "Move up to a pot 2–5 cm wider with proper drainage holes.",
        "Top up around the sides with fresh potting soil and water lightly.",
      ],
      recommendedProduct: {
        name: "Pots & Planters (3-Set Tile Pots)",
        shopCategory: "pots-planters",
        reason:
          "A roomier pot with drainage gives growing roots space to spread.",
      },
    },
    {
      id: "dusty-dull-leaves",
      label: "Dusty or dull leaves",
      image: indoorPlantsImg,
      imageAlt: "Green indoor plant leaves beside a bright window",
      shortSummary:
        "Accra dust settles on foliage and blocks the light plants need to grow.",
      category: "Light & Maintenance",
      plantTypes: ["indoor", "tropical"],
      keywords: ["dust", "dusty", "dull", "leaves", "wipe", "harmattan"],
      diagnosis: "Harmattan dust is blocking light from the leaves",
      amasAdvice:
        "Dust settles quickly on indoor leaves in Accra and blocks the light plants need to make food. A gentle wipe restores shine and helps the plant breathe.",
      actionSteps: [
        "Support each leaf with one hand and wipe gently with a damp soft cloth.",
        "Place the plant where it gets bright, indirect light.",
        "Wipe leaves every 1–2 weeks during dusty weather.",
      ],
      recommendedProduct: {
        name: "Hardy Low-Light Houseplants (Snake Plant)",
        shopCategory: "houseplants",
        reason:
          "Looking for another low-maintenance plant? Snake Plants wipe clean easily and thrive indoors.",
      },
    },
  ],
};
