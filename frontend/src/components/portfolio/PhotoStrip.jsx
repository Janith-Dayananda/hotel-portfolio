import { Reveal } from "./Reveal";

const PHOTOS = [
  { src: "/photos/phones-lineup.jpg", alt: "A lineup of Android flagships", cls: "sm:col-span-2 sm:row-span-2" },
  { src: "/photos/phone-wood.jpg", alt: "Smartphone on a wooden table", cls: "" },
  { src: "/photos/phone-apps.jpg", alt: "Close-up of a phone home screen", cls: "" },
];

export function PhotoStrip() {
  return (
    <section className="container-page pb-24">
      <Reveal className="mb-8 flex flex-col gap-3">
        <p className="eyebrow">Shop the range</p>
        <h2 className="h-section">Genuine devices, every brand</h2>
      </Reveal>
      <div className="grid auto-rows-[200px] gap-4 sm:grid-cols-4 sm:auto-rows-[180px] lg:auto-rows-[220px]">
        {PHOTOS.map((p, i) => (
          <Reveal key={p.src} delay={i * 0.08} className={`overflow-hidden rounded-2xl border border-ink-700 ${p.cls}`}>
            <img src={p.src} alt={p.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
