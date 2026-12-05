/**
 * Location for emergency alerts. Only read at the moment an alert is raised (or
 * when she taps "Allow location" during sign-up), and only sent inside the alert.
 *
 * Routing: the nearest regional response desk is chosen from her GPS position.
 * Desks are fictional demo hubs placed at regional towns; a real deployment
 * would use the partner agencies' actual coverage areas.
 */

export interface Fix {
  lat: number;
  lon: number;
  accuracy: number; // metres
  at: number;
}

export interface Desk {
  city: string;
  region: string; // region id (see data.ts REGIONS)
  lat: number;
  lon: number;
}

export const DESKS: Desk[] = [
  { city: "Addis Ababa", region: "addis", lat: 9.03, lon: 38.74 },
  { city: "Adama", region: "oromia", lat: 8.54, lon: 39.27 },
  { city: "Jimma", region: "oromia", lat: 7.67, lon: 36.83 },
  { city: "Nekemte", region: "oromia", lat: 9.08, lon: 36.55 },
  { city: "Shashemene", region: "oromia", lat: 7.2, lon: 38.6 },
  { city: "Bahir Dar", region: "amhara", lat: 11.59, lon: 37.39 },
  { city: "Gondar", region: "amhara", lat: 12.6, lon: 37.47 },
  { city: "Dessie", region: "amhara", lat: 11.13, lon: 39.63 },
  { city: "Mekelle", region: "tigray", lat: 13.49, lon: 39.47 },
  { city: "Hawassa", region: "sidama", lat: 7.06, lon: 38.48 },
  { city: "Dire Dawa", region: "diredawa", lat: 9.6, lon: 41.85 },
  { city: "Harar", region: "harari", lat: 9.31, lon: 42.12 },
  { city: "Jigjiga", region: "somali", lat: 9.35, lon: 42.8 },
  { city: "Semera", region: "afar", lat: 11.79, lon: 41.0 },
  { city: "Asosa", region: "benishangul", lat: 10.07, lon: 34.53 },
  { city: "Gambela", region: "gambela", lat: 8.25, lon: 34.58 },
  { city: "Bonga", region: "southwest", lat: 7.27, lon: 36.24 },
  { city: "Wolaita Sodo", region: "south", lat: 6.86, lon: 37.76 },
  { city: "Hosaena", region: "central", lat: 7.55, lon: 37.85 },
];

/** Great-circle distance in km. */
export function km(aLat: number, aLon: number, bLat: number, bLon: number) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (bLat - aLat) * r, dLon = (bLon - aLon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Nearest desk, or null if she is outside the service area (more than 400 km from any desk). */
export function nearestDesk(f: { lat: number; lon: number }): (Desk & { km: number }) | null {
  let best: (Desk & { km: number }) | null = null;
  for (const d of DESKS) {
    const k = km(f.lat, f.lon, d.lat, d.lon);
    if (!best || k < best.km) best = { ...d, km: k };
  }
  return best && best.km <= 400 ? best : null;
}

export const mapsLink = (f: { lat: number; lon: number }) => `https://maps.google.com/?q=${f.lat.toFixed(5)},${f.lon.toFixed(5)}`;

/** Ask the device for its position. Resolves null on refusal, no GPS or timeout — never blocks an alert for long. */
export function getFix(timeoutMs = 4000): Promise<Fix | null> {
  if (!("geolocation" in navigator)) return Promise.resolve(null);
  return new Promise((resolve) => {
    let done = false;
    const finish = (v: Fix | null) => {
      if (!done) {
        done = true;
        resolve(v);
      }
    };
    const timer = setTimeout(() => finish(null), timeoutMs + 500);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        clearTimeout(timer);
        finish({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: Math.round(p.coords.accuracy), at: p.timestamp });
      },
      () => {
        clearTimeout(timer);
        finish(null);
      },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 5 * 60_000 },
    );
  });
}

/**
 * Keep reading her position while an alert is open. Calls onFix for every new
 * reading; stops after `forMs` or when the returned function is called.
 */
export function watchFix(onFix: (f: Fix) => void, forMs = 10 * 60_000): () => void {
  if (!("geolocation" in navigator)) return () => {};
  const id = navigator.geolocation.watchPosition(
    (p) => onFix({ lat: p.coords.latitude, lon: p.coords.longitude, accuracy: Math.round(p.coords.accuracy), at: p.timestamp || Date.now() }),
    () => {},
    { enableHighAccuracy: true, maximumAge: 0, timeout: 20_000 },
  );
  const timer = setTimeout(stop, forMs);
  function stop() {
    clearTimeout(timer);
    navigator.geolocation.clearWatch(id);
  }
  return stop;
}

/** Metres between two fixes. */
export const metres = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => km(a.lat, a.lon, b.lat, b.lon) * 1000;
