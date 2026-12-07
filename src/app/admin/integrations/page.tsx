"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, PlugZap, Save, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/controls";
import { toastConfirm } from "@/lib/toast-confirm";

interface IntegrationRow {
  provider: "GA4" | "GSC" | "GTM" | "GOOGLE_ADS";
  isEnabled: boolean;
  publicConfigJson: Record<string, string>;
  hasSecrets: boolean;
  lastCheckedAt: string | null;
  lastCheckStatus: string;
  lastCheckMessage: string | null;
}

const META: Record<
  IntegrationRow["provider"],
  { title: string; desc: string; fields: { key: string; label: string; placeholder: string }[]; needsServiceAccount: boolean }
> = {
  GA4: {
    title: "Google Analytics 4 (GA4 + Realtime Data API)",
    desc: "Gắn thẻ gtag.js tự động và đọc số người dùng Realtime + biểu đồ 7 ngày trực tiếp từ Google.",
    fields: [
      { key: "measurementId", label: "Measurement ID", placeholder: "G-XXXXXXXXXX" },
      { key: "propertyId", label: "GA4 Property ID (cho Realtime API)", placeholder: "301145746" },
    ],
    needsServiceAccount: true,
  },
  GSC: {
    title: "Google Search Console (SEO Performance API)",
    desc: "Xác minh quyền sở hữu tên miền và đọc dữ liệu từ khóa Clicks/Impressions/CTR thực tế.",
    fields: [
      { key: "siteUrl", label: "Search Console Site URL", placeholder: "https://quatangthinhvuong.vn/" },
      { key: "verificationToken", label: "Meta Verification Token (google-site-verification)", placeholder: "abc123..." },
    ],
    needsServiceAccount: true,
  },
  GTM: {
    title: "Google Tag Manager (GTM)",
    desc: "Quản lý container GTM và kiểm tra trạng thái publish trực tiếp.",
    fields: [{ key: "containerId", label: "Container ID", placeholder: "GTM-XXXXXXX" }],
    needsServiceAccount: false,
  },
  GOOGLE_ADS: {
    title: "Google Ads Conversion Tracking",
    desc: "Gắn thẻ chuyển đổi Google Ads để đo lường hiệu quả chiến dịch quảng cáo B2B.",
    fields: [
      { key: "conversionId", label: "Conversion ID", placeholder: "AW-123456789" },
      { key: "conversionLabel", label: "Conversion Label (tùy chọn)", placeholder: "AbCdEfGhIjK" },
    ],
    needsServiceAccount: false,
  },
};

export default function AdminIntegrationsPage() {
  const [rows, setRows] = useState<IntegrationRow[]>([]);
  const [secretsInput, setSecretsInput] = useState<Record<string, string>>({});
  const [testing, setTesting] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch("/api/admin/integrations", { cache: "no-store" });
      const data = await res.json();
      setRows(data.integrations || []);
    } catch {
      toast.error("Không thể tải cấu hình tích hợp Google.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateRow = (provider: IntegrationRow["provider"], patch: Partial<IntegrationRow>) => {
    setRows((prev) => prev.map((r) => (r.provider === provider ? { ...r, ...patch } : r)));
  };

  const handleSave = (row: IntegrationRow) => {
    toastConfirm({
      title: `Lưu cấu hình ${row.provider}?`,
      description: "Thông tin Service Account JSON (nếu nhập) sẽ được mã hóa AES-256-GCM trước khi lưu vào MySQL.",
      confirmLabel: "Lưu cấu hình",
      onConfirm: async () => {
        const res = await fetch("/api/admin/integrations", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider: row.provider,
            isEnabled: row.isEnabled,
            publicConfigJson: row.publicConfigJson,
            serviceAccountJson: secretsInput[row.provider] || undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Lưu thất bại.");
          return;
        }
        toast.success(`Đã lưu cấu hình ${row.provider}!`);
        setSecretsInput((prev) => ({ ...prev, [row.provider]: "" }));
        load();
      },
    });
  };

  const handleTest = async (provider: IntegrationRow["provider"]) => {
    setTesting(provider);
    try {
      const res = await fetch("/api/admin/integrations/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const data = await res.json();
      if (data.status === "CONNECTED") {
        toast.success(data.message);
      } else {
        toast.error(data.message || "Kiểm tra kết nối thất bại.");
      }
      load();
    } catch {
      toast.error("Không thể kiểm tra kết nối.");
    } finally {
      setTesting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Tích hợp Google (Analytics, Search Console, GTM, Ads)</h1>
        <p className="text-xs text-inkMuted mt-0.5">
          Toàn bộ mã theo dõi và chứng chỉ API được lưu động (mã hóa AES-256-GCM) trong MySQL — không hardcode, không dữ liệu mẫu.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {rows.map((row) => {
          const meta = META[row.provider];
          const isOk = row.lastCheckStatus === "CONNECTED";

          return (
            <Card key={row.provider}>
              <CardHeader className="flex-row items-start justify-between gap-4">
                <div>
                  <CardTitle>{meta.title}</CardTitle>
                  <CardDescription className="mt-1">{meta.desc}</CardDescription>
                </div>
                <Switch
                  checked={row.isEnabled}
                  onCheckedChange={(checked) => updateRow(row.provider, { isEnabled: checked })}
                />
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-[8px] border border-borderWarm bg-paper/50 px-3 py-2 text-xs">
                  <span className="font-bold text-inkMuted">Trạng thái kết nối:</span>
                  <Badge variant={isOk ? "success" : row.lastCheckStatus === "ERROR" ? "destructive" : "secondary"}>
                    {isOk ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> CONNECTED
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <XCircle className="h-3 w-3" /> {row.lastCheckStatus}
                      </span>
                    )}
                  </Badge>
                </div>

                {row.lastCheckMessage && (
                  <p className="text-xs text-inkMuted bg-paper/40 rounded-[8px] p-2.5 border border-borderWarm/60">
                    {row.lastCheckMessage}
                  </p>
                )}

                {meta.fields.map((f) => (
                  <div key={f.key} className="space-y-1.5">
                    <Label>{f.label}</Label>
                    <Input
                      placeholder={f.placeholder}
                      value={row.publicConfigJson?.[f.key] || ""}
                      onChange={(e) =>
                        updateRow(row.provider, {
                          publicConfigJson: { ...row.publicConfigJson, [f.key]: e.target.value },
                        })
                      }
                    />
                  </div>
                ))}

                {meta.needsServiceAccount && (
                  <div className="space-y-1.5">
                    <Label>
                      Google Service Account JSON{" "}
                      {row.hasSecrets && (
                        <span className="text-emerald-700 font-bold">(Đã lưu &amp; mã hóa)</span>
                      )}
                    </Label>
                    <Textarea
                      rows={3}
                      placeholder='Dán nội dung credentials.json (chứa client_email & private_key)...'
                      value={secretsInput[row.provider] || ""}
                      onChange={(e) =>
                        setSecretsInput((prev) => ({ ...prev, [row.provider]: e.target.value }))
                      }
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={testing === row.provider}
                    onClick={() => handleTest(row.provider)}
                  >
                    <PlugZap className="h-3.5 w-3.5 text-antiqueGold" />
                    <span>{testing === row.provider ? "Đang kiểm tra..." : "Kiểm tra kết nối"}</span>
                  </Button>
                  <Button type="button" size="sm" onClick={() => handleSave(row)}>
                    <Save className="h-3.5 w-3.5" />
                    <span>Lưu cấu hình</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
