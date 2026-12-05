'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Loader2 } from 'lucide-react';
import { type User } from './data';

interface UserTableProps {
  users: User[];
  query: string;
  setQuery: (q: string) => void;
  loading?: boolean;
  onOpenAdd: () => void;
  onOpenEdit: (user: User) => void;
  onDelete: (id: number) => void;
  onBulkDelete?: (ids: number[]) => Promise<void> | void;
}

const card = 'rounded-[22px] bg-[#1c1c1c] text-[#ededed]';
const btnPrimary =
  'w-full sm:w-auto inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#e8e2b8] px-5 text-[13px] font-medium text-[#111] transition-opacity hover:opacity-90';
const iconBtn =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#262626] transition-colors hover:bg-[#333]';
const gridCols = 'grid-cols-[36px_44px_2fr_2fr_1fr_1fr_100px]';

export function UserTable({
  users,
  query,
  setQuery,
  loading = false,
  onOpenAdd,
  onOpenEdit,
  onDelete,
  onBulkDelete,
}: UserTableProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const visibleIds = useMemo(() => users.map((u) => u.id), [users]);

  useEffect(() => {
    setSelectedIds((prev) => prev.filter((id) => visibleIds.includes(id)));
  }, [visibleIds]);

  const isAllSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const isIndeterminate =
    !isAllSelected && visibleIds.some((id) => selectedIds.includes(id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0 || bulkDeleting) return;

    const confirmed = window.confirm(
      `Hapus ${selectedIds.length} user yang dipilih? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;

    setBulkDeleting(true);
    try {
      if (onBulkDelete) {
        await onBulkDelete(selectedIds);
      } else {
        for (const id of selectedIds) {
          await onDelete(id);
        }
      }
      setSelectedIds([]);
    } finally {
      setBulkDeleting(false);
    }
  };

  return (
    <section className={card}>
      <div className="flex flex-col justify-between gap-3 p-4 pb-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <h1 className="text-[18px] font-medium">Users Management</h1>
          <p className="mt-0.5 text-[12px] text-[#8a8a86]">
            {users.length} users total
            {selectedIds.length > 0 && (
              <span className="ml-2 text-[#e8e2b8]">
                · {selectedIds.length} selected
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {selectedIds.length > 0 && (
            <button
              type="button"
              disabled={bulkDeleting}
              onClick={handleBulkDelete}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#4a1f1c] px-4 text-[12px] font-medium text-[#ff9a90] transition-colors hover:bg-[#5d2622] disabled:opacity-50 sm:w-auto"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {bulkDeleting
                ? 'Deleting...'
                : `Delete selected (${selectedIds.length})`}
            </button>
          )}
          <label className="flex h-10 w-full items-center gap-2 rounded-full bg-[#262626] px-4 text-[12px] sm:w-[220px]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#8a8a86]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or email"
              className="w-full bg-transparent outline-none placeholder:text-[#6b6b68]"
            />
          </label>
          <button type="button" onClick={onOpenAdd} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add User
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[780px]">
          <div
            className={`grid ${gridCols} items-center bg-[#161616] px-5 py-2.5 text-[11px] text-[#8a8a86]`}
          >
            <span>
              <input
                type="checkbox"
                aria-label="Select all users"
                checked={isAllSelected}
                ref={(el) => {
                  if (el) el.indeterminate = isIndeterminate;
                }}
                onChange={toggleSelectAll}
                className="h-4 w-4 cursor-pointer rounded border-white/20 bg-[#262626] accent-[#e8e2b8]"
              />
            </span>
            <span>No</span>
            <span>Name</span>
            <span>Email</span>
            <span>Role</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 px-5 py-12 text-[13px] text-[#8a8a86]">
              <Loader2 className="h-4 w-4 animate-spin text-[#e8e2b8]" />
              Loading users...
            </div>
          ) : (
            <ul>
              {users.length === 0 ? (
                <li className="px-5 py-10 text-center text-[12px] text-[#8a8a86]">
                  No users found.
                </li>
              ) : (
                users.map((u, index) => {
                  const isSelected = selectedIds.includes(u.id);
                  return (
                    <li
                      key={u.id}
                      className={`grid ${gridCols} items-center border-t border-white/5 px-5 py-3.5 text-[12px] transition-colors ${
                        isSelected
                          ? 'bg-white/[0.04]'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <span>
                        <input
                          type="checkbox"
                          aria-label={`Select ${u.name}`}
                          checked={isSelected}
                          onChange={() => toggleSelectOne(u.id)}
                          className="h-4 w-4 cursor-pointer rounded border-white/20 bg-[#262626] accent-[#e8e2b8]"
                        />
                      </span>
                      <span className="font-medium text-[#8a8a86]">
                        {index + 1}
                      </span>
                      <span className="flex min-w-0 items-center gap-2 font-medium text-[#ededed]">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/5 bg-[#262626] text-[11px] font-semibold text-[#e8e2b8]">
                          {u.name.charAt(0)}
                        </span>
                        <span className="truncate">{u.name}</span>
                      </span>
                      <span className="truncate text-[#8a8a86]">{u.email}</span>
                      <span>
                        <span className="inline-block rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-[#e8e2b8]">
                          {u.role}
                        </span>
                      </span>
                      <span>
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] ${
                            u.status === 'Active'
                              ? 'bg-[#e8e2b8]/10 text-[#e8e2b8]'
                              : 'bg-white/5 text-[#6b6b68]'
                          }`}
                        >
                          {u.status}
                        </span>
                      </span>
                      <span className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(u)}
                          className={iconBtn}
                          aria-label={`Edit ${u.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(u.id)}
                          className={`${iconBtn} hover:!bg-[#4a1f1c] hover:text-[#ff9a90]`}
                          aria-label={`Delete ${u.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    </li>
                  );
                })
              )}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}