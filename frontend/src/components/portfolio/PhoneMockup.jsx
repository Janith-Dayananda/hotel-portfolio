import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { optimizeImage } from "@/lib/media-utils";

// Shown until real photos are uploaded from the admin panel (Pexels, free to use).
const DEFAULT_PHOTOS = [
  { src: "/photos/phone-dark.jpg", alt: "Smartphone on a dark surface" },
  { src: "/photos/phone-cart.jpg", alt: "Smartphone with a mini shopping cart" },
  { src: "/photos/phone-display.jpg", alt: "Phones on a store display" },
  { src: "/photos/phone-pay.jpg", alt: "Paying with a smartphone" },
];

export function PhoneMockup({ media = [] }) {
  const uploaded = media
    .filter((m) => m.type === "image")
    .slice(0, 4)
    .map((m) => ({ src: optimizeImage(m.thumbnailUrl || m.url, 600), alt: m.altText || m.title || "" }));
  const shots = uploaded.length ? uploaded : DEFAULT_PHOTOS;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % shots.length), 3200);
    return () => clearInterval(t);
  }, [shots.length]);

  return (
    <div className="animate-float">
      <div className="relative aspect-[9/19] w-full rounded-[2rem] border-[3px] border-ink-600 bg-ink-950 p-[5px] shadow-[0_30px_80px_-20px_rgba(59,130,246,0.55)] sm:rounded-[2.4rem]">
        <span className="absolute left-1/2 top-2.5 z-10 h-[5px] w-1/4 -translate-x-1/2 rounded-full bg-ink-700" aria-hidden="true" />
        <div className="relative h-full overflow-hidden rounded-[1.6rem] bg-ink-800 sm:rounded-[2rem]">
          <AnimatePresence mode="wait">
            <motion.img
              key={i}
              src={shots[i].src}
              alt={shots[i].alt}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              decoding="async"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
            />
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
