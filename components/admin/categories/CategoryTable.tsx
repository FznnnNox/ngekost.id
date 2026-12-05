'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Loader2 } from 'lucide-react';
import { type Category } from './data';

interface CategoryTableProps {
  categories: Category[];
  query: string;
  setQuery: (q: string) => void;
  loading?: boolean;
  onOpenAdd: () => void;
  onOpenEdit: (cat: Category) => void;
  onDelete: (id: number) => void;
  onBulkDelete?: (ids: number[]) => Promise<void> | void;
}

const card = 'rounded-[22px] bg-[#1c1c1c] text-[#ededed]';
const btnPrimary =
  'w-full sm:w-auto inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#e8e2b8] px-5 text-[13px] font-medium text-[#111] transition-opacity hover:opacity-90';
const iconBtn =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#262626] transition-colors hover:bg-[#333]';
const gridCols = 'grid-cols-[36px_44px_2fr_2fr_100px]';

export function CategoryTable({
  categories,
  query,
  setQuery,
  loading = false,
  onOpenAdd,
  onOpenEdit,
  onDelete,
  onBulkDelete,
}: CategoryTableProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const visibleIds = useMemo(() => categories.map((c) => c.id), [categories]);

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
      `Hapus ${selectedIds.length} category yang dipilih? Tindakan ini tidak bisa dibatalkan.`,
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
          <h1 className="text-[18px] font-medium">Categories</h1>
          <p className="mt-0.5 text-[12px] text-[#8a8a86]">
            {categories.length} categories total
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
              placeholder="Search category name"
              className="w-full bg-transparent outline-none placeholder:text-[#6b6b68]"
            />
          </label>
          <button type="button" onClick={onOpenAdd} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add Category
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[580px]">
          <div
            className={`grid ${gridCols} items-center bg-[#161616] px-5 py-2.5 text-[11px] text-[#8a8a86]`}
          >
            <span>
              <input
                type="checkbox"
                aria-label="Select all categories"
                checked={isAllSelected}
                ref={(el) => {
                  if (el) el.indeterminate = isIndeterminate;
                }}
                onChange={toggleSelectAll}
                className="h-4 w-4 cursor-pointer rounded border-white/20 bg-[#262626] accent-[#e8e2b8]"
              />
            </span>
            <span>No</span>
            <span>Category Name</span>
            <span>Slug</span>
            <span className="text-right">Actions</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 px-5 py-12 text-[13px] text-[#8a8a86]">
              <Loader2 className="h-4 w-4 animate-spin text-[#e8e2b8]" />
              Loading categories...
            </div>
          ) : (
            <ul>
              {categories.length === 0 ? (
                <li className="px-5 py-10 text-center text-[12px] text-[#8a8a86]">
                  No categories found.
                </li>
              ) : (
                categories.map((c, index) => {
                  const isSelected = selectedIds.includes(c.id);
                  return (
                    <li
                      key={c.id}
                      className={`grid ${gridCols} items-center border-t border-white/5 px-5 py-3.5 text-[12px] transition-colors ${
                        isSelected
                          ? 'bg-white/[0.04]'
                          : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <span>
                        <input
                          type="checkbox"
                          aria-label={`Select ${c.name}`}
                          checked={isSelected}
                          onChange={() => toggleSelectOne(c.id)}
                          className="h-4 w-4 cursor-pointer rounded border-white/20 bg-[#262626] accent-[#e8e2b8]"
                        />
                      </span>
                      <span className="font-medium text-[#8a8a86]">
                        {index + 1}
                      </span>
                      <span className="font-medium text-[#ededed]">
                        {c.name}
                      </span>
                      <span className="text-[#8a8a86]">/{c.slug}</span>
                      <span className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(c)}
                          className={iconBtn}
                          aria-label={`Edit ${c.name}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(c.id)}
                          className={`${iconBtn} hover:!bg-[#4a1f1c] hover:text-[#ff9a90]`}
                          aria-label={`Delete ${c.name}`}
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