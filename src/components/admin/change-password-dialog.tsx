"use client";

import { useState } from "react";
import { toast } from "sonner";
import { KeyRound } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { toastConfirm } from "@/lib/toast-confirm";
import { useLanguage } from "@/components/language-provider";

export function ChangePasswordDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { lang } = useLanguage();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error(
        lang === "en"
          ? "New password must be at least 8 characters."
          : "Mật khẩu mới phải có ít nhất 8 ký tự."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(
        lang === "en"
          ? "Password confirmation does not match."
          : "Xác nhận mật khẩu mới không khớp."
      );
      return;
    }

    toastConfirm({
      title: lang === "en" ? "Confirm Password Change" : "Xác nhận đổi mật khẩu",
      description:
        lang === "en"
          ? "Your admin login password will be updated immediately."
          : "Mật khẩu đăng nhập quản trị của bạn sẽ được cập nhật ngay lập tức.",
      confirmLabel: lang === "en" ? "Update Password" : "Đổi mật khẩu",
      cancelLabel: lang === "en" ? "Cancel" : "Hủy",
      onConfirm: async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/auth/change-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ currentPassword, newPassword }),
          });
          const data = await res.json();
          if (!res.ok) {
            toast.error(data.error || "Đổi mật khẩu thất bại.");
            return;
          }
          toast.success(
            lang === "en"
              ? "Password updated successfully!"
              : "Đổi mật khẩu thành công!"
          );
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          onOpenChange(false);
        } catch {
          toast.error("Lỗi kết nối máy chủ.");
        } finally {
          setLoading(false);
        }
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-vermilion/10 text-vermilion">
              <KeyRound className="h-4 w-4" />
            </div>
            <DialogTitle>
              {lang === "en" ? "Change Password" : "Đổi mật khẩu tài khoản"}
            </DialogTitle>
          </div>
          <DialogDescription>
            {lang === "en"
              ? "Enter your current password and choose a strong new password (min 8 chars)."
              : "Nhập mật khẩu hiện tại và mật khẩu mới tối thiểu 8 ký tự."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="currentPassword">
              {lang === "en" ? "Current Password" : "Mật khẩu hiện tại"}
            </Label>
            <Input
              id="currentPassword"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="newPassword">
              {lang === "en" ? "New Password" : "Mật khẩu mới"}
            </Label>
            <Input
              id="newPassword"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">
              {lang === "en" ? "Confirm New Password" : "Xác nhận mật khẩu mới"}
            </Label>
            <Input
              id="confirmPassword"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {lang === "en" ? "Cancel" : "Hủy"}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading
                ? lang === "en"
                  ? "Saving..."
                  : "Đang lưu..."
                : lang === "en"
                ? "Change Password"
                : "Lưu mật khẩu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
