// src/content/home.ts
// Homepage text + photo paths. The wording is the BraidsBorås copy, with the
// place name switched to Göteborg. Change anything here; no component edits needed.
// Lines marked CHECK are Borås-era facts that must be true for this salon.

export const SITE = {
  name: "Melroy Beauty Salon",
  stylist: "Melroy",
  domain: "melroybeautysalon.se",
  city: "Göteborg",
};

// CHECK: these are the BraidsBorås contact details. Replace with this salon's own.
export const CONTACT = {
  email: "bookings@braidsgothenburg.se",
  phoneDisplay: "0739 958 307",
  phoneHref: "tel:+46739958307",
};

// CHECK: WhatsApp number + Swish wording are the Borås ones.
export const WHATSAPP_SWISH_URL = `https://wa.me/46739958307?text=${encodeURIComponent(
  "Hi! I'm interested in booking a style and would like to secure a deposit through Swish."
)}`;

const ROSE = "/images/salon/placeholder-rose.svg";

/* HERO: full-screen, oval-framed photo beside the H1 + H2 */
export const HERO = {
  image: { src: ROSE, alt: "Client with freshly installed knotless braids" }, // replace with the real hero photo
  eyebrow: "Top-rated braid stylist in Göteborg", // the H2
  // Rendered as: lead <strong>keywords</strong> tail
  lead: "Looking for ",
  keywords: "braids, afro hair styling, hårstyling, or a trusted local frisör in Göteborg",
  tail: "? Get premium protective styles with a smooth online booking flow, mobile availability, and clear pricing.",
  primaryCta: "Book your appointment",
};

/* Next block after the hero (was the "trust strip") */
export const TRUST_POINTS = [
  "⭐ 5-star client experience focus",
  "📍 Based in Göteborg", // CHECK: Borås version named a street/area
  "🚗 Mobile appointments available",
  "🔒 20% secure online deposit",
];

/* "Most-booked braid services" keeps its exact text */
export const MOST_BOOKED = {
  title: "Most-booked braid services",
  subtitle:
    "Popular braidstyles local clients search for in Göteborg. Select a service to view details, then continue to instant booking.",
};

/* "How booking works": the Borås steps, unchanged */
export const HOW_IT_WORKS: (string | { text: string; href: string })[] = [
  "Choose your braid style",
  "Pick your date and start time",
  "Pay 20% deposit securely",
  { text: "Or contact Mel on WhatsApp to pay via Swish", href: WHATSAPP_SWISH_URL }, // CHECK: name
  "Get confirmation and appointment details",
];

export const WHY_CHOOSE = {
  title: "Why clients choose Melroy",
  points: [
    {
      title: "Designed for your hair type",
      text: "Every appointment starts with a quick consultation so style, size and parting match your density, length and lifestyle.",
    },
    {
      title: "Clear pricing before you pay",
      text: "You see transparent starting prices before booking, then final details are confirmed at your appointment.",
    },
    {
      title: "Easy rescheduling and support",
      text: "You receive confirmation email details, cancellation options and direct contact support if your plans change.",
    },
  ],
};

/* Chat section: replaces the FAQ. The old FAQ questions become tap-to-ask prompts. */
export const CHAT = {
  title: "Ask us anything",
  intro:
    "Questions about prices, styles or how to prepare? Ask our assistant, or tap a question below.",
  openLabel: "Open chat",
  prompts: [
    "Do you do regular haircuts like a classic frisör in Göteborg?",
    "Can I book if I searched ‘hair salon near me’ in Göteborg?",
    "Do you work with afro hair textures?",
    "How much do braids cost?",
  ],
};

/* Closing call to action */
export const CTA = {
  title: "Ready to book your braid appointment in Göteborg?",
  text: "Choose your style, lock your date, and pay only a 20% deposit today. Remaining balance is paid at your appointment.",
  primary: "Book with Melroy",
  secondary: "Ask a question first",
};
