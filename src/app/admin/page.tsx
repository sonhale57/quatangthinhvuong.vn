"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Activity,
  CheckCircle2,
  FileText,
  Gift,
  Inbox,
  RefreshCw,
  Search,
  Settings,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";

interface DashboardResponse {
  cmsCounts: {
    products: number;
    posts: number;
    services: number;
    pages: number;
    newLeads: number;
    totalLeads: number;
  };
  recentLeads: {
    id: number;
    contactName: string;
    contactPhone: string;
    companyName: string | null;
    collectionRef: string | null;
    status: string;
    createdAt: string;
  }[];
  google: {
    fetchedAt: string;
    connections: Record<
      string,
      { isEnabled: boolean; status: string; message: string | null; lastCheckedAt: string | null }
    >;
    ga4Realtime: {
      connected: boolean;
      error?: string;
      activeUsers: number;
      topPages: { page: string; activeUsers: number }[];
      devices: { device: string; activeUsers: number }[];
      dailyTrend: { date: string; activeUsers: number; screenPageViews: number }[];
    };
    gscAnalytics: {
      connected: boolean;
      error?: string;
      totalClicks: number;
      totalImpressions: number;
      topQueries: {
        query: string;
        clicks: number;
        impressions: number;
        ctr: number;
        position: number;
      }[];
    };
  };
}

