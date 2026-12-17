"use client";

import { useRef, useState } from "react";

export interface AdminBankItem {
  _id: string;
  name: string;
  logoUrl: string | null;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface BankFormModalProps {
  bank: AdminBankItem | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const ALLOWED_TYPES = [".png", ".svg", ".webp"];
const MAX_SIZE = 1024 * 1024;

export function BankFormModal({ bank, onClose, onSaved }: BankFormModalProps) {
  const [name, setName] = useState(bank?.name || "");
  const [order, setOrder] = useState(String(bank?.order ?? ""));
  const [isActive, setIsActive] = useState(bank ? bank.isActive : true);
  const [logoUrl, setLogoUrl] = useState<string | null>(bank?.logoUrl || null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    const ext = "." + (file.name.split(".").pop() || "").toLowerCase();
    if (!ALLOWED_TYPES.includes(ext)) {
      setError("Logo must be a PNG, SVG, or WEBP file.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("Logo file must be 1MB or smaller.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/banks/upload-logo", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Logo upload failed");
      }
      setLogoUrl(json.data?.url || null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Logo upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Bank name is required.");
      return;
    }
    if (order !== "" && (Number.isNaN(Number(order)) || Number(order) < 0)) {
      setError("Order must be a non-negative number.");
      return;
    }

    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: name.trim(),
        logoUrl,
        isActive,
      };
      if (order !== "") payload.order = Number(order);

      const res = await fetch(
        bank ? `/api/admin/banks/${bank._id}` : "/api/admin/banks",
        {
          method: bank ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to save bank");
      }
      onSaved(json.message || (bank ? "Bank updated successfully" : "Bank created successfully"));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save bank");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <h2 className="text-base font-bold">{bank ? "Edit Bank" : "Add Bank"}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-700 text-lg leading-none"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="bank-name">
              Bank Name *
            </label>
            <input
              id="bank-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. HDFC Bank"
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5" htmlFor="bank-order">
              Display Order
            </label>
            <input
              id="bank-order"
              type="number"
              min={0}
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              placeholder="Auto (next)"
              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold mb-1.5">
              Logo (PNG, SVG, WEBP · max 1MB)
            </span>
            <div className="flex items-center gap-3">
              <div className="w-[120px] h-[60px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#D3A479] flex items-center justify-center overflow-hidden shrink-0">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoUrl} alt="Bank logo preview" className="w-full h-full object-contain p-1" />
                ) : (
                  <span className="text-[11px] font-semibold text-[#124446] text-center px-1">
                    No logo
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".png,.svg,.webp,image/png,image/svg+xml,image/webp"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="text-xs file:mr-2 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 file:text-xs file:font-semibold"
                />
                {uploading && <span className="text-[11px] text-zinc-500">Uploading...</span>}
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoUrl(null)}
                    className="self-start text-[11px] font-semibold text-rose-600 hover:underline"
                  >
                    Remove logo
                  </button>
                )}
              </div>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              No logo → the page shows a gold tile with the bank name.
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded border-zinc-300"
            />
            Active (show on Home Loan page)
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-300 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : bank ? "Save Changes" : "Create Bank"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
