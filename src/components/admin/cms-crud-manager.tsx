"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable, type PaginationState } from "./data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toastConfirm } from "@/lib/toast-confirm";

export interface FieldConfig {
  name: string;
  label: string;
  type: "text" | "number" | "textarea" | "select" | "checkbox" | "json-lines";
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  section?: "main" | "en" | "seo";
}

interface CmsCrudManagerProps {
  resource: string;
  title: string;
  description: string;
  fields: FieldConfig[];
  columns: ColumnDef<Record<string, unknown>, unknown>[];
  defaultValues: Record<string, unknown>;
}

export function CmsCrudManager({
  resource,
  title,
  description,
  fields,
  columns,
  defaultValues,
}: CmsCrudManagerProps) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formState, setFormState] = useState<Record<string, unknown>>(defaultValues);
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(
    async (page = pagination.page, pageSize = pagination.pageSize, q = search) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(pageSize),
          ...(q ? { search: q } : {}),
        });
        const res = await fetch(`/api/admin/cms/${resource}?${params.toString()}`, {
          cache: "no-store",
        });
        const json = await res.json();
        if (!res.ok) {
          toast.error(json.error || "Không thể tải dữ liệu.");
          return;
        }
        setItems(json.items || []);
        setPagination(json.pagination);
      } catch {
        toast.error("Lỗi kết nối máy chủ.");
      } finally {
        setLoading(false);
      }
    },
    [resource, pagination.page, pagination.pageSize, search]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchItems(1, pagination.pageSize, search);
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openCreate = () => {
    setEditingId(null);
    setFormState({ ...defaultValues });
    setModalOpen(true);
  };

  const openEdit = (row: Record<string, unknown>) => {
    setEditingId(Number(row.id));
    const prepared: Record<string, unknown> = { ...defaultValues, ...row };
    for (const f of fields) {
      if (f.type === "json-lines" && Array.isArray(row[f.name])) {
        prepared[f.name] = (row[f.name] as string[]).join("\n");
      }
    }
    setFormState(prepared);
    setModalOpen(true);
  };

  const handleDelete = (row: Record<string, unknown>) => {
    toastConfirm({
      title: "Xác nhận xóa bản ghi?",
      description: `Hành động này không thể hoàn tác. Bạn chắc chắn muốn xóa #${row.id}?`,
      confirmLabel: "Xóa ngay",
      cancelLabel: "Hủy",
      destructive: true,
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/admin/cms/${resource}/${row.id}`, {
            method: "DELETE",
          });
          const data = await res.json();
          if (!res.ok) {
            toast.error(data.error || "Xóa thất bại.");
            return;
          }
          toast.success("Đã xóa thành công!");
          fetchItems(pagination.page, pagination.pageSize, search);
        } catch {
          toast.error("Lỗi kết nối máy chủ.");
        }
      },
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toastConfirm({
      title: editingId ? "Xác nhận cập nhật?" : "Xác nhận tạo mới?",
      description: "Dữ liệu sẽ được lưu trực tiếp vào cơ sở dữ liệu MySQL.",
      confirmLabel: editingId ? "Cập nhật" : "Tạo mới",
      cancelLabel: "Hủy",
      onConfirm: async () => {
        setSaving(true);
        try {
          const payload: Record<string, unknown> = { ...formState };
          for (const f of fields) {
            if (f.type === "json-lines") {
              payload[f.name] = String(formState[f.name] || "")
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean);
            } else if (f.type === "number") {
              payload[f.name] = Number(formState[f.name] || 0);
            }
          }

          const url = editingId
            ? `/api/admin/cms/${resource}/${editingId}`
            : `/api/admin/cms/${resource}`;
          const res = await fetch(url, {
            method: editingId ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          if (!res.ok) {
            toast.error(data.error || "Lưu thất bại.");
            return;
          }
          toast.success(editingId ? "Cập nhật thành công!" : "Tạo mới thành công!");
          setModalOpen(false);
          fetchItems(pagination.page, pagination.pageSize, search);
        } catch {
          toast.error("Lỗi kết nối máy chủ.");
        } finally {
          setSaving(false);
        }
      },
    });
  };

  const actionColumn: ColumnDef<Record<string, unknown>, unknown> = {
    id: "actions",
    header: "Thao tác",
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => openEdit(row.original)}
          title="Chỉnh sửa"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={() => handleDelete(row.original)}
          title="Xóa"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    ),
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
          <p className="text-xs text-inkMuted mt-0.5">{description}</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          <span>Tạo mới</span>
        </Button>
      </div>

      <DataTable
        columns={[...columns, actionColumn]}
        data={items}
        pagination={pagination}
        onPageChange={(p) => fetchItems(p, pagination.pageSize, search)}
        onPageSizeChange={(size) => fetchItems(1, size, search)}
        search={search}
        onSearchChange={setSearch}
        loading={loading}
      />

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingId ? `Chỉnh sửa #${editingId}` : `Thêm mới — ${title}`}</DialogTitle>
            <DialogDescription>
              Hỗ trợ nội dung song ngữ VI / EN và tối ưu SEO / GEO (Answer Capsule &amp; llms.txt).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fields.map((f) => {
                const isWide = f.type === "textarea" || f.type === "json-lines";
                return (
                  <div key={f.name} className={`space-y-1.5 ${isWide ? "sm:col-span-2" : ""}`}>
                    <Label htmlFor={`field-${f.name}`}>
                      {f.label} {f.required && <span className="text-vermilion">*</span>}
                    </Label>

                    {f.type === "textarea" || f.type === "json-lines" ? (
                      <Textarea
                        id={`field-${f.name}`}
                        required={f.required}
                        placeholder={f.placeholder}
                        value={String(formState[f.name] ?? "")}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, [f.name]: e.target.value }))
                        }
                      />
                    ) : f.type === "select" ? (
                      <select
                        id={`field-${f.name}`}
                        value={String(formState[f.name] ?? "")}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, [f.name]: e.target.value }))
                        }
                        className="flex h-9 w-full rounded-[8px] border border-borderWarm bg-paper/50 px-3 text-sm text-ink focus:outline-none focus:border-vermilion"
                      >
                        {f.options?.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    ) : f.type === "checkbox" ? (
                      <label className="flex items-center gap-2 pt-1 text-xs font-bold text-ink cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(formState[f.name])}
                          onChange={(e) =>
                            setFormState((prev) => ({ ...prev, [f.name]: e.target.checked }))
                          }
                          className="h-4 w-4 accent-vermilion rounded"
                        />
                        <span>Kích hoạt</span>
                      </label>
                    ) : (
                      <Input
                        id={`field-${f.name}`}
                        type={f.type}
                        required={f.required}
                        placeholder={f.placeholder}
                        value={String(formState[f.name] ?? "")}
                        onChange={(e) =>
                          setFormState((prev) => ({ ...prev, [f.name]: e.target.value }))
                        }
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Đang lưu..." : editingId ? "Lưu thay đổi" : "Tạo mới"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const variant =
    status === "PUBLISHED" || status === "WON"
      ? "success"
      : status === "DRAFT" || status === "NEW"
      ? "warning"
      : "secondary";
  return <Badge variant={variant}>{status}</Badge>;
}
