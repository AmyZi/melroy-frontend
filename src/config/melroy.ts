import type { ImageSource } from "@/lib/imageSrc";

/** Single source of truth for brand copy. Change it here, not in components. */
export const site = {
  name: "Melroy Beauty Salon",
  city: "Gothenburg",
  url: "https://www.braidsgothenburg.se",
  heroImage: "/images/hero-melroy.jpg" as ImageSource, // add file to /public/images
  heroAlt: "Client with freshly finished knotless braids at Melroy Beauty Salon",
  eyebrow: "Braids & Locs · Göteborg",
  hero: {
    lead: "Braids & Locs in",
    accent: "Gothenburg",
    h2: "Knotless braids, box braids & cornrows by Melroy Beauty Salon",
    chip: "Book online · 20% deposit secures your slot",
  },

  contact: {
    email: "bookings@melroybeautysalon.se",
    phoneDisplay: "073 995 8307",
    phoneHref: "tel:+46739958307",
  },
  
  stylist: "Mel",
  consultation: { minutes: 30, slug: "consultation" },

} as const;



export type StyleCard = { image: string; title: string; caption: string };

export const signatureFallback: StyleCard[] = [
  {
    title: "Cornrows",
    caption: "Clean, precise cornrow styling tailored to your pattern and density.",
    image: "https://res.cloudinary.com/dh1zzn3o4/image/upload/f_auto,q_auto/plain_cornrow_kdzwrn",
  },
  {
    title: "Stitch Braids",
    caption: "Crisp stitch braids for a sharp, defined finish that lasts.",
    image: "https://res.cloudinary.com/dh1zzn3o4/image/upload/f_auto,q_auto/stitch_braidsjpeg_k9v8ye",
  },
  {
    title: "Coi Leray Braids",
    caption: "The signature simple and bold braids.",
    image: "https://res.cloudinary.com/dh1zzn3o4/image/upload/f_auto,q_auto/coiLeray_mikbob",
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
