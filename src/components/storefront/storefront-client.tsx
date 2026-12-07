"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Languages,
  MessageSquare,
  Palette,
  Search,
  X,
} from "lucide-react";
import type { AllSiteSettings } from "@/lib/settings";
import { useLanguage } from "@/components/language-provider";
import { GiftBoxSvg } from "./gift-box-svg";
import { formatVnd } from "@/lib/utils";
import { toastConfirm } from "@/lib/toast-confirm";

export interface StorefrontProduct {
  id: number;
  slug: string;
  comboCode: string;
  nameVi: string;
  nameEn: string;
  shortNameVi: string;
  shortNameEn: string;
  price: number;
  jarSpecVi: string;
  jarSpecEn: string;
  designDescVi: string;
  designDescEn: string;
  itemsVi: string[];
  itemsEn: string[];
  heroBg: string;
  accentColor: string;
  themeKey: string;
  imageUrl: string | null;
  categorySlug: string | null;
  categoryNameVi: string | null;
  categoryNameEn: string | null;
}

export interface StorefrontCategory {
  id: number;
  slug: string;
  nameVi: string;
  nameEn: string;
}

export interface StorefrontPost {
  id: number;
  slug: string;
  titleVi: string;
  titleEn: string;
  excerptVi: string;
  excerptEn: string;
  coverTheme: string;
  readTimeMinutes: number;
  publishedAt: string | null;
  categoryNameVi: string | null;
  categoryNameEn: string | null;
}

export interface StorefrontService {
  id: number;
  slug: string;
  titleVi: string;
  titleEn: string;
  summaryVi: string;
  summaryEn: string;
}

export interface StorefrontFaq {
  id: number;
  questionVi: string;
  questionEn: string;
  answerVi: string;
  answerEn: string;
}

export interface StorefrontTestimonial {
  id: number;
  customerName: string;
  roleVi: string;
  roleEn: string;
  avatarInitials: string;
  avatarBg: string;
  rating: number;
  orderTagVi: string;
  orderTagEn: string;
  quoteVi: string;
  quoteEn: string;
}

export interface StorefrontPartner {
  id: number;
  name: string;
  subTitle: string;
  industryVi: string;
  industryEn: string;
}

interface StorefrontClientProps {
  settings: AllSiteSettings;
  products: StorefrontProduct[];
  categories: StorefrontCategory[];
  posts: StorefrontPost[];
  services: StorefrontService[];
  faqs: StorefrontFaq[];
  testimonials: StorefrontTestimonial[];
  partners: StorefrontPartner[];
}

const THEME_LABELS = {
  "style-1": { vi: "Style 1 — Di Sản Trống Đồng & Mây Ngũ Sắc", en: "Style 1 — Dong Son Heritage" },
  "style-2": { vi: "Style 2 — Xuân Đào Mai & Chim Én", en: "Style 2 — Vietnamese Spring" },
  "style-3": { vi: "Style 3 — Hoàng Gia Cát Tường (Dark Navy & Gold)", en: "Style 3 — Royal Dark Luxury" },
};

