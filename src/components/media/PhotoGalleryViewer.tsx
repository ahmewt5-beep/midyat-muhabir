"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface GalleryPhoto {
  id?: string;
  url: string;
  caption: string;
}

interface PhotoGalleryViewerProps {
  title: string;
  photos: GalleryPhoto[];
}

export default function PhotoGalleryViewer({ title, photos }: PhotoGalleryViewerProps) {
  const [photoIndex, setPhotoIndex] = useState(0);

  if (!photos || photos.length === 0) return null;

  const currentPhoto = photos[photoIndex % photos.length];

  const handlePrev = () => {
    setPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const handleNext = () => {
    setPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  return (
    <div>
      <div className="relative bg-black overflow-hidden border border-neutral-800 mb-5">
        <div className="relative h-[360px] sm:h-[480px] md:h-[560px] w-full flex items-center justify-center">
          <Image
            src={currentPhoto.url}
            alt={currentPhoto.caption || title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-contain"
          />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-3 bg-black/75 hover:bg-white hover:text-black text-white transition-colors cursor-pointer"
                aria-label="Önceki Fotoğraf"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-3 bg-black/75 hover:bg-white hover:text-black text-white transition-colors cursor-pointer"
                aria-label="Sonraki Fotoğraf"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="absolute top-3 right-3 bg-white text-black text-xs font-black px-3 py-1">
            {photoIndex + 1} / {photos.length}
          </div>
        </div>

        <div className="bg-neutral-950 text-white p-4 border-t border-neutral-800">
          <p className="text-sm sm:text-base font-bold text-center text-neutral-200">
            {currentPhoto.caption}
          </p>
        </div>
      </div>

      {/* Küçük Önizlemeler */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2">
        {photos.map((p, idx) => (
          <button
            key={p.id || idx}
            type="button"
            onClick={() => setPhotoIndex(idx)}
            className={`relative h-16 w-24 flex-shrink-0 overflow-hidden border-2 transition-all cursor-pointer ${
              idx === photoIndex
                ? "border-black dark:border-white opacity-100"
                : "border-neutral-300 dark:border-neutral-700 opacity-50 hover:opacity-100"
            }`}
          >
            <Image src={p.url} alt="" fill sizes="96px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
