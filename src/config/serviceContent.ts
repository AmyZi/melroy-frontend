const norm = (s: string) =>
  s.toLowerCase().replace(/-\d+$/, "").replace(/[^a-z0-9]/g, "");

export function getServiceContent(slug: string, title?: string): ServiceContent | undefined {
  const direct = serviceContent[slug];
  if (direct) return direct;

  const candidates = [norm(slug), title ? norm(title) : ""].filter(Boolean);
  const key = Object.keys(serviceContent).find((k) =>
    candidates.some((c) => c === norm(k) || c.startsWith(norm(k)) || norm(k).startsWith(c))
  );
  return key ? serviceContent[key] : undefined;
}

export type ServiceContent = {
  intro: string[];
  included: string[];
  prepare: string[];
  aftercare: string[];
  faqs: { q: string; a: string }[];
};

// Keys must match each service's WordPress slug exactly (check /api/services)
export const serviceContent: Record<string, ServiceContent> = {
  "hair-treatments-with-steam-blow-dry-and-a-trim": {
    intro: [
      "A steam treatment helps conditioner soak deeper into the hair, leaving it softer, easier to detangle and easier to style. At Melroy Beauty Salon in Gothenburg we follow it with a blow-dry and a trim, so you leave with healthier-feeling hair and a clean, finished shape.",
      "It suits natural, relaxed and textured hair, and it is a good reset before a protective style or after wearing one.",
    ],
    included: [
      "A short chat about your hair's condition and what you want to improve",
      "Cleansing and a conditioning treatment",
      "Steam to help the treatment absorb",
      "Blow-dry for a smooth, stretched finish",
      "A trim to remove split ends and keep your shape",
    ],
    prepare: [
      "Tell us about any colour, relaxer or recent chemical treatments",
      "Arrive with hair free of heavy product build-up if you can",
      "Bring a photo if you have a particular length or finish in mind",
    ],
    aftercare: [
      "Moisturise and seal regularly to keep the benefits",
      "Wrap your hair in satin or silk at night",
      "Limit heat styling between visits",
      "Book a trim every couple of months to keep ends healthy",
    ],
    faqs: [
      {
        q: "How often should I get a steam treatment?",
        a: "Many clients come every four to eight weeks, depending on how dry or damaged the hair is. We can suggest a schedule at your appointment.",
      },
      {
        q: "Will the trim take a lot of length off?",
        a: "No. We only take what is needed to remove split ends, unless you ask for a bigger change.",
      },
    ],
  },

  "sew-in": {
    intro: [
      "A sew-in weave is a protective style where hair wefts are sewn onto braids laid flat against your scalp. Done well, it gives you fullness and length with a natural blend, and it can be worn for weeks with the right care.",
      "We talk through the look you want, the texture and the parting before we begin, so the result suits your hair and your daily routine.",
    ],
    included: [
      "Consultation on style, length, texture and parting",
      "Braiding your hair into a flat foundation",
      "Sewing in the wefts and blending with your own hair",
      "Cutting and styling for a natural finish",
      "Care advice for your sew-in",
    ],
    prepare: [
      "Confirm with us when booking what hair you will use",
      "Arrive with hair detangled and free of heavy products",
      "Bring photos of the finish you like",
      "Tell us about any scalp sensitivity or tender areas",
    ],
    aftercare: [
      "Keep your scalp clean and lightly moisturised",
      "Sleep in a satin bonnet or scarf",
      "Avoid heavy oils and creams on the wefts",
      "Come back for removal and a refresh instead of leaving it in too long",
    ],
    faqs: [
      {
        q: "How long does a sew-in last?",
        a: "Usually several weeks, depending on your hair growth and how you care for it. We will advise based on your hair.",
      },
      {
        q: "Will a sew-in damage my hair?",
        a: "It should not, as long as the braids are not too tight and it is removed on time. Tell us straight away if anything feels tight during your appointment.",
      },
    ],
  },

  "dreadlocks-repairs-and-reties": {
    intro: [
      "Locs stay healthy with regular maintenance. Repairs and reties cover thin or weak spots, loose new growth at the roots and locs that have come apart, so yours stay neat and strong.",
      "Tell us about your locs and how you look after them, and we will recommend what they need.",
    ],
    included: [
      "Assessment of your locs, roots and scalp",
      "Retie and maintenance of new growth at the roots",
      "Repair of thin, weak or broken locs",
      "Tidying of loose hair and overall shape",
      "Advice on how often to maintain them",
    ],
    prepare: [
      "Tell us how long you have had your locs and how you usually maintain them",
      "Point out any locs you are worried about",
      "Arrive with clean hair if possible",
      "Ask for a consultation first if you are unsure how much repair is needed",
    ],
    aftercare: [
      "Keep your scalp clean and moisturised",
      "Avoid over-twisting and heavy wax",
      "Protect your locs at night with satin",
      "Plan regular maintenance visits so new growth does not loosen",
    ],
    faqs: [
      {
        q: "How often should I retie my locs?",
        a: "It depends on how fast your hair grows and your style. Many people come every four to eight weeks. We will suggest what suits yours.",
      },
      {
        q: "Can broken locs be saved?",
        a: "Often, yes. It depends on how much of the loc is damaged. We will tell you honestly what can be repaired at your appointment.",
      },
    ],
  },

  "stitch-braids-2": {
    intro: [
      "Stitch braids are neat, defined braids with clean, straight lines, created by feeding in hair as each braid is made. They give a sharp, graphic look that can be done in many patterns, from straight backs to curves and designs.",
      "Before we start we agree the parting, size and length, so the finish matches the style you have in mind.",
    ],
    included: [
      "Consultation on pattern, size, length and finish",
      "Precise parting and sectioning",
      "Stitch braiding with added hair as agreed",
      "Finishing and tidying of the style",
      "Care advice for keeping the lines crisp",
    ],
    prepare: [
      "Bring a photo of the pattern you want",
      "Arrive with hair detangled and moisturised",
      "Tell us if your scalp is tender, so we can adjust the tension",
      "Confirm the hair you will use when booking",
    ],
    aftercare: [
      "Moisturise your scalp lightly and avoid heavy products",
      "Wrap your hair at night",
      "Wash gently and let your hair dry fully",
      "Take the style out when new growth starts to loosen it, usually after a few weeks",
    ],
    faqs: [
      {
        q: "How long do stitch braids last?",
        a: "Usually a few weeks. Fresh edges and good scalp care help them look neat for longer.",
      },
      {
        q: "Do stitch braids hurt?",
        a: "They should not be painful. Tell us if anything feels too tight and we will adjust.",
      },
    ],
  },

  "micro-locs": {
    intro: [
      "Micro locs are very small locs, giving a fine, versatile look with plenty of styling options. They are a long-term commitment, so we start with a consultation about your hair type, density and the loc size you want.",
      "We then plan the installation and the maintenance schedule, so your locs start well and stay healthy.",
    ],
    included: [
      "Consultation on hair type, density and loc size",
      "Sectioning with a plan for even parting",
      "Installation using the method agreed with you",
      "A maintenance plan",
      "Advice for the first weeks, when locs are most delicate",
    ],
    prepare: [
      "Arrive with clean hair, free of product build-up",
      "Tell us the loc size you want and ask whether your hair length suits the method",
      "Allow plenty of time, as micro locs take a long time to install",
    ],
    aftercare: [
      "Follow our washing advice, especially in the first weeks",
      "Avoid pulling or heavy styles on new locs",
      "Protect your locs at night",
      "Book regular maintenance to keep roots neat",
    ],
    faqs: [
      {
        q: "How long does it take to install micro locs?",
        a: "It can take several hours, or more than one session, depending on loc size, your density and the method. We will give you a realistic estimate at the consultation.",
      },
      {
        q: "How are micro locs different from Sisterlocks?",
        a: "Micro locs is a general term for small locs, and they can be installed with different methods. Sisterlocks is a specific system with its own method and maintenance.",
      },
    ],
  },

  sisterlocs: {
    intro: [
      "Sisterlocks are very small, uniform locs made with a specific parting and interlocking system. They are lightweight and allow plenty of styling versatility, but they need a proper plan: a consultation, an installation and regular retightening.",
      "We begin with a consultation to check that your hair suits the method and to talk through the process, the timeline and the care.",
    ],
    included: [
      "Consultation on your hair, goals and the process",
      "A parting grid planned for your hair",
      "Installation of your locs",
      "Guidance for the first months",
      "A retightening and maintenance plan",
    ],
    prepare: [
      "Book a consultation first if you are new to Sisterlocks",
      "Arrive with clean, product-free hair",
      "Ask about hair length, since the method needs enough length",
      "Plan for a long appointment or several sessions",
    ],
    aftercare: [
      "Follow the washing and handling advice we give you",
      "Be gentle with your hair in the early months",
      "Protect your locs at night",
      "Keep up your retightening visits",
    ],
    faqs: [
      {
        q: "How often do Sisterlocks need maintenance?",
        a: "Retightening is usually needed every few weeks, depending on your hair growth. We will agree a schedule with you.",
      },
      {
        q: "Do I need a consultation first?",
        a: "We recommend it, especially if this is your first time, so you know the process, the timeline and the care before you commit.",
      },
    ],
  },
};