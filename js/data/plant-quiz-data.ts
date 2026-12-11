import type { Quiz } from "../types/plant-quiz";

// The plant quiz: its questions, and how it scores each plant from the shop.

export const plantQuiz: Quiz = {
  title: "Let’s find your happy little plant",
  intro:
    "A few quick questions about your space and routine will help us find a plant that feels right for you.",
  questions: [
    {
      id: "sunlight",
      prompt: "How much sunlight does your space get?",
      hint: "Think about the spot where your plant will live.",
      weight: 3,
      options: [
        {
          value: "low",
          label: "A little light",
          detail: "Mostly shaded, away from windows",
        },
        {
          value: "indirect",
          label: "Bright, indirect light",
          detail: "Near a bright window, out of direct sun",
        },
        {
          value: "bright",
          label: "Lots of bright light",
          detail: "A sunny room with plenty of daylight",
        },
        {
          value: "direct",
          label: "Direct sunshine",
          detail: "Sunbeams fall right onto the spot",
        },
      ],
    },
    {
      id: "watering",
      prompt: "How often do you like to water?",
      hint: "There’s no wrong answer — we’ll find a plant for your rhythm.",
      weight: 3,
      options: [
        {
          value: "forget",
          label: "I sometimes forget",
          detail: "A forgiving, low-fuss plant is best",
        },
        {
          value: "weekly",
          label: "About once a week",
          detail: "A regular weekly check-in works for me",
        },
        {
          value: "often",
          label: "Several times a week",
          detail: "I enjoy tending to my plants",
        },
        {
          value: "regular",
          label: "Whenever it needs me",
          detail: "I’m happy to check in regularly",
        },
      ],
    },
    {
      id: "experience",
      prompt: "How much plant experience do you have?",
      hint: "We’ll keep your comfort level in mind.",
      weight: 2,
      options: [
        {
          value: "beginner",
          label: "I’m brand new to plants",
          detail: "A friendly first plant, please",
        },
        {
          value: "some",
          label: "I’ve had a few plants",
          detail: "I know a little about plant care",
        },
        {
          value: "experienced",
          label: "I’m an experienced plant parent",
          detail: "I’m comfortable with a care routine",
        },
      ],
    },
    {
      id: "placement",
      prompt: "Where will your new plant live?",
      hint: "Choose the spot you have in mind.",
      weight: 1,
      options: [
        {
          value: "bedroom",
          label: "Bedroom",
          detail: "A calm corner or bedside table",
        },
        {
          value: "living",
          label: "Living room",
          detail: "A little green for your shared space",
        },
        {
          value: "office",
          label: "Office or workspace",
          detail: "A desk or a spot nearby",
        },
        {
          value: "outdoor",
          label: "Balcony or outdoor space",
          detail: "Somewhere open to the elements",
        },
      ],
    },
    {
      id: "budget",
      prompt: "What would you like to spend?",
      hint: "Prices reflect the plants currently listed in our shop.",
      weight: 2,
      options: [
        {
          value: "up-to-15",
          label: "Up to GH₵ 15",
          detail: "A smaller budget is my priority",
        },
        {
          value: "16-to-25",
          label: "GH₵ 16–25",
          detail: "I have a little room to choose",
        },
        {
          value: "over-25",
          label: "Over GH₵ 25",
          detail: "I’m open to spending more",
        },
        {
          value: "any",
          label: "No budget preference",
          detail: "The best fit matters most",
        },
      ],
    },
  ],
  plants: [
    {
      catalogueId: "snake-plant",
      difficulty: "Beginner-friendly",
      sunlight:
        "Bright, indirect light is ideal; it tolerates lower light. Avoid prolonged harsh direct sun.",
      watering:
        "Let the potting mix dry out completely before watering again. Water less often in low light or cool weather.",
      placement: "Indoor spaces",
      fitDescription:
        "A resilient indoor choice with forgiving watering needs.",
      tradeOff:
        "It prefers indirect light, so a spot with prolonged direct sunshine may need to be moved back from the window.",
      scores: {
        sunlight: {
          low: 4,
          indirect: 4,
          bright: 3,
          direct: 1,
        },
        watering: {
          forget: 4,
          weekly: 4,
          often: 2,
          regular: 2,
        },
        experience: {
          beginner: 4,
          some: 4,
          experienced: 3,
        },
        placement: {
          bedroom: 3,
          living: 3,
          office: 3,
          outdoor: 0,
        },
        budget: {
          "up-to-15": 0,
          "16-to-25": 4,
          "over-25": 3,
          any: 3,
        },
      },
      reasons: {
        sunlight: {
          low: "It tolerates lower-light indoor spots.",
          indirect: "Bright, indirect light is its ideal spot.",
          bright:
            "It can enjoy a bright room when kept out of harsh direct sun.",
          direct:
            "It prefers indirect light rather than prolonged direct sunshine.",
        },
        watering: {
          forget:
            "It likes its potting mix to dry completely between waterings, which suits an occasional forgetful moment.",
          weekly:
            "Its soil can dry between waterings, so a weekly check-in is a comfortable routine.",
          often:
            "You can give it regular attention, while still letting the soil dry before watering again.",
          regular:
            "It rewards a thoughtful routine; let the mix dry completely before watering.",
        },
        experience: {
          beginner: "Its low-fuss care makes it a welcoming first plant.",
          some: "Its straightforward care suits the experience you already have.",
          experienced:
            "Its simple care leaves room for you to enjoy your plant without a demanding routine.",
        },
        placement: {
          bedroom: "It’s suited to an indoor bedroom spot.",
          living: "It’s suited to an indoor living space.",
          office: "It’s suited to an indoor workspace.",
          outdoor:
            "It is listed for indoor spaces, so it may not suit an exposed outdoor spot.",
        },
        budget: {
          "up-to-15": "At GH₵ 25, it is above your GH₵ 15 budget.",
          "16-to-25": "Its current shop price of GH₵ 25 fits your budget.",
          "over-25": "Its GH₵ 25 price is within your stated budget.",
          any: "You have no budget limit, and it is listed at GH₵ 25.",
        },
      },
    },
    {
      catalogueId: "money-tree",
      difficulty: "Care details vary",
      sunlight:
        "The product notes advise matching the plant to available sun, shade, and shelter; confirm the exact variety’s needs with Ama.",
      watering:
        "Check the soil regularly and water when the top 2–3 cm feels dry; frequency varies with heat, rain, and the plant.",
      placement:
        "Listed as an indoor plant; the product details also mention patios and balconies. Confirm the best placement with Ama.",
      fitDescription:
        "A Money Tree currently listed in the shop. Its care and placement notes are broad, so check the exact plant’s needs with Ama.",
      tradeOff:
        "The catalogue gives general rather than variety-specific care guidance, so confirm its light and placement before choosing.",
      scores: {
        sunlight: {
          low: 2,
          indirect: 3,
          bright: 3,
          direct: 2,
        },
        watering: {
          forget: 1,
          weekly: 3,
          often: 3,
          regular: 3,
        },
        experience: {
          beginner: 2,
          some: 3,
          experienced: 3,
        },
        placement: {
          bedroom: 2,
          living: 2,
          office: 2,
          outdoor: 3,
        },
        budget: {
          "up-to-15": 4,
          "16-to-25": 3,
          "over-25": 2,
          any: 3,
        },
      },
      reasons: {
        sunlight: {
          low: "The listing asks you to match the plant to your available light; check the exact variety with Ama.",
          indirect:
            "The listing advises matching the plant to your available light; confirm its ideal spot with Ama.",
          bright:
            "The listing advises matching the plant to your available light; confirm its ideal spot with Ama.",
          direct:
            "The listing advises matching the plant to its sun and shelter; confirm direct-sun suitability with Ama.",
        },
        watering: {
          forget:
            "It needs soil checks, so it may be less forgiving if watering is often forgotten.",
          weekly:
            "Its care notes recommend checking the soil and watering when the top layer dries.",
          often:
            "Its care notes call for regular soil checks, which fits a hands-on routine.",
          regular:
            "Its care notes call for regular soil checks, which fits your routine.",
        },
        experience: {
          beginner:
            "You can start with it, but the catalogue’s broad care notes make it worth asking Ama for variety-specific tips.",
          some: "Your experience can help with its flexible, soil-check-based care.",
          experienced:
            "Its care notes leave room for an attentive plant parent to adjust to local conditions.",
        },
        placement: {
          bedroom:
            "It is listed as an indoor plant, but confirm the best spot for this particular plant with Ama.",
          living:
            "It is listed as an indoor plant, but confirm the best spot for this particular plant with Ama.",
          office:
            "It is listed as an indoor plant, but confirm the best spot for this particular plant with Ama.",
          outdoor:
            "The product details mention patios and balconies; ask Ama about the best sheltered spot.",
        },
        budget: {
          "up-to-15": "Its current shop price of GH₵ 15 fits your budget.",
          "16-to-25": "Its current shop price of GH₵ 15 is within your budget.",
          "over-25":
            "Its GH₵ 15 price is comfortably within your stated budget.",
          any: "You have no budget limit, and it is listed at GH₵ 15.",
        },
      },
    },
  ],
};
