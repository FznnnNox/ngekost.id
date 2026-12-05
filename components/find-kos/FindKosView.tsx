'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import FilterBar, {
  distanceOptions,
  priceOptions,
  type PriceRange,
  type SelectOption,
} from '@/components/find-kos/FilterBar';
import ResultsHeader, {
  type Sort,
  type TypeFilter,
  typeFilters,
} from '@/components/find-kos/ResultsHeader';
import KosCard from '@/components/find-kos/KosCard';
import KosMapDynamic from '@/components/find-kos/KosMapDynamic';
import {
  fetchDynamicKosList,
  formatPrice,
  type Kos,
} from '@/components/find-kos/data';

const priceMatch = (price: number, range: PriceRange) =>
  range === 'any' ||
  (range === 'low' && price < 500_000) ||
  (range === 'mid' && price >= 500_000 && price <= 1_000_000) ||
  (range === 'high' && price > 1_000_000);

export default function FindKosView() {
  const [kosList, setKosList] = useState<Kos[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState('');
  const [price, setPrice] = useState<PriceRange>('any');
  // 0 berarti mencakup semua jarak (tanpa batas maksimal)
  const [maxDistance, setMaxDistance] = useState<number>(0);
  const [type, setType] = useState<TypeFilter>('All');
  const [sort, setSort] = useState<Sort>('nearest');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const mapSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      const data = await fetchDynamicKosList();
      if (!active) return;
      setKosList(data);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  // Opsi harga dinamis sesuai data kosan yang tersedia
  const dynamicPriceChoices = useMemo<SelectOption<PriceRange>[]>(() => {
    if (kosList.length === 0) return priceOptions;

    const prices = kosList.map((k) => k.price).filter((p) => Number.isFinite(p));
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);

    const choices: SelectOption<PriceRange>[] = [
      {
        value: 'any',
        label: `All prices (${formatPrice(minP)} - ${formatPrice(maxP)})`,
      },
    ];

    if (prices.some((p) => p < 500_000)) {
      choices.push({ value: 'low', label: 'Under Rp 500K' });
    }
    if (prices.some((p) => p >= 500_000 && p <= 1_000_000)) {
      choices.push({ value: 'mid', label: 'Rp 500K - 1M' });
    }
    if (prices.some((p) => p > 1_000_000)) {
      choices.push({ value: 'high', label: 'Above Rp 1M' });
    }

    return choices;
  }, [kosList]);

  // Opsi jarak dinamis agar mencakup jarak terjauh dari seluruh data kosan
  const dynamicDistanceChoices = useMemo<SelectOption<number>[]>(() => {
    if (kosList.length === 0) return distanceOptions;

    const maxActualMeters = Math.max(
      ...kosList.map((k) => k.distance).filter((d) => Number.isFinite(d) && d > 0),
      0,
    );
    const maxKmLabel = `${Math.max(0.1, maxActualMeters / 1000).toFixed(1)} km`;

    const base: SelectOption<number>[] = [
      {
        value: 0,
        label: maxActualMeters > 0 ? `All distances (up to ${maxKmLabel})` : 'Any distance',
      },
      { value: 500, label: 'Within 0.5 km' },
      { value: 1000, label: 'Within 1.0 km' },
      { value: 1500, label: 'Within 1.5 km' },
      { value: 3000, label: 'Within 3.0 km' },
    ];

    // Jika ada kosan di atas 3 km, tambahkan batas atas dinamis yang mencakup semua data
    if (maxActualMeters > 3000) {
      const roundedUpMeters = Math.ceil(maxActualMeters / 500) * 500;
      base.push({
        value: roundedUpMeters,
        label: `Within ${(roundedUpMeters / 1000).toFixed(1)} km`,
      });
    }

    return base;
  }, [kosList]);

  const base = useMemo(() => {
    const q = query.trim().toLowerCase();
    return kosList.filter(
      (k) =>
        (q === '' ||
          k.name.toLowerCase().includes(q) ||
          k.area.toLowerCase().includes(q)) &&
        priceMatch(k.price, price) &&
        (maxDistance <= 0 || k.distance <= maxDistance),
    );
  }, [kosList, query, price, maxDistance]);

  const counts = useMemo(
    () =>
      Object.fromEntries(
        typeFilters.map((t) => [
          t,
          t === 'All' ? base.length : base.filter((k) => k.type === t).length,
        ]),
      ) as Record<TypeFilter, number>,
    [base],
  );

  const shown = useMemo(() => {
    const list = base.filter((k) => type === 'All' || k.type === type);
    const sorted = [...list];
    if (sort === 'nearest') sorted.sort((a, b) => a.distance - b.distance);
    if (sort === 'cheapest') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'priciest') sorted.sort((a, b) => b.price - a.price);
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [base, type, sort]);

  const handleSelectKos = (id: number) => {
    setSelectedId(id === 0 ? null : id);
    if (id !== 0 && typeof window !== 'undefined' && window.innerWidth < 1024) {
      mapSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  };

  const reset = () => {
    setQuery('');
    setPrice('any');
    setMaxDistance(0);
    setType('All');
    setSort('nearest');
    setSelectedId(null);
  };

  return (
    <div className="mx-auto max-w-[1280px]">
      <FilterBar
        query={query}
        onQuery={setQuery}
        price={price}
        onPrice={setPrice}
        priceChoices={dynamicPriceChoices}
        maxDistance={maxDistance}
        onMaxDistance={setMaxDistance}
        distanceChoices={dynamicDistanceChoices}
        onReset={reset}
        onSubmit={() =>
          document
            .getElementById('results')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_380px]">
        <div
          ref={mapSectionRef}
          className="h-[380px] lg:sticky lg:top-24 lg:order-2 lg:h-[calc(100vh-8rem)] lg:min-h-[560px]"
        >
          <KosMapDynamic
            items={shown}
            selectedId={selectedId}
            hoveredId={hoveredId}
            onSelect={handleSelectKos}
          />
        </div>

        <section
          id="results"
          aria-label="Kosan results"
          className="scroll-mt-24 rounded-[28px] bg-white p-5 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.25)] ring-1 ring-black/5 sm:p-6 lg:order-1"
        >
          <ResultsHeader
            type={type}
            onType={setType}
            counts={counts}
            sort={sort}
            onSort={setSort}
          />

          {loading ? (
            <div className="mt-6 rounded-2xl border border-black/10 p-10 text-center text-[14px] text-[#777]">
              Loading kosan near UNPAM Serang…
            </div>
          ) : shown.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-black/15 p-10 text-center text-[14px] text-[#777]">
              No kosan matches your filters.{' '}
              <button
                type="button"
                onClick={reset}
                className="font-medium text-[#111] underline underline-offset-4"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((k) => (
                <KosCard
                  key={k.id}
                  kos={k}
                  selected={k.id === selectedId}
                  onSelect={handleSelectKos}
                  onHover={setHoveredId}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}