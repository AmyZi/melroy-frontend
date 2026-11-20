import { useState } from "react";
import { finalPrice, discountLabel, type Discount } from "@/lib/pricing";
import { discountOf, type Service } from "@/lib/booking-types";
import "@/styles/service-list.css";

type Props = {
  services: Service[];
  /** Called when the visitor presses "Boka" on a row. */
  onSelect: (service: Service) => void;
  /** Link used by the WhatsApp button on services that are switched off. */
  whatsappFor: (service: Service) => string;
};

type Entry =
  | { kind: "single"; service: Service }
  | { kind: "group"; key: string; category: string; services: Service[] };

/** Services with the same category become one dropdown group; the rest stay single rows. */
function buildEntries(services: Service[]): Entry[] {
  const entries: Entry[] = [];
  const groups = new Map<string, Extract<Entry, { kind: "group" }>>();

  for (const service of services) {
    const category = (service.category ?? "").trim();
    if (!category) {
      entries.push({ kind: "single", service });
      continue;
    }
    const key = category.toLowerCase();
    let group = groups.get(key);
    if (!group) {
      group = { kind: "group", key, category, services: [] };
      groups.set(key, group);
      entries.push(group);
    }
    group.services.push(service);
  }
  return entries;
}

function PriceTag({ price, discount }: { price: number; discount: Discount }) {
  const total = finalPrice(price, discount);
  if (total === price) return <>{price} SEK</>;
  return (
    <>
      <s className="price-old">{price}</s> <span className="price-new">{total} SEK</span>
    </>
  );
}

/** The circled i: an inline SVG, coloured by the button's text colour. */
const InfoIcon = () => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 11v5.5" strokeLinecap="round" />
    <circle cx="12" cy="7.6" r="0.6" fill="currentColor" />
  </svg>
);

const Chevron = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** One listing: name and (i) on top, a divider, then price + duration on the left and Boka on the right. */
function ServiceRow({
  service,
  whatsappHref,
  onBook,
}: {
  service: Service;
  whatsappHref: string;
  onBook: () => void;
}) {
  const [infoOpen, setInfoOpen] = useState(false);
  const discount = discountOf(service);
  const label = discountLabel(discount);
  const disabled = service.available === false;
  const duration = service.hoursNote?.trim();
  const note = service.info?.trim();

  return (
    <article className={`svc-card${disabled ? " svc-card--disabled" : ""}`}>
      <div className="svc-card__top">
        <h4 className="svc-card__name">{service.title}</h4>
        {note && (
          <button
            type="button"
            className="svc-info-btn"
            aria-expanded={infoOpen}
            aria-label={`More information about ${service.title}`}
            onClick={() => setInfoOpen((open) => !open)}
          >
            <InfoIcon />
          </button>
        )}
      </div>
      {note && infoOpen && <p className="svc-card__note">{note}</p>}

      <div className="svc-card__bottom">
        <div className="svc-card__price">
          <strong>
            <PriceTag price={service.price} discount={discount} />
          </strong>
          {label && <span className="discount-badge">{label}</span>}
          {duration && <span className="svc-card__duration">{duration}</span>}
        </div>
        {disabled ? (
          <a className="btn btn-ghost btn-sm svc-card__book" href={whatsappHref} target="_blank" rel="noopener noreferrer">
            💬 WhatsApp us
          </a>
        ) : (
          <button type="button" className="btn btn-primary svc-card__book" onClick={onBook}>
            Boka
          </button>
        )}
      </div>
    </article>
  );
}

/**
 * Booking-app style list: a category such as "Dreadlocs" is a dropdown (name, count, chevron)
 * holding one card per service. A service without a category is a single card.
 */
export default function ServiceList({ services, onSelect, whatsappFor }: Props) {
  const entries = buildEntries(services);
  const firstGroup = entries.find((entry) => entry.kind === "group");
  // First group open to start with; opening another closes the previous one.
  const [openKey, setOpenKey] = useState<string | null>(firstGroup?.kind === "group" ? firstGroup.key : null);

  return (
    <div className="svc-root">
      {entries.map((entry) => {
        if (entry.kind === "single") {
          const { service } = entry;
          return (
            <ServiceRow
              key={service.id}
              service={service}
              whatsappHref={whatsappFor(service)}
              onBook={() => onSelect(service)}
            />
          );
        }

        const open = openKey === entry.key;
        const panelId = `svc-panel-${entry.key.replace(/[^a-z0-9]+/g, "-")}`;
        const allPaused = entry.services.every((service) => service.available === false);

        return (
          <section key={entry.key} className="svc-group">
            <h3 className="svc-group__heading">
              <button
                type="button"
                className="svc-group__toggle"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenKey(open ? null : entry.key)}
              >
                <span className="svc-group__title">{entry.category}</span>
                <span className="svc-group__meta">
                  {allPaused && <span className="svc-group__paused">Not taking bookings</span>}
                  <span className="svc-group__count">{entry.services.length}</span>
                  <span className="svc-group__chevron">
                    <Chevron />
                  </span>
                </span>
              </button>
            </h3>
            {open && (
              <div id={panelId} className="svc-group__panel">
                {entry.services.map((service) => (
                  <ServiceRow
                    key={service.id}
                    service={service}
                    whatsappHref={whatsappFor(service)}
                    onBook={() => onSelect(service)}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
