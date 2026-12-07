"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Briefcase,
  ExternalLink,
  FileText,
  FolderTree,
  Gift,
  Globe,
  Inbox,
  LayoutTemplate,
  LineChart,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { NavUser, type AdminUserInfo } from "./nav-user";
import { useLanguage } from "@/components/language-provider";
import type { SiteIdentityConfig } from "@/lib/settings";

interface NavGroup {
  labelKey: string;
  items: {
    href: string;
    labelKey: string;
    icon: React.ComponentType<{ className?: string }>;
    perm: string;
  }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    labelKey: "admin.dashboard",
    items: [
      { href: "/admin", labelKey: "admin.dashboard", icon: Activity, perm: "dashboard.view" },
    ],
  },
  {
    labelKey: "admin.cms",
    items: [
      { href: "/admin/products", labelKey: "admin.products", icon: Gift, perm: "products.view" },
      { href: "/admin/posts", labelKey: "admin.posts", icon: FileText, perm: "posts.view" },
      { href: "/admin/pages", labelKey: "admin.pages", icon: LayoutTemplate, perm: "pages.view" },
      { href: "/admin/services", labelKey: "admin.services", icon: Briefcase, perm: "services.view" },
      { href: "/admin/categories", labelKey: "admin.categories", icon: FolderTree, perm: "categories.view" },
      { href: "/admin/forms", labelKey: "admin.forms", icon: Inbox, perm: "forms.view" },
    ],
  },
  {
    labelKey: "admin.growth",
    items: [
      { href: "/admin/seo-geo", labelKey: "admin.seoGeo", icon: Globe, perm: "seo.view" },
      { href: "/admin/integrations", labelKey: "admin.integrations", icon: LineChart, perm: "integrations.view" },
    ],
  },
  {
    labelKey: "admin.system",
    items: [
      { href: "/admin/users", labelKey: "admin.users", icon: Users, perm: "users.view" },
      { href: "/admin/roles", labelKey: "admin.roles", icon: ShieldCheck, perm: "roles.view" },
      { href: "/admin/settings", labelKey: "admin.settings", icon: Settings, perm: "settings.view" },
    ],
  },
];

/**
 * shadcn/ui sidebar-07 style: collapses cleanly to an icon rail.
 * Replaces Team Switcher with dynamic Site Identity from MySQL settings.
 */
export function AppSidebar({
  user,
  identity,
  collapsed,
  onToggleCollapse,
}: {
  user: AdminUserInfo;
  identity: SiteIdentityConfig;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const pathname = usePathname();
  const { lang, t } = useLanguage();

  const canView = (perm: string) =>
    user.roleCode === "super_admin" || user.permissions.includes(perm);

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-borderWarm bg-white transition-all duration-200 ${
        collapsed ? "w-[68px]" : "w-64"
      }`}
    >
      {/* Header: Site Identity (NO Team Switcher) */}
      <div className="flex h-16 items-center justify-between border-b border-borderWarm px-3">
        <Link
          href="/admin"
          className={`flex items-center gap-2.5 overflow-hidden ${collapsed ? "mx-auto" : ""}`}
          title={lang === "en" ? identity.siteNameEn : identity.siteNameVi}
        >
          {identity.logoUrl ? (
            <img
              src={identity.logoUrl}
              alt={identity.siteNameVi}
              className="h-9 w-9 shrink-0 rounded-[8px] object-cover border border-borderWarm"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-vermilion text-sm font-extrabold text-antiqueGoldLight border border-antiqueGold/40">
              {identity.monogram || "TV"}
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-xs font-extrabold tracking-tight text-ink">
                {lang === "en" ? identity.siteNameEn : identity.siteNameVi}
              </div>
              <div className="truncate text-[10px] font-bold uppercase tracking-wider text-antiqueGold">
                CMS Admin
              </div>
            </div>
          )}
        </Link>

        {!collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-[8px] p-1.5 text-inkMuted hover:bg-paper hover:text-ink transition-colors cursor-pointer"
            title="Thu gọn sidebar"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="flex justify-center border-b border-borderWarm py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-[8px] p-1.5 text-inkMuted hover:bg-paper hover:text-ink transition-colors cursor-pointer"
            title="Mở rộng sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((it) => canView(it.perm));
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.labelKey}>
              {!collapsed && (
                <div className="mb-1.5 px-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-inkMuted/80">
                  {t(group.labelKey)}
                </div>
              )}
              <nav className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? t(item.labelKey) : undefined}
                      className={`flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-xs font-bold transition-colors ${
                        collapsed ? "justify-center" : ""
                      } ${
                        isActive
                          ? "bg-vermilion text-white shadow-xs"
                          : "text-inkMuted hover:bg-paper hover:text-ink"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{t(item.labelKey)}</span>}
                    </Link>
                  );
                })}
              </nav>
            </div>
          );
        })}
      </div>

      {/* Storefront Shortcut + Nav User */}
      <div className="border-t border-borderWarm p-2.5 space-y-1.5">
        <Link
          href="/"
          target="_blank"
          title={t("admin.viewSite")}
          className={`flex items-center gap-2 rounded-[8px] border border-borderWarm bg-paper/70 px-2.5 py-2 text-xs font-bold text-ink hover:border-antiqueGold transition-colors ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-antiqueGold" />
          {!collapsed && <span className="truncate">{t("admin.viewSite")}</span>}
        </Link>

        <NavUser user={user} collapsed={collapsed} />
      </div>
    </aside>
  );
}
