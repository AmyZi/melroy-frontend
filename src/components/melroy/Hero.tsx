import Image from "next/image";
import Link from "next/link";
import { site } from "@/config/melroy";

const heroImage = "https://res.cloudinary.com/dh1zzn3o4/image/upload/v1792926047/Melroy_studio_su0mtq.jpg";

export default function Hero() {
  return (
    <section className="mb-hero" aria-labelledby="mb-hero-title">
      <div className="mb-hero__inner">
        <div className="mb-hero__media">
          <div className="mb-hero__frame">
            <Image
              src={heroImage}
              alt="Melroy Beauty Studio in Gothenburg"
              fill
              priority
              sizes="(min-width: 1024px) 400px, 78vw"
              className="mb-hero__img"
            />
          </div>
          <p className="mb-hero__chip">
            <span className="mb-dot" aria-hidden="true" />
            {site.hero.chip}
          </p>
        </div>

        <div className="mb-hero__copy">
          <h1 id="mb-hero-title" className="mb-hero__title">
            {site.hero.lead} <em>{site.hero.accent}</em>
          </h1>
          <h2 className="mb-hero__sub">{site.hero.h2}</h2>
          <p className="mb-hero__intro">{site.hero.intro}</p>
          <div id="contact" className="mb-hero__actions">
            <Link href="/booking" className="mb-btn mb-btn--gold">Book Appointment</Link>
            <a href={site.contact.phoneHref} className="mb-btn mb-btn--ghost">
              Call {site.contact.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
