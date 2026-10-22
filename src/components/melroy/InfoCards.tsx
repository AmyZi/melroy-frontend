import Link from "next/link";
import { site, valuePoints } from "@/config/melroy";

export default function InfoCards() {
  return (
    <section className="mb-section mb-section--ivory mb-section--tight" aria-labelledby="mb-why-title">
      <div className="mb-container">
        <h2 id="mb-why-title" className="mb-section__title">Why clients choose {site.name}</h2>

        <ul className="mb-trust">
          {valuePoints.map((point) => (
            <li className="mb-trust__item mb-reveal" key={point.title}>
              <span className="mb-trust__mark" aria-hidden="true">✦</span>
              <h3 className="mb-trust__title">{point.title}</h3>
              <p>{point.text}</p>
            </li>
          ))}
        </ul>

        <div className="mb-actions">
          <Link href="/booking" className="mb-btn mb-btn--gold">Start booking</Link>
          <a href={`mailto:${site.contact.email}`} className="mb-btn mb-btn--ghost">Ask a question first</a>
        </div>
      </div>
    </section>
  );
}
