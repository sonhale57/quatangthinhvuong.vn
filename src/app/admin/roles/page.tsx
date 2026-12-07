"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toastConfirm } from "@/lib/toast-confirm";

interface RoleItem {
  id: number;
  code: string;
  nameVi: string;
  nameEn: string;
  description: string | null;
  isSystem: boolean;
  usersCount: number;
  permissionIds: number[];
}

interface PermissionItem {
  id: number;
  module: string;
  action: string;
  code: string;
  labelVi: string;
}

export default function AdminRolesPage() {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await fetch("/api/admin/roles", { cache: "no-store" });
      const data = await res.json();
      setRoles(data.roles || []);
      setPermissions(data.permissions || []);
      if (data.roles?.length && selectedRoleId === null) {
        setSelectedRoleId(data.roles[0].id);
        setCheckedIds(data.roles[0].permissionIds || []);
      }
    } catch {
      toast.error("Không thể tải danh sách phân quyền.");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) || null;

  const selectRole = (r: RoleItem) => {
    setSelectedRoleId(r.id);
    setCheckedIds(r.permissionIds || []);
  };

  const togglePerm = (id: number) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    if (!selectedRole) return;
    toastConfirm({
      title: `Lưu ma trận quyền cho "${selectedRole.nameVi}"?`,
      description: `Sẽ áp dụng ${checkedIds.length} quyền cho tất cả tài khoản thuộc vai trò này.`,
      confirmLabel: "Lưu phân quyền",
      onConfirm: async () => {
        setSaving(true);
        try {
          const res = await fetch(`/api/admin/roles/${selectedRole.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              nameVi: selectedRole.nameVi,
              nameEn: selectedRole.nameEn,
              description: selectedRole.description,
              permissionIds: checkedIds,
            }),
          });
          if (!res.ok) {
            toast.error("Lưu phân quyền thất bại.");
            return;
          }
          toast.success("Đã cập nhật phân quyền RBAC thành công!");
          load();
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const grouped = permissions.reduce<Record<string, PermissionItem[]>>((acc, p) => {
    if (!acc[p.module]) acc[p.module] = [];
    acc[p.module].push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Vai trò &amp; Phân quyền (RBAC)</h1>
        <p className="text-xs text-inkMuted mt-0.5">
          Phân quyền chi tiết theo từng module CMS (Xem / Tạo / Sửa / Xóa) cho từng nhóm tài khoản.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Danh sách Vai trò</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRole(r)}
                className={`w-full rounded-[8px] border p-3 text-left transition-colors cursor-pointer ${
                  r.id === selectedRoleId
                    ? "border-vermilion bg-vermilion/5"
                    : "border-borderWarm bg-paper/40 hover:bg-paper"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-ink">{r.nameVi}</span>
                  <Badge variant="secondary">{r.usersCount} user</Badge>
                </div>
                <div className="text-[11px] font-semibold text-inkMuted mt-0.5">{r.code}</div>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-vermilion" />
                <span>Ma trận quyền: {selectedRole?.nameVi || "—"}</span>
              </CardTitle>
              <CardDescription>{selectedRole?.description}</CardDescription>
            </div>
            <Button onClick={handleSave} disabled={saving || !selectedRole}>
              <Save className="h-4 w-4" />
              <span>Lưu phân quyền</span>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-borderWarm/70">
              {Object.entries(grouped).map(([mod, perms]) => (
                <div key={mod} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-ink">
                    {mod}
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    {perms.map((p) => (
                      <label
                        key={p.id}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-inkMuted cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checkedIds.includes(p.id)}
                          onChange={() => togglePerm(p.id)}
                          className="h-4 w-4 accent-vermilion rounded"
                        />
                        <span>{p.action}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
