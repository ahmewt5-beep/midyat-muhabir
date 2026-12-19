"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Share2, Printer, Check, Copy, ArrowUpRight, ExternalLink } from "lucide-react";
import { sanitizeUrl } from "@/lib/security";
import BookmarkButton from "@/components/news/BookmarkButton";

interface RelatedArticleBox {
  title: string;
  slug: string;
  category: string;
  imageUrl?: string;
}

interface BookmarkMeta {
  slug: string;
  title: string;
  category: string;
  imageUrl?: string;
  href: string;
  kind?: "news" | "column";
}

interface ArticleReaderProps {
  title: string;
  summary: string;
  content: string;
  shareUrl: string;
  serif?: boolean;
  relatedArticle?: RelatedArticleBox | null;
  bookmark?: BookmarkMeta;
}

const FONT_SIZES = ["text-sm sm:text-base", "text-base sm:text-lg", "text-lg sm:text-xl"] as const;

type ContentBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] }
  | { type: "image"; caption: string; url: string }
  | { type: "youtube"; embedUrl: string }
  | { type: "x"; url: string }
  | { type: "p"; text: string };

function extractYouTubeEmbed(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/
  );
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
}

function parseEditorialBlocks(rawContent: string): ContentBlock[] {
  // Güvenlik: Ham HTML etiketlerini temizle, yalnızca güvenli editöryal sözdizimini işle
  const cleaned = rawContent
    .replace(/<\/?p[^>]*>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  const chunks = cleaned
    .split(/\n{2,}/)
    .map((c) => c.trim())
    .filter(Boolean);

  const blocks: ContentBlock[] = [];

  for (const chunk of chunks) {
    // [youtube](https://...)
    const ytMatch = chunk.match(/^\[youtube\]\(([^)]+)\)$/i);
    if (ytMatch) {
      const embedUrl = extractYouTubeEmbed(ytMatch[1].trim());
      if (embedUrl) {
        blocks.push({ type: "youtube", embedUrl });
        continue;
      }
    }

    // [x](https://x.com/...)
    const xMatch = chunk.match(/^\[x\]\(([^)]+)\)$/i);
    if (xMatch) {
      const safeX = sanitizeUrl(xMatch[1].trim(), "");
      if (safeX && /^https:\/\/(x\.com|twitter\.com)\//i.test(safeX)) {
        blocks.push({ type: "x", url: safeX });
        continue;
      }
    }

    // ![Açıklama](https://...)
    const imgMatch = chunk.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const safeImg = sanitizeUrl(imgMatch[2].trim(), "");
      if (safeImg) {
        blocks.push({ type: "image", caption: imgMatch[1].trim(), url: safeImg });
        continue;
      }
    }

    if (chunk.startsWith("### ")) {
      blocks.push({ type: "h3", text: chunk.slice(4).trim() });
      continue;
    }

    if (chunk.startsWith("## ")) {
      blocks.push({ type: "h2", text: chunk.slice(3).trim() });
      continue;
    }

    if (chunk.startsWith("> ")) {
      const quoteText = chunk
        .split("\n")
        .map((line) => line.replace(/^>\s?/, "").trim())
        .join(" ");
      blocks.push({ type: "quote", text: quoteText });
      continue;
    }

    const lines = chunk.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length > 0 && lines.every((l) => /^[-*]\s+/.test(l))) {
      blocks.push({
        type: "list",
        items: lines.map((l) => l.replace(/^[-*]\s+/, "").trim()),
      });
      continue;
    }

    blocks.push({ type: "p", text: chunk });
  }

  return blocks;
}

