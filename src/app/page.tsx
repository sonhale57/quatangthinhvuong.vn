import { prisma } from "@/lib/prisma";
import { getAllSiteSettings } from "@/lib/settings";
import { buildFaqJsonLd, buildOrganizationGraph } from "@/lib/seo-geo";
import { StorefrontClient } from "@/components/storefront/storefront-client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const settings = await getAllSiteSettings();

  let products: Awaited<ReturnType<typeof prisma.product.findMany>> = [];
  let categories: Awaited<ReturnType<typeof prisma.category.findMany>> = [];
  let posts: Awaited<ReturnType<typeof prisma.post.findMany>> = [];
  let services: Awaited<ReturnType<typeof prisma.service.findMany>> = [];
  let faqs: Awaited<ReturnType<typeof prisma.faq.findMany>> = [];
  let testimonials: Awaited<ReturnType<typeof prisma.testimonial.findMany>> = [];
  let partners: Awaited<ReturnType<typeof prisma.partnerLogo.findMany>> = [];

  try {
    [products, categories, posts, services, faqs, testimonials, partners] = await Promise.all([
      prisma.product.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.category.findMany({
        where: { type: "PRODUCT", isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.post.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 6,
      }),
      prisma.service.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.faq.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.testimonial.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.partnerLogo.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);
  } catch {
    // Graceful empty fallback if DB is not connected yet
  }

  const catMap = new Map(categories.map((c) => [c.id, c]));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      ...buildOrganizationGraph(settings),
      ...(faqs.length > 0 ? [buildFaqJsonLd(faqs, "vi")] : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <StorefrontClient
        settings={settings}
        products={products.map((p) => {
          const cat = p.categoryId ? catMap.get(p.categoryId) : undefined;
          return {
            id: p.id,
            slug: p.slug,
            comboCode: p.comboCode,
            nameVi: p.nameVi,
            nameEn: p.nameEn,
            shortNameVi: p.shortNameVi,
            shortNameEn: p.shortNameEn,
            price: Number(p.price),
            jarSpecVi: p.jarSpecVi,
            jarSpecEn: p.jarSpecEn,
            designDescVi: p.designDescVi,
            designDescEn: p.designDescEn,
            itemsVi: Array.isArray(p.itemsVi) ? (p.itemsVi as string[]) : [],
            itemsEn: Array.isArray(p.itemsEn) ? (p.itemsEn as string[]) : [],
            heroBg: p.heroBg,
            accentColor: p.accentColor,
            themeKey: p.themeKey,
            imageUrl: p.imageUrl,
            categorySlug: cat?.slug ?? null,
            categoryNameVi: cat?.nameVi ?? null,
            categoryNameEn: cat?.nameEn ?? null,
          };
        })}
        categories={categories.map((c) => ({
          id: c.id,
          slug: c.slug,
          nameVi: c.nameVi,
          nameEn: c.nameEn,
        }))}
        posts={posts.map((post) => ({
          id: post.id,
          slug: post.slug,
          titleVi: post.titleVi,
          titleEn: post.titleEn,
          excerptVi: post.excerptVi,
          excerptEn: post.excerptEn,
          coverTheme: post.coverTheme,
          readTimeMinutes: post.readTimeMinutes,
          publishedAt: post.publishedAt ? post.publishedAt.toISOString() : null,
          categoryNameVi: null,
          categoryNameEn: null,
        }))}
        services={services.map((s) => ({
          id: s.id,
          slug: s.slug,
          titleVi: s.titleVi,
          titleEn: s.titleEn,
          summaryVi: s.summaryVi,
          summaryEn: s.summaryEn,
        }))}
        faqs={faqs.map((f) => ({
          id: f.id,
          questionVi: f.questionVi,
          questionEn: f.questionEn,
          answerVi: f.answerVi,
          answerEn: f.answerEn,
        }))}
        testimonials={testimonials.map((rev) => ({
          id: rev.id,
          customerName: rev.customerName,
          roleVi: rev.roleVi,
          roleEn: rev.roleEn,
          avatarInitials: rev.avatarInitials,
          avatarBg: rev.avatarBg,
          rating: rev.rating,
          orderTagVi: rev.orderTagVi,
          orderTagEn: rev.orderTagEn,
          quoteVi: rev.quoteVi,
          quoteEn: rev.quoteEn,
        }))}
        partners={partners.map((pt) => ({
          id: pt.id,
          name: pt.name,
          subTitle: pt.subTitle,
          industryVi: pt.industryVi,
          industryEn: pt.industryEn,
        }))}
      />
    </>
  );
}
