import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { serviceSeo } from "@/config/melroy";
import { salonId, serviceArea, serializeJsonLd } from "@/config/salonLocation";
import { getAllServices } from "@/lib/wordpress";
import { getServiceMedia } from "@/lib/serviceMedia";
import ServiceContent from "@/components/melroy/ServiceContent";
import WaveDivider from "@/components/melroy/WaveDivider";

export const revalidate = 300; // refresh from WordPress every 5 minutes

type Props = { params: Promise<{ slug: string }> };

/** WordPress titles can come back HTML-escaped ("&amp;"). */
const decode = (text: string) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#8217;/g, "'")
    .replace(/&#8211;/g, "–")
    .replace(/&#8220;|&#8221;/g, '"');

async function getService(slug: string) {
  const services = await getAllServices();
  return services.find((s) => s.slug === slug) ?? null;
}

export async function generateStaticParams() {
  const services = await getAllServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};

  const name = decode(service.title);
  const seo = serviceSeo[slug];
  const title = seo?.title ?? `${name} in Gothenburg | Braids Gothenburg`;
  const description =
    seo?.description ??
    `${name} in Gothenburg at Melroy Beauty Salon. See details and book your appointment online.`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: { title, description, url: `/services/${slug}`, type: "website" },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [service, media] = await Promise.all([getService(slug), getServiceMedia()]);
  if (!service) notFound();

  const name = decode(service.title);
  const seo = serviceSeo[slug];
  const intro =
    seo?.description ??
    `${name} in Gothenburg at Melroy Beauty Salon. Book your appointment online.`;

  // Cloudinary first (file named like the slug), then the WordPress featured image
  const cloudinary = media[slug];
  const wp = service.featuredImage?.node;
  const imageSrc = cloudinary?.image
    ? cloudinary.image.replace("c_fill,ar_1:1", "c_fill,g_auto,ar_4:5")
    : wp?.sourceUrl;
  const imageAlt =
    cloudinary?.alt ?? (wp?.altText || `${name} at Melroy Beauty Salon in Göteborg`);

  console.log("[SERVICE PAGE] hero image", {
    slug,
    cloudinary: cloudinary?.image ?? null,
    wordpress: wp?.sourceUrl ?? null,
  });

  return (
    <main>
      <section className="mb-section mb-section--ivory" aria-labelledby="mb-service-title">
        <div className="mb-container">
          <div className="mb-svc-hero">
            <div className="mb-svc-hero__copy">
              <p className="mb-eyebrow">Braids Gothenburg</p>
              <h1 id="mb-service-title" className="mb-section__title">{name}</h1>
              <p className="mb-section__lead">{intro}</p>

              {service.price > 0 && (
                <p className="mb-svc-hero__price">
                  <span className="mb-svc-hero__amount">{service.price}</span>
                  <span className="mb-svc-hero__currency">kr</span>
                </p>
              )}

              {service.available !== false ? (
                <Link
                  href="/booking"
                  className="mb-btn mb-btn--gold mb-svc-hero__cta"
                  aria-label={`Book ${name}`}
                >
                  Book now
                </Link>
              ) : (
                <p>This service is not available for booking right now.</p>
              )}
            </div>

            {imageSrc && (
              <div className="mb-svc-hero__media">
                {imageSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageSrc} alt={imageAlt} fetchPriority="high" />
                ) : (
                  <div className="mb-svc-hero__placeholder" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor"
                      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                      <rect x="3" y="4" width="18" height="16" rx="3" />
                      <circle cx="9" cy="10" r="1.6" />
                      <path d="M21 16l-5-5-8 8" />
                    </svg>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <WaveDivider from="ivory" to="mint" />

      <ServiceContent slug={slug} title={name} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd({
            "@context": "https://schema.org",
            "@type": "Service",
            name,
            description: intro,
            ...(imageSrc && { image: imageSrc }),
            areaServed: serviceArea(),
            provider: { "@id": salonId },
            ...(service.price > 0 && {
              offers: { "@type": "Offer", price: service.price, priceCurrency: "SEK" },
            }),
          }),
        }}
      />
    </main>
  );
}