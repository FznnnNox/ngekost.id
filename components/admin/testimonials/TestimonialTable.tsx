'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Search, Star, Trash2 } from 'lucide-react';
import { type Testimonial } from './data';

interface TestimonialTableProps {
  testimonials: Testimonial[];
  query: string;
  setQuery: (q: string) => void;
  onOpenDetail: (item: Testimonial) => void;
  onDelete: (id: number) => void;
  onBulkDelete?: (ids: number[]) => Promise<void> | void;
}

const card = 'rounded-[22px] bg-[#1c1c1c] text-[#ededed]';
const iconBtn =
  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#262626] transition-colors hover:bg-[#333]';
const gridCols = 'grid-cols-[36px_44px_1.5fr_1.1fr_2.4fr_0.9fr_96px]';

export function TestimonialTable({
  testimonials,
  query,
  setQuery,
  onOpenDetail,
  onDelete,
  onBulkDelete,
}: TestimonialTableProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);

  const visibleIds = useMemo(
    () => testimonials.map((t) => t.id),
    [testimonials],
  );

  // Bersihkan ID yang sudah tidak ada di daftar (misal setelah hapus / filter)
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
      `Hapus ${selectedIds.length} testimonial yang dipilih? Tindakan ini tidak bisa dibatalkan.`,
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
          <h1 className="text-[18px] font-medium">Testimonials Management</h1>
          <p className="mt-0.5 text-[12px] text-[#8a8a86]">
            {testimonials.length} testimonials total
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
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#4a1f1c] px-4 text-[12px] font-medium text-[#ff9a90] transition-colors hover:bg-[#5d2622] disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {bulkDeleting
                ? 'Deleting...'
                : `Delete selected (${selectedIds.length})`}
            </button>
          )}

          <label className="flex h-10 w-full items-center gap-2 rounded-full bg-[#262626] px-4 text-[12px] sm:w-[240px]">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reviewer name"
              className="w-full bg-transparent outline-none placeholder:text-[#6b6b68]"
            />
          </label>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[860px]">
          <div
            className={`grid ${gridCols} items-center bg-[#161616] px-5 py-2.5 text-[11px] text-[#8a8a86]`}
          >
            <span>
              <input
                type="checkbox"
                aria-label="Select all testimonials"
                checked={isAllSelected}
                ref={(el) => {
                  if (el) el.indeterminate = isIndeterminate;
                }}
                onChange={toggleSelectAll}
                className="h-4 w-4 cursor-pointer rounded border-white/20 bg-[#262626] accent-[#e8e2b8]"
              />
            </span>
            <span>No</span>
            <span>Reviewer</span>
            <span>Role</span>
            <span>Content</span>
            <span>Rating</span>
            <span className="text-right">Actions</span>
          </div>

          <ul>
            {testimonials.length === 0 ? (
              <li className="px-5 py-10 text-center text-[12px] text-[#8a8a86]">
                No testimonials found.
              </li>
            ) : (
              testimonials.map((t, index) => {
                const isSelected = selectedIds.includes(t.id);
                return (
                  <li
                    key={t.id}
                    className={`grid ${gridCols} items-center border-t border-white/5 px-5 py-3.5 text-[12px] transition-colors ${
                      isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <span>
                      <input
                        type="checkbox"
                        aria-label={`Select review by ${t.name}`}
                        checked={isSelected}
                        onChange={() => toggleSelectOne(t.id)}
                        className="h-4 w-4 cursor-pointer rounded border-white/20 bg-[#262626] accent-[#e8e2b8]"
                      />
                    </span>
                    <span className="font-medium text-[#8a8a86]">
                      {index + 1}
                    </span>
                    <span className="flex min-w-0 items-center gap-2.5 font-medium text-[#ededed]">
                      <img
                        src={t.avatar || '/assets/image01.png'}
                        alt=""
                        className="h-8 w-8 shrink-0 rounded-full border border-white/10 bg-[#262626] object-cover"
                      />
                      <span className="truncate">{t.name}</span>
                    </span>
                    <span className="truncate text-[#8a8a86]">{t.role}</span>
                    <span className="truncate pr-4 text-[#ededed]">
                      {t.content}
                    </span>
                    <span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#e8e2b8]/10 px-2 py-0.5 text-[11px] font-medium text-[#e8e2b8]">
                        <Star className="h-3 w-3 fill-[#e8e2b8]" /> {t.rating}.0
                      </span>
                    </span>
                    <span className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(t)}
                        className={iconBtn}
                        aria-label={`View review by ${t.name}`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(t.id)}
                        className={`${iconBtn} hover:!bg-[#4a1f1c] hover:text-[#ff9a90]`}
                        aria-label={`Delete review by ${t.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}