'use client';

import React, { useMemo, useRef, useState } from 'react';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import MapControls from '@/components/find-kos/MapControls';
import {
  UNPAM_ADDRESS,
  UNPAM_MAPS_URL,
  UNPAM_NAME,
  ZONE_RADIUS,
  formatDistance,
  formatPrice,
  type Kos,
} from '@/components/find-kos/data';

const UNPAM_COORDS: [number, number] = [
  -6.121254714844191,
  106.20603540755263,
];

type Props = {
  items: Kos[];
  selectedId: number | null;
  hoveredId: number | null;
  onSelect: (id: number) => void;
};

export default function KosMap({
  items,
  selectedId,
  hoveredId,
  onSelect,
}: Props) {
  const [zoneOn, setZoneOn] = useState(true);
  const [zoom, setZoom] = useState(15);
  const wrapRef = useRef<HTMLDivElement>(null);

  const activeKos = useMemo(
    () =>
      items.find((k) => k.id === selectedId) ??
      items.find((k) => k.id === hoveredId) ??
      items[0] ??
      null,
    [items, selectedId, hoveredId],
  );

  const targetCoords = useMemo<[number, number]>(() => {
    if (activeKos && Number.isFinite(activeKos.lat) && Number.isFinite(activeKos.lng)) {
      return [activeKos.lat, activeKos.lng];
    }
    return UNPAM_COORDS;
  }, [activeKos]);

  const mapQuery = useMemo(() => {
    if (activeKos) {
      return `${activeKos.name}, ${activeKos.area}`;
    }
    return `${UNPAM_NAME}, ${UNPAM_ADDRESS}`;
  }, [activeKos]);

  const embedUrl = useMemo(() => {
    const [lat, lng] = targetCoords;
    return `https://maps.google.com/maps?q=${encodeURIComponent(
      mapQuery,
    )}&ll=${lat},${lng}&z=${zoom}&ie=UTF8&iwloc=A&output=embed`;
  }, [mapQuery, targetCoords, zoom]);

  const placeMapsUrl = useMemo(() => {
    if (activeKos) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${activeKos.name} ${activeKos.area}`,
      )}`;
    }
    return UNPAM_MAPS_URL;
  }, [activeKos]);

  const directionsUrl = useMemo(() => {
    if (!activeKos) return null;
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      `${UNPAM_COORDS[0]},${UNPAM_COORDS[1]}`,
    )}&destination=${encodeURIComponent(
      `${activeKos.lat},${activeKos.lng}`,
    )}&travelmode=driving`;
  }, [activeKos]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else wrapRef.current?.requestFullscreen?.();
  };

  return (
    <div
      ref={wrapRef}
      className="relative isolate flex h-full w-full flex-col overflow-hidden rounded-[28px] bg-[#eceae6] ring-1 ring-black/10"
    >
      {/* Top Info Pill: Lokasi Kosan Terpilih & Kampus */}
      <div className="z-10 flex items-center justify-between gap-2 border-b border-black/10 bg-white/95 px-4 py-2.5 backdrop-blur">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-[#111]">
            {activeKos ? activeKos.name : UNPAM_NAME}
          </p>
          <p className="flex items-center gap-1 truncate text-[11px] text-[#666]">
            <MapPin className="h-3 w-3 shrink-0 text-[#0f7b62]" />
            {activeKos
              ? `${formatDistance(activeKos.distance)} dari ${UNPAM_NAME} · ${formatPrice(activeKos.price)}/bln`
              : `${UNPAM_ADDRESS} · Zona ${ZONE_RADIUS / 1000} km`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {directionsUrl && (
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-[#0f7b62] px-3 py-1.5 text-[11px] font-medium text-white transition-colors hover:bg-[#0c6a54]"
            >
              <Navigation className="h-3 w-3" />
              Rute
            </a>
          )}
          <a
            href={placeMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-black/15 bg-white px-3 py-1.5 text-[11px] font-medium text-[#111] transition-colors hover:bg-[#f3f3f1]"
          >
            Maps
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Google Maps Embed */}
      <div className="relative flex-1 w-full">
        <iframe
          key={embedUrl}
          title={activeKos ? `${activeKos.name} on Google Maps` : `${UNPAM_NAME} on Google Maps`}
          src={embedUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className={`h-full w-full border-0 transition-opacity duration-200 ${
            zoneOn ? 'opacity-100' : 'opacity-95'
          }`}
        />

        <MapControls
          zoneOn={zoneOn}
          onFullscreen={toggleFullscreen}
          onToggleZone={() => setZoneOn((v) => !v)}
          onZoomIn={() => setZoom((z) => Math.min(19, z + 1))}
          onZoomOut={() => setZoom((z) => Math.max(12, z - 1))}
          onRecenter={() => {
            onSelect(0);
            setZoom(15);
          }}
        />
      </div>
    </div>
  );
}