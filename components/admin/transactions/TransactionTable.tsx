'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Eye, Loader2, Search, Trash2, X } from 'lucide-react';
import { rupiah, type Transaction } from './data';

interface TransactionTableProps {
  transactions: Transaction[];
  query: string;
  setQuery: (q: string) => void;
  onOpenDetail: (trx: Transaction) => void;
  onDelete: (id: number) => void;
  /** Hapus banyak transaksi sekaligus. Kembalikan false jika gagal agar dialog tetap terbuka. */
  onDeleteMany: (ids: number[]) => Promise<boolean | void>;
}

const card = 'rounded-[22px] bg-[#1c1c1c] text-[#ededed]';
const iconBtn = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#262626] transition-colors hover:bg-[#333]';
const GRID = 'grid-cols-[76px_1.2fr_1.5fr_1.8fr_1.2fr_1fr_1fr_96px]';
const PREVIEW_LIMIT = 5;

const statusBadge = (status: Transaction['status']) => {
  switch (status) {
    case 'Success':
      return 'bg-[#e8e2b8]/10 text-[#e8e2b8]';
    case 'Pending':
      return 'bg-amber-500/10 text-amber-400';
    case 'Cancelled':
      return 'bg-red-500/10 text-red-400';
    default:
      return 'bg-white/5 text-[#6b6b68]';
  }
};

function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      aria-label={label}
      className="h-4 w-4 cursor-pointer accent-[#e8e2b8]"
    />
  );
}

function BulkDeleteModal({
  invoices,
  isSubmitting,
  onClose,
  onConfirm,
}: {
  invoices: string[];
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSubmitting, onClose]);

  const preview = invoices.slice(0, PREVIEW_LIMIT);
  const rest = invoices.length - preview.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bulk-delete-title"
        className={`${card} max-h-[90vh] w-full max-w-[420px] overflow-y-auto p-5 shadow-2xl`}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4a1f1c]/50 text-[#ff9a90]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h2 id="bulk-delete-title" className="text-[16px] font-medium">
              Delete {invoices.length} transaction{invoices.length > 1 ? 's' : ''}
            </h2>
          </div>
          <button type="button" onClick={onClose} disabled={isSubmitting} aria-label="Close" className={iconBtn}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-[13px] text-[#8a8a86]">Are you sure you want to delete:</p>
        <ul className="mt-2 grid gap-1 rounded-xl bg-[#262626] px-3 py-2.5 text-[12px]">
          {preview.map((inv) => (
            <li key={inv} className="truncate text-[#ededed]">{inv}</li>
          ))}
          {rest > 0 && <li className="text-[#8a8a86]">and {rest} more…</li>}
        </ul>
        <p className="mt-3 text-[12px] text-[#8a8a86]">This action cannot be undone.</p>

        <div className="mt-6 flex flex-col-reverse justify-end gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/10 px-5 text-[13px] text-[#ededed] transition-colors hover:bg-white/5 disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#4a1f1c] px-5 text-[13px] font-medium text-[#ff9a90] transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete selected
          </button>
        </div>
      </div>
    </div>
  );
}

