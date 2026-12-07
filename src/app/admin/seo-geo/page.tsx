"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ExternalLink, Globe, Save } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/controls";
import { toastConfirm } from "@/lib/toast-confirm";
import type { SeoGeoConfig } from "@/lib/settings";

export default function AdminSeoGeoPage() {
  const [config, setConfig] = useState<SeoGeoConfig>({
    defaultTitleVi: "",
    defaultTitleEn: "",
    defaultDescVi: "",
    defaultDescEn: "",
    llmsSummary: "",
    allowAiCrawlers: {
      GPTBot: true,
      PerplexityBot: true,
      ClaudeBot: true,
      OAISearchBot: true,
    },
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.seoGeo) setConfig(d.settings.seoGeo);
      })
      .catch(() => {});
  }, []);

  const handleSave = () => {
    toastConfirm({
      title: "Lưu cấu hình SEO & GEO?",
      description: "Cập nhật trực tiếp metadata mặc định, /robots.txt và /llms.txt từ MySQL.",
      confirmLabel: "Lưu cấu hình",
      onConfirm: async () => {
        setSaving(true);
        try {
          const res = await fetch("/api/admin/settings", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              group: "seo_geo",
              key: "seo_geo_config",
              valueJson: config,
            }),
          });
          if (!res.ok) {
            toast.error("Lưu thất bại.");
            return;
          }
          toast.success("Đã lưu cấu hình SEO & GEO!");
        } finally {
          setSaving(false);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">SEO &amp; GEO (Generative Engine Optimization)</h1>
          <p className="text-xs text-inkMuted mt-0.5">
            Kiến trúc chuẩn WordPress Yoast/RankMath + AEO: JSON-LD @graph, /sitemap.xml, /robots.txt, /llms.txt.
          </p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" />
          <span>Lưu cấu hình SEO/GEO</span>
        </Button>
      </div>

      {/* Live Machine Endpoints */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Sitemap XML", href: "/sitemap.xml" },
          { label: "Robots.txt (AI Rules)", href: "/robots.txt" },
          { label: "GEO Index (/llms.txt)", href: "/llms.txt" },
          { label: "Full AI Context (/llms-full.txt)", href: "/llms-full.txt" },
        ].map((ep) => (
          <a
            key={ep.href}
            href={ep.href}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-[8px] border border-borderWarm bg-white p-3.5 text-xs font-extrabold text-ink hover:border-antiqueGold transition-colors"
          >
            <span className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-vermilion" />
              {ep.label}
            </span>
            <ExternalLink className="h-3.5 w-3.5 text-inkMuted" />
          </a>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Metadata Mặc Định &amp; GEO Summary</CardTitle>
            <CardDescription>Đọc động cho thẻ meta, OpenGraph và phần mở đầu của /llms.txt</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Default SEO Title (VI)</Label>
                <Input
                  value={config.defaultTitleVi}
                  onChange={(e) => setConfig({ ...config, defaultTitleVi: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Default SEO Title (EN)</Label>
                <Input
                  value={config.defaultTitleEn}
                  onChange={(e) => setConfig({ ...config, defaultTitleEn: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Default Meta Description (VI)</Label>
              <Textarea
                value={config.defaultDescVi}
                onChange={(e) => setConfig({ ...config, defaultDescVi: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Default Meta Description (EN)</Label>
              <Textarea
                value={config.defaultDescEn}
                onChange={(e) => setConfig({ ...config, defaultDescEn: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Tóm tắt Thực thể Thương hiệu cho /llms.txt (GEO Entity Block)</Label>
              <Textarea
                value={config.llmsSummary}
                onChange={(e) => setConfig({ ...config, llmsSummary: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Kiểm soát AI Crawlers (/robots.txt)</CardTitle>
            <CardDescription>
              Cho phép hoặc chặn từng bot tìm kiếm AI lập chỉ mục nội dung website
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(["GPTBot", "PerplexityBot", "ClaudeBot", "OAISearchBot"] as const).map((bot) => (
              <div
                key={bot}
                className="flex items-center justify-between rounded-[8px] border border-borderWarm bg-paper/50 px-4 py-3"
              >
                <div>
                  <div className="text-xs font-extrabold text-ink">{bot}</div>
                  <div className="text-[11px] text-inkMuted">
                    {config.allowAiCrawlers[bot] ? "Allow: /" : "Disallow: /"}
                  </div>
                </div>
                <Switch
                  checked={config.allowAiCrawlers[bot]}
                  onCheckedChange={(checked) =>
                    setConfig({
                      ...config,
                      allowAiCrawlers: { ...config.allowAiCrawlers, [bot]: checked },
                    })
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
