import type { AllSiteSettings } from "./settings";

export function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://quatangthinhvuong.vn").replace(/\/$/, "");
}

export function buildOrganizationGraph(settings: AllSiteSettings) {
  const baseUrl = getBaseUrl();
  return [
    {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: settings.identity.siteNameVi,
      alternateName: settings.identity.siteNameEn,
      url: baseUrl,
      logo: settings.identity.logoUrl || undefined,
      email: settings.contact.email || undefined,
      telephone: settings.contact.hotline || undefined,
      sameAs: settings.contact.sameAs?.filter(Boolean) || [],
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      url: baseUrl,
      name: settings.identity.siteNameVi,
      publisher: { "@id": `${baseUrl}/#organization` },
      inLanguage: ["vi-VN", "en-US"],
    },
  ];
}

export function buildProductJsonLd(
  settings: AllSiteSettings,
  product: {
    slug: string;
    nameVi: string;
    nameEn: string;
    comboCode: string;
    price: number | string;
    designDescVi: string;
    designDescEn: string;
    imageUrl?: string | null;
  },
  lang: "vi" | "en"
) {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/san-pham/${product.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...buildOrganizationGraph(settings),
      {
        "@type": "Product",
        "@id": `${url}/#product`,
        name: lang === "en" ? product.nameEn : product.nameVi,
        sku: product.comboCode,
        description: lang === "en" ? product.designDescEn : product.designDescVi,
        image: product.imageUrl || undefined,
        brand: { "@id": `${baseUrl}/#organization` },
        offers: {
          "@type": "Offer",
          url,
          priceCurrency: "VND",
          price: Number(product.price),
          availability: "https://schema.org/InStock",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: lang === "en" ? "Home" : "Trang chủ", item: baseUrl },
          { "@type": "ListItem", position: 2, name: lang === "en" ? product.nameEn : product.nameVi, item: url },
        ],
      },
    ],
  };
}

export function buildArticleJsonLd(
  settings: AllSiteSettings,
  post: {
    slug: string;
    titleVi: string;
    titleEn: string;
    excerptVi: string;
    excerptEn: string;
    coverImage?: string | null;
    publishedAt?: Date | string | null;
    updatedAt: Date | string;
  },
  lang: "vi" | "en"
) {
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/tin-tuc/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...buildOrganizationGraph(settings),
      {
        "@type": "Article",
        "@id": `${url}/#article`,
        headline: lang === "en" ? post.titleEn : post.titleVi,
        description: lang === "en" ? post.excerptEn : post.excerptVi,
        image: post.coverImage || undefined,
        datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
        dateModified: new Date(post.updatedAt).toISOString(),
        publisher: { "@id": `${baseUrl}/#organization` },
        mainEntityOfPage: url,
      },
    ],
  };
}

export function buildFaqJsonLd(
  faqs: { questionVi: string; questionEn: string; answerVi: string; answerEn: string }[],
  lang: "vi" | "en"
) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: lang === "en" ? f.questionEn : f.questionVi,
      acceptedAnswer: {
        "@type": "Answer",
        text: lang === "en" ? f.answerEn : f.answerVi,
      },
    })),
  };
}
