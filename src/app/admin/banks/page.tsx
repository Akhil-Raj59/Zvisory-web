"use client";

import { useCallback, useEffect, useState } from "react";
import { BankFormModal, type AdminBankItem } from "@/components/admin/bank/BankFormModal";

export default function AdminBanksPage() {
  const [banks, setBanks] = useState<AdminBankItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<AdminBankItem | null>(null);

  const fetchBanks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/banks");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to load banks");
      }
      setBanks(json.data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error loading banks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBanks();
  }, [fetchBanks]);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleToggleActive = async (bank: AdminBankItem) => {
    try {
      const res = await fetch(`/api/admin/banks/${bank._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !bank.isActive }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to update status");
      showSuccess(`Bank "${bank.name}" ${bank.isActive ? "disabled" : "enabled"}`);
      fetchBanks();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= banks.length) return;
    const reordered = [...banks];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setBanks(reordered);

    try {
      const res = await fetch("/api/admin/banks/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: reordered.map((b) => b._id) }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to reorder banks");
      fetchBanks();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to reorder banks");
      fetchBanks();
    }
  };

  const handleDelete = async (bank: AdminBankItem) => {
    if (!window.confirm(`Delete bank "${bank.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/banks/${bank._id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Failed to delete bank");
      showSuccess(`Bank "${bank.name}" deleted`);
      fetchBanks();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete bank");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bank Management</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage the banks shown on the Home Loan page. Banks without a logo show a gold tile with the bank name.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingBank(null);
            setModalOpen(true);
          }}
          className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
        >
          <span>+</span> Add Bank
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-xs text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>✅ {successMsg}</span>
          <button onClick={() => setSuccessMsg(null)} className="text-xs font-bold">✕</button>
        </div>
      )}

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-zinc-500">
            Loading banks...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-rose-600 dark:text-rose-400 space-y-3">
            <p>⚠️ {error}</p>
            <button
              onClick={() => fetchBanks()}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 text-zinc-800"
            >
              Retry
            </button>
          </div>
        ) : banks.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <span className="text-3xl">🏦</span>
            <h3 className="text-base font-bold">No banks yet</h3>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto">
              Add your first bank. When no banks exist, the Home Loan page shows 5 gold placeholder tiles.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingBank(null);
                setModalOpen(true);
              }}
              className="inline-block px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700"
            >
              + Add Bank
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
                <tr>
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Bank</th>
                  <th className="py-3 px-4">Logo</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {banks.map((bank, idx) => (
                  <tr key={bank._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-xs text-zinc-500 w-5">{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => handleMove(idx, -1)}
                          disabled={idx === 0}
                          className="px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 text-xs disabled:opacity-30 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          title="Move up"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMove(idx, 1)}
                          disabled={idx === banks.length - 1}
                          className="px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 text-xs disabled:opacity-30 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          title="Move down"
                        >
                          ↓
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{bank.name}</td>
                    <td className="py-3.5 px-4">
                      {bank.logoUrl ? (
                        <div className="w-[100px] h-[50px] rounded-lg bg-[#D3A479] overflow-hidden flex items-center justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={bank.logoUrl}
                            alt={bank.name}
                            className="w-full h-full object-contain p-1"
                            loading="lazy"
                          />
                        </div>
                      ) : (
                        <div className="w-[100px] h-[50px] rounded-lg bg-[#D3A479] flex items-center justify-center text-[11px] font-semibold text-[#124446] text-center px-1">
                          {bank.name}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(bank)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          bank.isActive
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        {bank.isActive ? "Active" : "Disabled"}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBank(bank);
                            setModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(bank)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <BankFormModal
          bank={editingBank}
          onClose={() => {
            setModalOpen(false);
            setEditingBank(null);
          }}
          onSaved={(msg) => {
            setModalOpen(false);
            setEditingBank(null);
            showSuccess(msg);
            fetchBanks();
          }}
        />
      )}
    </div>
  );
}