export function TransactionTable({
  transactions,
  query,
  setQuery,
  onOpenDetail,
  onDelete,
  onDeleteMany,
}: TransactionTableProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Buang pilihan yang barisnya sudah tidak ada (mis. baru dihapus lewat tombol per baris)
  useEffect(() => {
    setSelectedIds((prev) => prev.filter((id) => transactions.some((t) => t.id === id)));
  }, [transactions]);

  const handleQuery = (q: string) => {
    setQuery(q);
    setSelectedIds([]); // supaya baris yang tersembunyi pencarian tidak ikut terhapus
  };

  const allSelected = transactions.length > 0 && transactions.every((t) => selectedIds.includes(t.id));
  const someSelected = !allSelected && transactions.some((t) => selectedIds.includes(t.id));

  const toggleSelect = (id: number) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toggleSelectAll = (checked: boolean) => setSelectedIds(checked ? transactions.map((t) => t.id) : []);

  const selected = transactions.filter((t) => selectedIds.includes(t.id));

  const confirmDelete = async () => {
    setDeleting(true);
    const ok = await onDeleteMany(selectedIds);
    setDeleting(false);
    if (ok !== false) {
      setSelectedIds([]);
      setConfirmOpen(false);
    }
  };

  return (
    <section className={card}>
      <div className="flex flex-col justify-between gap-3 p-4 pb-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <h1 className="text-[18px] font-medium">Transactions Management</h1>
          <p className="mt-0.5 text-[12px] text-[#8a8a86]">
            {selectedIds.length > 0
              ? `${selectedIds.length} of ${transactions.length} selected`
              : `${transactions.length} transactions total`}
          </p>
        </div>
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <label className="flex h-10 w-full items-center gap-2 rounded-full bg-[#262626] px-4 text-[12px] sm:w-[240px]">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <input
              value={query}
              onChange={(e) => handleQuery(e.target.value)}
              placeholder="Search invoice or tenant name"
              className="w-full bg-transparent outline-none placeholder:text-[#6b6b68]"
            />
          </label>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-[#4a1f1c] px-5 text-[13px] text-[#ff9a90] transition-colors hover:bg-[#4a1f1c]/40 sm:w-auto"
            >
              <Trash2 className="h-4 w-4" /> Delete selected ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Tabel: tablet & desktop */}
      <div className="hidden overflow-x-auto md:block">
        <div className="min-w-[930px]">
          <div className={`grid ${GRID} bg-[#161616] px-5 py-2.5 text-[11px] text-[#8a8a86]`}>
            <span className="flex items-center gap-2">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onChange={toggleSelectAll}
                label="Select all transactions"
              />
              No
            </span>
            <span>Invoice</span>
            <span>Tenant Name</span>
            <span>Boarding House & Room</span>
            <span>Amount</span>
            <span>Status</span>
            <span>Date</span>
            <span className="text-right">Actions</span>
          </div>
          <ul>
            {transactions.length === 0 ? (
              <li className="px-5 py-10 text-center text-[12px] text-[#8a8a86]">No transactions found.</li>
            ) : (
              transactions.map((trx, index) => (
                <li
                  key={trx.id}
                  className={`grid ${GRID} items-center border-t border-white/5 px-5 py-3.5 text-[12px] transition-colors hover:bg-white/[0.03] ${
                    selectedIds.includes(trx.id) ? 'bg-white/[0.05]' : ''
                  }`}
                >
                  <span className="flex items-center gap-2 text-[#8a8a86]">
                    <Checkbox
                      checked={selectedIds.includes(trx.id)}
                      onChange={() => toggleSelect(trx.id)}
                      label={`Select ${trx.invoice}`}
                    />
                    {index + 1}
                  </span>
                  <span className="font-medium text-[#e8e2b8]">{trx.invoice}</span>
                  <span className="truncate text-[#ededed]">{trx.tenantName}</span>
                  <span className="truncate text-[#8a8a86]">
                    <span className="block text-[#ededed]">{trx.boardingHouse}</span>
                    <span className="text-[10px]">{trx.room}</span>
                  </span>
                  <span className="font-medium text-[#ededed]">{rupiah(trx.amount)}</span>
                  <span>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${statusBadge(trx.status)}`}>
                      {trx.status}
                    </span>
                  </span>
                  <span className="text-[#8a8a86]">{trx.date}</span>
                  <span className="flex justify-end gap-1.5">
                    <button type="button" onClick={() => onOpenDetail(trx)} className={iconBtn} aria-label={`View invoice ${trx.invoice}`}>
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(trx.id)}
                      className={`${iconBtn} hover:!bg-[#4a1f1c] hover:text-[#ff9a90]`}
                      aria-label={`Delete ${trx.invoice}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Kartu: mobile */}
      <div className="md:hidden">
        {transactions.length > 0 && (
          <label className="flex cursor-pointer items-center gap-2.5 border-t border-white/5 bg-[#161616] px-4 py-3 text-[12px] text-[#8a8a86]">
            <Checkbox
              checked={allSelected}
              indeterminate={someSelected}
              onChange={toggleSelectAll}
              label="Select all transactions"
            />
            Select all
          </label>
        )}
        {transactions.length === 0 && (
          <p className="border-t border-white/5 px-4 py-10 text-center text-[12px] text-[#8a8a86]">No transactions found.</p>
        )}
        <ul>
          {transactions.map((trx, index) => {
            const isSelected = selectedIds.includes(trx.id);
            return (
              <li key={trx.id} className={`border-t border-white/5 p-4 text-[12px] ${isSelected ? 'bg-white/[0.05]' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="flex shrink-0 items-center gap-2 text-[#8a8a86]">
                    <Checkbox checked={isSelected} onChange={() => toggleSelect(trx.id)} label={`Select ${trx.invoice}`} />
                    <span className="w-4 text-right">{index + 1}</span>
                  </div>
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span className="truncate font-medium text-[#e8e2b8]">{trx.invoice}</span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${statusBadge(trx.status)}`}>
                      {trx.status}
                    </span>
                  </div>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 pl-[3.25rem]">
                  <div>
                    <dt className="text-[10px] text-[#8a8a86]">Tenant</dt>
                    <dd className="truncate">{trx.tenantName}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#8a8a86]">Date</dt>
                    <dd>{trx.date}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#8a8a86]">Boarding house & room</dt>
                    <dd className="truncate">{trx.boardingHouse} · {trx.room}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#8a8a86]">Amount</dt>
                    <dd className="font-medium">{rupiah(trx.amount)}</dd>
                  </div>
                </dl>

                <div className="mt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => onOpenDetail(trx)} aria-label={`View invoice ${trx.invoice}`} className={`${iconBtn} !h-10 !w-10`}>
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(trx.id)}
                    aria-label={`Delete ${trx.invoice}`}
                    className={`${iconBtn} !h-10 !w-10 hover:!bg-[#4a1f1c] hover:text-[#ff9a90]`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {confirmOpen && (
        <BulkDeleteModal
          invoices={selected.map((t) => t.invoice)}
          isSubmitting={deleting}
          onClose={() => setConfirmOpen(false)}
          onConfirm={confirmDelete}
        />
      )}
    </section>
  );
}