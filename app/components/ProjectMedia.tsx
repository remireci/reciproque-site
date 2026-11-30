"use client";
/**
 * A portfolio media slot shared by the English and French software pages.
 *
 * To publish a video or image:
 * 1. Put the file under public/projects/ in your Next.js app.
 * 2. Set the appropriate src in the corresponding software page.
 * 3. For videos, you can also provide a poster image.
 *
 * With no src: a placement guide appears in development, while nothing
 * is rendered in production. This avoids broken or unfinished portfolio
 * blocks on the live website before your actual footage is available.
 */

import { useEffect, useState } from "react";
import Image from "next/image";

type Slide = {
  src: string;
  alt: string;
};

type Props = {
  src?: string;
  kind: "video" | "image";
  alt: string;
  poster?: string;
  caption?: string;
  language?: "en" | "fr";

  // Optional slideshow for image projects
  slides?: Slide[];
};

export default function ProjectMedia({
  src,
  kind,
  alt,
  poster,
  caption,
  language = "en",
  slides,
}: Props) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Use slides when supplied; otherwise use the
  // original single-image src.
  const images =
    slides && slides.length > 0 ? slides : src ? [{ src, alt }] : [];

  const imageCount = images.length;

  const hasMedia = kind === "video" ? Boolean(src) : imageCount > 0;

  useEffect(() => {
    if (kind !== "image" || imageCount < 2) return;

    // Respect visitors who prefer reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % imageCount);
    }, 10000);

    return () => window.clearInterval(interval);
  }, [kind, imageCount]);

  if (!hasMedia && process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <figure className="mt-8 max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">
      <div className="relative aspect-video bg-gray-200">
        {hasMedia ? (
          kind === "video" ? (
            <video
              controls
              playsInline
              preload="metadata"
              poster={poster}
              className="h-full w-full object-contain"
              aria-label={alt}
            >
              <source src={src} type="video/mp4" />
              {language === "fr"
                ? "Votre navigateur ne prend pas en charge cette vidéo."
                : "Your browser does not support this video."}
            </video>
          ) : (
            images.map((image, index) => (
              <div
                key={image.src}
                aria-hidden={index !== activeIndex}
                className={`absolute inset-0 transition-opacity duration-1500 ease-in-out motion-reduce:transition-none ${
                  index === activeIndex ? "opacity-100" : "opacity-0"
                }`}
              >
                <Image
                  src={image.src}
                  fill
                  quality={90}
                  sizes="(max-width: 768px) 100vw, 896px"
                  alt={image.alt}
                  className="object-contain"
                />
              </div>
            ))
          )
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="rounded-full border border-zinc-700 px-3 py-1 text-xs uppercase tracking-widest text-teal-400">
              {language === "fr" ? "Emplacement média" : "Media slot"}
            </span>

            <p className="max-w-md text-base font-medium text-zinc-300">
              {alt}
            </p>

            <p className="text-xs text-zinc-500">
              {language === "fr"
                ? "Ajoutez une vidéo ou une capture d’écran dans public/projects/."
                : "Add a video or screenshot to public/projects/."}
            </p>
          </div>
        )}
      </div>

      {hasMedia && caption && (
        <figcaption className="border-t border-zinc-800 px-5 py-3 text-xs text-zinc-800 bg-gray-200">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
