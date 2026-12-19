"use client";

import dynamic from "next/dynamic";

const PharmacyMap = dynamic(
  () => import("./PharmacyMap"),
  { ssr: false }
);

interface Pharmacy {
  name: string;
  latitude: number | null;
  longitude: number | null;
  address: string;
  phone: string;
}

export default function PharmacyMapWrapper({ pharmacies }: { pharmacies: Pharmacy[] }) {
  return <PharmacyMap pharmacies={pharmacies} />;
}
