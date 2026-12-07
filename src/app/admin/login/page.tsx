"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Đăng nhập thất bại.");
        return;
      }
      toast.success("Đăng nhập thành công!");
      router.push("/admin");
      router.refresh();
    } catch {
      toast.error("Không thể kết nối tới máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-4">
      <Card className="w-full max-w-md border-borderWarm shadow-md">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[8px] bg-vermilion text-lg font-extrabold text-antiqueGoldLight border border-antiqueGold/40">
            TV
          </div>
          <div>
            <CardTitle className="text-xl">Đăng nhập Quản trị CMS</CardTitle>
            <CardDescription className="mt-1">
              Quà Tặng Thịnh Vượng — Hệ thống quản trị nội dung, SEO/GEO &amp; Google Realtime
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email quản trị</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-inkMuted" />
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="admin@quatangthinhvuong.vn"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Mật khẩu</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-inkMuted" />
                <Input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Đang xác thực..." : "Đăng nhập hệ thống"}
            </Button>

            <div className="pt-2 text-center">
              <Link
                href="/"
                className="text-xs font-bold text-inkMuted hover:text-vermilion transition-colors"
              >
                ← Quay lại trang người dùng
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
