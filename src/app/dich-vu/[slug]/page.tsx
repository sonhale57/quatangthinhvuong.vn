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
  const srv = await prisma.service.findUnique({ where: { slug } }).catch(() => null);
  if (!srv) return { title: "Không tìm thấy dịch vụ" };
  return {
    title: srv.seoTitleVi || srv.titleVi,
    description: srv.seoDescVi || srv.summaryVi,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const srv = await prisma.service.findUnique({ where: { slug } }).catch(() => null);
  if (!srv || srv.status !== "PUBLISHED") notFound();

  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link href="/#ve-chung-toi" className="text-xs font-extrabold text-vermilion hover:underline">
          ← Quay lại Dịch vụ Doanh nghiệp
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">{srv.titleVi}</h1>
        <p className="text-base text-inkMuted">{srv.summaryVi}</p>
        <div className="bg-white p-6 sm:p-8 rounded-[8px] border border-borderWarm text-sm sm:text-base text-inkMuted leading-relaxed whitespace-pre-line">
          {srv.contentVi}
        </div>
        <Link
          href="/#tu-van-doanh-nghiep"
          className="inline-flex items-center px-5 py-2.5 rounded-[8px] bg-vermilion text-white text-sm font-extrabold"
        >
          Liên hệ tư vấn dịch vụ này
        </Link>
      </div>
    </div>
  );
}
