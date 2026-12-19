"use client";

import dynamic from "next/dynamic";

const TourismMap = dynamic(
  () => import("./TourismMap"),
  { ssr: false }
);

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

export default function TourismMapWrapper({ places }: { places: TouristPlace[] }) {
  return <TourismMap places={places} />;
}
