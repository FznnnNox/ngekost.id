'use client';

import React from 'react';
import { ExternalLink, MapPin } from 'lucide-react';

type Props = {
  name: string;
  lat: number;
  lng: number;
  address?: string;
  googleMapsUrl?: string;
};

export default function LocationMap({
  name,
  lat,
  lng,
  address,
  googleMapsUrl,
}: Props) {
  const safeLat = Number.isFinite(Number(lat)) ? Number(lat) : -6.121255;
  const safeLng = Number.isFinite(Number(lng)) ? Number(lng) : 106.206035;

  const queryText = address ? `${name}, ${address}` : `${name} (${safeLat}, ${safeLng})`;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    queryText,
  )}&ll=${safeLat},${safeLng}&z=16&ie=UTF8&iwloc=A&output=embed`;

  const externalUrl =
    googleMapsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      queryText,
    )}`;

  return (
    <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a1a]">
      <iframe
        key={embedUrl}
        title={`${name} Location Map`}
        src={embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-full w-full border-0"
      />

      <div className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#121212]/90 px-3 py-1.5 text-[11px] font-medium text-[#ededed] ring-1 ring-white/15 backdrop-blur">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#e8e2b8]" />
        <span className="max-w-[260px] truncate">{address || name}</span>
      </div>

      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#121212]/90 px-3.5 py-1.5 text-[11px] font-medium text-white ring-1 ring-white/15 backdrop-blur transition-colors hover:bg-black"
      >
        Buka di Google Maps
        <ExternalLink className="h-3 w-3" />
      </a>
    </div>
  );
}