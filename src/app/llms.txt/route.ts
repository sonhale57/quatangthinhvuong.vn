import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAllSiteSettings } from "@/lib/settings";
import { getBaseUrl } from "@/lib/seo-geo";
import { formatVnd } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = getBaseUrl();
  const settings = await getAllSiteSettings();

  let products: { slug: string; nameVi: string; price: unknown; answerCapsuleVi: string | null; designDescVi: string }[] = [];
  let services: { slug: string; titleVi: string; summaryVi: string }[] = [];
  let posts: { slug: string; titleVi: string; answerCapsuleVi: string | null; excerptVi: string }[] = [];
  let pages: { slug: string; titleVi: string; answerCapsuleVi: string | null }[] = [];

  try {
    [products, services, posts, pages] = await Promise.all([
      prisma.product.findMany({
        where: { status: "PUBLISHED", includeInLlms: true, noIndex: false },
        orderBy: { sortOrder: "asc" },
        select: { slug: true, nameVi: true, price: true, answerCapsuleVi: true, designDescVi: true },
      }),
      prisma.service.findMany({
        where: { status: "PUBLISHED", includeInLlms: true, noIndex: false },
        orderBy: { sortOrder: "asc" },
        select: { slug: true, titleVi: true, summaryVi: true },
      }),
      prisma.post.findMany({
        where: { status: "PUBLISHED", includeInLlms: true, noIndex: false },
        orderBy: { publishedAt: "desc" },
        take: 20,
        select: { slug: true, titleVi: true, answerCapsuleVi: true, excerptVi: true },
      }),
      prisma.page.findMany({
        where: { status: "PUBLISHED", includeInLlms: true, noIndex: false },
        select: { slug: true, titleVi: true, answerCapsuleVi: true },
      }),
    ]);
  } catch {
    // Graceful fallback when DB is unreachable
  }

  const lines: string[] = [
    `# ${settings.identity.siteNameVi} (${settings.identity.siteNameEn})`,
    `> ${settings.seoGeo.llmsSummary || settings.seoGeo.defaultDescVi}`,
    "",
    `Website: ${baseUrl}`,
    `Contact Hotline: ${settings.contact.hotline || "N/A"} | Email: ${settings.contact.email || "N/A"}`,
    `Full Context: ${baseUrl}/llms-full.txt`,
    "",
    "## Corporate Gift Collections (Products)",
    ...products.map(
      (p) =>
        `- [${p.nameVi} — ${formatVnd(String(p.price))}](${baseUrl}/san-pham/${p.slug}): ${p.answerCapsuleVi || p.designDescVi}`
    ),
    "",
    "## B2B Corporate Services",
    ...services.map(
      (s) => `- [${s.titleVi}](${baseUrl}/dich-vu/${s.slug}): ${s.summaryVi}`
    ),
    "",
    "## Featured Guides & News",
    ...posts.map(
      (post) =>
        `- [${post.titleVi}](${baseUrl}/tin-tuc/${post.slug}): ${post.answerCapsuleVi || post.excerptVi}`
    ),
    "",
    "## Key Pages",
    ...pages.map(
      (pg) => `- [${pg.titleVi}](${baseUrl}/trang/${pg.slug})${pg.answerCapsuleVi ? `: ${pg.answerCapsuleVi}` : ""}`
    ),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
