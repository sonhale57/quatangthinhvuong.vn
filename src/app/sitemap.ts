import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getBaseUrl } from "@/lib/seo-geo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const entries: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
  ];

  try {
    const [products, posts, pages, services] = await Promise.all([
      prisma.product.findMany({
        where: { status: "PUBLISHED", noIndex: false },
        select: { slug: true, updatedAt: true },
      }),
      prisma.post.findMany({
        where: { status: "PUBLISHED", noIndex: false },
        select: { slug: true, updatedAt: true },
      }),
      prisma.page.findMany({
        where: { status: "PUBLISHED", noIndex: false },
        select: { slug: true, updatedAt: true },
      }),
      prisma.service.findMany({
        where: { status: "PUBLISHED", noIndex: false },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    for (const p of products) {
      entries.push({
        url: `${baseUrl}/san-pham/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }
    for (const post of posts) {
      entries.push({
        url: `${baseUrl}/tin-tuc/${post.slug}`,
        lastModified: post.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
    for (const srv of services) {
      entries.push({
        url: `${baseUrl}/dich-vu/${srv.slug}`,
        lastModified: srv.updatedAt,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
    for (const pg of pages) {
      entries.push({
        url: `${baseUrl}/trang/${pg.slug}`,
        lastModified: pg.updatedAt,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch {
    // Graceful fallback if DB is not reachable during build
  }

  return entries;
}
