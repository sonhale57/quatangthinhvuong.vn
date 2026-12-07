import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { Toaster } from "sonner";
import { LanguageProvider } from "@/components/language-provider";
import { GoogleScripts } from "@/components/google-scripts";
import { getAllSiteSettings } from "@/lib/settings";
import { getBaseUrl } from "@/lib/seo-geo";
import { prisma } from "@/lib/prisma";
import type { Lang } from "@/lib/i18n";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-nunito-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAllSiteSettings();
  const baseUrl = getBaseUrl();

  let gscVerification: string | undefined;
  try {
    const gsc = await prisma.integrationConfig.findUnique({
      where: { provider: "GSC" },
      select: { isEnabled: true, publicConfigJson: true },
    });
    if (gsc?.isEnabled) {
      gscVerification = ((gsc.publicConfigJson || {}) as Record<string, string>).verificationToken || undefined;
    }
  } catch {}

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seoGeo.defaultTitleVi || settings.identity.siteNameVi,
      template: `%s | ${settings.identity.siteNameVi}`,
    },
    description: settings.seoGeo.defaultDescVi,
    alternates: {
      canonical: baseUrl,
      languages: {
        "vi-VN": baseUrl,
        "en-US": `${baseUrl}?lang=en`,
      },
    },
    verification: gscVerification ? { google: gscVerification } : undefined,
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: baseUrl,
      siteName: settings.identity.siteNameVi,
      title: settings.seoGeo.defaultTitleVi,
      description: settings.seoGeo.defaultDescVi,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("qtv_lang")?.value;
  const initialLang: Lang = cookieLang === "en" ? "en" : "vi";

  return (
    <html lang={initialLang} className={nunitoSans.variable}>
      <body className="font-sans antialiased selection:bg-vermilion selection:text-white">
        <LanguageProvider initialLang={initialLang}>
          {children}
          <Toaster
            position="top-right"
            richColors
            toastOptions={{
              style: {
                borderRadius: "8px",
                fontFamily: "var(--font-nunito-sans), 'Nunito Sans', sans-serif",
              },
            }}
          />
        </LanguageProvider>
        <GoogleScripts />
      </body>
    </html>
  );
}
