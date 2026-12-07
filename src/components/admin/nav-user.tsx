"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronsUpDown, KeyRound, Languages, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChangePasswordDialog } from "./change-password-dialog";
import { toastConfirm } from "@/lib/toast-confirm";
import { useLanguage } from "@/components/language-provider";

export interface AdminUserInfo {
  id: number;
  email: string;
  fullName: string;
  roleCode: string;
  roleNameVi: string;
  roleNameEn: string;
  permissions: string[];
}

export function NavUser({
  user,
  collapsed,
}: {
  user: AdminUserInfo;
  collapsed: boolean;
}) {
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const [pwdOpen, setPwdOpen] = useState(false);

  const initials = user.fullName
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    toastConfirm({
      title: lang === "en" ? "Sign out of Admin?" : "Đăng xuất khỏi trang quản trị?",
      description:
        lang === "en"
          ? "You will need to log in again to access CMS modules."
          : "Bạn sẽ cần đăng nhập lại để truy cập hệ thống quản trị.",
      confirmLabel: t("admin.logout"),
      cancelLabel: t("common.cancel"),
      destructive: true,
      onConfirm: async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        toast.success(lang === "en" ? "Signed out." : "Đã đăng xuất.");
        router.push("/admin/login");
        router.refresh();
      },
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={`flex w-full items-center gap-2.5 rounded-[8px] p-2 text-left transition-colors hover:bg-paper cursor-pointer ${
              collapsed ? "justify-center" : ""
            }`}
            title={collapsed ? `${user.fullName} (${user.email})` : undefined}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-vermilion text-xs font-extrabold text-antiqueGoldLight">
              {initials}
            </div>
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-extrabold text-ink">
                    {user.fullName}
                  </div>
                  <div className="truncate text-[11px] font-semibold text-inkMuted">
                    {user.email}
                  </div>
                </div>
                <ChevronsUpDown className="h-4 w-4 shrink-0 text-inkMuted" />
              </>
            )}
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent side={collapsed ? "right" : "top"} align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="text-xs font-extrabold text-ink">{user.fullName}</div>
            <div className="text-[11px] font-semibold text-antiqueGold">
              {lang === "en" ? user.roleNameEn : user.roleNameVi}
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => setPwdOpen(true)}>
            <KeyRound className="h-3.5 w-3.5 text-vermilion" />
            <span>{t("admin.changePassword")}</span>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setLang(lang === "vi" ? "en" : "vi")}>
            <Languages className="h-3.5 w-3.5 text-antiqueGold" />
            <span>
              {lang === "vi" ? "Switch to English (EN)" : "Chuyển sang Tiếng Việt (VI)"}
            </span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:text-red-700">
            <LogOut className="h-3.5 w-3.5" />
            <span>{t("admin.logout")}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ChangePasswordDialog open={pwdOpen} onOpenChange={setPwdOpen} />
    </>
  );
}
