import { Metadata } from "next";
import Image from "next/image";
import { Clock, Ticket, MapPin, Compass, BookOpen } from "lucide-react";
import TourismMapWrapper from "@/components/portal/TourismMapWrapper";
import AudioGuideButton from "@/components/portal/AudioGuideButton";
import { getTouristPlaces } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Midyat Gezi Rehberi",
  description: `Midyat'taki tarihi manastırlar, kiliseler, taş konaklar, giriş ücretleri ve ziyaret saatleri — ${siteConfig.name}.`,
  alternates: { canonical: "/rehber" },
};

export const revalidate = 3600;

const CATEGORY_LABELS: Record<string, string> = {
  MONASTERY: "MANASTIR",
  CHURCH: "KİLİSE",
  HISTORICAL_HOUSE: "TARİHİ KONAK",
  BAZAAR: "TARİHİ ÇARŞI",
  OTHER: "TARİHİ ALAN",
};

export default async function TourismPage() {
  const places = await getTouristPlaces();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center space-x-3 mb-8 pb-3 border-b-2 border-black dark:border-white">
        <div className="p-2 bg-black dark:bg-white text-white dark:text-black">
          <Compass className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-masthead text-2xl sm:text-3xl font-black tracking-tight text-black dark:text-white uppercase">
            MİDYAT GEZİ REHBERİ
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Binlerce yıllık taş işçiliği ve kültürlerin kesiştiği kadim kent Midyat&apos;ı keşfedin.
          </p>
        </div>
      </div>

      <div className="space-y-10">
        <TourismMapWrapper places={places} />

        <div className="space-y-6">
          <h2 className="text-sm sm:text-base font-black uppercase tracking-widest text-black dark:text-white border-b-2 border-black dark:border-white pb-2.5 flex items-center space-x-2">
            <BookOpen className="h-4 w-4" />
            <span>Kültür Durakları</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {places.map((place) => (
              <div
                key={place.id}
                className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 overflow-hidden hover:border-black dark:hover:border-white transition-all flex flex-col"
              >
                <div className="h-60 relative overflow-hidden bg-neutral-900">
                  {place.images[0] && (
                    <Image
                      src={place.images[0]}
                      alt={place.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute top-3 left-3 bg-black text-white text-[10px] font-black px-3 py-1 tracking-widest">
                    {CATEGORY_LABELS[place.category] || "TARİHİ ALAN"}
                  </div>
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-3">
                      <h3 className="font-masthead text-xl font-black text-black dark:text-white leading-snug">
                        {place.name}
                      </h3>
                      <AudioGuideButton text={place.history} title={place.name} />
                    </div>
                    <p className="text-xs text-neutral-500 mb-4 flex items-center space-x-1.5">
                      <MapPin className="h-3.5 w-3.5 text-black dark:text-white flex-shrink-0" />
                      <span>{place.address}</span>
                    </p>
                    <p className="text-neutral-700 dark:text-neutral-300 text-sm leading-relaxed mb-6">
                      {place.history.replace(/<[^>]+>/g, "")}
                    </p>
                  </div>

                  <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4 grid grid-cols-2 gap-4 text-xs">
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-black dark:text-white flex-shrink-0" />
                      <div>
                        <span className="text-[10px] text-neutral-500 font-black block uppercase">
                          Ziyaret Saatleri
                        </span>
                        <span className="text-black dark:text-white font-bold">
                          {place.openingHours || "Her Zaman"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Ticket className="h-4 w-4 text-black dark:text-white flex-shrink-0" />
                      <div>
                        <span className="text-[10px] text-neutral-500 font-black block uppercase">
                          Giriş Ücreti
                        </span>
                        <span className="text-black dark:text-white font-bold">
                          {place.admissionFee || "Ücretsiz"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
