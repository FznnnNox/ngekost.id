'use client';

import React, { useState, useEffect, useMemo } from 'react';
import SectionHeading from '@/components/sections/SectionHeading';
import ListingFilters from '@/components/listings/ListingFilters';
import ListingCard from '@/components/listings/ListingCard';
import { type Filter, type Listing, type Tag } from '@/components/listings/data';
import { categories, cities } from '@/components/admin/boarding-houses/data';
import * as api from '@/components/admin/boarding-houses/api';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import {
  fetchRoadDistanceMeters,
  formatKm,
} from '@/lib/campus-distance';

type EnrichedListing = Listing & { id: number; distanceMeters: number };

export default function ListingsSection() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('All');
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [listings, setListings] = useState<EnrichedListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    async function initData() {
      try {
        const { data: authData } = await supabase.auth.getSession();
        const userId = authData.session?.user?.id || null;
        setCurrentUserId(userId);

        const [{ houses, rooms, bonuses }, userWishlist] = await Promise.all([
          api.fetchAll(),
          userId ? api.fetchUserWishlist(userId) : Promise.resolve([]),
        ]);

        setSavedIds(new Set(userWishlist));

        const mappedListings: EnrichedListing[] = await Promise.all(
          houses.map(async (house) => {
            const cat = categories.find((c) => c.id === house.categoryId);
            const kind = (
              cat?.name === 'Male' || cat?.name === 'Female' || cat?.name === 'Mixed'
                ? cat.name
                : 'Mixed'
            ) as 'Male' | 'Female' | 'Mixed';

            const cityObj = cities.find((c) => c.id === house.cityId);
            const areaName = cityObj ? cityObj.name : 'Serang';

            const houseRooms = rooms.filter((r) => r.boardingHouseId === house.id);
            const totalLeft = houseRooms.filter((r) => r.isAvailable).length;
            const validSqFt = houseRooms.find((r) => Number(r.squareFeet) > 0)?.squareFeet;
            const sizeStr = validSqFt ? `${validSqFt} m²` : '12 m²';

            const hasCoords =
              typeof house.latitude === 'number' &&
              typeof house.longitude === 'number' &&
              Number.isFinite(house.latitude) &&
              Number.isFinite(house.longitude) &&
              !(house.latitude === 0 && house.longitude === 0);

            const distMeters = hasCoords
              ? await fetchRoadDistanceMeters(house.latitude, house.longitude)
              : 1000;

            const isSuteraRecommended = /sutera\s*residence/i.test(house.name);

            const houseBonuses = bonuses.filter((b) => b.boardingHouseId === house.id);
            const tags = houseBonuses.map((b) => b.name as Tag);

            return {
              id: house.id,
              slug: house.slug || String(house.id),
              name: house.name,
              area: `${house.address || ''}, ${areaName}`.replace(/^,\s*/, ''),
              type: kind,
              rating: 4.8,
              reviews: 100,
              price: `Rp ${house.price.toLocaleString('id-ID')}`,
              size: sizeStr,
              distanceLabel: `${formatKm(distMeters)} to UNPAM`,
              distanceMeters: distMeters,
              isRecommended: isSuteraRecommended,
              left: totalLeft > 0 ? totalLeft : 1,
              tags,
              img: house.thumbnail || '/assets/image01.png',
            };
          }),
        );

        setListings(mappedListings);
      } catch (err) {
        console.error('Gagal memuat data listings:', err);
      } finally {
        setLoading(false);
      }
    }

    initData();
  }, []);

  const shown = useMemo(() => {
    const filtered = listings.filter((l) => filter === 'All' || l.type === filter);
    return [...filtered].sort((a, b) => {
      if (a.isRecommended && !b.isRecommended) return -1;
      if (!a.isRecommended && b.isRecommended) return 1;
      return 0;
    });
  }, [listings, filter]);

  const toggleSaved = async (houseName: string) => {
    if (!currentUserId) {
      router.push('/login');
      return;
    }

    const targetItem = listings.find((l) => l.name === houseName);
    if (!targetItem) return;

    const isCurrentlySaved = savedIds.has(targetItem.id);

    setSavedIds((prev) => {
      const next = new Set(prev);
      if (isCurrentlySaved) next.delete(targetItem.id);
      else next.add(targetItem.id);
      return next;
    });

    try {
      await api.toggleUserWishlist(currentUserId, targetItem.id, isCurrentlySaved);
      window.dispatchEvent(new Event('wishlistUpdated'));
    } catch (err) {
      console.error('Gagal memperbarui wishlist:', err);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (isCurrentlySaved) next.add(targetItem.id);
        else next.delete(targetItem.id);
        return next;
      });
    }
  };

  return (
    <section id="listings" className="bg-[#121212] px-4 py-20 text-[#ededed] sm:px-8">
      <div className="mx-auto max-w-[1050px] min-[1400px]:max-w-[1200px]">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading eyebrow="Featured" title="Listings" />
          <ListingFilters value={filter} onChange={setFilter} />
        </div>

        {!loading && (
          <p className="mt-6 text-[13px] text-[#9c9c9c]">
            Showing {shown.length} kosan{filter !== 'All' && ` for ${filter.toLowerCase()}`}
          </p>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-[#ededed]" />
          </div>
        ) : shown.length === 0 ? (
          <div className="py-16 text-center text-[14px] text-[#8a8a86]">
            Belum ada data kosan yang ditambahkan di dashboard admin.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((l) => (
              <ListingCard
                key={l.slug}
                listing={l}
                saved={savedIds.has(l.id)}
                onToggleSaved={() => toggleSaved(l.name)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}