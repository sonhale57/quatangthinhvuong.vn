import { BetaAnalyticsDataClient } from "@google-analytics/data";
import { google } from "googleapis";
import { IntegrationProvider, ConnectionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "@/lib/crypto";

export interface ServiceAccountCredentials {
  client_email: string;
  private_key: string;
  project_id?: string;
}

function parseServiceAccount(encryptedSecrets?: string | null): ServiceAccountCredentials | null {
  if (!encryptedSecrets) return null;
  try {
    const raw = decryptSecret(encryptedSecrets);
    const parsed = JSON.parse(raw);
    if (parsed.client_email && parsed.private_key) {
      return {
        client_email: parsed.client_email,
        private_key: parsed.private_key,
        project_id: parsed.project_id,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function verifyGoogleIntegration(provider: IntegrationProvider) {
  const config = await prisma.integrationConfig.findUnique({
    where: { provider },
  });

  if (!config) {
    return {
      status: ConnectionStatus.UNCONFIGURED,
      message: "Integration record not found.",
    };
  }

  const pub = (config.publicConfigJson || {}) as Record<string, string>;
  let status: ConnectionStatus = ConnectionStatus.ERROR;
  let message = "";

  try {
    if (provider === IntegrationProvider.GA4) {
      const measurementId = (pub.measurementId || "").trim();
      const propertyId = (pub.propertyId || "").trim();
      const creds = parseServiceAccount(config.encryptedSecrets);

      if (!measurementId && !propertyId) {
        status = ConnectionStatus.UNCONFIGURED;
        message = "Chưa nhập GA4 Measurement ID (G-XXXX) hoặc Property ID.";
      } else if (measurementId && !/^G-[A-Z0-9]+$/i.test(measurementId)) {
        status = ConnectionStatus.ERROR;
        message = "GA4 Measurement ID không đúng định dạng (ví dụ: G-XXXXXXXXXX).";
      } else if (propertyId && creds) {
        const client = new BetaAnalyticsDataClient({ credentials: creds });
        const [report] = await client.runRealtimeReport({
          property: `properties/${propertyId}`,
          metrics: [{ name: "activeUsers" }],
        });
        const activeNow = Number(report.rows?.[0]?.metricValues?.[0]?.value || 0);
        status = ConnectionStatus.CONNECTED;
        message = `Kết nối GA4 Data API thành công! Property ${propertyId} — Active Users hiện tại: ${activeNow}.`;
      } else if (measurementId && !creds) {
        status = ConnectionStatus.CONNECTED;
        message = `Đã xác thực Measurement ID (${measurementId}) để gắn script theo dõi. Thêm Service Account JSON & Property ID để xem dữ liệu Realtime.`;
      } else {
        status = ConnectionStatus.ERROR;
        message = "Thiếu Service Account JSON hợp lệ để kết nối GA4 Realtime API.";
      }
    } else if (provider === IntegrationProvider.GSC) {
      const siteUrl = (pub.siteUrl || "").trim();
      const creds = parseServiceAccount(config.encryptedSecrets);
      if (!siteUrl || !creds) {
        status = ConnectionStatus.UNCONFIGURED;
        message = "Cần nhập Site URL và Service Account JSON (đã cấp quyền trong Search Console).";
      } else {
        const auth = new google.auth.GoogleAuth({
          credentials: creds,
          scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
        });
        const searchconsole = google.searchconsole({ version: "v1", auth });
        const res = await searchconsole.sites.get({ siteUrl });
        status = ConnectionStatus.CONNECTED;
        message = `Kết nối Search Console thành công (${res.data.siteUrl} — quyền: ${res.data.permissionLevel}).`;
      }
    } else if (provider === IntegrationProvider.GTM) {
      const containerId = (pub.containerId || "").trim();
      if (!containerId) {
        status = ConnectionStatus.UNCONFIGURED;
        message = "Chưa nhập GTM Container ID (ví dụ: GTM-XXXXXXX).";
      } else if (!/^GTM-[A-Z0-9]+$/i.test(containerId)) {
        status = ConnectionStatus.ERROR;
        message = "GTM Container ID không hợp lệ (định dạng chuẩn: GTM-XXXXXXX).";
      } else {
        const resp = await fetch(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`, {
          method: "HEAD",
        });
        if (resp.ok) {
          status = ConnectionStatus.CONNECTED;
          message = `Container ${containerId} đã được publish và phản hồi HTTP ${resp.status}.`;
        } else {
          status = ConnectionStatus.ERROR;
          message = `Container ${containerId} trả về HTTP ${resp.status} (có thể chưa Publish trên GTM).`;
        }
      }
    } else if (provider === IntegrationProvider.GOOGLE_ADS) {
      const conversionId = (pub.conversionId || "").trim();
      if (!conversionId) {
        status = ConnectionStatus.UNCONFIGURED;
        message = "Chưa nhập Google Ads Conversion ID (ví dụ: AW-123456789).";
      } else if (!/^AW-\d+$/i.test(conversionId)) {
        status = ConnectionStatus.ERROR;
        message = "Conversion ID phải có định dạng AW-XXXXXXXXX.";
      } else {
        status = ConnectionStatus.CONNECTED;
        message = `Google Ads Tag (${conversionId}) hợp lệ và sẵn sàng gắn vào trang người dùng.`;
      }
    }
  } catch (err) {
    status = ConnectionStatus.ERROR;
    message = err instanceof Error ? err.message : "Lỗi kết nối không xác định tới Google API.";
  }

  await prisma.integrationConfig.update({
    where: { provider },
    data: {
      lastCheckedAt: new Date(),
      lastCheckStatus: status,
      lastCheckMessage: message,
    },
  });

  return { status, message };
}

/**
 * Fetch LIVE Google Analytics 4 Realtime + 7-day trend & Google Search Console queries.
 * STRICTLY ZERO MOCK / SAMPLE DATA FROM SQL.
 */
export async function fetchGoogleRealtimeDashboard() {
  const configs = await prisma.integrationConfig.findMany();
  const byProvider = new Map(configs.map((c) => [c.provider, c]));

  const ga4Cfg = byProvider.get(IntegrationProvider.GA4);
  const gscCfg = byProvider.get(IntegrationProvider.GSC);
  const gtmCfg = byProvider.get(IntegrationProvider.GTM);
  const adsCfg = byProvider.get(IntegrationProvider.GOOGLE_ADS);

  const connections = {
    GA4: {
      isEnabled: ga4Cfg?.isEnabled ?? false,
      status: ga4Cfg?.lastCheckStatus ?? ConnectionStatus.UNCONFIGURED,
      message: ga4Cfg?.lastCheckMessage ?? null,
      lastCheckedAt: ga4Cfg?.lastCheckedAt ?? null,
    },
    GSC: {
      isEnabled: gscCfg?.isEnabled ?? false,
      status: gscCfg?.lastCheckStatus ?? ConnectionStatus.UNCONFIGURED,
      message: gscCfg?.lastCheckMessage ?? null,
      lastCheckedAt: gscCfg?.lastCheckedAt ?? null,
    },
    GTM: {
      isEnabled: gtmCfg?.isEnabled ?? false,
      status: gtmCfg?.lastCheckStatus ?? ConnectionStatus.UNCONFIGURED,
      message: gtmCfg?.lastCheckMessage ?? null,
      lastCheckedAt: gtmCfg?.lastCheckedAt ?? null,
    },
    GOOGLE_ADS: {
      isEnabled: adsCfg?.isEnabled ?? false,
      status: adsCfg?.lastCheckStatus ?? ConnectionStatus.UNCONFIGURED,
      message: adsCfg?.lastCheckMessage ?? null,
      lastCheckedAt: adsCfg?.lastCheckedAt ?? null,
    },
  };

  let ga4Realtime: {
    connected: boolean;
    error?: string;
    activeUsers: number;
    topPages: { page: string; activeUsers: number }[];
    devices: { device: string; activeUsers: number }[];
    dailyTrend: { date: string; activeUsers: number; screenPageViews: number }[];
  } = {
    connected: false,
    activeUsers: 0,
    topPages: [],
    devices: [],
    dailyTrend: [],
  };

  const ga4Pub = (ga4Cfg?.publicConfigJson || {}) as Record<string, string>;
  const ga4Creds = parseServiceAccount(ga4Cfg?.encryptedSecrets);

  if (ga4Cfg?.isEnabled && ga4Pub.propertyId && ga4Creds) {
    try {
      const client = new BetaAnalyticsDataClient({ credentials: ga4Creds });
      const property = `properties/${ga4Pub.propertyId.trim()}`;

      const [[rtPages], [rtDevices], [trendReport]] = await Promise.all([
        client.runRealtimeReport({
          property,
          dimensions: [{ name: "unifiedScreenName" }],
          metrics: [{ name: "activeUsers" }],
          limit: 8,
        }),
        client.runRealtimeReport({
          property,
          dimensions: [{ name: "deviceCategory" }],
          metrics: [{ name: "activeUsers" }],
        }),
        client.runReport({
          property,
          dateRanges: [{ startDate: "7daysAgo", endDate: "today" }],
          dimensions: [{ name: "date" }],
          metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }],
          orderBys: [{ dimension: { dimensionName: "date" } }],
        }),
      ]);

      const topPages = (rtPages.rows || []).map((r) => ({
        page: r.dimensionValues?.[0]?.value || "/",
        activeUsers: Number(r.metricValues?.[0]?.value || 0),
      }));

      const devices = (rtDevices.rows || []).map((r) => ({
        device: r.dimensionValues?.[0]?.value || "unknown",
        activeUsers: Number(r.metricValues?.[0]?.value || 0),
      }));

      const activeUsers = devices.reduce((sum, d) => sum + d.activeUsers, 0);

      const dailyTrend = (trendReport.rows || []).map((r) => {
        const raw = r.dimensionValues?.[0]?.value || "";
        const formatted = raw.length === 8 ? `${raw.slice(6, 8)}/${raw.slice(4, 6)}` : raw;
        return {
          date: formatted,
          activeUsers: Number(r.metricValues?.[0]?.value || 0),
          screenPageViews: Number(r.metricValues?.[1]?.value || 0),
        };
      });

      ga4Realtime = {
        connected: true,
        activeUsers,
        topPages,
        devices,
        dailyTrend,
      };
    } catch (err) {
      ga4Realtime.error = err instanceof Error ? err.message : "Failed to fetch GA4 Realtime data";
    }
  }

  let gscAnalytics: {
    connected: boolean;
    error?: string;
    totalClicks: number;
    totalImpressions: number;
    topQueries: { query: string; clicks: number; impressions: number; ctr: number; position: number }[];
  } = {
    connected: false,
    totalClicks: 0,
    totalImpressions: 0,
    topQueries: [],
  };

  const gscPub = (gscCfg?.publicConfigJson || {}) as Record<string, string>;
  const gscCreds = parseServiceAccount(gscCfg?.encryptedSecrets);

  if (gscCfg?.isEnabled && gscPub.siteUrl && gscCreds) {
    try {
      const auth = new google.auth.GoogleAuth({
        credentials: gscCreds,
        scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
      });
      const searchconsole = google.searchconsole({ version: "v1", auth });
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - 28);
      const fmt = (d: Date) => d.toISOString().slice(0, 10);

      const res = await searchconsole.searchanalytics.query({
        siteUrl: gscPub.siteUrl.trim(),
        requestBody: {
          startDate: fmt(start),
          endDate: fmt(end),
          dimensions: ["query"],
          rowLimit: 10,
        },
      });

      const rows = res.data.rows || [];
      const topQueries = rows.map((r) => ({
        query: r.keys?.[0] || "",
        clicks: r.clicks || 0,
        impressions: r.impressions || 0,
        ctr: Number(((r.ctr || 0) * 100).toFixed(2)),
        position: Number((r.position || 0).toFixed(1)),
      }));

      gscAnalytics = {
        connected: true,
        totalClicks: topQueries.reduce((s, q) => s + q.clicks, 0),
        totalImpressions: topQueries.reduce((s, q) => s + q.impressions, 0),
        topQueries,
      };
    } catch (err) {
      gscAnalytics.error = err instanceof Error ? err.message : "Failed to fetch Search Console data";
    }
  }

  return {
    fetchedAt: new Date().toISOString(),
    connections,
    ga4Realtime,
    gscAnalytics,
  };
}
