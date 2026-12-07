"use client";

import { CmsCrudManager, StatusBadge } from "@/components/admin/cms-crud-manager";

export default function AdminPagesPage() {
  return (
    <CmsCrudManager
      resource="pages"
      title="Quản lý Trang tĩnh (Pages)"
      description="Tạo và chỉnh sửa các trang giới thiệu, chính sách B2B và landing pages tùy chỉnh."
      defaultValues={{
        titleVi: "",
        titleEn: "",
        slug: "",
        template: "DEFAULT",
        contentVi: "",
        contentEn: "",
        status: "PUBLISHED",
        seoTitleVi: "",
        answerCapsuleVi: "",
        includeInLlms: true,
      }}
      columns={[
        {
          accessorKey: "titleVi",
          header: "Tên trang",
          cell: ({ row }) => (
            <div>
              <div className="font-extrabold text-ink">{String(row.original.titleVi || "")}</div>
              <div className="text-[11px] text-inkMuted">/trang/{String(row.original.slug || "")}</div>
            </div>
          ),
        },
        { accessorKey: "template", header: "Template" },
        {
          accessorKey: "status",
          header: "Trạng thái",
          cell: ({ row }) => <StatusBadge status={String(row.original.status || "DRAFT")} />,
        },
      ]}
      fields={[
        { name: "titleVi", label: "Tiêu đề trang (VI)", type: "text", required: true },
        { name: "titleEn", label: "Page Title (EN)", type: "text" },
        { name: "slug", label: "Slug URL", type: "text" },
        {
          name: "template",
          label: "Giao diện mẫu",
          type: "select",
          options: [
            { value: "DEFAULT", label: "Default" },
            { value: "ABOUT", label: "About Us" },
            { value: "POLICY", label: "Policy / B2B Terms" },
            { value: "LANDING", label: "Landing Page" },
          ],
        },
        {
          name: "status",
          label: "Trạng thái",
          type: "select",
          options: [
            { value: "PUBLISHED", label: "Published" },
            { value: "DRAFT", label: "Draft" },
          ],
        },
        { name: "contentVi", label: "Nội dung (VI)", type: "textarea", required: true },
        { name: "contentEn", label: "Content (EN)", type: "textarea" },
        { name: "answerCapsuleVi", label: "GEO Answer Capsule", type: "textarea" },
        { name: "includeInLlms", label: "Đưa vào /llms.txt", type: "checkbox" },
      ]}
    />
  );
}
