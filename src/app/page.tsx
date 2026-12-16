import Link from "next/link";
import type { Metadata } from "next";
import { getServices } from "@/lib/api";
import { site } from "@/config/melroy";
import Footer from "@/components/Footer";
import Hero from "@/components/melroy/Hero";
import WaveDivider from "@/components/melroy/WaveDivider";
import SignatureStyles from "@/components/melroy/SignatureStyles";
import InfoCards from "@/components/melroy/InfoCards";
import TopServices from "@/components/melroy/TopServices";
import BookingSteps, { type Step } from "@/components/melroy/BookingSteps";
import ChatWidget from "@/components/melroy/ChatWidget";
import StickyBook from "@/components/melroy/StickyBook";
import MeetStylist from "@/components/melroy/MeetStylist";
import "@/styles/styles.css";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: `Braids & Hair Stylist in ${site.city} | Book Online – ${site.name}`,
  description: `Book knotless braids, box braids and cornrows in ${site.city} at ${site.name}. Clear prices, secure deposit and fast online booking.`,
  keywords: [
    "braids göteborg",
    "knotless braids göteborg",
    "box braids göteborg",
    "cornrows göteborg",
    "frisör göteborg",
    "afro hair göteborg",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: `Braids in ${site.city} | Styles & Online Booking – ${site.name}`,
    description: "Compare braid styles and starting prices, then secure your appointment online with a 20% deposit.",
    url: site.url,
  },
};

/* ── Existing BraidsBorås content, kept as-is except brand/city. ──
   TODO: confirm every statement below is true for this salon
   (home studio, mobile service, 20% deposit, Swish/WhatsApp). */
const FAQS = [
  {
    q: `Do you do regular haircuts like a classic frisör in ${site.city}?`,
    a: `${site.name} specializes in braids and protective styling rather than standard clipper/scissor cuts. If you are searching for braids, knotless, cornrows or hair styling in ${site.city}, you are in the right place.`,
  },
  {
    q: `Can I book if I searched ‘hair salon near me’ in ${site.city}?`,
    a: `Yes. Appointments are available at the studio in ${site.city} and as mobile service depending on your location and slot availability.`,
  },
  {
    q: "Do you work with afro hair textures?",
    a: "Yes. We focus on protective styles and afro hair care-friendly techniques, with recommendations based on your texture, density and desired finish.",
  },
  {
    q: "How much do braids cost?",
    a: "Each service shows a starting price. Final time and total are based on hair length, density, and style complexity, confirmed at your appointment.",
  },
];

const WHATSAPP_SWISH_URL = `https://wa.me/${site.contact.phoneHref.replace(/\D/g, "")}?text=${encodeURIComponent(
  "Hi! I'm interested in booking a style and would like to secure a deposit through Swish."
)}`;

const HOW_IT_WORKS: Step[] = [
  "Choose your braid style",
  "Pick your date and start time",
  "Pay 20% deposit securely",
  { text: "Or contact us on WhatsApp to pay via Swish", href: WHATSAPP_SWISH_URL },
  "Get confirmation and appointment details",
];

export default async function HomePage() {
  const services = await getServices();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: site.name,
    url: site.url,
    email: site.contact.email,
    areaServed: site.city,
    priceRange: "SEK",
  };

  return (
    <main className="mb-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }} />

      <Hero />
      <WaveDivider from="blush" to="ivory" />
      <SignatureStyles />
      <InfoCards />
      <WaveDivider from="ivory" to="mint" flip />
      <TopServices services={services.slice(0, 6)} />
      <WaveDivider from="mint" to="ivory" />
      <MeetStylist />
      <WaveDivider from="mint" to="ivory" />

      <section className="mb-section mb-section--ivory" id="faq" aria-labelledby="mb-faq-title">
        <div className="mb-container mb-container--narrow">
          <p className="mb-eyebrow mb-eyebrow--center">Good to know</p>
          <h2 id="mb-faq-title" className="mb-section__title">Frequently asked questions</h2>
          <div className="mb-faq">
            {FAQS.map((faq) => (
              <details key={faq.q} className="mb-faq__item mb-reveal">
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <WaveDivider from="ivory" to="blush" flip />
      <section className="mb-section mb-section--blush" id="how-it-works" aria-labelledby="mb-how-title">
        <div className="mb-container mb-container--narrow">
          <p className="mb-eyebrow mb-eyebrow--center">Simple &amp; secure</p>
          <h2 id="mb-how-title" className="mb-section__title">How booking works</h2>
          <BookingSteps steps={HOW_IT_WORKS} />
          <div className="mb-actions">
            <Link href="/booking" className="mb-btn mb-btn--gold">Book with {site.name}</Link>
          </div>
        </div>
      </section>

      <Footer />
      <StickyBook />
      <ChatWidget />
    </main>
  );
}