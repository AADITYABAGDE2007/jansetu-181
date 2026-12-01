"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface DistrictMapPoint {
  name: string;
  division: string;
  lat: number;
  lng: number;
  total: number;
  repeat: number;
  repeatRate: number;
}

export function MpLeafletMap({
  points,
  selectedName,
  onSelect,
}: {
  points: DistrictMapPoint[];
  selectedName: string;
  onSelect: (name: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current).setView([23.4, 78.0], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors · Synthetic Demo Markers",
    }).addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const layerGroup = L.layerGroup().addTo(map);
    points.forEach((p) => {
      const color =
        p.repeatRate >= 45 ? "#E11D48" : p.repeatRate >= 30 ? "#D97706" : "#2563EB";
      const circle = L.circleMarker([p.lat, p.lng], {
        radius: Math.max(9, Math.min(20, p.total / 12)),
        color: p.name === selectedName ? "#0F172A" : "#FFFFFF",
        weight: p.name === selectedName ? 3 : 1.5,
        fillColor: color,
        fillOpacity: 0.85,
      });
      circle.bindTooltip(
        `<strong>${p.name} (DEMO)</strong><br/>Total: ${p.total}<br/>Repeat Rate: ${p.repeatRate}%`
      );
      circle.on("click", () => onSelect(p.name));
      circle.addTo(layerGroup);
    });

    return () => {
      map.removeLayer(layerGroup);
    };
  }, [points, selectedName, onSelect]);

  return (
    <div
      ref={containerRef}
      className="w-full h-[440px] rounded-xl border border-slate-200 z-0"
    />
  );
}
