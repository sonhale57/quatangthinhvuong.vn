"use client";

import { CmsCrudManager, StatusBadge } from "@/components/admin/cms-crud-manager";
import { formatVnd } from "@/lib/utils";

export default function AdminProductsPage() {
  return (
    <CmsCrudManager
      resource="products"
      title="Quản lý Sản phẩm (Hộp Quà Tết)"
      description="Quản lý bộ sưu tập hộp quà, mã combo, giá niêm yết, màu nền Hero Slider và dữ liệu SEO/GEO."
      defaultValues={{
        nameVi: "",
        nameEn: "",
        shortNameVi: "",
        slug: "",
        comboCode: "COMBO 1 - 106",
        price: 580000,
        jarSpecVi: "",
        designDescVi: "",
        itemsVi: "",
        heroBg: "#8B1E24",
        accentColor: "#E5C168",
        themeKey: "peacock-red",
        status: "PUBLISHED",
        seoTitleVi: "",
        answerCapsuleVi: "",
        includeInLlms: true,
        isFeaturedHero: true,
      }}
      columns={[
        {
          accessorKey: "comboCode",
          header: "Mã Combo",
          cell: ({ row }) => (
            <span className="font-extrabold text-antiqueGold">
              {String(row.original.comboCode || "")}
            </span>
          ),
        },
        {
          accessorKey: "nameVi",
          header: "Tên hộp quà",
          cell: ({ row }) => (
            <div>
              <div className="font-extrabold text-ink">{String(row.original.nameVi || "")}</div>
              <div className="text-[11px] text-inkMuted">/{String(row.original.slug || "")}</div>
            </div>
          ),
        },
        {
          accessorKey: "price",
          header: "Giá tham khảo",
          cell: ({ row }) => (
            <span className="font-extrabold text-vermilion">
              {formatVnd(String(row.original.price || 0))}
            </span>
          ),
        },
        {
          accessorKey: "jarSpecVi",
          header: "Quy cách",
        },
        {
          accessorKey: "status",
          header: "Trạng thái",
          cell: ({ row }) => <StatusBadge status={String(row.original.status || "DRAFT")} />,
        },
      ]}
      fields={[
        { name: "nameVi", label: "Tên sản phẩm (VI)", type: "text", required: true },
        { name: "nameEn", label: "Product Name (EN)", type: "text" },
        { name: "slug", label: "Slug URL (tự sinh nếu trống)", type: "text" },
        { name: "comboCode", label: "Mã Combo", type: "text", required: true },
        { name: "price", label: "Giá (VNĐ)", type: "number", required: true },
        { name: "jarSpecVi", label: "Quy cách (VI)", type: "text", placeholder: "VD: 3 Hũ Thiếc + Vang Đỏ" },
        { name: "heroBg", label: "Màu nền Hero Slider (Hex)", type: "text", placeholder: "#8B1E24" },
        {
          name: "status",
          label: "Trạng thái",
          type: "select",
          options: [
            { value: "PUBLISHED", label: "Published" },
            { value: "DRAFT", label: "Draft" },
            { value: "ARCHIVED", label: "Archived" },
          ],
        },
        { name: "designDescVi", label: "Mô tả thiết kế (VI)", type: "textarea" },
        {
          name: "itemsVi",
          label: "Danh sách tặng phẩm (mỗi dòng 1 món)",
          type: "json-lines",
          placeholder: "Mứt Gừng Sấy Dẻo 100g\nRượu Vang Đỏ Molino",
        },
        { name: "seoTitleVi", label: "SEO Title (VI)", type: "text" },
        {
          name: "answerCapsuleVi",
          label: "GEO Answer Capsule (40–60 từ cho AI Search / llms.txt)",
          type: "textarea",
        },
        { name: "isFeaturedHero", label: "Hiển thị trên Hero Slider", type: "checkbox" },
        { name: "includeInLlms", label: "Đưa vào /llms.txt (GEO)", type: "checkbox" },
      ]}
    />
  );
}
