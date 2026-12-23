import { COMPANY, SITE_URL } from "@/lib/seo";

/*
 * Structured data for the whole site.
 * Rule: no founder, employee or Person schema, and no sameAs to other brands.
 * The organisation is the only author.
 */

const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

function Script({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output contains no closing script tags from our own static data
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

const copy = {
  nl: {
    slogan: "Word gevonden in Google én ChatGPT. Groei zonder verspilling.",
    orgDescription:
      "AskBodhi is een groeipartner in SEO en GEO voor het Nederlandse mkb. We zorgen dat een bedrijf gevonden wordt in Google en in AI-assistenten zoals ChatGPT. Staat dat fundament, dan bouwen we een eigen AI-collega die het bedrijf zelf bezit, en maatwerk dat handwerk uit de processen haalt.",
    serviceName: "Groeipartnerschap: vindbaarheid eerst",
    services: [
      {
        name: "Gevonden worden in Google en AI",
        description:
          "SEO en GEO: techniek, pagina's en autoriteit voor betere posities in Google, en genoemd worden in ChatGPT, Perplexity en Google AI Overviews. Plus conversie en advies over wanneer advertenties zich terugverdienen.",
      },
      {
        name: "Uw eigen AI-collega",
        description:
          "Een AI-agent die AskBodhi bouwt en traint voor het bedrijf (techniek: de Bodhi Engine). Schrijft concepten en controleert elke week of Google en ChatGPT het bedrijf noemen of een concurrent. Er gaat niets live zonder akkoord, en de klant bezit hem.",
      },
      {
        name: "Maatwerk voor uw processen",
        description:
          "AI en koppelingen voor offertes, klantvragen en administratie: minder overtypen, meer tijd voor klanten.",
      },
    ],
  },
  en: {
    slogan: "Get found in Google and ChatGPT. Grow without the waste.",
    orgDescription:
      "AskBodhi is an SEO and GEO growth partner for Dutch SMEs. We make sure a company gets found in Google and in AI assistants such as ChatGPT. Once that foundation stands, we build an AI colleague the company owns, and custom work that takes manual tasks out of its processes.",
    serviceName: "Growth partnership: findability first",
    services: [
      {
        name: "Get found in Google and AI",
        description:
          "SEO and GEO: technical work, pages and authority for better Google rankings, and being named in ChatGPT, Perplexity and Google AI Overviews. Plus conversion, and advice on when ads pay for themselves.",
      },
      {
        name: "Your own AI colleague",
        description:
          "An AI agent AskBodhi builds and trains for the company (technology: the Bodhi Engine). It drafts content and checks every week whether Google and ChatGPT name the company or a competitor. Nothing goes live without approval, and the client owns it.",
      },
      {
        name: "Custom work for your processes",
        description:
          "AI and integrations for quotes, customer questions and admin: less retyping, more time for customers.",
      },
    ],
  },
};

export function SiteJsonLd({ locale }: { locale: string }) {
  const c = locale === "nl" ? copy.nl : copy.en;
  const inLanguage = locale === "nl" ? "nl-NL" : "en";

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": ORG_ID,
        name: COMPANY.brand,
        alternateName: "AskBodhi.ai",
        legalName: COMPANY.legalName,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo.png`,
          width: 512,
          height: 512,
        },
        image: `${SITE_URL}/og-${locale === "nl" ? "nl" : "en"}.png`,
        slogan: c.slogan,
        description: c.orgDescription,
        email: COMPANY.email,
        vatID: COMPANY.vat,
        identifier: {
          "@type": "PropertyValue",
          propertyID: "KvK",
          value: COMPANY.kvk,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: COMPANY.street,
          postalCode: COMPANY.postalCode,
          addressLocality: COMPANY.city,
          addressCountry: COMPANY.country,
        },
        areaServed: { "@type": "Country", name: "Netherlands" },
        knowsLanguage: ["nl", "en"],
        priceRange: "€€€",
        knowsAbout: [
          "Search Engine Optimization",
          "Generative Engine Optimization",
          "AI search visibility",
          "AI agents for SMEs",
          "Process automation with AI",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          email: COMPANY.email,
          contactType: "sales",
          availableLanguage: ["Dutch", "English"],
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: c.serviceName,
          itemListElement: c.services.map((s) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: s.name,
              description: s.description,
              provider: { "@id": ORG_ID },
              areaServed: { "@type": "Country", name: "Netherlands" },
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": SITE_ID,
        url: SITE_URL,
        name: "AskBodhi",
        inLanguage,
        publisher: { "@id": ORG_ID },
      },
    ],
  };

  return <Script data={graph} />;
}

export function WebPageJsonLd({
  locale,
  url,
  name,
  description,
}: {
  locale: string;
  url: string;
  name: string;
  description: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: locale === "nl" ? "nl-NL" : "en",
    isPartOf: { "@id": SITE_ID },
    about: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
  return <Script data={data} />;
}

export function FaqJsonLd({ items }: { items: Array<{ q: string; a: string }> }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return <Script data={data} />;
}