export function StorefrontClient({
  settings,
  products,
  categories,
  posts,
  services,
  faqs,
  testimonials,
  partners,
}: StorefrontClientProps) {
  const { lang, setLang, t } = useLanguage();

  // 3-Style Theme Switcher (ONLY applies to #themedSections, NEVER #heroSection)
  const [siteTheme, setSiteTheme] = useState<"style-1" | "style-2" | "style-3">(
    settings.identity.defaultTheme || "style-1"
  );

  useEffect(() => {
    const saved = localStorage.getItem("quatang_site_theme");
    if (saved === "style-1" || saved === "style-2" || saved === "style-3") {
      setSiteTheme(saved);
    }
  }, []);

  const changeTheme = (next: "style-1" | "style-2" | "style-3") => {
    setSiteTheme(next);
    try {
      localStorage.setItem("quatang_site_theme", next);
    } catch {}
    toast.success(lang === "en" ? THEME_LABELS[next].en : THEME_LABELS[next].vi);
  };

  // Hero Slider
  const [heroIdx, setHeroIdx] = useState(0);
  const activeHero = products[heroIdx] || products[0] || null;

  // Catalog Filter & Search
  const [selectedCat, setSelectedCat] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [detailProduct, setDetailProduct] = useState<StorefrontProduct | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCat !== "all" && p.categorySlug !== selectedCat) return false;
      if (!q) return true;
      const hay = [
        p.nameVi,
        p.nameEn,
        p.comboCode,
        p.designDescVi,
        p.jarSpecVi,
        ...p.itemsVi,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [products, selectedCat, searchQuery]);

  // Testimonials Carousel
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const slideTestimonials = (step: number) => {
    if (testimonials.length <= 1) return;
    setTestimonialIdx((prev) => {
      const max = Math.max(0, testimonials.length - 3);
      const next = prev + step;
      if (next > max) return 0;
      if (next < 0) return max;
      return next;
    });
  };

  // FAQ Accordion
  const [openFaqId, setOpenFaqId] = useState<number | null>(faqs[0]?.id ?? null);

  // B2B Consultation Form
  const [consultForm, setConsultForm] = useState({
    contactName: "",
    contactPhone: "",
    companyName: "",
    quantityRange: "50 - 200 hộp",
    collectionRef: "Tư vấn phối hợp nhiều mẫu theo ngân sách",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleConsultSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toastConfirm({
      title: lang === "en" ? "Send Consultation Request?" : "Xác nhận gửi yêu cầu tư vấn?",
      description: `${consultForm.contactName} — ${consultForm.contactPhone}`,
      confirmLabel: lang === "en" ? "Send Now" : "Gửi ngay",
      cancelLabel: lang === "en" ? "Cancel" : "Hủy",
      onConfirm: async () => {
        setSubmitting(true);
        try {
          const res = await fetch("/api/public/forms/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...consultForm,
              sourceUrl: window.location.pathname,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            toast.error(data.error || "Không thể gửi yêu cầu.");
            return;
          }
          toast.success(
            lang === "en"
              ? "Thank you! Our B2B specialist will contact you within 2 business hours."
              : "Cảm ơn quý doanh nghiệp! Chuyên viên B2B sẽ liên hệ trong vòng 2 giờ làm việc."
          );
          setConsultForm({
            contactName: "",
            contactPhone: "",
            companyName: "",
            quantityRange: "50 - 200 hộp",
            collectionRef: "Tư vấn phối hợp nhiều mẫu theo ngân sách",
            note: "",
          });
        } catch {
          toast.error("Lỗi kết nối máy chủ.");
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  const siteName = lang === "en" ? settings.identity.siteNameEn : settings.identity.siteNameVi;
  const tagline = lang === "en" ? settings.identity.taglineEn : settings.identity.taglineVi;

  return (
    <div className="min-h-screen">
      {/* ==================== 1. HEADER ==================== */}
      <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-md border-b border-borderWarm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            {settings.identity.logoUrl ? (
              <img
                src={settings.identity.logoUrl}
                alt={siteName}
                className="w-10 h-10 rounded-[8px] object-cover border border-antiqueGold/40"
              />
            ) : (
              <div className="w-10 h-10 rounded-[8px] bg-vermilion flex items-center justify-center text-antiqueGoldLight font-extrabold text-lg tracking-wider border border-antiqueGold/40 group-hover:bg-vermilionDark transition-colors">
                {settings.identity.monogram || "TV"}
              </div>
            )}
            <div>
              <span className="block text-base sm:text-lg font-extrabold tracking-tight text-ink leading-none">
                {siteName}
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.15em] text-antiqueGold mt-0.5">
                {tagline}
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-semibold text-inkMuted">
            {settings.header.navLinks.map((item, idx) => (
              <a
                key={idx}
                href={item.href}
                className="hover:text-vermilion transition-colors whitespace-nowrap"
              >
                {lang === "en" ? item.labelEn : item.labelVi}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === "vi" ? "en" : "vi")}
              className="px-2.5 py-2 rounded-[8px] border border-borderWarm bg-white hover:border-antiqueGold text-xs font-extrabold text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Switch Language (VI / EN)"
            >
              <Languages className="w-3.5 h-3.5 text-antiqueGold" />
              <span>{lang.toUpperCase()}</span>
            </button>

            <a
              href={settings.header.ctaHref || "#tu-van-doanh-nghiep"}
              className="px-4 py-2 rounded-[8px] bg-vermilion hover:bg-vermilionDark text-white text-xs sm:text-sm font-bold tracking-wide transition-colors shadow-xs inline-flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-antiqueGoldLight" />
              <span>{lang === "en" ? settings.header.ctaLabelEn : settings.header.ctaLabelVi}</span>
            </a>
          </div>
        </div>
      </header>

      {/* ==================== 2. HERO SECTION (ISOLATED FROM THEME SWITCHING) ==================== */}
      {activeHero && (
        <section
          id="heroSection"
          style={{ backgroundColor: activeHero.heroBg || "#8B1E24" }}
          className="relative text-paper overflow-hidden border-b border-antiqueGold/30 transition-colors duration-500"
        >
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(#E5C168 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-5 space-y-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[8px] bg-black/25 border border-antiqueGoldLight/40 text-antiqueGoldLight text-xs font-extrabold uppercase tracking-[0.15em]">
                    <span className="w-1.5 h-1.5 rounded-full bg-antiqueGoldLight" />
                    <span>
                      {lang === "en" ? "Set" : "Mẫu"} 0{heroIdx + 1} / 0{products.length}
                    </span>
                  </span>
                  <span className="px-3 py-1 rounded-[8px] bg-white/10 text-white text-xs font-bold tracking-wider uppercase">
                    {activeHero.comboCode}
                  </span>
                </div>

                <div>
                  <p className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.16em] text-antiqueGoldLight">
                    {lang === "en"
                      ? activeHero.categoryNameEn || activeHero.shortNameEn
                      : `Bộ Sưu Tập ${activeHero.categoryNameVi || activeHero.shortNameVi}`}
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.15] text-white mt-1.5">
                    {lang === "en" ? activeHero.nameEn : activeHero.nameVi}
                  </h1>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-2xl sm:text-3xl font-extrabold text-antiqueGoldLight">
                    {formatVnd(activeHero.price)}
                  </span>
                  <span className="text-xs font-semibold text-paper/80 px-2.5 py-1 rounded-[8px] bg-black/20">
                    {lang === "en" ? activeHero.jarSpecEn : activeHero.jarSpecVi}
                  </span>
                </div>

                <p className="text-sm sm:text-base text-paper/85 leading-relaxed">
                  {lang === "en" ? activeHero.designDescEn : activeHero.designDescVi}
                </p>

                <div className="p-4 rounded-[8px] bg-black/20 border border-white/15">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-antiqueGoldLight mb-2">
                    {t("hero.itemsInside")}
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-paper/90 font-semibold">
                    {(lang === "en" ? activeHero.itemsEn : activeHero.itemsVi).map((gift, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-antiqueGoldLight">•</span>
                        <span className="line-clamp-1">{gift}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setDetailProduct(activeHero)}
                    className="px-5 py-3 rounded-[8px] bg-antiqueGoldLight hover:bg-white text-ink font-extrabold text-xs sm:text-sm tracking-wide transition-colors shadow-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>{t("hero.viewDetail")}</span>
                    <Eye className="w-4 h-4" />
                  </button>
                  <a
                    href="#bo-suu-tap"
                    className="px-5 py-3 rounded-[8px] bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-xs sm:text-sm tracking-wide transition-colors"
                  >
                    {t("hero.viewAll")}
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col items-center">
                <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] rounded-[8px] bg-black/15 border border-white/15 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
                  <div className="w-full h-full max-w-lg rounded-[8px] overflow-hidden shadow-2xl border border-white/20">
                    <GiftBoxSvg
                      id={`hero-${activeHero.id}`}
                      themeKey={activeHero.themeKey}
                      comboCode={activeHero.comboCode}
                      collectionName={lang === "en" ? activeHero.shortNameEn : activeHero.shortNameVi}
                      price={activeHero.price}
                      jarSpec={lang === "en" ? activeHero.jarSpecEn : activeHero.jarSpecVi}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setHeroIdx((heroIdx - 1 + products.length) % products.length)}
                    aria-label="Previous"
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-[8px] bg-black/35 hover:bg-black/60 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroIdx((heroIdx + 1) % products.length)}
                    aria-label="Next"
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-[8px] bg-black/35 hover:bg-black/60 text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                <div className="w-full mt-4 grid grid-cols-4 sm:grid-cols-8 gap-2">
                  {products.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setHeroIdx(idx)}
                      className={`relative rounded-[8px] p-1.5 border text-[10px] font-extrabold text-white truncate transition-all cursor-pointer ${
                        idx === heroIdx
                          ? "bg-white/20 border-antiqueGoldLight ring-1 ring-antiqueGoldLight"
                          : "bg-black/25 border-white/15 hover:bg-white/15 opacity-75 hover:opacity-100"
                      }`}
                      style={{ borderBottomColor: p.accentColor, borderBottomWidth: "3px" }}
                      title={lang === "en" ? p.nameEn : p.nameVi}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== THEMED SECTIONS (WITHOUT HERO) ==================== */}
      <div id="themedSections" data-theme={siteTheme}>
        <div className="theme-watermark-layer" aria-hidden="true" />

        {/* 3. FILTER & SEARCH BAR */}
        <section
          id="phan-loai"
          className="bg-white border-b border-borderWarm sticky top-16 sm:top-20 z-30 shadow-[0_2px_10px_rgba(35,31,32,0.03)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedCat("all")}
                  className={`filter-btn px-3.5 py-2 rounded-[8px] text-xs sm:text-sm font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                    selectedCat === "all"
                      ? "active bg-vermilion text-white border-vermilion"
                      : "bg-paper text-inkMuted hover:text-ink border-borderWarm"
                  }`}
                >
                  {t("catalog.all")} ({products.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCat(cat.slug)}
                    className={`filter-btn px-3.5 py-2 rounded-[8px] text-xs sm:text-sm font-bold whitespace-nowrap border transition-colors cursor-pointer ${
                      selectedCat === cat.slug
                        ? "active bg-vermilion text-white border-vermilion"
                        : "bg-paper text-inkMuted hover:text-ink border-borderWarm"
                    }`}
                  >
                    {lang === "en" ? cat.nameEn : cat.nameVi}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("catalog.searchPlaceholder")}
                  className="w-full pl-9 pr-8 py-2 rounded-[8px] bg-paper border border-borderWarm text-xs sm:text-sm text-ink placeholder:text-inkMuted/70 focus:outline-none focus:border-vermilion transition-colors"
                />
                <Search className="w-4 h-4 text-inkMuted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-inkMuted hover:text-ink text-xs font-bold"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* MAIN CONTENT */}
        <main id="bo-suu-tap" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-20 sm:pb-24">
          {/* 4. CATALOG GRID */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-antiqueGold">
                {t("catalog.eyebrow")}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
                {t("catalog.title")}
              </h2>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-inkMuted">
              {t("catalog.showing")} {filteredProducts.length} / {products.length} {t("catalog.boxes")}
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-[8px] border border-borderWarm">
              <p className="text-base font-bold text-ink">{t("catalog.empty")}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCat("all");
                  setSearchQuery("");
                }}
                className="mt-4 px-4 py-2 rounded-[8px] bg-vermilion text-white text-xs font-bold hover:bg-vermilionDark transition-colors cursor-pointer"
              >
                {t("catalog.reset")}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredProducts.map((item) => {
                const itemsList = lang === "en" ? item.itemsEn : item.itemsVi;
                return (
                  <article
                    key={item.id}
                    className="bg-white rounded-[8px] border border-borderWarm hover:border-antiqueGold overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div
                        onClick={() => setDetailProduct(item)}
                        className="relative aspect-[16/10] bg-paper overflow-hidden border-b border-borderWarm cursor-pointer"
                      >
                        <GiftBoxSvg
                          id={item.id}
                          themeKey={item.themeKey}
                          comboCode={item.comboCode}
                          collectionName={lang === "en" ? item.shortNameEn : item.shortNameVi}
                          price={item.price}
                          jarSpec={lang === "en" ? item.jarSpecEn : item.jarSpecVi}
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-[8px] bg-ink/80 text-antiqueGoldLight text-[11px] font-extrabold uppercase">
                            {item.comboCode}
                          </span>
                          <span className="px-2 py-1 rounded-[8px] bg-white/90 text-ink text-[11px] font-bold">
                            {itemsList.length} {lang === "en" ? "items" : "món"}
                          </span>
                        </div>
                      </div>

                      <div className="p-5">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-antiqueGold">
                          {lang === "en" ? item.categoryNameEn || item.shortNameEn : item.categoryNameVi || item.shortNameVi}
                        </span>
                        <h3 className="text-lg font-extrabold text-ink group-hover:text-vermilion transition-colors leading-snug mt-0.5">
                          <Link href={`/san-pham/${item.slug}`}>
                            {lang === "en" ? item.nameEn : item.nameVi}
                          </Link>
                        </h3>

                        <div className="mt-2 flex items-baseline gap-1.5">
                          <span className="text-xl font-extrabold text-vermilion">
                            {formatVnd(item.price)}
                          </span>
                          <span className="text-xs font-semibold text-inkMuted">{t("catalog.perSet")}</span>
                        </div>

                        <p className="mt-2.5 text-xs text-inkMuted line-clamp-2 leading-relaxed">
                          {lang === "en" ? item.designDescEn : item.designDescVi}
                        </p>

                        <ul className="mt-4 pt-3.5 border-t border-borderWarm space-y-1.5">
                          {itemsList.slice(0, 4).map((gift, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-ink font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-antiqueGold mt-1.5 shrink-0" />
                              <span className="line-clamp-1">{gift}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="px-5 py-3.5 bg-paper/70 border-t border-borderWarm flex items-center justify-between">
                      <span className="text-[11px] font-bold text-inkMuted">
                        {lang === "en" ? item.jarSpecEn : item.jarSpecVi}
                      </span>
                      <Link
                        href={`/san-pham/${item.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-vermilion hover:underline"
                      >
                        {t("catalog.viewDetail")} →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* 5. ABOUT & SERVICES */}
          <section id="ve-chung-toi" className="mt-20 pt-14 border-t border-borderWarm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-antiqueGold">
                    {t("about.eyebrow")}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1 leading-tight">
                    {t("about.title")}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-inkMuted leading-relaxed">
                  {lang === "en" ? settings.seoGeo.defaultDescEn : settings.seoGeo.defaultDescVi}
                </p>
                <div className="grid grid-cols-3 gap-4 pt-3">
                  <div className="p-4 rounded-[8px] bg-white border border-borderWarm">
                    <div className="text-xl sm:text-2xl font-extrabold text-vermilion">06+</div>
                    <div className="text-xs font-bold text-ink mt-1">
                      {lang === "en" ? "Exclusive Lines" : "Bộ sưu tập độc quyền"}
                    </div>
                  </div>
                  <div className="p-4 rounded-[8px] bg-white border border-borderWarm">
                    <div className="text-xl sm:text-2xl font-extrabold text-vermilion">100%</div>
                    <div className="text-xs font-bold text-ink mt-1">
                      {lang === "en" ? "Traceable Quality" : "Chuẩn nguồn gốc"}
                    </div>
                  </div>
                  <div className="p-4 rounded-[8px] bg-white border border-borderWarm">
                    <div className="text-xl sm:text-2xl font-extrabold text-vermilion">48h</div>
                    <div className="text-xs font-bold text-ink mt-1">
                      {lang === "en" ? "Logo Foil Sample" : "Lên mẫu & ép kim"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((srv) => (
                  <Link
                    key={srv.id}
                    href={`/dich-vu/${srv.slug}`}
                    className="p-5 rounded-[8px] bg-white border border-borderWarm hover:border-antiqueGold space-y-2 transition-colors group"
                  >
                    <h3 className="text-base font-extrabold text-ink group-hover:text-vermilion transition-colors">
                      {lang === "en" ? srv.titleEn : srv.titleVi}
                    </h3>
                    <p className="text-xs sm:text-sm text-inkMuted leading-relaxed">
                      {lang === "en" ? srv.summaryEn : srv.summaryVi}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* 5.5. CUSTOMER LOGO MARQUEE (RTL INFINITE LOOP) */}
          {partners.length > 0 && (
            <section id="khach-hang" className="mt-20 pt-14 border-t border-borderWarm">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-antiqueGold">
                    {t("clients.eyebrow")}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
                    {t("clients.title")}
                  </h2>
                </div>
              </div>

              <div className="customer-marquee-viewport py-1">
                <div className="customer-marquee-track">
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex items-stretch gap-4 pr-4" aria-hidden={dup === 1}>
                      {partners.map((partner) => (
                        <div
                          key={`${dup}-${partner.id}`}
                          className="w-56 sm:w-64 shrink-0 bg-white rounded-[8px] border border-borderWarm hover:border-antiqueGold p-5 flex flex-col items-center justify-center text-center transition-all"
                        >
                          <div className="text-sm font-extrabold tracking-tight text-ink">
                            {partner.name}
                          </div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-antiqueGold mt-0.5">
                            {partner.subTitle}
                          </div>
                          <span className="mt-2.5 text-[11px] font-semibold text-inkMuted/80">
                            {lang === "en" ? partner.industryEn : partner.industryVi}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 5.6. TESTIMONIALS CAROUSEL (ARROWS TOP RIGHT NEXT TO .star-info) */}
          {testimonials.length > 0 && (
            <section id="danh-gia" className="mt-20 pt-14 border-t border-borderWarm">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-antiqueGold">
                    {t("reviews.eyebrow")}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
                    {t("reviews.title")}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                  <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-[8px] bg-white border border-borderWarm star-info">
                    <div className="flex items-center gap-0.5 text-antiqueGold text-sm">
                      ★★★★★
                    </div>
                    <div className="text-xs font-bold text-ink">
                      4.9 / 5.0 <span className="text-inkMuted font-semibold">• 180+ B2B</span>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      id="testimonialPrevBtn"
                      onClick={() => slideTestimonials(-1)}
                      aria-label="Previous review"
                      className="w-10 h-10 rounded-[8px] bg-white border border-borderWarm hover:border-antiqueGold hover:bg-vermilion hover:text-white text-ink flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      id="testimonialNextBtn"
                      onClick={() => slideTestimonials(1)}
                      aria-label="Next review"
                      className="w-10 h-10 rounded-[8px] bg-white border border-borderWarm hover:border-antiqueGold hover:bg-vermilion hover:text-white text-ink flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden">
                <div
                  className="testimonial-track"
                  style={{ transform: `translateX(-${testimonialIdx * 34}%)` }}
                >
                  {testimonials.map((rev) => (
                    <article
                      key={rev.id}
                      className="w-full md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)] shrink-0 bg-white rounded-[8px] border border-borderWarm p-6 flex flex-col justify-between hover:border-antiqueGold transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <div className="text-antiqueGold text-sm">{"★".repeat(rev.rating)}</div>
                          <span className="text-[11px] font-bold px-2.5 py-1 rounded-[8px] bg-paper text-vermilion border border-borderWarm">
                            {lang === "en" ? rev.orderTagEn : rev.orderTagVi}
                          </span>
                        </div>
                        <p className="text-sm text-inkMuted leading-relaxed">
                          “{lang === "en" ? rev.quoteEn : rev.quoteVi}”
                        </p>
                      </div>
                      <div className="mt-6 pt-4 border-t border-borderWarm flex items-center gap-3">
                        <div
                          style={{ backgroundColor: rev.avatarBg }}
                          className="w-10 h-10 rounded-full text-antiqueGoldLight font-extrabold text-xs flex items-center justify-center shrink-0"
                        >
                          {rev.avatarInitials}
                        </div>
                        <div>
                          <div className="text-sm font-extrabold text-ink">{rev.customerName}</div>
                          <div className="text-xs font-semibold text-inkMuted">
                            {lang === "en" ? rev.roleEn : rev.roleVi}
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 5.7. FEATURED NEWS */}
          {posts.length > 0 && (
            <section id="tin-tuc" className="mt-20 pt-14 border-t border-borderWarm">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-antiqueGold">
                    {t("news.eyebrow")}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-ink mt-1">
                    {t("news.title")}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/tin-tuc/${post.slug}`}
                    className="bg-white rounded-[8px] border border-borderWarm hover:border-antiqueGold overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div className="p-5 space-y-2.5">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-antiqueGold uppercase tracking-wider">
                        <span>{lang === "en" ? post.categoryNameEn || "Insights" : post.categoryNameVi || "Tin tức"}</span>
                        <span>•</span>
                        <span>{post.readTimeMinutes} {lang === "en" ? "min read" : "phút đọc"}</span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-ink group-hover:text-vermilion transition-colors leading-snug">
                        {lang === "en" ? post.titleEn : post.titleVi}
                      </h3>
                      <p className="text-xs sm:text-sm text-inkMuted line-clamp-3 leading-relaxed">
                        {lang === "en" ? post.excerptEn : post.excerptVi}
                      </p>
                    </div>
                    <div className="px-5 py-3.5 bg-paper/70 border-t border-borderWarm text-xs font-extrabold text-vermilion">
                      {t("news.readMore")} →
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* 6. B2B CONSULTATION FORM */}
          <section id="tu-van-doanh-nghiep" className="mt-20 pt-14 border-t border-borderWarm">
            <div className="bg-white rounded-[8px] border border-borderWarm overflow-hidden shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-5 bg-vermilion text-paper p-7 sm:p-10 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="inline-block px-3 py-1 rounded-[8px] bg-black/25 border border-antiqueGoldLight/40 text-antiqueGoldLight text-xs font-extrabold uppercase tracking-wider">
                      {t("b2b.badge")}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                      {t("b2b.title")}
                    </h2>
                    <div className="space-y-3 pt-2 text-xs text-paper/85">
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-[8px] bg-antiqueGoldLight text-ink font-extrabold flex items-center justify-center shrink-0">1</span>
                        <span>{lang === "en" ? "Consultation & budget optimization" : "Tiếp nhận nhu cầu & tối ưu ngân sách"}</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-[8px] bg-antiqueGoldLight text-ink font-extrabold flex items-center justify-center shrink-0">2</span>
                        <span>{lang === "en" ? "48h logo mockup & physical box sample" : "Dựng mockup logo & gửi hộp mẫu 48h"}</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-[8px] bg-antiqueGoldLight text-ink font-extrabold flex items-center justify-center shrink-0">3</span>
                        <span>{lang === "en" ? "VAT invoicing & nationwide delivery" : "Xuất hóa đơn VAT & giao hàng đa điểm"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-8 pt-6 border-t border-white/15 space-y-1.5 text-xs text-paper/85">
                    <div>Hotline B2B: <strong className="text-antiqueGoldLight text-sm">{settings.contact.hotline}</strong></div>
                    <div>Email: <strong className="text-white">{settings.contact.email}</strong></div>
                  </div>
                </div>

                <div className="lg:col-span-7 p-7 sm:p-10">
                  <h3 className="text-xl font-extrabold text-ink">{t("b2b.formTitle")}</h3>
                  <form onSubmit={handleConsultSubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          {lang === "en" ? "Contact Name *" : "Họ và tên người liên hệ *"}
                        </label>
                        <input
                          required
                          value={consultForm.contactName}
                          onChange={(e) => setConsultForm({ ...consultForm, contactName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-[8px] bg-paper border border-borderWarm text-sm text-ink focus:outline-none focus:border-vermilion"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          {lang === "en" ? "Phone / Zalo *" : "Số điện thoại / Zalo *"}
                        </label>
                        <input
                          required
                          value={consultForm.contactPhone}
                          onChange={(e) => setConsultForm({ ...consultForm, contactPhone: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-[8px] bg-paper border border-borderWarm text-sm text-ink focus:outline-none focus:border-vermilion"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          {lang === "en" ? "Company Name" : "Tên Doanh nghiệp / Tổ chức"}
                        </label>
                        <input
                          value={consultForm.companyName}
                          onChange={(e) => setConsultForm({ ...consultForm, companyName: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-[8px] bg-paper border border-borderWarm text-sm text-ink focus:outline-none focus:border-vermilion"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-ink mb-1.5">
                          {lang === "en" ? "Estimated Quantity" : "Số lượng dự kiến"}
                        </label>
                        <select
                          value={consultForm.quantityRange}
                          onChange={(e) => setConsultForm({ ...consultForm, quantityRange: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-[8px] bg-paper border border-borderWarm text-sm text-ink focus:outline-none focus:border-vermilion"
                        >
                          <option value="20 - 50 hộp">20 – 50</option>
                          <option value="50 - 200 hộp">50 – 200</option>
                          <option value="200 - 500 hộp">200 – 500</option>
                          <option value="Trên 500 hộp">500+</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-ink mb-1.5">
                        {lang === "en" ? "Notes (Logo foil, delivery date...)" : "Ghi chú thêm"}
                      </label>
                      <textarea
                        rows={2}
                        value={consultForm.note}
                        onChange={(e) => setConsultForm({ ...consultForm, note: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-[8px] bg-paper border border-borderWarm text-sm text-ink focus:outline-none focus:border-vermilion"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-3 rounded-[8px] bg-vermilion hover:bg-vermilionDark text-white text-sm font-extrabold transition-colors cursor-pointer"
                    >
                      {submitting ? "..." : t("b2b.submit")}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>

          {/* 6.5. FAQ ACCORDION */}
          {faqs.length > 0 && (
            <section id="faq" className="mt-20 pt-14 border-t border-borderWarm">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-4 space-y-4">
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-antiqueGold">
                    {t("faq.eyebrow")}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-ink">{t("faq.title")}</h2>
                </div>
                <div className="lg:col-span-8 space-y-3">
                  {faqs.map((faq) => {
                    const isOpen = openFaqId === faq.id;
                    return (
                      <div key={faq.id} className="bg-white rounded-[8px] border border-borderWarm overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                          className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-paper/60 transition-colors cursor-pointer"
                        >
                          <span className="text-sm sm:text-base font-extrabold text-ink">
                            {lang === "en" ? faq.questionEn : faq.questionVi}
                          </span>
                          <ChevronDown
                            className={`w-5 h-5 shrink-0 transition-transform ${
                              isOpen ? "rotate-180 text-vermilion" : "text-inkMuted"
                            }`}
                          />
                        </button>
                        {isOpen && (
                          <div className="px-5 pb-4 pt-3 border-t border-borderWarm/60 text-xs sm:text-sm text-inkMuted leading-relaxed">
                            {lang === "en" ? faq.answerEn : faq.answerVi}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* ==================== 7. FOOTER + 3-STYLE THEME TOGGLE ==================== */}
      <footer className="bg-ink text-paper/80 border-t border-antiqueGold/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start py-14">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[8px] bg-vermilion flex items-center justify-center text-antiqueGoldLight font-extrabold text-base border border-antiqueGold/40">
                  {settings.identity.monogram || "TV"}
                </div>
                <span className="text-lg font-extrabold text-white tracking-tight">{siteName}</span>
              </div>
              <p className="text-xs sm:text-sm text-paper/65 mt-3 leading-relaxed">
                {lang === "en" ? settings.footer.descriptionEn : settings.footer.descriptionVi}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-[0.15em] text-antiqueGoldLight mb-3">
                {lang === "en" ? "Collections" : "Danh Mục Bộ Sưu Tập"}
              </h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-paper/75">
                {categories.slice(0, 5).map((c) => (
                  <li key={c.id}>• {lang === "en" ? c.nameEn : c.nameVi}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-[0.15em] text-antiqueGoldLight mb-3">
                {lang === "en" ? "Specifications" : "Ghi Chú Quy Cách"}
              </h4>
              <p className="text-xs sm:text-sm text-paper/75 leading-relaxed">
                {lang === "en" ? settings.footer.specNoteEn : settings.footer.specNoteVi}
              </p>
            </div>
          </div>

          {settings.footer.showThemeSwitcher && (
            <div className="py-4 px-4 sm:px-5 rounded-[8px] bg-white/5 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[8px] bg-antiqueGold/20 border border-antiqueGoldLight/40 text-antiqueGoldLight flex items-center justify-center shrink-0">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-antiqueGoldLight">
                    {t("theme.title")}
                  </div>
                  <p className="text-xs text-paper/70 mt-0.5">
                    {lang === "en" ? THEME_LABELS[siteTheme].en : THEME_LABELS[siteTheme].vi}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["style-1", "style-2", "style-3"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => changeTheme(st)}
                    className={`px-3 py-2 rounded-[8px] border text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer ${
                      siteTheme === st
                        ? "bg-antiqueGoldLight/20 border-antiqueGoldLight text-white"
                        : "bg-white/5 border-white/15 text-paper/75 hover:border-antiqueGoldLight/50"
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border shrink-0 ${
                        st === "style-1"
                          ? "bg-[#fcfaf6] border-[#c8b28e]"
                          : st === "style-2"
                          ? "bg-[#f9f7f4] border-[#d6c7b2]"
                          : "bg-[#0b1325] border-[#c5a059]"
                      }`}
                    />
                    <span>
                      {st === "style-1"
                        ? t("theme.style1")
                        : st === "style-2"
                        ? t("theme.style2")
                        : t("theme.style3")}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="editorial-divider my-5 opacity-40" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-paper/55 pb-6">
            <p>{lang === "en" ? settings.footer.copyrightEn : settings.footer.copyrightVi}</p>
            <div className="flex items-center gap-4">
              <span>{settings.footer.creditText}</span>
              <Link href="/admin" className="text-antiqueGoldLight/80 hover:text-antiqueGoldLight font-bold">
                Admin CMS
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* QUICK PRODUCT DETAIL MODAL */}
      {detailProduct && (
        <div
          onClick={() => setDetailProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-paper w-full max-w-2xl rounded-[8px] border border-borderWarm shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="px-6 py-4 bg-white border-b border-borderWarm flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-antiqueGold">
                  {detailProduct.comboCode}
                </span>
                <h3 className="text-xl font-extrabold text-ink">
                  {lang === "en" ? detailProduct.nameEn : detailProduct.nameVi}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="w-9 h-9 rounded-[8px] bg-paper hover:bg-vermilion hover:text-white text-ink flex items-center justify-center font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-5">
              <div className="text-2xl font-extrabold text-vermilion">
                {formatVnd(detailProduct.price)}
              </div>
              <p className="text-sm text-inkMuted leading-relaxed">
                {lang === "en" ? detailProduct.designDescEn : detailProduct.designDescVi}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(lang === "en" ? detailProduct.itemsEn : detailProduct.itemsVi).map((gift, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-[8px] bg-white border border-borderWarm text-xs sm:text-sm font-semibold text-ink"
                  >
                    <span className="w-5 h-5 rounded-[6px] bg-vermilion/10 text-vermilion font-extrabold text-[11px] flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span>{gift}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="px-6 py-3.5 bg-white border-t border-borderWarm flex items-center justify-end gap-2">
              <Link
                href={`/san-pham/${detailProduct.slug}`}
                className="px-4 py-2 rounded-[8px] bg-paper text-vermilion border border-vermilion/30 text-xs font-bold"
              >
                {lang === "en" ? "Open SEO Page" : "Mở trang chi tiết"}
              </Link>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="px-5 py-2 rounded-[8px] bg-vermilion text-white text-xs font-bold cursor-pointer"
              >
                {lang === "en" ? "Close" : "Đóng lại"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
