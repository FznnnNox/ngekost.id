'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';

type Props = {
  name: string;
  lat: number;
  lng: number;
  address?: string;
  googleMapsUrl?: string;
};

export default function LocationMapView({
  name,
  lat,
  lng,
  address,
  googleMapsUrl,
}: Props) {
  // Gunakan nama kosan + area agar Google Maps langsung membuka kartu Place (bukan pin koordinat polos)
  const placeQuery = address ? `${name}, ${address}` : `${name}, Serang, Banten`;

  // Parameter ll=${lat},${lng} membantu memusatkan kamera tetap akurat di titik koordinat kosan
  const hasCoords =
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng);

  const centerParam = hasCoords ? `&ll=${lat},${lng}` : '';

  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    placeQuery,
  )}${centerParam}&z=17&ie=UTF8&iwloc=A&output=embed`;

  const externalMapsUrl =
    googleMapsUrl && googleMapsUrl.trim() !== ''
      ? googleMapsUrl
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          placeQuery,
        )}`;

  return (
    <div className="relative h-full w-full bg-[#181818]">
      <iframe
        title={`${name} Google Map`}
        src={embedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="h-full w-full border-0"
      />

      <a
        href={externalMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#121212]/90 px-3.5 py-2 text-[12px] font-medium text-white ring-1 ring-white/15 backdrop-blur transition-colors hover:bg-black"
      >
        Open in Google Maps
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </div>
  );
}