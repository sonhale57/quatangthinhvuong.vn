import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAllSiteSettings } from "@/lib/settings";
import { getBaseUrl } from "@/lib/seo-geo";
import { formatVnd } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = getBaseUrl();
  const settings = await getAllSiteSettings();

  const sections: string[] = [
    `# ${settings.identity.siteNameVi} — Complete GEO Knowledge Index`,
    `> ${settings.seoGeo.llmsSummary || settings.seoGeo.defaultDescVi}`,
    "",
    `Canonical URL: ${baseUrl}`,
    `Hotline: ${settings.contact.hotline} | Email: ${settings.contact.email}`,
    "",
  ];

  try {
    const [products, faqs, posts] = await Promise.all([
      prisma.product.findMany({
        where: { status: "PUBLISHED", includeInLlms: true, noIndex: false },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.faq.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.post.findMany({
        where: { status: "PUBLISHED", includeInLlms: true, noIndex: false },
        orderBy: { publishedAt: "desc" },
        take: 15,
      }),
    ]);

    sections.push("## Detailed Product Catalog");
    for (const p of products) {
      const items = Array.isArray(p.itemsVi) ? (p.itemsVi as string[]) : [];
      sections.push(`### ${p.nameVi} (${p.comboCode}) — ${formatVnd(String(p.price))}`);
      sections.push(`URL: ${baseUrl}/san-pham/${p.slug}`);
      sections.push(p.answerCapsuleVi || p.designDescVi);
      if (items.length) {
        sections.push("Items included:");
        items.forEach((it) => sections.push(`- ${it}`));
      }
      sections.push("");
    }

    sections.push("## Frequently Asked Questions (FAQ)");
    for (const f of faqs) {
      sections.push(`### ${f.questionVi}`);
      sections.push(f.answerVi);
      sections.push("");
    }

    sections.push("## Articles & Guides");
    for (const post of posts) {
      sections.push(`### ${post.titleVi}`);
      sections.push(`URL: ${baseUrl}/tin-tuc/${post.slug}`);
      sections.push(post.answerCapsuleVi || post.excerptVi);
      sections.push("");
    }
  } catch {
    // Graceful fallback
  }

  return new NextResponse(sections.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
