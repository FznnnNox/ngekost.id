'use client';

import React from 'react';
import KosMap from '@/components/find-kos/KosMap';
import type { Kos } from '@/components/find-kos/data';

type Props = {
  items: Kos[];
  selectedId: number | null;
  hoveredId: number | null;
  onSelect: (id: number) => void;
};

export default function KosMapDynamic(props: Props) {
  return <KosMap {...props} />;
}