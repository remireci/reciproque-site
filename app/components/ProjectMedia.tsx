"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  const [isOpen, setIsOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const images =
    slides && slides.length > 0 ? slides : src ? [{ src, alt }] : [];

  const imageCount = images.length;
  const currentIndex = imageCount > 0 ? activeIndex % imageCount : 0;
  const currentImage = images[currentIndex];

  const hasMedia = kind === "video" ? Boolean(src) : imageCount > 0;

  // Automatic slideshow; paused when lightbox is open.
  useEffect(() => {
    if (kind !== "image" || imageCount < 2 || isOpen) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % imageCount);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [kind, imageCount, isOpen]);

  // Keyboard controls and background scroll lock.
  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
      }

      if (event.key === "ArrowRight" && imageCount > 1) {
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % imageCount);
        setZoomed(false);
      }

      if (event.key === "ArrowLeft" && imageCount > 1) {
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + imageCount) % imageCount);
        setZoomed(false);
      }

      // Keep keyboard focus inside the lightbox.
      if (event.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>(
          "button:not(:disabled)",
        );

        if (!buttons?.length) return;

        const first = buttons[0];
        const last = buttons[buttons.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus();
      }
    };
  }, [isOpen, imageCount]);

  function changeSlide(direction: number) {
    if (imageCount < 2) return;

    setActiveIndex((index) => (index + direction + imageCount) % imageCount);
    setZoomed(false);
  }

  if (!hasMedia && process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <>
      <figure className="mt-8 max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50">
        <div className="relative aspect-video bg-zinc-600">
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
              <button
                type="button"
                onClick={() => {
                  setZoomed(false);
                  setIsOpen(true);
                }}
                className="group absolute inset-0 z-10 block cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400"
                aria-label={
                  language === "fr"
                    ? `Agrandir : ${currentImage.alt}`
                    : `Enlarge: ${currentImage.alt}`
                }
              >
                {images.map((image, index) => (
                  <span
                    key={`${image.src}-${index}`}
                    aria-hidden={index !== currentIndex}
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-[1500ms] ease-in-out motion-reduce:transition-none ${
                      index === currentIndex ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      quality={90}
                      sizes="(max-width: 768px) 100vw, 896px"
                      className="object-contain"
                    />
                  </span>
                ))}

                <span className="pointer-events-none absolute bottom-3 right-3 rounded-md bg-black/70 px-3 py-1.5 text-xs text-white">
                  {language === "fr" ? "Agrandir" : "View larger"}
                </span>
              </button>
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
          <figcaption className="border-t border-zinc-800 px-5 py-3 text-xs text-zinc-400 bg-zinc-600">
            {caption}
          </figcaption>
        )}
      </figure>

      {isOpen &&
        kind === "image" &&
        currentImage &&
        createPortal(
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={
              language === "fr" ? "Galerie Art Now" : "Art Now image gallery"
            }
            className="fixed inset-0 z-1000 flex flex-col bg-black/95 p-3 text-white md:p-5"
          >
            {/* Header */}
            <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
              <span className="text-sm text-zinc-300">
                {currentIndex + 1} / {imageCount}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((value) => !value)}
                  className="rounded-md border border-zinc-600 px-3 py-2 text-sm hover:bg-zinc-800"
                >
                  {zoomed
                    ? language === "fr"
                      ? "Adapter à l'écran"
                      : "Fit to screen"
                    : "100%"}
                </button>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-md border border-zinc-600 px-3 py-2 text-sm hover:bg-zinc-800"
                  aria-label={language === "fr" ? "Fermer" : "Close"}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Image viewport */}
            <div className="min-h-0 flex-1 overflow-auto rounded-lg bg-zinc-600">
              <div
                className={
                  zoomed
                    ? "flex min-h-full min-w-full w-max items-center justify-center"
                    : "flex h-full w-full items-center justify-center"
                }
              >
                {/* Native img preserves original pixel dimensions
                    when viewing at 100% zoom. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={currentImage.src}
                  src={currentImage.src}
                  alt={currentImage.alt}
                  draggable={false}
                  onClick={() => {
                    setZoomed(false);
                    setIsOpen(false);
                  }}
                  title={
                    language === "fr" ? "Cliquer pour fermer" : "Click to close"
                  }
                  className={
                    zoomed
                      ? "block h-auto w-auto max-h-none max-w-none cursor-zoom-out"
                      : "block h-auto w-auto max-h-full max-w-full object-contain cursor-zoom-out"
                  }
                />
              </div>
            </div>

            {/* Footer */}
            <div className="mt-3 flex shrink-0 items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => changeSlide(-1)}
                disabled={imageCount < 2}
                className="rounded-md border border-zinc-600 px-3 py-2 text-sm hover:bg-zinc-800 disabled:opacity-30"
                aria-label={
                  language === "fr" ? "Image précédente" : "Previous image"
                }
              >
                ←
              </button>

              <p className="max-w-xl text-center text-xs text-zinc-400 md:text-sm">
                {currentImage.alt}
              </p>

              <button
                type="button"
                onClick={() => changeSlide(1)}
                disabled={imageCount < 2}
                className="rounded-md border border-zinc-600 px-3 py-2 text-sm hover:bg-zinc-800 disabled:opacity-30"
                aria-label={language === "fr" ? "Image suivante" : "Next image"}
              >
                →
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
