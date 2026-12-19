"use client";

import { RefObject } from "react";
import {
  Heading2,
  Heading3,
  Bold,
  Italic,
  Quote,
  List,
  Image as ImageIcon,
  Video,
  Share2,
} from "lucide-react";

interface RichTextToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (nextValue: string) => void;
}

export default function RichTextToolbar({
  textareaRef,
  value,
  onChange,
}: RichTextToolbarProps) {
  const insertSnippet = (before: string, after = "", placeholder = "") => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${value ? "\n\n" : ""}${before}${placeholder}${after}`);
      return;
    }

    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || placeholder;
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    onChange(next);

    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const btnClass =
    "inline-flex items-center space-x-1 px-2 py-1 text-[10px] font-black uppercase tracking-wider border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black text-neutral-800 dark:text-neutral-200 hover:border-black dark:hover:border-white cursor-pointer";

  return (
    <div className="flex flex-wrap items-center gap-1.5 p-2 bg-neutral-100 dark:bg-neutral-900 border border-b-0 border-neutral-300 dark:border-neutral-700">
      <button
        type="button"
        onClick={() => insertSnippet("\n\n## ", "\n\n", "Ara Başlık")}
        className={btnClass}
        title="H2 Ara Başlık"
      >
        <Heading2 className="h-3 w-3" />
        <span>H2</span>
      </button>
      <button
        type="button"
        onClick={() => insertSnippet("\n\n### ", "\n\n", "Alt Başlık")}
        className={btnClass}
        title="H3 Alt Başlık"
      >
        <Heading3 className="h-3 w-3" />
        <span>H3</span>
      </button>
      <button
        type="button"
        onClick={() => insertSnippet("**", "**", "kalın vurgu")}
        className={btnClass}
        title="Kalın"
      >
        <Bold className="h-3 w-3" />
        <span>Kalın</span>
      </button>
      <button
        type="button"
        onClick={() => insertSnippet("*", "*", "italik metin")}
        className={btnClass}
        title="İtalik"
      >
        <Italic className="h-3 w-3" />
        <span>İtalik</span>
      </button>
      <button
        type="button"
        onClick={() => insertSnippet("\n\n> ", "\n\n", "Önemli alıntı cümlesi...")}
        className={btnClass}
        title="Alıntı Bloğu"
      >
        <Quote className="h-3 w-3" />
        <span>Alıntı</span>
      </button>
      <button
        type="button"
        onClick={() => insertSnippet("\n\n- ", "\n- İkinci madde\n\n", "Birinci madde")}
        className={btnClass}
        title="Madde Listesi"
      >
        <List className="h-3 w-3" />
        <span>Liste</span>
      </button>
      <button
        type="button"
        onClick={() =>
          insertSnippet("\n\n![Fotoğraf açıklaması](", ")\n\n", "https://...")
        }
        className={btnClass}
        title="Haber İçi Fotoğraf Ekle"
      >
        <ImageIcon className="h-3 w-3" />
        <span>Foto</span>
      </button>
      <button
        type="button"
        onClick={() =>
          insertSnippet(
            "\n\n[youtube](",
            ")\n\n",
            "https://www.youtube.com/watch?v=VIDEO_ID"
          )
        }
        className={btnClass}
        title="YouTube Videosu Göm"
      >
        <Video className="h-3 w-3" />
        <span>YouTube</span>
      </button>
      <button
        type="button"
        onClick={() =>
          insertSnippet("\n\n[x](", ")\n\n", "https://x.com/kullanici/status/12345")
        }
        className={btnClass}
        title="X (Twitter) Gönderisi Ekle"
      >
        <Share2 className="h-3 w-3" />
        <span>X Kartı</span>
      </button>
    </div>
  );
}
