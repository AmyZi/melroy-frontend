# Salon location and service coverage

The homepage publishes HairSalon JSON-LD and service pages reference the same salon ID.
The default service area is the configured site city. A 50 km circle is published only
when mobile service is explicitly enabled and valid public coordinates are supplied.

## Configure

Set these environment variables in the deployment environment, then rebuild and deploy.
Use only location information the salon has agreed to publish.

| Variable | Meaning |
| --- | --- |
| SALON_PUBLIC_CITY | Public city, defaults to the site city |
| SALON_PUBLIC_STREET | Public studio street address |
| SALON_PUBLIC_POSTAL_CODE | Studio postal code |
| SALON_PUBLIC_COUNTRY | Country code, defaults to SE |
| SALON_PUBLIC_LATITUDE | Verified public studio latitude, decimal degrees |
| SALON_PUBLIC_LONGITUDE | Verified public studio longitude, decimal degrees |
| SALON_MOBILE_SERVICE | Set to true only if mobile appointments are actually offered throughout the radius |

The street address is published only when both street and postal code are present.
Coordinates are published when both values are valid. Leave them unset if the studio
location is private. The radius is a straight-line approximation, not driving distance.
If coverage is limited, leave mobile service disabled until the actual areas are modeled.

To list verified service towns, add their names and center coordinates to
`serviceTowns` in `src/config/salonLocation.ts`. The homepage lists only entries within
50 km when mobile service is enabled. No town list is generated without source data.

The schema describes the stated coverage. Google does not guarantee local rankings
through a radius setting. Keep the visible site and Google Business Profile accurate.
For a service-area business, configure the actual cities or postal codes in the profile.

## Verify

Run `node --experimental-strip-types --test tests/geography.test.mjs` with Node 22.6+
and run `npx tsc --noEmit` and `npm run build` in the normal project environment.
After deployment, inspect the homepage and service pages with Google's Rich Results
Test and URL Inspection. Check the public address and mobile coverage against the
business's actual operations before enabling them.
