import { site } from "@/config/melroy";
import { priceAfterDiscount, type ConsultationService } from "@/lib/consultation";
import "@/styles/consultation-banner.css";

type Props = {
  services: ConsultationService[];
  onBook: (service: ConsultationService) => void;
};

export default function ConsultationBanner({ services, onBook }: Props) {
  const { stylist, consultation } = site;
  const service = services.find((s) => s.slug === consultation.slug);
  if (!service || service.available === false) return null;

  const { base, final, discounted } = priceAfterDiscount(service);
  const isFree = final === 0;

  return (
    <aside className="consultation-banner" aria-label="Consultation">
      <div className="consultation-banner__main">
        <div className="consultation-banner__text">
          <strong className="consultation-banner__title">Not sure what you need?</strong>
          <p>
            Consult {stylist} · {consultation.minutes} mins{isFree ? " · free" : ""}
          </p>
          <p className="consultation-banner__price">
            {discounted && !isFree && <s className="consultation-banner__was">{base} SEK</s>}
            <strong>{isFree ? "Free" : `${final} SEK`}</strong>
            {discounted && <span className="consultation-banner__badge">Offer</span>}
          </p>
        </div>
      </div>
      <button type="button" className="btn btn-primary consultation-banner__cta" onClick={() => onBook(service)}>
        Book Consultation →
      </button>
    </aside>
  );
}
