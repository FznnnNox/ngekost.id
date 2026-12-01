'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import ListingCard from '@/components/listings/ListingCard';
import { type Listing, type Tag } from '@/components/listings/data';
import { categories, cities } from '@/components/admin/boarding-houses/data';
import * as api from '@/components/admin/boarding-houses/api';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';

type Props = {
  currentHouseId?: number;
  currentCategoryId?: number;
  currentCityId?: number;
  limit?: number;
};

export default function RecommendedListings({
  currentHouseId,
  currentCategoryId,
  currentCityId,
  limit = 3,
}: Props) {
  const router = useRouter();
  const [items, setItems] = useState<(Listing & { id: number })[]>([]);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadRecommendations() {
      try {
        const { data: authData } = await supabase.auth.getSession();
        const userId = authData.session?.user?.id || null;
        setCurrentUserId(userId);

        const [{ houses, rooms, bonuses }, userWishlist] = await Promise.all([
          api.fetchAll(),
          userId ? api.fetchUserWishlist(userId) : Promise.resolve([]),
        ]);

        setSavedIds(new Set(userWishlist));

        // Kecualikan kosan yang sedang dibuka, lalu urutkan berdasarkan kecocokan kategori & kota
        const others = houses
          .filter((h) => h.id !== currentHouseId)
          .sort((a, b) => {
            const scoreA =
              (a.categoryId === currentCategoryId ? 2 : 0) +
              (a.cityId === currentCityId ? 1 : 0);
            const scoreB =
              (b.categoryId === currentCategoryId ? 2 : 0) +
              (b.cityId === currentCityId ? 1 : 0);
            return scoreB - scoreA;
          })
          .slice(0, limit);

        const mapped: (Listing & { id: number })[] = others.map((house) => {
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
          const sizeStr = houseRooms.length > 0 ? `${houseRooms[0].squareFeet} m²` : '12 m²';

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
            left: totalLeft > 0 ? totalLeft : 1,
            tags,
            img: house.thumbnail || '/assets/image01.png',
          };
        });

        setItems(mapped);
      } catch (err) {
        console.error('Gagal memuat rekomendasi kosan:', err);
      } finally {
        setLoading(false);
      }
    }

    loadRecommendations();
  }, [currentHouseId, currentCategoryId, currentCityId, limit]);

  const toggleSaved = async (houseName: string) => {
    if (!currentUserId) {
      router.push('/login');
      return;
    }

    const targetItem = items.find((l) => l.name === houseName);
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

  if (!loading && items.length === 0) return null;

  return (
    <section className="mt-14 border-t border-white/10 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] uppercase tracking-wider text-[#9c9c9c]">
            Explore More
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Recommended Boarding Houses
          </h2>
        </div>

        <Link
          href="/#listings"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-[13px] text-[#ededed] transition-colors hover:bg-white/5"
        >
          View all
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {loading ? (
        <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-[24px] border border-white/10 bg-[#1a1a1a]"
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ListingCard
              key={item.slug}
              listing={item}
              saved={savedIds.has(item.id)}
              onToggleSaved={() => toggleSaved(item.name)}
            />
          ))}
        </div>
      )}
    </section>
  );
}