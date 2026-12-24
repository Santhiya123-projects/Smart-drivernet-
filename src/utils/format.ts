export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const finalNumber = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${finalNumber}?text=${encodeURIComponent(message)}`;
}

export function calculateHaversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (val: number) => (val * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // Multiply by 1.24 to approximate road route curvature over straight-line distance
  return Math.max(2, Math.round(R * c * 1.24));
}

export const CITY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  Chennai: { lat: 13.0827, lng: 80.2707 },
  'Chennai Airport': { lat: 12.9941, lng: 80.1709 },
  'T. Nagar, Chennai': { lat: 13.0418, lng: 80.2341 },
  'Anna Nagar, Chennai': { lat: 13.085, lng: 80.2101 },
  'Adyar, Chennai': { lat: 13.0012, lng: 80.2565 },
  'Velachery, Chennai': { lat: 12.9815, lng: 80.218 },
  'OMR, Chennai': { lat: 12.901, lng: 80.2279 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Coimbatore: { lat: 11.0168, lng: 76.9558 },
  Madurai: { lat: 9.9252, lng: 78.1198 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Kochi: { lat: 9.9312, lng: 76.2673 },
  Mysuru: { lat: 12.2958, lng: 76.6394 },
  Mahabalipuram: { lat: 12.6208, lng: 80.1945 },
  Pondicherry: { lat: 11.9416, lng: 79.8083 },
  Tirupati: { lat: 13.6288, lng: 79.4192 },
  Ooty: { lat: 11.4102, lng: 76.695 },
  Vellore: { lat: 12.9165, lng: 79.1325 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Pune: { lat: 18.5204, lng: 73.8567 },
};

export function resolveLocationCoords(locationName: string, fallback: { lat: number; lng: number }): { lat: number; lng: number } {
  const lower = locationName.trim().toLowerCase();
  for (const [key, coords] of Object.entries(CITY_COORDINATES)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) {
      return coords;
    }
  }
  return fallback;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}
