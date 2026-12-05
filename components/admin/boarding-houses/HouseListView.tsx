'use client';

import React, { useEffect, useRef } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { categories, cities, rupiah, type BoardingHouse, type Bonus, type Room } from '@/components/admin/boarding-houses/data';

interface HouseListViewProps {
  houses: BoardingHouse[];
  rooms: Room[];
  bonuses: Bonus[];
  query: string;
  setQuery: (q: string) => void;
  onSelectHouse: (id: number) => void;
  onDeleteHouse: (id: number) => void;
  onStartCreate: () => void;
  selectedIds: number[];
  onToggleSelect: (id: number) => void;
  onToggleSelectAll: (checked: boolean) => void;
  onDeleteSelected: () => void;
}

const card = 'rounded-[22px] bg-[#1c1c1c] text-[#ededed]';
const btnPrimary =
  'w-full sm:w-auto inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#e8e2b8] px-5 text-[13px] font-medium text-[#111] transition-opacity hover:opacity-90';
const iconBtn =
  'flex h-8 w-8 items-center justify-center rounded-full bg-[#262626] transition-colors hover:bg-[#333]';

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

export function HouseListView({
  houses,
  rooms,
  bonuses,
  query,
  setQuery,
  onSelectHouse,
  onDeleteHouse,
  onStartCreate,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onDeleteSelected,
}: HouseListViewProps) {
  const allSelected = houses.length > 0 && houses.every((h) => selectedIds.includes(h.id));
  const someSelected = !allSelected && houses.some((h) => selectedIds.includes(h.id));

  return (
    <section className={card}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 pb-4">
        <div>
          <h1 className="text-[18px] font-medium">Boarding Houses</h1>
          <p className="mt-0.5 text-[12px] text-[#8a8a86]">{selectedIds.length > 0 ? `${selectedIds.length} of ${houses.length} selected` : `${houses.length} listings`}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <label className="flex h-10 w-full sm:w-[220px] items-center gap-2 rounded-full bg-[#262626] px-4 text-[12px]">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or address"
              className="w-full bg-transparent outline-none placeholder:text-[#6b6b68]"
            />
          </label>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={onDeleteSelected}
              className="w-full sm:w-auto inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#4a1f1c] px-5 text-[13px] text-[#ff9a90] transition-colors hover:bg-[#4a1f1c]/40"
            >
              <Trash2 className="h-4 w-4" /> Delete selected ({selectedIds.length})
            </button>
          )}
          <button type="button" onClick={onStartCreate} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add boarding house
          </button>
        </div>
      </div>

      <div className="hidden overflow-x-auto md:block">
        <div className="min-w-[840px]">
          <div className="grid grid-cols-[76px_2.2fr_1fr_1fr_1.2fr_0.8fr_0.8fr_96px] bg-[#161616] px-5 py-2.5 text-[11px] text-[#8a8a86]">
            <span className="flex items-center gap-2">
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected}
                onChange={onToggleSelectAll}
                label="Select all boarding houses"
              />
              No
            </span>
            {['Boarding house', 'City', 'Category', 'Price / month', 'Rooms', 'Bonuses', ''].map(
              (h) => (
                <span key={h}>{h}</span>
              )
            )}
          </div>
          <ul>
            {houses.length === 0 && (
              <li className="px-5 py-10 text-center text-[12px] text-[#8a8a86]">No boarding houses found.</li>
            )}
            {houses.map((h, index) => (
              <li
                key={h.id}
                className={`grid grid-cols-[76px_2.2fr_1fr_1fr_1.2fr_0.8fr_0.8fr_96px] items-center border-t border-white/5 px-5 py-3 text-[12px] transition-colors hover:bg-white/[0.03] ${
                  selectedIds.includes(h.id) ? 'bg-white/[0.05]' : ''
                }`}
              >
                <span className="flex items-center gap-2 text-[#8a8a86]">
                  <Checkbox
                    checked={selectedIds.includes(h.id)}
                    onChange={() => onToggleSelect(h.id)}
                    label={`Select ${h.name}`}
                  />
                  {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectHouse(h.id)}
                  className="flex items-center gap-3 text-left min-w-0"
                >
                  <img
                    src={h.thumbnail || '/assets/image01.png'}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-xl bg-[#262626] object-cover"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-[13px]">{h.name}</span>
                    <span className="block truncate text-[10px] text-[#8a8a86]">/{h.slug}</span>
                  </span>
                </button>
                <span>{cities.find((c) => c.id === h.cityId)?.name}</span>
                <span>{categories.find((c) => c.id === h.categoryId)?.name}</span>
                <span>{rupiah(h.price)}</span>
                <span>{rooms.filter((r) => r.boardingHouseId === h.id).length}</span>
                <span>{bonuses.filter((b) => b.boardingHouseId === h.id).length}</span>
                <span className="flex justify-end gap-1.5">
                  <button type="button" onClick={() => onSelectHouse(h.id)} className={iconBtn}>
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHouse(h.id)}
                    className={`${iconBtn} hover:!bg-[#4a1f1c] hover:text-[#ff9a90]`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* Tampilan mobile: satu kartu per boarding house */}
      <div className="md:hidden">
        {houses.length > 0 && (
          <label className="flex cursor-pointer items-center gap-2.5 border-t border-white/5 bg-[#161616] px-4 py-3 text-[12px] text-[#8a8a86]">
            <Checkbox
              checked={allSelected}
              indeterminate={someSelected}
              onChange={onToggleSelectAll}
              label="Select all boarding houses"
            />
            Select all
          </label>
        )}

        {houses.length === 0 && (
          <p className="border-t border-white/5 px-4 py-10 text-center text-[12px] text-[#8a8a86]">
            No boarding houses found.
          </p>
        )}

        <ul>
          {houses.map((h, index) => {
            const selected = selectedIds.includes(h.id);
            return (
              <li
                key={h.id}
                className={`border-t border-white/5 p-4 text-[12px] ${selected ? 'bg-white/[0.05]' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex shrink-0 items-center gap-2 text-[#8a8a86]">
                    <Checkbox
                      checked={selected}
                      onChange={() => onToggleSelect(h.id)}
                      label={`Select ${h.name}`}
                    />
                    <span className="w-4 text-right">{index + 1}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectHouse(h.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <img
                      src={h.thumbnail || '/assets/image01.png'}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-xl bg-[#262626] object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-[14px]">{h.name}</span>
                      <span className="block truncate text-[11px] text-[#8a8a86]">/{h.slug}</span>
                    </span>
                  </button>
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 pl-[3.25rem]">
                  <div>
                    <dt className="text-[10px] text-[#8a8a86]">City</dt>
                    <dd>{cities.find((c) => c.id === h.cityId)?.name ?? '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#8a8a86]">Category</dt>
                    <dd>{categories.find((c) => c.id === h.categoryId)?.name ?? '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#8a8a86]">Price / month</dt>
                    <dd>{rupiah(h.price)}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-[#8a8a86]">Rooms · Bonuses</dt>
                    <dd>
                      {rooms.filter((r) => r.boardingHouseId === h.id).length} ·{' '}
                      {bonuses.filter((b) => b.boardingHouseId === h.id).length}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectHouse(h.id)}
                    aria-label={`Edit ${h.name}`}
                    className={`${iconBtn} !h-10 !w-10`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHouse(h.id)}
                    aria-label={`Delete ${h.name}`}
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
    </section>
  );
}