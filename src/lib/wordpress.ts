import { GraphQLClient } from "graphql-request";

const WP_URL = process.env.WORDPRESS_API_URL || "http://wordpress/?graphql";

const client = new GraphQLClient(WP_URL, {
  fetch: (url, init) => fetch(url, { ...init, cache: "no-store" }),
});

export type Service = {
  id: string;
  slug: string;
  title: string;
  price: number;
  available: boolean;
  featuredImage?: {
    node: { sourceUrl: string; altText: string };
  };

  // Not in the WordPress GraphQL schema yet (the schema rejected them), so optional.
  // Once registered in WordPress they can be added back to the queries below.
  discountType?: string;
  discountValue?: number;
  sizes?: { label: string; price: number; hoursMin?: number; hoursMax?: number }[];
  sizeVariants?: string;
  hoursNote?: string;

  // Only requested by the single-service query (see GET_SERVICE_BY_SLUG)
  excerpt?: string;
  content?: string;
  category?: string;
  isPopular?: boolean;
  descriptionSv?: string;
};

/** Fields that are known to exist on the WordPress "Service" type. */
const BASE_FIELDS = `
  id
  slug
  title
  price
  available
  featuredImage {
    node {
      sourceUrl
      altText
    }
  }
`;

const GET_SERVICES = `
  query GetServices {
    services(first: 50, where: { status: PUBLISH }) {
      nodes {
        ${BASE_FIELDS}
      }
    }
  }
`;

/** Richer query for one service. If WordPress rejects any field, we fall back to the base one. */
const GET_SERVICE_BY_SLUG = `
  query GetServiceBySlug($slug: ID!) {
    service(id: $slug, idType: SLUG) {
      ${BASE_FIELDS}
      excerpt
      content
      category
      isPopular
      descriptionSv
    }
  }
`;

const GET_SERVICE_BASE_BY_SLUG = `
  query GetServiceBaseBySlug($slug: ID!) {
    service(id: $slug, idType: SLUG) {
      ${BASE_FIELDS}
    }
  }
`;

/** GraphQL errors embed the whole request; keep the log readable. */
const short = (err: unknown) =>
  (err instanceof Error ? err.message : String(err)).slice(0, 300);

export async function getAllServices(): Promise<Service[]> {
  try {
    const data: any = await client.request(GET_SERVICES);
    return data.services.nodes;
  } catch (err) {
    console.error("[WP] getAllServices error:", short(err));
    return [];
  }
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  try {
    const data: any = await client.request(GET_SERVICE_BY_SLUG, { slug });
    return data.service ?? null;
  } catch (err) {
    console.error("[WP] getServiceBySlug (full query) error, retrying with base fields:", short(err));
  }

  try {
    const data: any = await client.request(GET_SERVICE_BASE_BY_SLUG, { slug });
    return data.service ?? null;
  } catch (err) {
    console.error("[WP] getServiceBySlug error:", short(err));
    return null;
  }
}