import type { ImageSource } from "@/lib/imageSrc";

/** Single source of truth for brand copy. Change it here, not in components. */
export const site = {
  name: "Melroy Beauty Salon",
  city: "Gothenburg",
  url: "https://www.braidsgothenburg.se",
  heroImage: "/images/hero-melroy.jpg" as ImageSource, // add file to /public/images
  heroAlt: "Melroy Beauty Salon at eke",
  
  hero: {
    lead: "Braids & Dreadlocs in",
    accent: "Gothenburg",
    h2: "Afrikansk frisör i Göteborg: flätor, cornrows och twists för alla hårtyper",    chip: "Book online · 20% deposit secures your slot",
    intro: "Letar du efter en afrikansk frisör i Göteborg? Hos Melroy Beauty Salon får du professionell hårvård och styling för afrohår, lockigt hår och alla andra hårtyper. Vi gör flätor, cornrows, twists, hårförlängning och nya frisyrer, med personlig service och kvalitet.",
  },

  contact: {
    email: "bookings@melroybeautysalon.se",
    phoneDisplay: "073 995 8307",
    phoneHref: "tel:+46739958307",
  },
  
  stylist: "Mel",
  consultation: { minutes: 30, slug: "consultation" },

  about: {
  title: "Meet Your Stylist",
  name: "Melvis",
  image: "https://res.cloudinary.com/dh1zzn3o4/image/upload/f_auto,q_auto,c_fill,g_auto,ar_4:5,w_900/melvis_owner", // replace with your photo
  imageAlt: "Melvis, owner and hair stylist at Melroy Beauty Salon in Göteborg",
  paragraphs: [
    "Hi, I'm Melvis! With over 10 years of experience working with all kinds of hair textures, hairstyling has become more than just my profession – it's my passion. As the proud owner of Melroy Beauty, I love helping people feel confident, beautiful and comfortable in their own style.",
    "I believe every head of hair is unique, and I enjoy bringing creativity and a modern touch to every look I create. Whether it's natural hair, curls, braids or contemporary hairstyles, my goal is always to make you feel special and leave my chair with a smile.",
    "At Melroy Beauty, you're more than just a client – you're part of the family. I can't wait to welcome you!",
  ],
  highlights: ["10+ years experience", "All hair textures", "Braids, locs & curls"],
},

theme: {
    gold: "#C5A059;",
}

} as const;



export type StyleCard = {
  title: string;
  caption: string;
  image: string;
  alt?: string; // optional, defaults to "<title> at Melroy Beauty Salon in Göteborg"
};

export const signatureFallback: StyleCard[] = [
  {
  title: "Boho Knotless Braids",
  caption: "Lightweight, natural-looking braids with no tension at the roots.",
  image: "https://res.cloudinary.com/dh1zzn3o4/image/upload/v1797422991/knotless.jpg",
  },
  {
    title: "Stitch Braids",
    caption: "Crisp stitch braids for a sharp, defined finish that lasts.",
    image: "https://res.cloudinary.com/dh1zzn3o4/image/upload/v1797422631/plain_stitch_braids.jpg",
  },
  {
    title: "Dreadlocs",
    caption: "The signature simple dreadlocs retie.",
    image: "https://res.cloudinary.com/dh1zzn3o4/image/upload/v1797420593/dreadlocks-repairs-and-retie.jpg",
  },
];

export const valuePoints = [
  { title: "Designed for your hair type", text: "Every appointment starts with a quick consultation so style, size and parting match your density, length and lifestyle." },
  { title: "Clear pricing before you pay", text: "You see transparent starting prices before booking, then final details are confirmed at your appointment." },
  { title: "Easy rescheduling and support", text: "You receive confirmation details, cancellation options and direct contact support if your plans change." },
];

/** Optional round images / blurbs per WordPress service slug. */
export const serviceImages: Record<string, string> = {};
export const defaultServiceImage = "/images/styles/knotless.jpg";

/** One-tap questions shown in the chatbot before the first message. */
export const chatSuggestions = [
  "How do I prepare my hair?",
  "How long does it take?",
  "Pricing and deposit",
  "Cancellation policy",
];

export type ServiceSeo = {
  name: string;
  title: string;
  description: string;
};

// Keys must match each service's slug exactly
export const serviceSeo: Record<string, ServiceSeo> = {
  "hair-treatments-with-steam-blow-dry-and-a-trim": {
    name: "Hair treatments with steam, blow dry and a trim",
    title: "Steam Hair Treatment, Blow-Dry & Trim in Gothenburg | Braids Gothenburg",
    description:
      "Give your hair a conditioning steam treatment, blow-dry and trim in Gothenburg. See what’s included and book your appointment.",
  },
  "sew-in": {
    name: "Sew-in",
    title: "Sew-In Weave in Gothenburg | Braids Gothenburg",
    description:
      "Looking for a sew-in weave in Gothenburg? Learn about the service, what to prepare and how to book your appointment.",
  },
  "dreadlocks-repairs-and-reties": {
    name: "Dreadlocks repairs and reties",
    title: "Dreadlock Repair & Retie in Gothenburg | Braids Gothenburg",
    description:
      "Get help with dreadlock repairs and reties in Gothenburg. Find out what the service covers and book a consultation or appointment.",
  },
  "stitch-braids-2": {
    name: "Stitch braids",
    title: "Stitch Braids in Gothenburg | Braids Gothenburg",
    description:
      "Explore stitch braids in Gothenburg, including styling details, preparation and booking information.",
  },
  "micro-locs": {
    name: "Micro locs",
    title: "Micro Locs in Gothenburg | Braids Gothenburg",
    description:
      "Interested in micro locs in Gothenburg? Learn about the installation process, preparation, maintenance and booking.",
  },
  sisterlocs: {
    name: "Sisterlocs",
    title: "Sisterlocks in Gothenburg | Braids Gothenburg",
    description:
      "Learn about Sisterlocks in Gothenburg, including consultation, installation, maintenance and how to book.",
  },
};