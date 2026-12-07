import Script from "next/script";
import { IntegrationProvider } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function GoogleScripts() {
  let configs: { provider: IntegrationProvider; isEnabled: boolean; publicConfigJson: unknown }[] = [];
  try {
    configs = await prisma.integrationConfig.findMany({
      where: { isEnabled: true },
      select: { provider: true, isEnabled: true, publicConfigJson: true },
    });
  } catch {
    return null;
  }

  const map = new Map(
    configs.map((c) => [c.provider, (c.publicConfigJson || {}) as Record<string, string>])
  );

  const ga4Id = map.get(IntegrationProvider.GA4)?.measurementId?.trim();
  const gtmId = map.get(IntegrationProvider.GTM)?.containerId?.trim();
  const adsId = map.get(IntegrationProvider.GOOGLE_ADS)?.conversionId?.trim();
  const primaryGtagId = ga4Id || adsId;

  return (
    <>
      {gtmId && (
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      )}

      {primaryGtagId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryGtagId)}`}
            strategy="afterInteractive"
          />
          <Script id="google-gtag-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
${ga4Id ? `gtag('config', '${ga4Id}');` : ""}
${adsId ? `gtag('config', '${adsId}');` : ""}`}
          </Script>
        </>
      )}
    </>
  );
}
