"use client";

import { CmsCrudManager, StatusBadge } from "@/components/admin/cms-crud-manager";

export default function AdminPostsPage() {
  return (
    <CmsCrudManager
      resource="posts"
      title="Quản lý Bài viết & Tin tức"
      description="Biên tập bài viết chuẩn SEO & GEO (Answer Capsule + JSON-LD Article + llms.txt)."
      defaultValues={{
        titleVi: "",
        titleEn: "",
        slug: "",
        excerptVi: "",
        contentVi: "",
        contentEn: "",
        coverTheme: "vermilion",
        readTimeMinutes: 4,
        status: "PUBLISHED",
        seoTitleVi: "",
        answerCapsuleVi: "",
        includeInLlms: true,
      }}
      columns={[
        {
          accessorKey: "titleVi",
          header: "Tiêu đề bài viết",
          cell: ({ row }) => (
            <div>
              <div className="font-extrabold text-ink">{String(row.original.titleVi || "")}</div>
              <div className="text-[11px] text-inkMuted">/tin-tuc/{String(row.original.slug || "")}</div>
            </div>
          ),
        },
        {
          accessorKey: "readTimeMinutes",
          header: "Thời gian đọc",
          cell: ({ row }) => <span>{String(row.original.readTimeMinutes || 4)} phút</span>,
        },
        {
          accessorKey: "status",
          header: "Trạng thái",
          cell: ({ row }) => <StatusBadge status={String(row.original.status || "DRAFT")} />,
        },
      ]}
      fields={[
        { name: "titleVi", label: "Tiêu đề (VI)", type: "text", required: true },
        { name: "titleEn", label: "Title (EN)", type: "text" },
        { name: "slug", label: "Slug URL", type: "text" },
        { name: "readTimeMinutes", label: "Số phút đọc", type: "number" },
        {
          name: "coverTheme",
          label: "Tông màu bìa",
          type: "select",
          options: [
            { value: "vermilion", label: "Đỏ Son (Vermilion)" },
            { value: "emerald", label: "Xanh Cổ Vịt (Emerald)" },
            { value: "cobalt", label: "Xanh Coban (Cobalt)" },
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
        { name: "excerptVi", label: "Mô tả ngắn (VI)", type: "textarea", required: true },
        { name: "contentVi", label: "Nội dung chi tiết (VI)", type: "textarea", required: true },
        { name: "contentEn", label: "Content (EN)", type: "textarea" },
        { name: "seoTitleVi", label: "SEO Meta Title", type: "text" },
        { name: "answerCapsuleVi", label: "GEO Answer Capsule (AI Overview / llms.txt)", type: "textarea" },
        { name: "includeInLlms", label: "Đưa vào /llms.txt", type: "checkbox" },
      ]}
    />
  );
}
