import type { MetadataRoute } from "next";
import { getAllSiteSettings } from "@/lib/settings";
import { getBaseUrl } from "@/lib/seo-geo";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const baseUrl = getBaseUrl();
  const settings = await getAllSiteSettings();
  const ai = settings.seoGeo.allowAiCrawlers;

  const rules: MetadataRoute.Robots["rules"] = [
    {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/"],
    },
    {
      userAgent: "GPTBot",
      allow: ai.GPTBot ? "/" : undefined,
      disallow: ai.GPTBot ? ["/admin/", "/api/"] : "/",
    },
    {
      userAgent: "PerplexityBot",
      allow: ai.PerplexityBot ? "/" : undefined,
      disallow: ai.PerplexityBot ? ["/admin/", "/api/"] : "/",
    },
    {
      userAgent: "ClaudeBot",
      allow: ai.ClaudeBot ? "/" : undefined,
      disallow: ai.ClaudeBot ? ["/admin/", "/api/"] : "/",
    },
    {
      userAgent: "OAI-SearchBot",
      allow: ai.OAISearchBot ? "/" : undefined,
      disallow: ai.OAISearchBot ? ["/admin/", "/api/"] : "/",
    },
  ];

  return {
    rules,
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
