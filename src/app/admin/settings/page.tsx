"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, Save, Trash2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Switch, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/controls";
import { toastConfirm } from "@/lib/toast-confirm";
import { EMPTY_FALLBACK_SETTINGS, type AllSiteSettings } from "@/lib/settings";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<AllSiteSettings>(EMPTY_FALLBACK_SETTINGS);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
      })
      .catch(() => toast.error("Không thể tải cài đặt website."));
  }, []);

  const saveGroup = (group: string, key: string, valueJson: unknown, label: string) => {
    toastConfirm({
      title: `Lưu cấu hình ${label}?`,
      description: "Thay đổi sẽ được áp dụng ngay lập tức lên trang người dùng và Sidebar Admin.",
      confirmLabel: "Lưu thay đổi",
      onConfirm: async () => {
        setSavingKey(key);
        try {
          const res = await fetch("/api/admin/settings", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ group, key, valueJson }),
          });
          if (!res.ok) {
            toast.error("Lưu cài đặt thất bại.");
            return;
          }
          toast.success(`Đã lưu ${label} thành công!`);
        } finally {
          setSavingKey(null);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Cài đặt Website &amp; Tùy biến Header / Footer</h1>
        <p className="text-xs text-inkMuted mt-0.5">
          Không hardcode cấu hình: toàn bộ nhận diện thương hiệu, thông tin liên hệ, menu Header và Footer được lưu trong MySQL.
        </p>
      </div>

      <Tabs defaultValue="identity">
        <TabsList>
          <TabsTrigger value="identity">Site Identity</TabsTrigger>
          <TabsTrigger value="contact">Thông tin Liên hệ</TabsTrigger>
          <TabsTrigger value="header">Header Customizer</TabsTrigger>
          <TabsTrigger value="footer">Footer Customizer</TabsTrigger>
        </TabsList>

        {/* SITE IDENTITY */}
        <TabsContent value="identity">
          <Card>
            <CardHeader>
              <CardTitle>Nhận diện Thương hiệu (Site Identity)</CardTitle>
              <CardDescription>Hiển thị trên Header trang người dùng và đầu Sidebar Admin</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Chữ viết tắt (Monogram)</Label>
                  <Input
                    value={settings.identity.monogram}
                    onChange={(e) =>
                      setSettings({ ...settings, identity: { ...settings.identity, monogram: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Logo URL (để trống để dùng Monogram)</Label>
                  <Input
                    placeholder="https://..."
                    value={settings.identity.logoUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, identity: { ...settings.identity, logoUrl: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tên Website (VI)</Label>
                  <Input
                    value={settings.identity.siteNameVi}
                    onChange={(e) =>
                      setSettings({ ...settings, identity: { ...settings.identity, siteNameVi: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Site Name (EN)</Label>
                  <Input
                    value={settings.identity.siteNameEn}
                    onChange={(e) =>
                      setSettings({ ...settings, identity: { ...settings.identity, siteNameEn: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tagline (VI)</Label>
                  <Input
                    value={settings.identity.taglineVi}
                    onChange={(e) =>
                      setSettings({ ...settings, identity: { ...settings.identity, taglineVi: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tagline (EN)</Label>
                  <Input
                    value={settings.identity.taglineEn}
                    onChange={(e) =>
                      setSettings({ ...settings, identity: { ...settings.identity, taglineEn: e.target.value } })
                    }
                  />
                </div>
              </div>
              <Button
                disabled={savingKey === "site_identity"}
                onClick={() => saveGroup("identity", "site_identity", settings.identity, "Site Identity")}
              >
                <Save className="h-4 w-4" />
                <span>Lưu Site Identity</span>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* CONTACT */}
        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle>Thông tin Liên hệ B2B</CardTitle>
              <CardDescription>Đồng bộ trên khối Tư vấn B2B, FAQ và Schema Organization JSON-LD</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Hotline B2B</Label>
                  <Input
                    value={settings.contact.hotline}
                    onChange={(e) =>
                      setSettings({ ...settings, contact: { ...settings.contact, hotline: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Email báo giá</Label>
                  <Input
                    value={settings.contact.email}
                    onChange={(e) =>
                      setSettings({ ...settings, contact: { ...settings.contact, email: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Địa chỉ (VI)</Label>
                  <Input
                    value={settings.contact.addressVi}
                    onChange={(e) =>
                      setSettings({ ...settings, contact: { ...settings.contact, addressVi: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Address (EN)</Label>
                  <Input
                    value={settings.contact.addressEn}
                    onChange={(e) =>
                      setSettings({ ...settings, contact: { ...settings.contact, addressEn: e.target.value } })
                    }
                  />
                </div>
              </div>
              <Button
                disabled={savingKey === "contact_info"}
                onClick={() => saveGroup("contact", "contact_info", settings.contact, "Thông tin liên hệ")}
              >
                <Save className="h-4 w-4" />
                <span>Lưu Thông tin liên hệ</span>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* HEADER CUSTOMIZER */}
        <TabsContent value="header">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Tùy biến Header &amp; Menu điều hướng</CardTitle>
                <CardDescription>Thêm, sửa, xóa liên kết trên thanh điều hướng và nút CTA</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setSettings({
                    ...settings,
                    header: {
                      ...settings.header,
                      navLinks: [
                        ...settings.header.navLinks,
                        { labelVi: "Mục mới", labelEn: "New Link", href: "#" },
                      ],
                    },
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Thêm menu</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>Nút CTA (VI)</Label>
                  <Input
                    value={settings.header.ctaLabelVi}
                    onChange={(e) =>
                      setSettings({ ...settings, header: { ...settings.header, ctaLabelVi: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>CTA Label (EN)</Label>
                  <Input
                    value={settings.header.ctaLabelEn}
                    onChange={(e) =>
                      setSettings({ ...settings, header: { ...settings.header, ctaLabelEn: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>CTA Link (Href)</Label>
                  <Input
                    value={settings.header.ctaHref}
                    onChange={(e) =>
                      setSettings({ ...settings, header: { ...settings.header, ctaHref: e.target.value } })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {settings.header.navLinks.map((link, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <Input
                      className="sm:col-span-4"
                      placeholder="Tên (VI)"
                      value={link.labelVi}
                      onChange={(e) => {
                        const next = [...settings.header.navLinks];
                        next[idx] = { ...next[idx], labelVi: e.target.value };
                        setSettings({ ...settings, header: { ...settings.header, navLinks: next } });
                      }}
                    />
                    <Input
                      className="sm:col-span-4"
                      placeholder="Label (EN)"
                      value={link.labelEn}
                      onChange={(e) => {
                        const next = [...settings.header.navLinks];
                        next[idx] = { ...next[idx], labelEn: e.target.value };
                        setSettings({ ...settings, header: { ...settings.header, navLinks: next } });
                      }}
                    />
                    <Input
                      className="sm:col-span-3"
                      placeholder="#section hoặc /slug"
                      value={link.href}
                      onChange={(e) => {
                        const next = [...settings.header.navLinks];
                        next[idx] = { ...next[idx], href: e.target.value };
                        setSettings({ ...settings, header: { ...settings.header, navLinks: next } });
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="sm:col-span-1 text-red-600"
                      onClick={() => {
                        const next = settings.header.navLinks.filter((_, i) => i !== idx);
                        setSettings({ ...settings, header: { ...settings.header, navLinks: next } });
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button
                disabled={savingKey === "header_config"}
                onClick={() => saveGroup("header", "header_config", settings.header, "Header")}
              >
                <Save className="h-4 w-4" />
                <span>Lưu Header Customizer</span>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* FOOTER CUSTOMIZER */}
        <TabsContent value="footer">
          <Card>
            <CardHeader>
              <CardTitle>Tùy biến Footer &amp; Bộ chuyển đổi 3 Theme</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Mô tả Footer (VI)</Label>
                <Textarea
                  value={settings.footer.descriptionVi}
                  onChange={(e) =>
                    setSettings({ ...settings, footer: { ...settings.footer, descriptionVi: e.target.value } })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Ghi chú quy cách (VI)</Label>
                <Textarea
                  value={settings.footer.specNoteVi}
                  onChange={(e) =>
                    setSettings({ ...settings, footer: { ...settings.footer, specNoteVi: e.target.value } })
                  }
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Bản quyền (VI)</Label>
                  <Input
                    value={settings.footer.copyrightVi}
                    onChange={(e) =>
                      setSettings({ ...settings, footer: { ...settings.footer, copyrightVi: e.target.value } })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Credit Text</Label>
                  <Input
                    value={settings.footer.creditText}
                    onChange={(e) =>
                      setSettings({ ...settings, footer: { ...settings.footer, creditText: e.target.value } })
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-[8px] border border-borderWarm bg-paper/50 px-4 py-3">
                <div>
                  <div className="text-xs font-extrabold text-ink">Hiển thị nút chuyển đổi 3 Theme ở Footer</div>
                  <div className="text-[11px] text-inkMuted">Style 1 (Di Sản) • Style 2 (Xuân) • Style 3 (Hoàng Gia Dark)</div>
                </div>
                <Switch
                  checked={settings.footer.showThemeSwitcher}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, footer: { ...settings.footer, showThemeSwitcher: checked } })
                  }
                />
              </div>

              <Button
                disabled={savingKey === "footer_config"}
                onClick={() => saveGroup("footer", "footer_config", settings.footer, "Footer")}
              >
                <Save className="h-4 w-4" />
                <span>Lưu Footer Customizer</span>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
