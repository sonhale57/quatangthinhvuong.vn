"use client";

import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";

interface ToastConfirmOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void | Promise<void>;
}

/**
 * Confirmation toast before executing destructive or sensitive actions.
 */
export function toastConfirm({
  title,
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  destructive = false,
  onConfirm,
}: ToastConfirmOptions) {
  toast.custom(
    (t) => (
      <div className="w-[360px] rounded-[8px] border border-borderWarm bg-white p-4 shadow-lg text-ink font-sans">
        <div className="flex items-start gap-3">
          <div
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] ${
              destructive ? "bg-red-50 text-red-600" : "bg-vermilion/10 text-vermilion"
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div className="flex-1 space-y-1">
            <div className="text-sm font-extrabold text-ink">{title}</div>
            {description && (
              <p className="text-xs text-inkMuted leading-relaxed">{description}</p>
            )}
            <div className="flex items-center justify-end gap-2 pt-2.5">
              <button
                type="button"
                onClick={() => toast.dismiss(t)}
                className="rounded-[8px] border border-borderWarm bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:bg-paperAlt transition-colors"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={async () => {
                  toast.dismiss(t);
                  await onConfirm();
                }}
                className={`rounded-[8px] px-3 py-1.5 text-xs font-bold text-white transition-colors ${
                  destructive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-vermilion hover:bg-vermilionDark"
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    ),
    { duration: 12000 }
  );
}
