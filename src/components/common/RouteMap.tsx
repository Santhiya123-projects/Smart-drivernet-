import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, MapPin, Navigation } from 'lucide-react';
import { calculateHaversineDistanceKm } from '../../utils/format';

interface RouteMapProps {
  pickupCoords: { lat: number; lng: number };
  pickupLabel: string;
  destinationCoords?: { lat: number; lng: number };
  destinationLabel?: string;
  heightClass?: string;
  onDistanceCalculated?: (km: number) => void;
  onLocateUser?: (coords: { lat: number; lng: number }, label: string) => void;
  driversOnMap?: { id: string; name: string; lat: number; lng: number; rate: number }[];
}

export function RouteMap({
  pickupCoords,
  pickupLabel,
  destinationCoords,
  destinationLabel,
  heightClass = 'h-72',
  onDistanceCalculated,
  onLocateUser,
  driversOnMap = [],
}: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string>('');

  const distanceKm =
    destinationCoords
      ? calculateHaversineDistanceKm(
          pickupCoords.lat,
          pickupCoords.lng,
          destinationCoords.lat,
          destinationCoords.lng
        )
      : null;

  useEffect(() => {
    if (distanceKm !== null && onDistanceCalculated) {
      onDistanceCalculated(distanceKm);
    }
  }, [distanceKm, onDistanceCalculated]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [pickupCoords.lat, pickupCoords.lng],
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const pickupIcon = L.divIcon({
      className: 'drivernet-marker',
      html: `<div style="width:18px;height:18px;border-radius:9999px;background:#1d4ed8;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });

    L.marker([pickupCoords.lat, pickupCoords.lng], { icon: pickupIcon })
      .bindPopup(`<strong>Pickup:</strong> ${pickupLabel}`)
      .addTo(group);

    const bounds: [number, number][] = [[pickupCoords.lat, pickupCoords.lng]];

    if (destinationCoords) {
      const destIcon = L.divIcon({
        className: 'drivernet-marker',
        html: `<div style="width:18px;height:18px;border-radius:9999px;background:#0d9488;border:3px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

      L.marker([destinationCoords.lat, destinationCoords.lng], { icon: destIcon })
        .bindPopup(`<strong>Destination:</strong> ${destinationLabel || 'Selected drop'}`)
        .addTo(group);

      // Curved estimated route visualization
      const midLat = (pickupCoords.lat + destinationCoords.lat) / 2 + 0.015;
      const midLng = (pickupCoords.lng + destinationCoords.lng) / 2 - 0.01;

      L.polyline(
        [
          [pickupCoords.lat, pickupCoords.lng],
          [midLat, midLng],
          [destinationCoords.lat, destinationCoords.lng],
        ],
        {
          color: '#1d4ed8',
          weight: 4,
          dashArray: '8 6',
          opacity: 0.85,
        }
      ).addTo(group);

      bounds.push([destinationCoords.lat, destinationCoords.lng]);
    }

    driversOnMap.forEach((drv) => {
      const drvIcon = L.divIcon({
        className: 'drivernet-marker',
        html: `<div style="padding:2px 6px;border-radius:6px;background:#0f172a;color:#fff;font-size:10px;font-weight:600;white-space:nowrap;border:1.5px solid #38bdf8;box-shadow:0 2px 8px rgba(0,0,0,0.3);">₹${drv.rate}/hr</div>`,
        iconSize: [54, 22],
        iconAnchor: [27, 11],
      });
      L.marker([drv.lat, drv.lng], { icon: drvIcon })
        .bindPopup(`<strong>${drv.name}</strong><br/>₹${drv.rate}/hr base rate`)
        .addTo(group);
      bounds.push([drv.lat, drv.lng]);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    } else {
      map.setView([pickupCoords.lat, pickupCoords.lng], 12);
    }

    setTimeout(() => map.invalidateSize(), 150);
  }, [pickupCoords, pickupLabel, destinationCoords, destinationLabel, driversOnMap]);

  const handleGeolocate = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    setGeoStatus('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        setLocating(false);
        setGeoStatus(`Current GPS detected (${coords.lat}, ${coords.lng})`);
        onLocateUser?.(coords, `Current Location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})`);
      },
      () => {
        setLocating(false);
        setGeoStatus('Location access denied or unavailable. Enter pickup manually.');
      },
      { timeout: 6000 }
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-700" />
            <span>OpenStreetMap · Estimated Route</span>
          </span>
          {distanceKm !== null && (
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-medium text-slate-900">
              <Navigation className="w-3.5 h-3.5 text-teal-600" />
              <span>~{distanceKm} km est.</span>
            </span>
          )}
        </div>
        {onLocateUser && (
          <button
            type="button"
            onClick={handleGeolocate}
            disabled={locating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <LocateFixed className="w-3.5 h-3.5 text-blue-700" />
            <span>{locating ? 'Detecting...' : 'Use My Location'}</span>
          </button>
        )}
      </div>

      <div
        ref={containerRef}
        className={`${heightClass} w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100`}
        aria-label="OpenStreetMap route visualization"
      />

      {geoStatus && (
        <p className="text-xs text-slate-600">{geoStatus}</p>
      )}
    </div>
  );
}
