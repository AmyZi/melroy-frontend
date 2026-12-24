import { salonLocation, serviceRadiusKm } from "@/config/salonLocation";

export default function ServiceCoverage() {
  const { address, city, mobileEnabled, nearbyTowns } = salonLocation;
  return (
    <section className="mb-section mb-section--ivory" aria-labelledby="salon-location-title">
      <div className="mb-container mb-container--narrow">
        <h2 id="salon-location-title" className="mb-section__title">Find us in {city}</h2>
        {address && (
          <address>
            {address.streetAddress}, {address.postalCode} {address.addressLocality}
          </address>
        )}
        {mobileEnabled && (
          <>
            <p>Mobile appointments are available within approximately {serviceRadiusKm} km of {city}, subject to availability.</p>
            {nearbyTowns.length > 0 && (
              <p>Service towns include {nearbyTowns.map((town) => town.name).join(", ")}.</p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
