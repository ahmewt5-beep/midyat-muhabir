import { Metadata } from "next";
import { Phone, Calendar, MapPin, Users } from "lucide-react";
import { getCondolences } from "@/lib/data";
import { siteConfig } from "@/lib/site-config";
import AdBanner from "@/components/ads/AdBanner";

export const metadata: Metadata = {
  title: "Vefat ve Taziye Duyuruları",
  description: `${siteConfig.city} ve çevre bölgelerdeki vefat duyuruları, cenaze vakitleri ve taziye evleri bilgileri.`,
};

export const revalidate = 120;

export default async function CondolencePage() {
  const condolences = await getCondolences(50);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center space-x-3 pb-3 mb-8 border-b-2 border-black dark:border-white">
        <div className="p-2 bg-black dark:bg-white text-white dark:text-black">
          <Users className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-masthead text-2xl sm:text-3xl font-black text-black dark:text-white uppercase tracking-tight">
            VEFAT VE TAZİYE DUYURULARI
          </h1>
          <p className="text-xs text-neutral-500">
            {siteConfig.city} ilçemizdeki vefat ilanları, defin yerleri ve taziye kabul adresleri.
          </p>
        </div>
      </div>

      <AdBanner placement="MANSET_ALTI" className="mb-8" />

      {condolences.length === 0 ? (
        <div className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-12 text-center text-neutral-500">
          Yakın tarihte kayıtlı vefat duyurusu bulunmamaktadır.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {condolences.map((notice) => (
            <div
              key={notice.id}
              className="bg-white dark:bg-[#121215] border border-neutral-200 dark:border-neutral-800 p-6 flex flex-col justify-between hover:border-black dark:hover:border-white transition-all relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-black dark:bg-white" />

              <div className="pl-2">
                <div className="mb-4">
                  <span className="text-[10px] text-neutral-500 font-black uppercase tracking-widest block mb-1">
                    MERHUM / MERHUME
                  </span>
                  <h2 className="font-masthead text-xl font-black text-black dark:text-white">
                    {notice.deceasedName}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-neutral-700 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-900 p-4 border border-neutral-200 dark:border-neutral-800 mb-4">
                  <div className="flex items-start space-x-2">
                    <Calendar className="h-4 w-4 text-black dark:text-white flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-black text-black dark:text-white text-[11px]">
                        Vefat / Cenaze
                      </span>
                      <span>
                        {new Date(notice.dateOfDeath).toLocaleDateString("tr-TR")}
                        {notice.funeralTime ? ` • ${notice.funeralTime}` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-black dark:text-white flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-black text-black dark:text-white text-[11px]">
                        Defin / Mezarlık
                      </span>
                      <span>{notice.funeralAddress}</span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2 sm:col-span-2">
                    <Users className="h-4 w-4 text-black dark:text-white flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="block font-black text-black dark:text-white text-[11px]">
                        Taziye Evi
                      </span>
                      <span>{notice.condolenceAddress}</span>
                    </div>
                  </div>
                </div>

                {notice.notes && (
                  <p className="text-xs text-neutral-600 dark:text-neutral-400 italic mb-4 leading-relaxed">
                    &ldquo;{notice.notes}&rdquo;
                  </p>
                )}
              </div>

              <div className="pl-2 pt-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs">
                <span className="text-neutral-500">
                  İrtibat: <strong className="text-black dark:text-white">{notice.contactName}</strong>
                </span>
                {notice.contactPhone && (
                  <a
                    href={`tel:${notice.contactPhone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center space-x-1.5 font-black text-black dark:text-white hover:underline"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{notice.contactPhone}</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
