import { getServiceContent } from "@/config/serviceContent";

function Check() {
  return (
    <svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="1.1em" height="1.1em" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mb-svc__list" style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {items.map((item) => (
        <li key={item} style={{ listStyle: "none" }}>
          <Check />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ServiceContent({ slug, title }: { slug: string; title?: string }) {
  const content = getServiceContent(slug, title);

  if (!content) {
    console.warn(`[ServiceContent] no copy found for slug "${slug}" (title: "${title ?? ""}")`);
    return null;
  }

  return (
    <>
      <section className="mb-section mb-section--ivory" aria-labelledby="mb-svc-about">
        <div className="mb-container">
          <h2 id="mb-svc-about" className="mb-section__title">About this service</h2>
          {content.intro.map((p) => (
            <p key={p} className="mb-svc__text">{p}</p>
          ))}

          <div className="mb-svc__grid">
            <div className="mb-svc__box">
              <h3 className="mb-svc__heading">What is included</h3>
              <List items={content.included} />
            </div>
            <div className="mb-svc__box">
              <h3 className="mb-svc__heading">How to prepare</h3>
              <List items={content.prepare} />
            </div>
            <div className="mb-svc__box">
              <h3 className="mb-svc__heading">Aftercare</h3>
              <List items={content.aftercare} />
            </div>
          </div>
        </div>
      </section>

      <section className="mb-section mb-section--mint" aria-labelledby="mb-svc-faq">
        <div className="mb-container mb-faq">
          <h2 id="mb-svc-faq" className="mb-section__title">Frequently asked questions</h2>
          {content.faqs.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <Chevron />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: content.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
    </>
  );
}