function renderInlineFormatting(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={idx} className="font-black text-black dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export default function ArticleReader({
  title,
  summary,
  content,
  shareUrl,
  serif = false,
  relatedArticle = null,
  bookmark,
}: ArticleReaderProps) {
  const [sizeIdx, setSizeIdx] = useState(1);
  const [copied, setCopied] = useState(false);

  const blocks = parseEditorialBlocks(content);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  let paragraphCount = 0;

  return (
    <div>
      {/* Okuma Araç Çubuğu: Yazı Boyutu A- / A+, Kaydet, Kopyala, Yazdır */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-neutral-200 dark:border-neutral-800 text-xs">
        <div className="flex items-center space-x-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mr-1">
            Yazı Boyutu:
          </span>
          <button
            type="button"
            onClick={() => setSizeIdx((i) => Math.max(0, i - 1))}
            disabled={sizeIdx === 0}
            className="px-2.5 py-1 border border-neutral-300 dark:border-neutral-700 font-black disabled:opacity-40 hover:border-black dark:hover:border-white cursor-pointer"
            aria-label="Yazıyı Küçült"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => setSizeIdx((i) => Math.min(FONT_SIZES.length - 1, i + 1))}
            disabled={sizeIdx === FONT_SIZES.length - 1}
            className="px-2.5 py-1 border border-neutral-300 dark:border-neutral-700 font-black disabled:opacity-40 hover:border-black dark:hover:border-white cursor-pointer"
            aria-label="Yazıyı Büyüt"
          >
            A+
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bookmark && (
            <BookmarkButton
              slug={bookmark.slug}
              title={bookmark.title}
              category={bookmark.category}
              imageUrl={bookmark.imageUrl}
              href={bookmark.href}
              kind={bookmark.kind}
              compact
            />
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center space-x-1 px-2.5 py-1.5 border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-black dark:hover:border-white font-bold cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Kopyalandı" : "Bağlantıyı Kopyala"}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center space-x-1 px-2.5 py-1.5 border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:border-black dark:hover:border-white font-bold cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Yazdır</span>
          </button>
        </div>
      </div>

      {/* Spot (Giriş Özeti) */}
      <div className="p-4 sm:p-5 bg-neutral-100 dark:bg-neutral-900 border-l-4 border-black dark:border-white text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100 leading-relaxed mb-6">
        {summary}
      </div>

      {/* Zenginleştirilmiş Güvenli Editöryal Gövde */}
      <div
        className={`article-prose text-neutral-800 dark:text-neutral-200 ${FONT_SIZES[sizeIdx]} ${
          serif ? "font-masthead" : ""
        }`}
      >
        {blocks.length > 0 ? (
          blocks.map((block, idx) => {
            if (block.type === "p") {
              paragraphCount += 1;
            }
            const showInlineRelated =
              relatedArticle && block.type === "p" && paragraphCount === 2;

            return (
              <React.Fragment key={idx}>
                {block.type === "h2" && (
                  <h2 className="font-masthead text-xl sm:text-2xl font-black text-black dark:text-white mt-7 mb-3 border-b border-neutral-200 dark:border-neutral-800 pb-1.5">
                    {renderInlineFormatting(block.text)}
                  </h2>
                )}
                {block.type === "h3" && (
                  <h3 className="font-masthead text-lg sm:text-xl font-black text-black dark:text-white mt-5 mb-2">
                    {renderInlineFormatting(block.text)}
                  </h3>
                )}
                {block.type === "quote" && (
                  <blockquote className="my-6 pl-5 pr-4 py-3 border-l-4 border-black dark:border-white bg-neutral-50 dark:bg-neutral-900/70 italic font-masthead text-base sm:text-lg text-black dark:text-white">
                    &ldquo;{renderInlineFormatting(block.text)}&rdquo;
                  </blockquote>
                )}
                {block.type === "list" && (
                  <ul className="my-4 pl-5 list-disc space-y-1.5">
                    {block.items.map((item, itemIdx) => (
                      <li key={itemIdx}>{renderInlineFormatting(item)}</li>
                    ))}
                  </ul>
                )}
                {block.type === "image" && (
                  <figure className="my-6 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 overflow-hidden">
                    <div className="relative aspect-[16/10] w-full bg-neutral-900">
                      <Image
                        src={block.url}
                        alt={block.caption || title}
                        fill
                        sizes="(max-width: 768px) 100vw, 768px"
                        className="object-cover"
                      />
                    </div>
                    {block.caption && (
                      <figcaption className="px-4 py-2 text-xs text-neutral-500 border-t border-neutral-200 dark:border-neutral-800">
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                )}
                {block.type === "youtube" && (
                  <div className="my-6 aspect-video w-full border border-neutral-800 bg-black overflow-hidden">
                    <iframe
                      src={block.embedUrl}
                      title="Gömülü YouTube Videosu"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                )}
                {block.type === "x" && (
                  <div className="my-6 p-4 border-2 border-black dark:border-white bg-neutral-50 dark:bg-neutral-900 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">
                        X (TWITTER) PAYLAŞIMI
                      </span>
                      <p className="text-xs font-bold text-black dark:text-white mt-0.5 break-all">
                        {block.url}
                      </p>
                    </div>
                    <a
                      href={block.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 px-3 py-2 bg-black dark:bg-white text-white dark:text-black text-[11px] font-black uppercase tracking-wider flex-shrink-0"
                    >
                      <span>Gönderiyi Aç</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
                {block.type === "p" && <p>{renderInlineFormatting(block.text)}</p>}

                {/* Haber İçi "İLGİLİ HABER" Kutusu (2. Paragraf Sonrası) */}
                {showInlineRelated && relatedArticle && (
                  <aside className="my-7 border-y-2 border-black dark:border-white py-4 bg-neutral-50 dark:bg-neutral-900/60 px-4">
                    <Link
                      href={`/haberler/${relatedArticle.slug}`}
                      className="group flex items-center gap-4"
                    >
                      {relatedArticle.imageUrl && (
                        <div className="relative w-24 h-16 flex-shrink-0 overflow-hidden bg-neutral-900 hidden sm:block">
                          <Image
                            src={relatedArticle.imageUrl}
                            alt={relatedArticle.title}
                            fill
                            sizes="96px"
                            className="object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="inline-block px-1.5 py-0.5 bg-black dark:bg-white text-white dark:text-black text-[9px] font-black uppercase tracking-[0.2em] mb-1">
                          İLGİLİ HABER • {relatedArticle.category}
                        </span>
                        <p className="font-masthead text-sm sm:text-base font-black text-black dark:text-white group-hover:underline leading-snug !my-0">
                          {relatedArticle.title}
                        </p>
                      </div>
                      <ArrowUpRight className="h-5 w-5 text-black dark:text-white flex-shrink-0" />
                    </Link>
                  </aside>
                )}
              </React.Fragment>
            );
          })
        ) : (
          <p>{content}</p>
        )}
      </div>

      {/* Gerçek Sosyal Medya Paylaşım Çubuğu */}
      <div className="mt-8 pt-5 border-t border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-black uppercase tracking-wider text-neutral-500 flex items-center space-x-1.5">
          <Share2 className="h-3.5 w-3.5" />
          <span>Bu İçeriği Paylaş</span>
        </span>
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <a
            href={`https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 bg-black dark:bg-white text-white dark:text-black hover:opacity-85 transition-opacity"
          >
            X (Twitter)
          </a>
          <a
            href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 border border-black dark:border-white text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
          >
            WhatsApp
          </a>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:border-black dark:hover:border-white transition-colors"
          >
            Facebook
          </a>
        </div>
      </div>
    </div>
  );
}
