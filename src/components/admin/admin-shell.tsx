"use client";

import { useState } from "react";
import { Languages, Menu } from "lucide-react";
import { AppSidebar } from "./app-sidebar";
import type { AdminUserInfo } from "./nav-user";
import type { SiteIdentityConfig } from "@/lib/settings";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";

export function AdminShell({
  user,
  identity,
  children,
}: {
  user: AdminUserInfo;
  identity: SiteIdentityConfig;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <AppSidebar
        user={user}
        identity={identity}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-borderWarm bg-white/95 px-4 sm:px-6 backdrop-blur-xs">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCollapsed((v) => !v)}
              className="h-8 w-8"
              title="Toggle Sidebar"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div className="text-sm font-extrabold text-ink">
              {lang === "en" ? identity.siteNameEn : identity.siteNameVi}{" "}
              <span className="font-semibold text-inkMuted">/ CMS</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLang(lang === "vi" ? "en" : "vi")}
              className="h-8 gap-1.5 text-xs"
            >
              <Languages className="h-3.5 w-3.5 text-antiqueGold" />
              <span>{lang === "vi" ? "VI" : "EN"}</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
