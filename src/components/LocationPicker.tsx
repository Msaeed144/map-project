"use client";

import React, { useEffect, useRef } from "react";
import maplibregl, { Map as MapLibreMap, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

if (typeof window !== "undefined") {
  try {
    const status = maplibregl.getRTLTextPluginStatus?.();
    if (status === "unavailable" || status === "error") {
      maplibregl.setRTLTextPlugin(
        "https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.min.js",
        true
      );
    }
  } catch (e) {
    console.warn("Could not init RTL text plugin:", e);
  }
}

const MAPIR_STYLE_URL = "https://map.ir/vector/styles/main/mapir-xyz-style.json";
const DEFAULT_CENTER: [number, number] = [51.4100, 35.7200];
const MAPIR_TOKEN = import.meta.env.VITE_MAPIR_TOKEN;
interface LocationData {
  id: number | null;
  name: string;
  lat: number | null | string;
  lng: number | null | string;
}

interface LocationPickerProps {
  newLocData: LocationData;
  setNewLocData: React.Dispatch<React.SetStateAction<LocationData>>;
}

function LocationPicker({ newLocData, setNewLocData }: LocationPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const hasLocation =
      newLocData.lat !== null &&
      newLocData.lng !== null &&
      newLocData.lat !== "" &&
      newLocData.lng !== "" &&
      !isNaN(Number(newLocData.lat)) &&
      !isNaN(Number(newLocData.lng));

    const initialLng = hasLocation ? Number(newLocData.lng) : DEFAULT_CENTER[0];
    const initialLat = hasLocation ? Number(newLocData.lat) : DEFAULT_CENTER[1];

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: MAPIR_STYLE_URL,
      center: [initialLng, initialLat],
      zoom: hasLocation ? 14 : 11.5,
      transformRequest: (url: string) => {
        if (url.includes("map.ir")) {
          return {
            url,
            headers: {
              "x-api-key": MAPIR_TOKEN ?? "",
            },
          };
        }
        return { url };
      },
    });

    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl(), "top-right");
    
    map.on("load", () => {
      map.resize();
    });

    if (hasLocation) {
      markerRef.current = new maplibregl.Marker()
        .setLngLat([initialLng, initialLat])
        .addTo(map);
    }

    map.on("click", (e) => {
      const { lng, lat } = e.lngLat;
      setNewLocData((prev) => ({
        ...prev,
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
      }));

      if (markerRef.current) {
        markerRef.current.setLngLat([lng, lat]);
      } else {
        markerRef.current = new maplibregl.Marker()
          .setLngLat([lng, lat])
          .addTo(map);
      }
    });

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const latNum = Number(newLocData.lat);
    const lngNum = Number(newLocData.lng);

    if (
      isNaN(latNum) ||
      isNaN(lngNum) ||
      newLocData.lat === "" ||
      newLocData.lng === "" ||
      newLocData.lat === null ||
      newLocData.lng === null
    ) {
      return;
    }

    if (markerRef.current) {
      markerRef.current.setLngLat([lngNum, latNum]);
    } else if (mapRef.current) {
      markerRef.current = new maplibregl.Marker()
        .setLngLat([lngNum, latNum])
        .addTo(mapRef.current);
    }

    if (mapRef.current) {
      const currentCenter = mapRef.current.getCenter();
      const isDifferent = 
        Math.abs(currentCenter.lng - lngNum) > 0.0001 || 
        Math.abs(currentCenter.lat - latNum) > 0.0001;

      if (isDifferent) {
        mapRef.current.flyTo({ center: [lngNum, latNum], zoom: 14 });
      }
    }
  }, [newLocData.lat, newLocData.lng]);

  return (
    <div
      ref={mapContainerRef}
      className="w-full h-full rounded-xl overflow-hidden"
      style={{ minHeight: "350px" }}
    />
  );
}

export default LocationPicker;