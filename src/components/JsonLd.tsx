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
    slogan: "Meer klanten en minder handwerk, met AI die voor uw bedrijf is gebouwd.",
    orgDescription:
      "AskBodhi helpt het Nederlandse mkb groeien met drie dingen: gevonden worden in Google en AI-assistenten zoals ChatGPT (SEO en GEO), een eigen AI-collega die het bedrijf zelf bezit, en maatwerk: software van begin tot eind, van interne tool tot SaaS-product. Meestal begint het bij vindbaarheid; een AI-collega of maatwerk kan ook los.",
    serviceName: "Vindbaarheid, AI-collega en maatwerk",
    services: [
      {
        name: "Gevonden worden in Google en AI",
        description:
          "SEO en GEO: techniek, pagina's en autoriteit voor betere posities in Google, en genoemd worden in ChatGPT, Perplexity en Google AI Overviews. Plus conversie en advies over wanneer advertenties zich terugverdienen.",
      },
      {
        name: "AI-collega",
        description:
          "Een AI-agent die AskBodhi bouwt en traint op de gegevens van het bedrijf (techniek: de Bodhi Engine). Controleert elke dag of aanvragen aankomen, beantwoordt vragen over de eigen cijfers met de bron erbij, maakt websitewijzigingen klaar ter goedkeuring, houdt concurrenten in beeld en meet elke week of Google en ChatGPT het bedrijf noemen. Niets gaat live zonder akkoord; de klant bezit het."
      },
      {
        name: "Maatwerk: software op maat",
        description:
          "Software van begin tot eind: SaaS-producten, webapps en klantportalen, interne systemen, koppelingen en AI-agents. Gebouwde voorbeelden: een goedkeuringsstap in de website van een adviseur en leadmeting voor een uitgeversgroep. Vaste prijs na een gesprek; na betaling eigendom van de klant. Kan los, zonder SEO-traject."
      },
    ],
  },
  en: {
    slogan: "More customers and less manual work, with AI built for your business.",
    orgDescription:
      "AskBodhi helps Dutch SMEs grow with three things: getting found in Google and AI assistants such as ChatGPT (SEO and GEO), an AI colleague the company owns, and custom work: software built end to end, from internal tools to SaaS products. It usually starts with findability; an AI colleague or custom work can also start on its own.",
    serviceName: "Findability, AI colleague and custom work",
    services: [
      {
        name: "Get found in Google and AI",
        description:
          "SEO and GEO: technical work, pages and authority for better Google rankings, and being named in ChatGPT, Perplexity and Google AI Overviews. Plus conversion, and advice on when ads pay for themselves.",
      },
      {
        name: "AI colleague",
        description:
          "An AI agent AskBodhi builds and trains on the company's data (technology: the Bodhi Engine). It checks every day that enquiries arrive, answers questions about the company's own numbers with the source, prepares website changes for approval, keeps competitors in view and measures every week whether Google and ChatGPT name the company. Nothing goes live without approval; the client owns it."
      },
      {
        name: "Custom work: custom software",
        description:
          "Software built end to end: SaaS products, web apps and client portals, internal systems, integrations and AI agents. Built examples: an approval step in an adviser's website and lead tracking for a publishing group. Fixed price after a conversation; owned by the client once paid. Can start on its own, without an SEO project."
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
