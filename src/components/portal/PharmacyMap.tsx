"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Yerel inline SVG pin (Dış unpkg CDN'e bağımlı değil, siyah-beyaz basın teması)
const monochromePin = L.divIcon({
  className: "",
  html: `<div style="width:28px;height:28px;background:#0a0a0a;border:2px solid #ffffff;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 3px 8px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;"><span style="transform:rotate(45deg);color:#ffffff;font-weight:900;font-size:12px;font-family:sans-serif;">E</span></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

interface Pharmacy {
  name: string;
  latitude: number | null;
  longitude: number | null;
  address: string;
  phone: string;
}

interface PharmacyMapProps {
  pharmacies: Pharmacy[];
}

export default function PharmacyMap({ pharmacies }: PharmacyMapProps) {
  const centerLat = 37.419;
  const centerLng = 41.36;

  return (
    <div className="h-full min-h-[450px] w-full overflow-hidden border border-neutral-300 dark:border-neutral-700">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={14}
        scrollWheelZoom={true}
        className="h-full w-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        {pharmacies.map((pharmacy, idx) => {
          if (pharmacy.latitude && pharmacy.longitude) {
            return (
              <Marker
                key={idx}
                position={[pharmacy.latitude, pharmacy.longitude]}
                icon={monochromePin}
              >
                <Popup>
                  <div className="text-neutral-900 font-sans p-1 min-w-[180px]">
                    <strong className="block text-sm font-black text-black">{pharmacy.name}</strong>
                    <p className="text-xs text-neutral-600 my-1">{pharmacy.address}</p>
                    <div className="flex flex-col gap-1.5 mt-2">
                      <a
                        href={`tel:${pharmacy.phone.replace(/\s+/g, "")}`}
                        className="text-xs font-bold text-center bg-black text-white py-1.5 px-2 hover:bg-neutral-800 transition-colors"
                      >
                        Ara: {pharmacy.phone}
                      </a>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${pharmacy.latitude},${pharmacy.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-center border border-black text-black py-1 px-2 hover:bg-neutral-100 transition-colors"
                      >
                        Yol Tarifi Al
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          }
          return null;
        })}
      </MapContainer>
    </div>
  );
}
