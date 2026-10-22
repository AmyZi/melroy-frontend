import Image from "next/image";
import Link from "next/link";
import { defaultServiceImage, serviceImages } from "@/config/melroy";
import { toSrc } from "@/lib/imageSrc";

type Service = { title: string; slug: string };

export default function TopServices({ services }: { services: Service[] }) {
  if (services.length === 0) return null;

  return (
    <section className="mb-section mb-section--mint" id="services" aria-labelledby="mb-services-title">
      <div className="mb-container">
        <p className="mb-eyebrow mb-eyebrow--center">Most loved</p>
        <h2 id="mb-services-title" className="mb-section__title">Most-booked braid services</h2>
        <p className="mb-section__lead">
          Popular styles our Gothenburg clients book. Pick one to see details, then book online.
        </p>

        <ul className="mb-round-grid">
          {services.map((service) => (
            <li key={service.slug} className="mb-reveal">
              <Link href={`/services/${service.slug}`} className="mb-round-link">
                <span className="mb-round">
                  <Image
                    src={toSrc(serviceImages[service.slug] ?? defaultServiceImage)}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 200px, 40vw"
                    className="mb-round__img"
                  />
                </span>
                <span className="mb-round__name">{service.title}</span>
                <span className="mb-round__text">View details &amp; book</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
