import { prisma } from "./prisma";

export interface SiteIdentityConfig {
  monogram: string;
  siteNameVi: string;
  siteNameEn: string;
  taglineVi: string;
  taglineEn: string;
  logoUrl: string;
  faviconUrl: string;
  defaultTheme: "style-1" | "style-2" | "style-3";
}

export interface ContactConfig {
  hotline: string;
  email: string;
  addressVi: string;
  addressEn: string;
  workingHoursVi: string;
  workingHoursEn: string;
  sameAs: string[];
}

export interface NavLinkItem {
  labelVi: string;
  labelEn: string;
  href: string;
}

export interface HeaderConfig {
  ctaLabelVi: string;
  ctaLabelEn: string;
  ctaHref: string;
  navLinks: NavLinkItem[];
}

export interface FooterConfig {
  descriptionVi: string;
  descriptionEn: string;
  specNoteVi: string;
  specNoteEn: string;
  copyrightVi: string;
  copyrightEn: string;
  creditText: string;
  showThemeSwitcher: boolean;
}

export interface SeoGeoConfig {
  defaultTitleVi: string;
  defaultTitleEn: string;
  defaultDescVi: string;
  defaultDescEn: string;
  llmsSummary: string;
  allowAiCrawlers: {
    GPTBot: boolean;
    PerplexityBot: boolean;
    ClaudeBot: boolean;
    OAISearchBot: boolean;
  };
}

export interface AllSiteSettings {
  identity: SiteIdentityConfig;
  contact: ContactConfig;
  header: HeaderConfig;
  footer: FooterConfig;
  seoGeo: SeoGeoConfig;
}

export const EMPTY_FALLBACK_SETTINGS: AllSiteSettings = {
  identity: {
    monogram: "TV",
    siteNameVi: "QUÀ TẶNG THỊNH VƯỢNG",
    siteNameEn: "THINH VUONG GIFTS",
    taglineVi: "SET Quà tặng cho Doanh nghiệp",
    taglineEn: "Corporate Gift Sets",
    logoUrl: "",
    faviconUrl: "",
    defaultTheme: "style-1",
  },
  contact: {
    hotline: "",
    email: "",
    addressVi: "",
    addressEn: "",
    workingHoursVi: "",
    workingHoursEn: "",
    sameAs: [],
  },
  header: {
    ctaLabelVi: "Tư vấn ngay",
    ctaLabelEn: "Get Quote",
    ctaHref: "#tu-van-doanh-nghiep",
    navLinks: [],
  },
  footer: {
    descriptionVi: "",
    descriptionEn: "",
    specNoteVi: "",
    specNoteEn: "",
    copyrightVi: "",
    copyrightEn: "",
    creditText: "",
    showThemeSwitcher: true,
  },
  seoGeo: {
    defaultTitleVi: "Quà tặng Thịnh Vượng",
    defaultTitleEn: "Thinh Vuong Gifts",
    defaultDescVi: "",
    defaultDescEn: "",
    llmsSummary: "",
    allowAiCrawlers: {
      GPTBot: true,
      PerplexityBot: true,
      ClaudeBot: true,
      OAISearchBot: true,
    },
  },
};

export async function getAllSiteSettings(): Promise<AllSiteSettings> {
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = new Map(rows.map((r) => [r.key, r.valueJson as Record<string, unknown>]));

    return {
      identity: {
        ...EMPTY_FALLBACK_SETTINGS.identity,
        ...(map.get("site_identity") as Partial<SiteIdentityConfig>),
      },
      contact: {
        ...EMPTY_FALLBACK_SETTINGS.contact,
        ...(map.get("contact_info") as Partial<ContactConfig>),
      },
      header: {
        ...EMPTY_FALLBACK_SETTINGS.header,
        ...(map.get("header_config") as Partial<HeaderConfig>),
      },
      footer: {
        ...EMPTY_FALLBACK_SETTINGS.footer,
        ...(map.get("footer_config") as Partial<FooterConfig>),
      },
      seoGeo: {
        ...EMPTY_FALLBACK_SETTINGS.seoGeo,
        ...(map.get("seo_geo_config") as Partial<SeoGeoConfig>),
      },
    };
  } catch {
    return EMPTY_FALLBACK_SETTINGS;
  }
}
