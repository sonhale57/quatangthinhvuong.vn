"use client";

import { CmsCrudManager, StatusBadge } from "@/components/admin/cms-crud-manager";

export default function AdminServicesPage() {
  return (
    <CmsCrudManager
      resource="services"
      title="Quản lý Dịch vụ Doanh nghiệp"
      description="Quản lý các gói dịch vụ thiết kế hộp mỹ thuật, ép kim logo 48h, giao hàng đa điểm."
      defaultValues={{
        titleVi: "",
        titleEn: "",
        slug: "",
        summaryVi: "",
        summaryEn: "",
        contentVi: "",
        icon: "Sparkles",
        status: "PUBLISHED",
        sortOrder: 0,
        includeInLlms: true,
      }}
      columns={[
        {
          accessorKey: "titleVi",
          header: "Tên dịch vụ",
          cell: ({ row }) => (
            <div>
              <div className="font-extrabold text-ink">{String(row.original.titleVi || "")}</div>
              <div className="text-[11px] text-inkMuted">/dich-vu/{String(row.original.slug || "")}</div>
            </div>
          ),
        },
        { accessorKey: "summaryVi", header: "Mô tả tóm tắt" },
        {
          accessorKey: "status",
          header: "Trạng thái",
          cell: ({ row }) => <StatusBadge status={String(row.original.status || "DRAFT")} />,
        },
      ]}
      fields={[
        { name: "titleVi", label: "Tên dịch vụ (VI)", type: "text", required: true },
        { name: "titleEn", label: "Service Name (EN)", type: "text" },
        { name: "slug", label: "Slug URL", type: "text" },
        { name: "sortOrder", label: "Thứ tự hiển thị", type: "number" },
        { name: "summaryVi", label: "Tóm tắt (VI)", type: "textarea", required: true },
        { name: "summaryEn", label: "Summary (EN)", type: "textarea" },
        { name: "contentVi", label: "Mô tả chi tiết (VI)", type: "textarea" },
        {
          name: "status",
          label: "Trạng thái",
          type: "select",
          options: [
            { value: "PUBLISHED", label: "Published" },
            { value: "DRAFT", label: "Draft" },
          ],
        },
        { name: "includeInLlms", label: "Đưa vào /llms.txt", type: "checkbox" },
      ]}
    />
  );
}