export default function AdminDashboardPage() {
  const { lang } = useLanguage();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async (showToast = false) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setData(json);
      if (showToast) {
        toast.success(
          lang === "en" ? "Realtime data refreshed." : "Đã làm mới dữ liệu realtime."
        );
      }
    } catch {
      toast.error(
        lang === "en"
          ? "Could not load dashboard metrics."
          : "Không thể tải dữ liệu bảng điều khiển."
      );
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const ga4 = data?.google.ga4Realtime;
  const gsc = data?.google.gscAnalytics;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">
            {lang === "en" ? "Realtime Overview" : "Bảng Điều Khiển Realtime"}
          </h1>
          <p className="text-xs text-inkMuted mt-0.5">
            {lang === "en"
              ? "Live Google Analytics 4, Search Console & CMS telemetry (zero mock SQL data)."
              : "Dữ liệu trực tiếp từ Google Analytics 4, Search Console & CMS (không dùng dữ liệu mẫu trong SQL)."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => loadData(true)} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{lang === "en" ? "Refresh Live" : "Làm mới Realtime"}</span>
          </Button>
          <Button asChild size="sm">
            <Link href="/admin/integrations">
              <Settings className="h-3.5 w-3.5" />
              <span>{lang === "en" ? "Google Setup" : "Cấu hình Google"}</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardDescription className="font-bold">GA4 Active Users (Live)</CardDescription>
            <Activity className="h-4 w-4 text-vermilion" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-ink">
              {ga4?.connected ? ga4.activeUsers : "—"}
            </div>
            <p className="text-[11px] text-inkMuted mt-1">
              {ga4?.connected
                ? "Đang trực tuyến trên website"
                : "Chưa kết nối GA4 Realtime API"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardDescription className="font-bold">GSC Clicks (28 ngày)</CardDescription>
            <Search className="h-4 w-4 text-antiqueGold" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-ink">
              {gsc?.connected ? gsc.totalClicks : "—"}
            </div>
            <p className="text-[11px] text-inkMuted mt-1">
              {gsc?.connected
                ? `${gsc.totalImpressions.toLocaleString()} lượt hiển thị`
                : "Chưa kết nối Search Console API"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardDescription className="font-bold">Yêu cầu Tư vấn B2B</CardDescription>
            <Inbox className="h-4 w-4 text-vermilion" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-ink">
              {data?.cmsCounts.totalLeads ?? 0}
            </div>
            <p className="text-[11px] text-inkMuted mt-1">
              <strong className="text-vermilion">{data?.cmsCounts.newLeads ?? 0}</strong> yêu cầu mới chưa xử lý
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-2">
            <CardDescription className="font-bold">Nội dung CMS</CardDescription>
            <Gift className="h-4 w-4 text-antiqueGold" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold text-ink">
              {data?.cmsCounts.products ?? 0}{" "}
              <span className="text-xs font-semibold text-inkMuted">sản phẩm</span>
            </div>
            <p className="text-[11px] text-inkMuted mt-1">
              {data?.cmsCounts.posts ?? 0} bài viết • {data?.cmsCounts.services ?? 0} dịch vụ •{" "}
              {data?.cmsCounts.pages ?? 0} trang
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Google Connection Status Strip */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Trạng thái kết nối Google Ecosystem</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(["GA4", "GSC", "GTM", "GOOGLE_ADS"] as const).map((provider) => {
              const conn = data?.google.connections?.[provider];
              const isOk = conn?.status === "CONNECTED";
              return (
                <div
                  key={provider}
                  className="flex items-center justify-between rounded-[8px] border border-borderWarm bg-paper/60 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-extrabold text-ink">{provider}</div>
                    <div className="text-[11px] text-inkMuted">
                      {conn?.isEnabled ? "Đang bật" : "Chưa bật"}
                    </div>
                  </div>
                  <Badge variant={isOk ? "success" : conn?.status === "ERROR" ? "destructive" : "secondary"}>
                    {isOk ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Connected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <XCircle className="h-3 w-3" /> {conn?.status || "UNCONFIGURED"}
                      </span>
                    )}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Live Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Lưu lượng truy cập 7 ngày (GA4 Live)</CardTitle>
            <CardDescription>
              Hiển thị trực tiếp từ Google Analytics 4 Data API — không sử dụng dữ liệu giả lập.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {ga4?.connected && ga4.dailyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ga4.dailyTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6DEC8" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="screenPageViews"
                    name="Lượt xem trang"
                    stroke="#8B1E24"
                    fill="#8B1E24"
                    fillOpacity={0.18}
                  />
                  <Area
                    type="monotone"
                    dataKey="activeUsers"
                    name="Người dùng"
                    stroke="#B8860B"
                    fill="#B8860B"
                    fillOpacity={0.18}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-[8px] border border-dashed border-borderWarm bg-paper/40 p-6 text-center">
                <Activity className="h-8 w-8 text-inkMuted/50 mb-2" />
                <div className="text-sm font-extrabold text-ink">
                  Chưa có dữ liệu GA4 Realtime
                </div>
                <p className="mt-1 max-w-md text-xs text-inkMuted">
                  {ga4?.error ||
                    "Vui lòng nhập GA4 Property ID và Google Service Account JSON tại mục Tích hợp Google để hiển thị biểu đồ thời gian thực."}
                </p>
                <Button asChild size="sm" variant="outline" className="mt-4">
                  <Link href="/admin/integrations">Kết nối Google Analytics 4</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Trang đang xem Realtime (GA4)</CardTitle>
            <CardDescription>Người dùng đang truy cập ngay lúc này theo trang</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {ga4?.connected && ga4.topPages.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ga4.topPages} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6DEC8" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="page" type="category" width={110} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="activeUsers" name="Active Users" fill="#8B1E24" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-[8px] border border-dashed border-borderWarm bg-paper/40 p-6 text-center">
                <FileText className="h-8 w-8 text-inkMuted/50 mb-2" />
                <div className="text-xs font-bold text-inkMuted">
                  {ga4?.connected
                    ? "Hiện tại chưa có người dùng trực tuyến."
                    : "Kết nối GA4 để theo dõi trang đang xem theo thời gian thực."}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: GSC Top Queries + Recent B2B Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Từ khóa Google Search Console (Live 28 ngày)</CardTitle>
            <CardDescription>Dữ liệu truy vấn tìm kiếm thực tế từ Search Console API</CardDescription>
          </CardHeader>
          <CardContent>
            {gsc?.connected && gsc.topQueries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-borderWarm text-[11px] font-extrabold uppercase text-inkMuted">
                    <tr>
                      <th className="py-2">Từ khóa</th>
                      <th className="py-2 text-right">Clicks</th>
                      <th className="py-2 text-right">Impressions</th>
                      <th className="py-2 text-right">CTR</th>
                      <th className="py-2 text-right">Vị trí</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-borderWarm/60">
                    {gsc.topQueries.map((q) => (
                      <tr key={q.query}>
                        <td className="py-2 font-bold text-ink">{q.query}</td>
                        <td className="py-2 text-right font-semibold">{q.clicks}</td>
                        <td className="py-2 text-right">{q.impressions}</td>
                        <td className="py-2 text-right">{q.ctr}%</td>
                        <td className="py-2 text-right">{q.position}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-[8px] border border-dashed border-borderWarm bg-paper/40 p-6 text-center text-xs text-inkMuted">
                {gsc?.error ||
                  "Chưa kết nối Google Search Console API. Cấu hình Site URL & Service Account để xem hiệu suất từ khóa SEO."}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Yêu cầu B2B gần nhất</CardTitle>
              <CardDescription>Ghi nhận trực tiếp từ biểu mẫu trang chủ</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/forms">Xem tất cả</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {data?.recentLeads && data.recentLeads.length > 0 ? (
              <div className="space-y-2.5">
                {data.recentLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex items-center justify-between rounded-[8px] border border-borderWarm bg-paper/50 p-3"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-extrabold text-ink">
                        {lead.contactName} — {lead.contactPhone}
                      </div>
                      <div className="truncate text-[11px] text-inkMuted">
                        {lead.companyName || "Khách hàng doanh nghiệp"} • {lead.collectionRef || "Tư vấn chung"}
                      </div>
                    </div>
                    <Badge variant={lead.status === "NEW" ? "default" : "secondary"}>
                      {lead.status}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[8px] border border-dashed border-borderWarm bg-paper/40 p-6 text-center text-xs text-inkMuted">
                Chưa có yêu cầu tư vấn nào được gửi từ khách hàng.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
