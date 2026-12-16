import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/melroy";

export default function MeetStylist() {
  const { about } = site;

  return (
    <section className="mb-stylist" aria-labelledby="mb-stylist-title">
      <div className="mb-stylist__inner">
        <figure className="mb-stylist__media">
          <Image
            src={about.image}
            alt={about.imageAlt}
            width={560}
            height={700}
            className="mb-stylist__img"
            sizes="(max-width: 860px) 90vw, 440px"
          />
        </figure>

        <div className="mb-stylist__copy">
          <h2 id="mb-stylist-title" className="mb-stylist__title">
            {about.title} – <em>{about.name}</em>{" "}
            <svg
                className="mb-stylist__heart"
                viewBox="0 0 24 24"
                width="1em"
                height="1em"
                aria-hidden="true"
                focusable="false"
            >
                <path
                fill="currentColor"
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                />
            </svg>
          </h2>

          <ul className="mb-stylist__chips">
            {about.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>

          {about.paragraphs.map((p) => (
            <p key={p} className="mb-stylist__text">{p}</p>
          ))}

          <Link href="/booking" className="mb-btn mb-btn--gold">
            Book with Melvis
          </Link>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Melvis",
            jobTitle: "Owner & Hair Stylist",
            worksFor: {
              "@type": "HairSalon",
              name: "Melroy Beauty Salon",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Göteborg",
                addressCountry: "SE",
              },
            },
          }),
        }}
      />
    </section>
  );
}