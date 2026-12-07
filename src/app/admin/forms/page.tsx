"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, type PaginationState } from "@/components/admin/data-table";
import { Button } from "@/components/ui/button";
import { toastConfirm } from "@/lib/toast-confirm";

interface LeadRow {
  id: number;
  contactName: string;
  contactPhone: string;
  companyName: string | null;
  quantityRange: string | null;
  collectionRef: string | null;
  note: string | null;
  status: string;
  createdAt: string;
}

export default function AdminFormsPage() {
  const [items, setItems] = useState<LeadRow[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    async (page = 1, pageSize = pagination.pageSize, q = search, st = statusFilter) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(pageSize),
          ...(q ? { search: q } : {}),
          ...(st !== "ALL" ? { status: st } : {}),
        });
        const res = await fetch(`/api/admin/cms/submissions?${params.toString()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        setItems(json.items || []);
        if (json.pagination) setPagination(json.pagination);
      } catch {
        toast.error("Không thể tải danh sách yêu cầu.");
      } finally {
        setLoading(false);
      }
    },
    [pagination.pageSize, search, statusFilter]
  );

  useEffect(() => {
    const t = setTimeout(() => load(1, pagination.pageSize, search, statusFilter), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter]);

  const handleStatusChange = (row: LeadRow, nextStatus: string) => {
    toastConfirm({
      title: `Chuyển trạng thái #${row.id} sang ${nextStatus}?`,
      description: `Khách hàng: ${row.contactName} (${row.contactPhone})`,
      confirmLabel: "Cập nhật",
      onConfirm: async () => {
        const res = await fetch(`/api/admin/cms/submissions/${row.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        });
        if (!res.ok) {
          toast.error("Cập nhật trạng thái thất bại.");
          return;
        }
        toast.success("Đã cập nhật trạng thái xử lý.");
        load(pagination.page, pagination.pageSize, search, statusFilter);
      },
    });
  };

  const handleDelete = (row: LeadRow) => {
    toastConfirm({
      title: "Xác nhận xóa yêu cầu?",
      description: `Xóa yêu cầu từ ${row.contactName} (${row.contactPhone})?`,
      confirmLabel: "Xóa ngay",
      destructive: true,
      onConfirm: async () => {
        const res = await fetch(`/api/admin/cms/submissions/${row.id}`, { method: "DELETE" });
        if (!res.ok) {
          toast.error("Xóa thất bại.");
          return;
        }
        toast.success("Đã xóa yêu cầu.");
        load(pagination.page, pagination.pageSize, search, statusFilter);
      },
    });
  };

  const columns: ColumnDef<LeadRow, unknown>[] = [
    {
      accessorKey: "contactName",
      header: "Người liên hệ",
      cell: ({ row }) => (
        <div>
          <div className="font-extrabold text-ink">{row.original.contactName}</div>
          <div className="text-[11px] font-bold text-vermilion">{row.original.contactPhone}</div>
        </div>
      ),
    },
    {
      accessorKey: "companyName",
      header: "Doanh nghiệp",
      cell: ({ row }) => <span>{row.original.companyName || "—"}</span>,
    },
    {
      accessorKey: "collectionRef",
      header: "Nhu cầu",
      cell: ({ row }) => (
        <div>
          <div className="font-bold text-ink">{row.original.collectionRef || "Tư vấn chung"}</div>
          <div className="text-[11px] text-inkMuted">{row.original.quantityRange || ""}</div>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Trạng thái",
      cell: ({ row }) => (
        <select
          value={row.original.status}
          onChange={(e) => handleStatusChange(row.original, e.target.value)}
          className="h-8 rounded-[8px] border border-borderWarm bg-paper px-2 text-xs font-bold text-ink"
        >
          {["NEW", "CONTACTED", "QUOTED", "WON", "ARCHIVED"].map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      ),
    },
    {
      id: "actions",
      header: "Thao tác",
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 text-red-600 hover:bg-red-50"
          onClick={() => handleDelete(row.original)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Quản lý Biểu mẫu &amp; Yêu cầu B2B</h1>
        <p className="text-xs text-inkMuted mt-0.5">
          Theo dõi toàn bộ yêu cầu báo giá gửi từ trang người dùng, phân loại trạng thái chăm sóc khách hàng.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={items}
        pagination={pagination}
        onPageChange={(p) => load(p, pagination.pageSize, search, statusFilter)}
        onPageSizeChange={(size) => load(1, size, search, statusFilter)}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm theo tên, SĐT, tên công ty..."
        loading={loading}
        toolbarExtra={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-[8px] border border-borderWarm bg-white px-3 text-xs font-bold text-ink"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="NEW">NEW</option>
            <option value="CONTACTED">CONTACTED</option>
            <option value="QUOTED">QUOTED</option>
            <option value="WON">WON</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        }
      />
    </div>
  );
}
