"use client";

import { useEffect, useState } from "react";
import { CmsCrudManager } from "@/components/admin/cms-crud-manager";
import { Badge } from "@/components/ui/badge";

export default function AdminUsersPage() {
  const [roleOptions, setRoleOptions] = useState<{ value: string; label: string }[]>([
    { value: "1", label: "Super Administrator" },
  ]);

  useEffect(() => {
    fetch("/api/admin/roles")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.roles) && d.roles.length > 0) {
          setRoleOptions(
            d.roles.map((r: { id: number; nameVi: string; code: string }) => ({
              value: String(r.id),
              label: `${r.nameVi} (${r.code})`,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <CmsCrudManager
      resource="users"
      title="Quản lý Người dùng"
      description="Tạo tài khoản quản trị, biên tập viên, chuyên viên B2B và gán vai trò phân quyền."
      defaultValues={{
        fullName: "",
        email: "",
        password: "",
        roleId: roleOptions[0]?.value || "1",
        isActive: true,
      }}
      columns={[
        {
          accessorKey: "fullName",
          header: "Họ và tên",
          cell: ({ row }) => (
            <div>
              <div className="font-extrabold text-ink">{String(row.original.fullName || "")}</div>
              <div className="text-[11px] text-inkMuted">{String(row.original.email || "")}</div>
            </div>
          ),
        },
        {
          id: "role",
          header: "Vai trò",
          cell: ({ row }) => {
            const role = row.original.role as { nameVi?: string } | undefined;
            return <Badge variant="secondary">{role?.nameVi || "N/A"}</Badge>;
          },
        },
        {
          accessorKey: "isActive",
          header: "Trạng thái",
          cell: ({ row }) => (
            <Badge variant={row.original.isActive ? "success" : "destructive"}>
              {row.original.isActive ? "Hoạt động" : "Đã khóa"}
            </Badge>
          ),
        },
      ]}
      fields={[
        { name: "fullName", label: "Họ và tên", type: "text", required: true },
        { name: "email", label: "Email đăng nhập", type: "text", required: true },
        {
          name: "password",
          label: "Mật khẩu (tối thiểu 8 ký tự, để trống nếu không đổi khi sửa)",
          type: "text",
          placeholder: "ChangeMe@2026!",
        },
        {
          name: "roleId",
          label: "Vai trò phân quyền",
          type: "select",
          required: true,
          options: roleOptions,
        },
        { name: "isActive", label: "Kích hoạt tài khoản", type: "checkbox" },
      ]}
    />
  );
}
