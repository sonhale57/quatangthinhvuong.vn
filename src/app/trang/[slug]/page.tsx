import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await prisma.page.findUnique({ where: { slug } }).catch(() => null);
  if (!page) return { title: "Không tìm thấy trang" };
  return {
    title: page.seoTitleVi || page.titleVi,
    description: page.seoDescVi || page.answerCapsuleVi || undefined,
  };
}

export default async function CmsPageDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await prisma.page.findUnique({ where: { slug } }).catch(() => null);
  if (!page || page.status !== "PUBLISHED") notFound();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link href="/" className="text-xs font-extrabold text-vermilion hover:underline">
          ← Quay lại Trang chủ
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">{page.titleVi}</h1>
        <div className="bg-white p-6 sm:p-8 rounded-[8px] border border-borderWarm text-sm sm:text-base text-inkMuted leading-relaxed whitespace-pre-line">
          {page.contentVi}
        </div>
      </div>
    </div>
  );
}
