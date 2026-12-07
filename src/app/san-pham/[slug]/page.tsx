import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAllSiteSettings } from "@/lib/settings";
import { buildProductJsonLd, getBaseUrl } from "@/lib/seo-geo";
import { GiftBoxSvg } from "@/components/storefront/gift-box-svg";
import { formatVnd } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } }).catch(() => null);
  if (!product) return { title: "Không tìm thấy sản phẩm" };
  const baseUrl = getBaseUrl();

  return {
    title: product.seoTitleVi || product.nameVi,
    description: product.seoDescVi || product.designDescVi,
    alternates: { canonical: product.canonicalUrl || `${baseUrl}/san-pham/${product.slug}` },
    robots: product.noIndex ? { index: false, follow: true } : undefined,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    prisma.product.findUnique({ where: { slug } }).catch(() => null),
    getAllSiteSettings(),
  ]);

  if (!product || product.status !== "PUBLISHED") notFound();

  const itemsVi = Array.isArray(product.itemsVi) ? (product.itemsVi as string[]) : [];
  const jsonLd = buildProductJsonLd(settings, { ...product, price: Number(product.price) }, "vi");

  return (
    <div className="min-h-screen bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <Link href="/" className="text-xs font-extrabold text-vermilion hover:underline">
          ← Quay lại Bộ sưu tập {settings.identity.siteNameVi}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white p-6 sm:p-8 rounded-[8px] border border-borderWarm shadow-xs">
          <div className="lg:col-span-6 aspect-[16/10] rounded-[8px] overflow-hidden border border-borderWarm">
            <GiftBoxSvg
              id={`detail-${product.id}`}
              themeKey={product.themeKey}
              comboCode={product.comboCode}
              collectionName={product.shortNameVi}
              price={Number(product.price)}
              jarSpec={product.jarSpecVi}
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block px-3 py-1 rounded-[8px] bg-vermilion/10 text-vermilion text-xs font-extrabold uppercase">
              {product.comboCode}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">{product.nameVi}</h1>
            <div className="text-2xl font-extrabold text-vermilion">
              {formatVnd(Number(product.price))}
            </div>

            {product.answerCapsuleVi && (
              <div className="p-4 rounded-[8px] bg-paper border border-borderWarm text-xs sm:text-sm text-ink leading-relaxed">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-antiqueGold mb-1">
                  Tóm tắt nhanh (GEO Answer Capsule)
                </div>
                {product.answerCapsuleVi}
              </div>
            )}

            <p className="text-sm text-inkMuted leading-relaxed">{product.designDescVi}</p>

            <div>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-inkMuted mb-2">
                Thành phần bên trong ({itemsVi.length} món)
              </h2>
              <ul className="space-y-1.5">
                {itemsVi.map((it, idx) => (
                  <li key={idx} className="text-sm font-semibold text-ink flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-antiqueGold" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <Link
                href="/#tu-van-doanh-nghiep"
                className="inline-flex items-center px-5 py-2.5 rounded-[8px] bg-vermilion hover:bg-vermilionDark text-white text-sm font-extrabold transition-colors"
              >
                Nhận báo giá B2B cho mẫu này
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
