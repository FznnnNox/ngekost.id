export const UNPAM_COORDS: [number, number] = [
  -6.121254714844191,
  106.20603540755263,
];

/** Garis lurus Haversine (fallback jika routing API gagal) */
export function straightDistanceMeters(
  a: [number, number],
  b: [number, number],
): number {
  const R = 6_371_000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

/** Selalu format dalam satuan km (contoh: "2.4 km") */
export function formatKm(meters: number): string {
  const km = Math.max(0.1, meters / 1000);
  return `${km.toFixed(1)} km`;
}

const routeCache = new Map<string, number>();

/** Ambil jarak rute jalan dinamis ke UNPAM Serang (dalam meter) */
export async function fetchRoadDistanceMeters(
  lat: number,
  lng: number,
): Promise<number> {
  const key = `${lat.toFixed(5)},${lng.toFixed(5)}`;
  const cached = routeCache.get(key);
  if (cached !== undefined) return cached;

  try {
    // OSRM memakai urutan longitude,latitude
    const url = `https://router.project-osrm.org/route/v1/driving/${lng},${lat};${UNPAM_COORDS[1]},${UNPAM_COORDS[0]}?overview=false`;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      const meters = Number(json?.routes?.[0]?.distance);
      if (Number.isFinite(meters) && meters > 0) {
        const rounded = Math.round(meters);
        routeCache.set(key, rounded);
        return rounded;
      }
    }
  } catch {
    // Abaikan error jaringan, lanjut ke estimasi rute jalan
  }

  // Fallback: estimasi jarak jalan (~1.35x jarak garis lurus)
  const fallback = Math.round(
    straightDistanceMeters(UNPAM_COORDS, [lat, lng]) * 1.35,
  );
  routeCache.set(key, fallback);
  return fallback;
}