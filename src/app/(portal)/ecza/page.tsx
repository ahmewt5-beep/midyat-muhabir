import { Metadata } from "next";
import { Phone, MapPin, Moon, Navigation } from "lucide-react";
import PharmacyMapWrapper from "@/components/portal/PharmacyMapWrapper";
import { getPharmacies } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import AdBanner from "@/components/ads/AdBanner";

export const metadata: Metadata = {
  title: "Nöbetçi Eczaneler",
  description: `${siteConfig.city} ilçesindeki günlük aktif nöbetçi eczanelerin listesi, adres, telefon ve harita yol tarifi.`,
};

export const revalidate = 600;

export default async function PharmacyPage() {
  const pharmacies = await getPharmacies(true);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-8 border-b-2 border-black dark:border-white">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-black dark:bg-white text-white dark:text-black">
            <Moon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white uppercase tracking-tight">
              NÖBETÇİ ECZANELER LİSTESİ
            </h1>
            <p className="text-xs text-neutral-500">
              Bugün {siteConfig.city} bölgesinde gece boyunca açık olan nöbetçi eczaneler.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center space-x-2 px-3 py-1.5 bg-white dark:bg-neutral-900 border border-black dark:border-white text-xs font-black uppercase tracking-wider text-black dark:text-white">
          <span className="h-2 w-2 rounded-full bg-black dark:bg-white animate-ping" />
          <span>Güncel Nöbet Listesi</span>
        </div>
      </div>

      <AdBanner placement="MANSET_ALTI" className="mb-8" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          {pharmacies.map((pharmacy) => (
            <div
              key={pharmacy.id}
              className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-5 hover:border-black dark:hover:border-white transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base font-black text-black dark:text-white">
                    {pharmacy.name}
                  </h2>
                  <span className="bg-black dark:bg-white text-white dark:text-black text-[10px] font-black px-2 py-0.5 uppercase tracking-wider">
                    Nöbetçi
                  </span>
                </div>

                <div className="flex items-start space-x-2 text-xs text-neutral-600 dark:text-neutral-400 mb-4">
                  <MapPin className="h-4 w-4 text-black dark:text-white flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{pharmacy.address}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs">
                <a
                  href={`tel:${pharmacy.phone.replace(/\s+/g, "")}`}
                  className="font-black text-black dark:text-white flex items-center space-x-1.5 hover:underline"
                >
                  <Phone className="h-4 w-4" />
                  <span>{pharmacy.phone}</span>
                </a>

                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    `${pharmacy.name} ${pharmacy.address}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-black dark:bg-white text-white dark:text-black font-black text-[11px] uppercase tracking-wider flex items-center space-x-1 hover:opacity-85 transition-opacity"
                >
                  <Navigation className="h-3 w-3" />
                  <span>Yol Tarifi</span>
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-3 h-[520px] flex flex-col">
            <div className="text-xs font-black uppercase tracking-wider text-black dark:text-white pb-2 mb-2 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <span>Nöbetçi Eczaneler Konum Haritası</span>
              <span className="text-[10px] font-normal text-neutral-500">
                İşaretçiye tıklayarak arayabilirsiniz
              </span>
            </div>
            <div className="flex-1 w-full overflow-hidden">
              <PharmacyMapWrapper pharmacies={pharmacies} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
