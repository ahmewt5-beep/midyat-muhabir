"use client";

import { useState, useRef, DragEvent } from "react";
import Image from "next/image";
import { UploadCloud, X, Loader2, AlertCircle } from "lucide-react";

interface ImageUploadProps {
  label?: string;
  value?: string;
  onChange?: (value: string) => void;
  onImageUploaded?: (value: string) => void;
}

export default function ImageUpload({
  label = "Görsel Yükle (Supabase Storage)",
  value = "",
  onChange,
  onImageUploaded,
}: ImageUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const notifyChange = (val: string) => {
    if (onChange) onChange(val);
    if (onImageUploaded) onImageUploaded(val);
  };

  const processFile = async (file: File) => {
    if (!file) return;
    setUploadError("");

    if (!file.type.startsWith("image/")) {
      setUploadError("Yalnızca JPG, PNG, WEBP veya AVIF görsel dosyası seçiniz.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Görsel boyutu en fazla 5 MB olabilir.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Görsel yüklenemedi.");
      }

      notifyChange(data.url);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Yükleme sırasında hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-[11px] font-bold text-neutral-600 dark:text-neutral-400">
          {label}
        </label>
      )}

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed p-4 text-center cursor-pointer transition-colors ${
          isDragOver
            ? "border-black dark:border-white bg-neutral-100 dark:bg-neutral-800"
            : "border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white bg-neutral-50 dark:bg-neutral-900"
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              void processFile(e.target.files[0]);
            }
          }}
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-2 space-y-1">
            <Loader2 className="h-6 w-6 animate-spin text-black dark:text-white" />
            <span className="text-[11px] text-neutral-500">Görsel yükleniyor...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-2 space-y-1">
            <UploadCloud className="h-6 w-6 text-neutral-500" />
            <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
              Fotoğraf seçin veya buraya sürükleyin
            </p>
            <p className="text-[10px] text-neutral-400">JPG, PNG, WEBP, AVIF (Maks. 5 MB)</p>
          </div>
        )}
      </div>

      {uploadError && (
        <div className="flex items-center space-x-1.5 text-[11px] font-bold text-neutral-800 dark:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 border border-neutral-400 p-2">
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {value && (
        <div className="relative mt-2 inline-block h-24 w-36 border border-neutral-300 dark:border-neutral-700 bg-neutral-900">
          <Image
            src={value}
            alt="Önizleme"
            fill
            unoptimized
            sizes="144px"
            className="object-cover"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              notifyChange("");
            }}
            className="absolute -top-2 -right-2 p-1 bg-black dark:bg-white text-white dark:text-black shadow cursor-pointer z-10"
            aria-label="Görseli Kaldır"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
