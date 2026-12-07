"use client";

import { CmsCrudManager } from "@/components/admin/cms-crud-manager";
import { Badge } from "@/components/ui/badge";

export default function AdminCategoriesPage() {
  return (
    <CmsCrudManager
      resource="categories"
      title="Quản lý Danh mục (Categories)"
      description="Phân loại bộ sưu tập sản phẩm, chuyên mục bài viết và nhóm dịch vụ."
      defaultValues={{
        type: "PRODUCT",
        nameVi: "",
        nameEn: "",
        slug: "",
        descriptionVi: "",
        sortOrder: 0,
        isActive: true,
      }}
      columns={[
        {
          accessorKey: "type",
          header: "Loại",
          cell: ({ row }) => <Badge variant="secondary">{String(row.original.type || "")}</Badge>,
        },
        {
          accessorKey: "nameVi",
          header: "Tên danh mục (VI)",
          cell: ({ row }) => (
            <span className="font-extrabold text-ink">{String(row.original.nameVi || "")}</span>
          ),
        },
        { accessorKey: "nameEn", header: "Name (EN)" },
        { accessorKey: "slug", header: "Slug" },
        {
          accessorKey: "isActive",
          header: "Hiển thị",
          cell: ({ row }) => (
            <Badge variant={row.original.isActive ? "success" : "outline"}>
              {row.original.isActive ? "Active" : "Hidden"}
            </Badge>
          ),
        },
      ]}
      fields={[
        {
          name: "type",
          label: "Phân loại",
          type: "select",
          required: true,
          options: [
            { value: "PRODUCT", label: "Product Collection" },
            { value: "POST", label: "Post Category" },
            { value: "SERVICE", label: "Service Category" },
          ],
        },
        { name: "nameVi", label: "Tên danh mục (VI)", type: "text", required: true },
        { name: "nameEn", label: "Category Name (EN)", type: "text" },
        { name: "slug", label: "Slug URL", type: "text" },
        { name: "sortOrder", label: "Thứ tự", type: "number" },
        { name: "descriptionVi", label: "Mô tả (VI)", type: "textarea" },
        { name: "isActive", label: "Đang hoạt động", type: "checkbox" },
      ]}
    />
  );
}
