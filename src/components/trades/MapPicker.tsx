"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { Circle, CircleMarker, Map as LeafletMap } from "leaflet";
import { LocateFixed, MapPin } from "lucide-react";
import { tripuraPlaces, type GeoPoint } from "@/lib/trades";
import { Spinner } from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";

type Props = {
  value: GeoPoint | null;
  onChange: (p: GeoPoint) => void;
  /** draw a coverage circle of this many km around the point */
  radiusKm?: number;
  className?: string;
};

/**
 * Small OpenStreetMap map: pick a Tripura town, use the phone's location, or tap the map.
 * Leaflet is loaded only in the browser.
 */
export function MapPicker({ value, onChange, radiusKm, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<CircleMarker | null>(null);
  const circle = useRef<Circle | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const [ready, setReady] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  // create the map once
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled || !box.current || map.current) return;
      const start = value ?? tripuraPlaces[0];
      const m = L.map(box.current, { zoomControl: true, attributionControl: true, scrollWheelZoom: false }).setView([start.lat, start.lng], 10);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(m);
      m.on("click", (e) => onChangeRef.current({ lat: +e.latlng.lat.toFixed(5), lng: +e.latlng.lng.toFixed(5), label: "Pinned location" }));
      map.current = m;
      setReady(true);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
      marker.current = null;
      circle.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // draw the pin + radius circle
  useEffect(() => {
    if (!ready || !map.current) return;
    import("leaflet").then((L) => {
      const m = map.current;
      if (!m) return;
      marker.current?.remove();
      circle.current?.remove();
      marker.current = null;
      circle.current = null;
      if (!value) return;
      const at: [number, number] = [value.lat, value.lng];
      if (radiusKm) {
        circle.current = L.circle(at, { radius: radiusKm * 1000, color: "#f98207", weight: 2, fillColor: "#f98207", fillOpacity: 0.15 }).addTo(m);
        m.fitBounds(circle.current.getBounds(), { padding: [12, 12] });
      } else {
        m.setView(at, Math.max(m.getZoom(), 14));
      }
      marker.current = L.circleMarker(at, { radius: 9, color: "#fff", weight: 3, fillColor: "#0d1b38", fillOpacity: 1 }).addTo(m);
    });
  }, [ready, value, radiusKm]);

  function locate() {
    setGeoError("");
    if (!navigator.geolocation) return setGeoError("Location is not available on this device.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onChange({ lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5), label: "My current location" });
      },
      () => {
        setLocating(false);
        setGeoError("Could not get your location. Allow location access, or pick a town / tap the map.");
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  }

  const selectedTown = tripuraPlaces.find((p) => value && p.lat === value.lat && p.lng === value.lng)?.label ?? "";

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex flex-wrap gap-2">
        <select
          className="input h-11 min-w-0 flex-1 py-0"
          value={selectedTown}
          onChange={(e) => {
            const p = tripuraPlaces.find((x) => x.label === e.target.value);
            if (p) onChange(p);
          }}
          aria-label="Choose a town"
        >
          <option value="">{value && !selectedTown ? value.label : "Choose a town…"}</option>
          {tripuraPlaces.map((p) => (
            <option key={p.label} value={p.label}>
              {p.label}
            </option>
          ))}
        </select>
        <button type="button" onClick={locate} disabled={locating} className="btn-outline h-11 shrink-0 px-3 text-sm">
          {locating ? <Spinner /> : <LocateFixed className="h-4 w-4" />} Use my location
        </button>
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-navy-100 bg-navy-50">
        <div ref={box} className="relative z-0 h-56 w-full sm:h-64" />
        {!ready && (
          <span className="absolute inset-0 grid place-items-center">
            <Spinner />
          </span>
        )}
      </div>
      <p className="flex items-center gap-1.5 text-xs text-navy-500">
        <MapPin className="h-3.5 w-3.5 text-brand-500" />
        {value ? `${value.label} · ${value.lat.toFixed(4)}, ${value.lng.toFixed(4)}` : "Tap the map to drop a pin."}
      </p>
      {geoError && <p className="text-xs font-semibold text-rose-600">{geoError}</p>}
    </div>
  );
}
