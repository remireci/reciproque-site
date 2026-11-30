/**
 * Media used on both software-development pages.
 *
 * Put approved files in the Next.js public/projects/ directory, then
 * replace undefined with the public URL (which starts with /projects/).
 *
 * Examples:
 *   breeze: { kind: "video", src: "/projects/breeze-demo.mp4", poster: "/projects/breeze-poster.webp" },
 *   artNow: { kind: "image", src: "/projects/artnow-map.webp" },
 *
 * Either project can use kind: "video" or kind: "image".
 * If src is absent, only local development shows a placement guide;
 * the production site displays no empty media box.
 */
export type MediaSlide = {
  src: string;
  alt: string;
};

export type MediaSettings = {
  kind: "video" | "image";
  src?: string;
  poster?: string;
  slides?: MediaSlide[];
};

export const projectMedia: {
  breeze: MediaSettings;
  artNow: MediaSettings;
} = {
  breeze: {
    kind: "video",
    src: "/projects/reciproque_promo_breeze.mp4",
  },

  artNow: {
    kind: "image",
    slides: [
      {
        src: "/projects/artnow-home.webp",
        alt: "Home page of the Art Now Database exhibition discovery platform",
      },
      {
        src: "/projects/artnow-map.webp",
        alt: "Interactive exhibition map covering European cities",
      },
      {
        src: "/projects/artnow-exhibitions.webp",
        alt: "Current art exhibitions in a selected city",
      },
      {
        src: "/projects/artnow-location.webp",
        alt: "Art exhibition and venue details",
      },
      {
        src: "/projects/artnow-embed.webp",
        alt: "Art Now interactive exhibition map embedded in a hotel website",
      },
    ],
  },
};
