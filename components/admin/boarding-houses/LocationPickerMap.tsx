"use client";

import React from "react";
import { ExternalLink, MapPin } from "lucide-react";

type Props = {
  latitude: number;
  longitude: number;
  placeName?: string;
  address?: string;
  onLocationChange?: (lat: number, lng: number) => void;
};

export default function LocationPickerMap({
  latitude,
  longitude,
  placeName,
  address,
}: Props) {
  const lat = Number(latitude) || -6.121255;
  const lng = Number(longitude) || 106.206035;

  const embedUrl = `https://maps.google.com/maps?q=${lat},${lng}&ll=${lat},${lng}&z=17&ie=UTF8&iwloc=A&output=embed`;

  const externalMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-white/10 bg-[#262626]">
      <iframe
        key={`${lat},${lng}`}
        title={placeName ? `${placeName} Google Maps` : "Pin Lokasi Google Maps"}
        src={embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-full w-full border-0"
      />

      <div className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#121212]/90 px-3 py-1.5 text-[11px] font-medium text-[#ededed] ring-1 ring-white/15 backdrop-blur">
        <MapPin className="h-3.5 w-3.5 text-[#e8e2b8]" />
        <span>
          {placeName || address || `${lat.toFixed(6)}, ${lng.toFixed(6)}`}
        </span>
      </div>

      <a
        href={externalMapsUrl}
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