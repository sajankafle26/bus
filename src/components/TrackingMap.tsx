"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface TrackingMapProps {
  lat: number;
  lng: number;
  heading?: number;
  trail?: { lat: number; lng: number }[];
  isDriver?: boolean;
  routeFrom?: string;
  routeTo?: string;
}

export default function TrackingMap({
  lat,
  lng,
  heading = 0,
  trail = [],
  isDriver = false,
  routeFrom,
  routeTo,
}: TrackingMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const trailRef = useRef<L.Polyline | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapReady, setMapReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
    });

    // Dark-themed tile layer
    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        maxZoom: 19,
      }
    ).addTo(map);

    // Zoom control on the right
    L.control.zoom({ position: "topright" }).addTo(map);

    // Attribution bottom-right
    L.control.attribution({ position: "bottomright" }).addTo(map);
    map.attributionControl.addAttribution("© OpenStreetMap © CARTO");

    mapRef.current = map;
    setMapReady(true);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update marker and trail
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;

    const map = mapRef.current;

    // Create or update bus marker
    const busIcon = L.divIcon({
      className: "bus-marker",
      html: `
        <div style="
          width: 44px; height: 44px;
          display: flex; align-items: center; justify-content: center;
          position: relative;
        ">
          <div style="
            position: absolute; width: 44px; height: 44px;
            background: radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%);
            border-radius: 50%;
            animation: pulse-ring 2s ease-out infinite;
          "></div>
          <div style="
            width: 36px; height: 36px;
            background: linear-gradient(135deg, #3b82f6, #1e40af);
            border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 4px 15px rgba(59,130,246,0.5), 0 0 30px rgba(59,130,246,0.2);
            border: 2.5px solid rgba(255,255,255,0.9);
            transform: rotate(${heading}deg);
            transition: transform 0.5s ease;
          ">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/>
              <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/>
              <circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>
            </svg>
          </div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
      markerRef.current.setIcon(busIcon);
    } else {
      const marker = L.marker([lat, lng], { icon: busIcon }).addTo(map);

      const label = routeFrom && routeTo ? `${routeFrom} → ${routeTo}` : "Bus";
      marker.bindPopup(
        `<div style="font-family: 'Plus Jakarta Sans', sans-serif; padding: 4px;">
          <strong style="color: #1e3a8a; font-size: 13px;">🚌 ${label}</strong>
          <br/>
          <span style="color: #64748b; font-size: 11px;">${isDriver ? "You are here" : "Live location"}</span>
        </div>`,
        { className: "tracking-popup" }
      );
      markerRef.current = marker;
    }

    // Update trail polyline
    if (trail.length > 1) {
      const latlngs = trail.map((p) => [p.lat, p.lng] as L.LatLngTuple);

      if (trailRef.current) {
        trailRef.current.setLatLngs(latlngs);
      } else {
        trailRef.current = L.polyline(latlngs, {
          color: "#3b82f6",
          weight: 4,
          opacity: 0.7,
          dashArray: "8 12",
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);
      }
    }

    // Pan to current position smoothly
    map.panTo([lat, lng], { animate: true, duration: 0.5 });
  }, [lat, lng, heading, trail, mapReady, isDriver, routeFrom, routeTo]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <div ref={containerRef} style={{ width: "100%", height: "100%" }} />
      <style dangerouslySetInnerHTML={{ __html: `
        .bus-marker {
          background: none !important;
          border: none !important;
        }
        @keyframes pulse-ring {
          0% {
            transform: scale(0.8);
            opacity: 1;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        .tracking-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .tracking-popup .leaflet-popup-tip {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
      ` }} />
    </div>
  );
}
