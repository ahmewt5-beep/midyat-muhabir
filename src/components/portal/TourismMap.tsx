"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const monochromePin = L.divIcon({
  className: "",
  html: `<div style="width:28px;height:28px;background:#0a0a0a;border:2px solid #ffffff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 3px 8px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;"><span style="transform:rotate(45deg);color:#ffffff;font-weight:900;font-size:11px;font-family:Georgia,serif;">M</span></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

interface TouristPlace {
  id: string;
  name: string;
  history: string;
  description: string;
  openingHours: string | null;
  admissionFee: string | null;
  address: string;
  latitude: number;
  longitude: number;
  images: string[];
  category: string;
}

interface TourismMapProps {
  places: TouristPlace[];
}

export default function TourismMap({ places }: TourismMapProps) {
  const centerLat = 37.38;
  const centerLng = 41.42;

  return (
    <div className="h-[440px] w-full overflow-hidden border border-neutral-300 dark:border-neutral-700">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={11}
        scrollWheelZoom={true}
        className="h-full w-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        {places.map((place) => (
          <Marker
            key={place.id}
            position={[place.latitude, place.longitude]}
            icon={monochromePin}
          >
            <Popup>
              <div className="text-neutral-900 font-sans p-1 max-w-[210px]">
                <strong className="block text-sm font-black text-black">{place.name}</strong>
                <p className="text-xs text-neutral-600 my-1.5 line-clamp-2">{place.description}</p>
                <div className="flex flex-col gap-1 mt-2">
                  {place.openingHours && (
                    <span className="text-[10px] text-neutral-500">Saat: {place.openingHours}</span>
                  )}
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-bold text-center bg-black text-white py-1.5 px-2 hover:bg-neutral-800 transition-colors mt-1"
                  >
                    Yol Tarifi Al
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
