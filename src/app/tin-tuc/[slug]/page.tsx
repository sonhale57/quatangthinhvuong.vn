import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAllSiteSettings } from "@/lib/settings";
import { buildArticleJsonLd, getBaseUrl } from "@/lib/seo-geo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({ where: { slug } }).catch(() => null);
  if (!post) return { title: "Không tìm thấy bài viết" };
  const baseUrl = getBaseUrl();

  return {
    title: post.seoTitleVi || post.titleVi,
    description: post.seoDescVi || post.excerptVi,
    alternates: { canonical: post.canonicalUrl || `${baseUrl}/tin-tuc/${post.slug}` },
    robots: post.noIndex ? { index: false, follow: true } : undefined,
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    prisma.post.findUnique({ where: { slug } }).catch(() => null),
    getAllSiteSettings(),
  ]);

  if (!post || post.status !== "PUBLISHED") notFound();

  const jsonLd = buildArticleJsonLd(settings, post, "vi");

  return (
    <div className="min-h-screen bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link href="/#tin-tuc" className="text-xs font-extrabold text-vermilion hover:underline">
          ← Quay lại Tin tức nổi bật
        </Link>

        <header className="space-y-3">
          <div className="text-xs font-bold text-antiqueGold uppercase tracking-wider">
            {post.readTimeMinutes} phút đọc
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-ink leading-tight">
            {post.titleVi}
          </h1>
          <p className="text-base text-inkMuted leading-relaxed">{post.excerptVi}</p>
        </header>

        {post.answerCapsuleVi && (
          <div className="p-5 rounded-[8px] bg-white border border-antiqueGold/40 text-sm text-ink leading-relaxed shadow-xs">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-antiqueGold mb-1">
              Tóm tắt trọng tâm
            </div>
            {post.answerCapsuleVi}
          </div>
        )}

        <div className="bg-white p-6 sm:p-8 rounded-[8px] border border-borderWarm space-y-4 text-sm sm:text-base text-inkMuted leading-relaxed whitespace-pre-line">
          {post.contentVi}
        </div>
      </article>
    </div>
  );
}
