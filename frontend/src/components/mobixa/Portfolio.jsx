import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  BRAND, NAV, STATS, CLIENTS, ROLES, VIDEOS, PLANS, COMPARE, TESTIMONIALS,
  VOICE_VIDEOS, WHY_US, GALLERY, STACK, ABOUT, DEMO_ABOUT, HERO, FAQ, DEMO_PRICING_ENABLED, DEMO_COMPARE,
} from './portfolioData';
import { PortfolioProvider, useBrand, useKind, usePortfolio, useSection, useShotSrcs } from './adminTools';
import { formatPlanPrice, getPlanPrice } from '@/lib/pricing';
import { configuredEmojiOrNull } from '@/lib/emoji';

const EASE = [0.22, 1, 0.36, 1];
const WRAP = 'mx-auto max-w-7xl px-4 lg:px-8';
const PRIMARY_NAV = NAV;

function LineMark({ className = 'h-6 w-6' }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.5 20.5 12 12 20.5 3.5 12 12 3.5Z" /><path d="M12 8v8m-4-4h8" /></svg>;
}

function ProductFactEmoji({ emoji, className = 'h-7 w-7' }) {
  return typeof emoji === 'string' && emoji.trim()
    ? <span aria-hidden="true" className={`hotel-emoji inline-flex items-center justify-center ${className}`}>{emoji}</span>
    : <LineMark className={className} />;
}

function PricingPlanIcon({ emoji }) {
  const configuredEmoji = configuredEmojiOrNull(emoji);
  return configuredEmoji
    ? <span aria-hidden="true" className="hotel-emoji inline-flex h-full w-full items-center justify-center text-2xl">{configuredEmoji}</span>
    : <LineMark />;
}

function SalesSummaryCard({ config }) {
  const [amount, setAmount] = useState(0);
  const reducedMotion = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  useEffect(() => {
    if (!inView) return undefined;
    if (reducedMotion) { setAmount(config.amount); return undefined; }
    const controls = animate(0, config.amount, { duration: 1.5, ease: 'easeOut', onUpdate: setAmount });
    return () => controls.stop();
  }, [inView, reducedMotion, config.amount]);
  const formatted = new Intl.NumberFormat('en', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Math.round(amount * 100) / 100);
  return (
    <motion.aside ref={ref} aria-label={`${config.title}: ${config.currency} ${formatted}, demo data`} initial={reducedMotion ? false : { opacity: 0, y: 12, scale: .96 }} animate={inView ? { opacity: 1, y: 0, scale: 1 } : undefined} transition={{ duration: .55, ease: EASE }} className="hotel-sales-card absolute left-0 top-6 z-30 w-[min(168px,52%)] rounded-xl border p-2.5 sm:left-2 sm:top-8 sm:w-[172px]">
      <div className="flex items-center justify-between gap-1.5"><span className="hotel-sales-label text-[11px] font-medium">{config.title}</span><span aria-hidden="true" className="hotel-sales-trend grid h-5 w-5 place-items-center rounded-full text-xs">↗</span></div>
      <div className="hotel-sales-amount mt-0.5 text-lg font-semibold tracking-tight">{config.currency} {formatted}</div>
      <div className="hotel-sales-demo mt-0.5 text-[10px] font-medium tracking-wide">Demo data</div>
    </motion.aside>
  );
}

/* ---------- motion helpers ---------- */

function Reveal({ children, delay = 0, y = 56, x = 0, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y, x, scale: 0.94, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.9, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

// Counts up from 0 when it scrolls into view: "50+", "99.9%", "1M+".
function Counter({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const m = String(value).match(/^([\d.]+)(.*)$/);
  const target = m ? parseFloat(m[1]) : 0;
  const decimals = m && m[1].includes('.') ? m[1].split('.')[1].length : 0;
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) { setN(target); return undefined; }
    if (!inView || !m) return undefined;
    const c = animate(0, target, { duration: 1.6, ease: 'easeOut', onUpdate: setN });
    return () => c.stop();
  }, [inView, target, reduce]); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{m ? `${n.toFixed(decimals)}${m[2]}` : value}</span>;
}

// Card tilts a few degrees toward the pointer. Off for visitors who ask for reduced motion.
function Tilt({ children, className = '' }) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 18 });
  const sry = useSpring(ry, { stiffness: 200, damping: 18 });
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div className={className} style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
      }}
      onPointerLeave={() => { rx.set(0); ry.set(0); }}>
      {children}
    </motion.div>
  );
}

// Soft drifting colour behind a section.
const Blob = ({ className }) => <div aria-hidden="true" className={`pointer-events-none absolute animate-orb rounded-full blur-3xl motion-reduce:animate-none ${className}`} />;

function Band({ reverse = false }) {
  const words = ['Rooms and reservations', 'Dining and events', 'Guest services', 'Finance and reporting'];
  const half = [...words, ...words];
  return (
    <div aria-hidden="true" className="overflow-hidden bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700 py-3 text-white">
      <div className={`flex w-max gap-10 whitespace-nowrap text-base font-bold md:text-xl ${reverse ? 'animate-marquee-rev' : 'animate-marquee'} motion-reduce:animate-none`}>
        {[...half, ...half].map((w, i) => <span key={i} className="flex items-center gap-10">{w}<span className="text-sky-300">✦</span></span>)}
      </div>
    </div>
  );
}

/* ---------- media blocks ---------- */

function Placeholder({ label, className = '' }) {
  return (
    <div className={`flex items-center justify-center bg-gradient-to-br from-blue-100 to-sky-50 text-center ${className}`}>
      <span className="px-3 font-mono text-[10px] uppercase tracking-widest text-blue-400">{label}</span>
    </div>
  );
}

// Tries each src in order, then falls back to a labelled placeholder.
function Img({ srcs, label, className = '' }) {
  const list = [].concat(srcs);
  const signature = list.join('|');
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [signature]);
  if (i >= list.length) return <Placeholder label={label} className={className} />;
  return <img src={list[i]} alt={label} loading="lazy" onError={() => setI(i + 1)} className={`${className.includes('object-contain') ? '' : 'object-cover'} ${className}`} />;
}

function Video({ file, youtube, label, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (youtube) return <iframe className={`aspect-video w-full ${className}`} src={`https://www.youtube.com/embed/${youtube}`} title={label} allowFullScreen loading="lazy" />;
  if (failed || !file) {
    return (
      <div className={`relative aspect-video w-full ${className}`}>
        <Placeholder label={label} className="h-full w-full" />
        <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-blue-600 text-2xl text-white shadow-xl shadow-blue-600/40">▶</span>
      </div>
    );
  }
  return <video className={`aspect-video w-full bg-black ${className}`} src={`/portfolio/videos/${file}`} controls preload="metadata" onError={() => setFailed(true)} />;
}

function Laptop({ shot, label }) {
  const srcs = useShotSrcs(shot, 'pc');
  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="rounded-t-2xl border-[10px] border-b-[14px] border-slate-900 bg-slate-900 shadow-2xl shadow-blue-900/30">
        <Img key={shot + 'pc'} srcs={srcs} label={label} className="block aspect-[16/10] w-full rounded-md" />
      </div>
      <div className="mx-auto h-3 w-[108%] -translate-x-[3.7%] rounded-b-xl bg-gradient-to-b from-slate-300 to-slate-400" />
    </div>
  );
}

function Tablet({ shot, label }) {
  const srcs = useShotSrcs(shot, 'tab');
  return (
    <div className="mx-auto w-full max-w-md rounded-[1.75rem] border-[12px] border-slate-900 bg-slate-900 shadow-2xl shadow-blue-900/30">
      <Img key={shot + 'tab'} srcs={srcs} label={label} className="block aspect-[4/3] w-full rounded-lg" />
    </div>
  );
}

function Phone({ shot, label, className = 'w-52' }) {
  const srcs = useShotSrcs(shot, 'mobile');
  return (
    <div className={`relative mx-auto rounded-[2.2rem] border-[9px] border-slate-900 bg-slate-900 shadow-2xl shadow-blue-900/30 ${className}`}>
      <Img key={shot + 'mobile'} srcs={srcs} label={label} className="block aspect-[9/19] w-full rounded-[1.6rem]" />
    </div>
  );
}

function SectionTitle({ id, kicker, title, sub, light = false }) {
  const dualTitle = typeof title === 'string' ? (() => {
    const sentence = title.match(/^(.+?[.!?])\s+(.+)$/);
    if (sentence) return [sentence[1], sentence[2]];
    const words = title.split(/\s+/);
    const split = Math.max(1, words.length - Math.min(3, Math.ceil(words.length / 2)));
    return [words.slice(0, split).join(' '), words.slice(split).join(' ')];
  })() : null;
  return (
    <div className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
      <div id={id} className="scroll-mt-24" />
      <Reveal y={16}>
        <span className={`inline-block rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] ${light ? 'bg-white/10 text-sky-200' : 'bg-blue-50 text-blue-700'}`}>{kicker}</span>
      </Reveal>
      <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
        className="mx-auto mt-2 h-1 w-14 origin-center rounded-full bg-gradient-to-r from-sky-400 to-blue-600" />
      <h2 className={`dual-section-heading mt-3 text-xl font-bold leading-[1.2] tracking-tight sm:text-2xl md:text-3xl lg:text-4xl ${light ? 'dual-section-heading-dark text-white' : 'text-slate-900'}`}>
        {dualTitle ? <><span className="section-heading-primary">{dualTitle[0]} </span><span className="section-heading-accent">{dualTitle[1]}</span></> : title}
      </h2>
      {sub && <Reveal delay={0.2} y={16}><p className={`mt-4 text-sm sm:text-base md:text-lg ${light ? 'text-blue-100/80' : 'text-slate-500'}`}>{sub}</p></Reveal>}
    </div>
  );
}

const Card = ({ className = '', children }) => (
  <div className={`rounded-3xl border border-blue-100 bg-white shadow-[0_8px_30px_-12px_rgba(30,64,175,0.18)] ${className}`}>{children}</div>
);

/* ---------- header ---------- */

function Header() {
  const BRAND = useBrand();
  const mobileNav = NAV;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('overview');
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.dataset.section)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-section]').forEach((el) => obs.observe(el));
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { obs.disconnect(); window.removeEventListener('scroll', onScroll); };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown); };
  }, [open]);

  const solid = scrolled || open;
  return (
    <header className={`hotel-header fixed inset-x-0 top-0 z-50 transition-all duration-300 ${solid ? 'bg-white/90 shadow-sm shadow-blue-900/5 backdrop-blur-xl' : 'bg-transparent'}`}>
      <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-sky-400 to-blue-600" />
      <div className="mx-auto flex h-[72px] w-[96%] max-w-[1800px] items-center justify-between gap-4 px-1">
        <a href="#top" className="flex min-w-0 items-center gap-2.5" aria-label={`${BRAND.name} home`}>
          {BRAND.logo ? <img src={BRAND.logo} alt="" className="h-9 w-9 rounded-lg object-contain" /> : <span aria-hidden="true" className="hotel-mark grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-semibold">H</span>}
          <span className={`truncate text-base font-semibold tracking-tight transition-colors sm:text-lg ${solid ? 'text-slate-900' : 'text-white'}`}>{BRAND.name}</span>
        </a>
        <nav aria-label="Primary" className="hidden min-w-0 flex-1 items-center justify-center gap-1.5 xl:flex 2xl:gap-2.5">
          {PRIMARY_NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`}
            className={`hotel-nav-link relative whitespace-nowrap rounded-full px-1.5 py-2 font-medium transition-colors 2xl:px-2 ${active === id ? (solid ? 'text-blue-700 font-semibold' : 'text-white font-semibold') : solid ? 'text-slate-600 hover:text-blue-700' : 'text-blue-100/80 hover:text-white'}`}>
              {active === id && <motion.span layoutId="nav-pill" className={`absolute inset-0 -z-10 rounded-full ${solid ? 'bg-blue-50' : 'bg-white/15'}`} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              {label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <a href="#contact" className={`hidden whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition sm:inline-block ${solid ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-white text-blue-700 hover:bg-blue-50'}`}>
            Request a Demo
          </a>
          <button type="button" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-controls="public-mobile-navigation" aria-expanded={open} onClick={() => setOpen(!open)}
            className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl xl:hidden ${solid ? 'text-slate-900' : 'text-white'}`}>
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="public-mobile-navigation" aria-label="Mobile" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-blue-100 bg-white xl:hidden">
            <div className="grid grid-cols-2 gap-2 p-4">
              {mobileNav.map(([id, label]) => (
                <a key={id} href={`#${id}`} onClick={() => setOpen(false)}
                  className={`rounded-xl px-4 py-3 text-base font-medium ${active === id ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-900'}`}>{label}</a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------- hero ---------- */

function Hero() {
  const BRAND = useBrand();
  const uploadedScreens = useKind('screen');
  const hasStaffDashboard = uploadedScreens.some((item) => item.title === 'staff-dashboard' && item.device === 'pc');
  const mainShot = hasStaffDashboard ? 'staff-dashboard' : 'customer-home';
  const secondaryShot = hasStaffDashboard ? 'customer-home' : 'staff-dashboard';
  const savedHero = useSection('hero', HERO);
  const hero = { ...HERO, ...savedHero, salesCard: { ...HERO.salesCard, ...savedHero.salesCard } };
  const rotate = hero.rotating?.length ? hero.rotating : HERO.rotating;
  const [w, setW] = useState(0);
  const { scrollY } = useScroll();
  const yDev = useTransform(scrollY, [0, 700], [0, -70]);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || rotate.length < 2) return undefined;
    const t = setInterval(() => setW((x) => (x + 1) % rotate.length), 2600);
    return () => clearInterval(t);
  }, [rotate]);
  const rise = (d) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay: d, ease: EASE } });

  return (
    <section id="top" className="hotel-hero relative overflow-hidden pt-[68px] text-white">
      <div className={`${WRAP} relative grid items-center gap-10 pb-20 pt-12 md:gap-14 lg:grid-cols-[.85fr_1.15fr] lg:pb-28 lg:pt-20`}>
        <div>
          <motion.span {...rise(0)} className="hotel-eyebrow inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold backdrop-blur">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" /></span>
            Hospitality operations platform
          </motion.span>
          <h1 className="hotel-display mt-5 max-w-[18ch] text-[clamp(1.75rem,3.1vw,3rem)] leading-[1.2] tracking-[-0.025em]">
            {hero.headline.split(' ').map((w, i) => (
              <span key={i} className="mr-[0.18em] inline-block pb-[0.1em] align-bottom">
                <motion.span className="inline-block" initial={{ y: '115%', rotate: 6 }} animate={{ y: 0, rotate: 0 }} transition={{ duration: 0.7, delay: 0.2 + i * 0.06, ease: EASE }}>{w}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p {...rise(0.25)} className="mt-6 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base md:text-lg">{hero.sub}</motion.p>
          <motion.div {...rise(0.35)} aria-live="polite" className="mt-5 flex min-h-12 max-w-xl items-start gap-2 text-sm font-medium sm:text-base">
            <span className="shrink-0 pt-1 text-amber-200">Designed for</span>
            <span className="relative inline-flex min-h-10 min-w-0 flex-1 items-start">
              <AnimatePresence mode="wait">
                <motion.span key={w} initial={{ y: 28, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -28, opacity: 0 }} transition={{ duration: 0.35 }}
                  className="hotel-rotating max-w-full rounded-lg px-3 py-1 break-words">{rotate[w]}</motion.span>
              </AnimatePresence>
            </span>
          </motion.div>
          <motion.div {...rise(0.45)} className="mt-9 flex flex-wrap gap-3">
            <a href="#contact" className="hotel-hero-primary group rounded-full px-6 py-3 text-sm font-semibold sm:px-8 sm:py-4 sm:text-base shadow-xl transition hover:-translate-y-0.5">
              {hero.primaryCta} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </a>
            <a href="#platform" className="rounded-full border border-white/35 px-6 py-3 text-sm font-semibold sm:px-8 sm:py-4 sm:text-base transition hover:bg-white/10">{hero.secondaryCta}</a>
          </motion.div>
          <motion.ul {...rise(0.55)} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-blue-100">
            {['Guest and staff workspaces', 'For hotel, resort, and multi-property teams', 'Connected hotel operations'].map((t) => <li key={t}>✓ {t}</li>)}
          </motion.ul>
        </div>

        <motion.div className="hotel-hero-visual" style={{ y: yDev }}>
        <motion.div initial={{ opacity: 0, scale: 0.97, y: 26 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease: EASE }} className="relative mx-auto max-w-[760px] pb-10 pt-4">
          {hero.salesCard.enabled && <SalesSummaryCard config={hero.salesCard} />}
          <div className="hotel-screen-main hotel-laptop-float-main relative z-10 w-[88%]"><Laptop shot={mainShot} label={mainShot === 'staff-dashboard' ? 'Hotel PMS staff dashboard preview (PC)' : 'Hotel PMS guest website preview (PC)'} /></div>
          <div className="hotel-screen-secondary absolute bottom-0 right-0 z-20 w-[48%]"><div className="hotel-laptop-float-secondary"><Laptop shot={secondaryShot} label={secondaryShot === 'staff-dashboard' ? 'Hotel PMS staff dashboard preview (PC)' : 'Hotel PMS guest website preview (PC)'} /></div></div>
        </motion.div>
        </motion.div>
      </div>

      <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-14 w-full text-white">
        <path fill="currentColor" d="M0 80V40C240 0 480 0 720 30s480 40 720 0v50z" />
      </svg>
    </section>
  );
}

function Clients() {
  const added = useKind('client');
  const list = added.length ? added.map((c) => ({ name: c.name, src: c.imageUrl })) : CLIENTS.map((c) => ({ name: c.name, src: `/portfolio/clients/${c.logo}` }));
  if (!list.length) return null;
  const row = [...list, ...list];
  return (
    <section className="bg-white pb-16 pt-6">
      <h2 className="mx-4 text-center font-[Poppins,sans-serif] text-base font-normal leading-snug tracking-[0.01em] text-slate-500 sm:text-lg">Trusted by Hotels and Resorts Across Sri Lanka</h2>
      <div className="relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="flex w-max animate-marquee gap-6 hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row.map((c, i) => (
            <div key={i} className="flex h-20 w-44 items-center justify-center overflow-hidden rounded-2xl border border-blue-100 bg-blue-50/50 p-3 transition hover:-translate-y-1 hover:border-blue-300 hover:bg-white">
              <Img srcs={c.src} label={c.name} className="h-full w-full object-contain grayscale transition hover:grayscale-0" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- overview ---------- */

function Overview() {
  const BRAND = useBrand();
  const stats = useSection('stats', STATS);

  return (
    <section data-section="overview" className={`${WRAP} py-14 md:py-20`}>
      <SectionTitle id="overview" kicker="Overview" title="Serendib Sanctuary by Raxwo (Pvt) Ltd"
        sub="One connected view of the guest journey, from discovery through hotel service and daily operations." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([emoji, n, l], i) => (
          <Reveal key={l} delay={i * 0.08}><Tilt className="h-full"><div className="group h-full rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 p-4 text-white shadow-xl shadow-blue-600/20 transition hover:-translate-y-1.5 md:p-6">
            <span className="hotel-fact-icon inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e0c994]/35 bg-white/10 text-2xl leading-none text-[#f4e7c9] shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5"><ProductFactEmoji emoji={emoji} className="h-full w-full" /></span><div className="mt-3 text-2xl font-bold tracking-tight md:text-4xl"><Counter value={n} /></div><div className="mt-1 text-sm text-blue-100">{l}</div>
          </div></Tilt></Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- features by role ---------- */

function Features({ initialRole }) {
  const roles = useSection('roles', ROLES);
  const [roleId, setRoleId] = useState(() => roles.some((r) => r.id === initialRole) ? initialRole : roles[0]?.id);
  const [device, setDevice] = useState('pc');
  const reduceMotion = useReducedMotion();
  const roleButtons = useRef([]);
  const role = roles.find((r) => r.id === roleId) ?? roles[0];
  const selectRole = (index) => {
    const next = (index + roles.length) % roles.length;
    setRoleId(roles[next].id);
    roleButtons.current[next]?.focus();
  };
  if (!role) return <section data-section="features" className={`${WRAP} py-16`}><SectionTitle id="features" kicker="Product workspaces" title="Explore role-based capabilities" /><div className="mx-auto max-w-3xl rounded-3xl border border-dashed border-blue-200 bg-blue-50/50 p-8 text-center text-slate-600">Product role workspaces have not been configured.</div></section>;

  return (
    <section data-section="features" className="hotel-workspaces relative overflow-hidden bg-gradient-to-b from-blue-50 to-white py-14 md:py-20">
      <Blob className="-left-24 top-40 h-80 w-80 bg-sky-200/40" />
      <div className={`${WRAP} relative`}>
        <SectionTitle id="features" kicker="Hotel workspaces" title="Designed around the people who run your hotel"
          sub="Explore the tools and workspaces available to different hotel teams." />

        <div className="-mx-4 mb-8 overflow-x-auto px-4 py-3">
          <div role="tablist" aria-label="Hotel product workspaces" className="mx-auto flex w-max max-w-none gap-2 rounded-full bg-white p-1.5 shadow-md shadow-blue-900/5 sm:w-full sm:flex-wrap sm:justify-center">
            {roles.map((r, index) => (
              <button type="button" key={r.id} id={`hotel-role-tab-${r.id}`} ref={(node) => { roleButtons.current[index] = node; }} role="tab" aria-controls="hotel-role-panel" aria-selected={role.id === r.id} tabIndex={role.id === r.id ? 0 : -1} onClick={() => setRoleId(r.id)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowRight') { event.preventDefault(); selectRole(index + 1); }
                  else if (event.key === 'ArrowLeft') { event.preventDefault(); selectRole(index - 1); }
                  else if (event.key === 'Home') { event.preventDefault(); selectRole(0); }
                  else if (event.key === 'End') { event.preventDefault(); selectRole(roles.length - 1); }
                }}
                className={`relative whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${role.id === r.id ? 'text-white' : 'text-slate-600 hover:text-blue-700'}`}>
                {role.id === r.id && <motion.span layoutId="role-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg shadow-blue-600/30" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
              <span className="relative"><span aria-hidden="true" className="hotel-emoji mr-2">{r.emoji || '✦'}</span>{r.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div id="hotel-role-panel" role="tabpanel" aria-labelledby={`hotel-role-tab-${role.id}`}>
        <AnimatePresence mode="wait">
          <motion.p key={role.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mx-auto mb-6 max-w-2xl text-center text-base font-medium text-slate-700 md:text-lg">{role.intro}</motion.p>
        </AnimatePresence>

        <div id={role.id === 'customer' ? 'customers' : undefined} className="mb-10 flex scroll-mt-24 justify-center gap-2">
          {[['pc', '▣', 'Desktop'], ['tab', '▤', 'Tablet'], ['mobile', '▯', 'Mobile']].map(([d, e, l]) => (
            <button type="button" key={d} aria-pressed={device === d} onClick={() => setDevice(d)}
              className={`rounded-xl px-4 py-2 text-sm font-bold transition ${device === d ? 'bg-slate-900 text-white shadow-lg' : 'border border-blue-100 bg-white text-slate-600 hover:border-blue-300'}`}>
              <span aria-hidden="true" className="mr-1.5">{e}</span>{l}
            </button>
          ))}
        </div>

        <div className="hotel-module-showcase space-y-6 md:space-y-8">
          {(role.modules ?? []).map((m, idx) => {
            const label = `${role.name} — ${m.title}`;
            const highlights = Array.isArray(m.subtopics) ? m.subtopics : [];
            const steps = Array.isArray(m.steps) ? m.steps : [];
            const reverseDesktop = idx % 2 === 1;
            return (
              <motion.article data-section={role.id === 'customer' && idx === 0 ? 'customers' : undefined}
                key={`${role.id}-${m.shot || m.id || m.title || idx}-${m.title || idx}`} initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: reduceMotion ? 0 : 0.4 }}
                className="hotel-workspace-feature grid min-w-0 items-center gap-5 overflow-hidden rounded-3xl border border-[#dce5dc] bg-white p-4 shadow-[0_24px_70px_-48px_rgba(7,31,27,.42)] sm:p-6 md:gap-8 md:p-8 lg:grid-cols-2 lg:gap-10">
                  <div className={`min-w-0 ${reverseDesktop ? 'lg:order-2' : ''}`}>
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#dce5dc] bg-[#f1f3ed] text-2xl text-[#123c32]"><ProductFactEmoji emoji={m.emoji} className="h-full w-full" /></div>
                    <h3 className="break-words text-xl font-bold tracking-tight text-[#172720] sm:text-2xl md:text-3xl">{m.title}</h3>
                    {m.desc && <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base md:text-lg">{m.desc}</p>}
                    {!!highlights.length && <ul className="mt-4 flex flex-wrap gap-2">
                      {highlights.map((s, highlightIndex) => <li key={`${s}-${highlightIndex}`} className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 sm:text-xs">✓ {s}</li>)}
                    </ul>}
                    {!!steps.length && <div className="mt-7">
                      <div className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">How to use</div>
                      <ol className="relative space-y-4 border-l-2 border-blue-100 pl-6">
                        {steps.map((s, i) => (
                          <motion.li key={`${s}-${i}`} initial={reduceMotion ? false : { opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: reduceMotion ? 0 : i * 0.06, duration: reduceMotion ? 0 : 0.35 }} className="relative">
                            <span className="absolute -left-[37px] flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white ring-4 ring-white">{i + 1}</span>
                            <span className="text-sm text-slate-700 sm:text-base">{s}</span>
                          </motion.li>
                        ))}
                      </ol>
                    </div>}
                  </div>
                  <div className={`min-w-0 ${reverseDesktop ? 'lg:order-1' : ''}`}>
                    <AnimatePresence mode="wait">
                      <motion.div key={`${m.shot}-${device}`} initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mx-auto w-full max-w-2xl p-1 sm:p-2">
                        {device === 'pc' && <Laptop shot={m.shot} label={`${label} (PC)`} />}
                        {device === 'tab' && <Tablet shot={m.shot} label={`${label} (Tablet)`} />}
                        {device === 'mobile' && <Phone shot={m.shot} label={`${label} (Mobile)`} />}
                      </motion.div>
                    </AnimatePresence>
                  </div>
              </motion.article>
            );
          })}
        </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- videos ---------- */

function Videos() {
  const added = useKind('video');
  const videos = added.length ? added : VIDEOS;
  if (!videos.length) return null;
  return (
    <section data-section="videos" className={`${WRAP} py-14 md:py-20`}>
      <SectionTitle id="videos" kicker="Feature videos" title="Watch it work, one feature at a time" />
      <div className="space-y-8">
        {videos.map((v, idx) => (
          <Reveal key={v.id ?? v.title}>
            <Card className="grid items-center gap-8 overflow-hidden p-5 md:p-8 lg:grid-cols-[1.4fr_1fr]">
              <div className={`overflow-hidden rounded-2xl shadow-xl shadow-blue-900/10 ${idx % 2 ? 'lg:order-2' : ''}`}>
                <Video file={v.file} youtube={v.youtube} label={v.title} />
              </div>
              <div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold tracking-widest text-blue-700">VIDEO {idx + 1}</span>
                <h3 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl md:text-3xl">{v.title}</h3>
                <div className="mt-5 space-y-3">
                  {v.steps.map((s, i) => (
                    <div key={s} className="flex items-start gap-3 rounded-2xl bg-blue-50/70 p-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">{i + 1}</span>
                      <span className="pt-0.5 text-sm text-slate-700 sm:text-base">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- pricing ---------- */

function PremiumPricing() {
  const { content } = usePortfolio();
  const demoPricing = DEMO_PRICING_ENABLED && !(content.plans?.length);
  const plans = demoPricing ? PLANS : (content.plans ?? PLANS);
  const compare = demoPricing ? DEMO_COMPARE : (content.compare ?? COMPARE);
  const questions = useSection('faq', FAQ);
  const [currency, setCurrency] = useState('lkr');
  const [period, setPeriod] = useState('monthly');
  const [showFull, setShowFull] = useState(false);
  const [openFaq, setOpenFaq] = useState(-1);
  const hasUsd = plans.some((plan) => plan.usd != null || plan.annualUsd != null);
  const pricingRow = [period === 'annual' ? 'Annual billing total' : 'Monthly billing', ...plans.map((plan) => {
    const result = getPlanPrice(plan, period, currency);
    return period === 'annual'
      ? (result.annualTotal == null ? result.primary : formatPlanPrice(result.annualTotal, currency))
      : (result.effectiveMonthly == null ? result.primary : formatPlanPrice(result.effectiveMonthly, currency));
  })];
  const comparisonRows = [pricingRow, ...compare];
  const visibleRows = showFull ? comparisonRows : comparisonRows.slice(0, 6);
  const valueCards = [
    ['One connected platform', 'Explore hotel departments through a unified product experience.'],
    ['Designed around hotel teams', 'Role-based workspaces organize tools by operational responsibilities.'],
    ['Flexible property administration', 'Property and hotel chain administration records support different structures.'],
    ['Configuration-based integrations', 'Payment and AI concierge availability depends on service configuration.'],
  ];
  const cell = (value) => value === true ? 'Included' : value === false || value == null ? 'Not listed' : String(value);

  return (
    <section data-section="pricing" className="hotel-commercial relative overflow-hidden py-20 text-slate-900 md:py-28">
      <div className={`${WRAP} relative`}>
        <SectionTitle id="pricing" kicker="Tailored to your hospitality business" title="Exceptional value. Designed for your growth." sub="Explore flexible hotel management solutions designed around the operational needs of boutique hotels, growing resorts, and multi-property hospitality businesses." />
        {demoPricing && <div className="mx-auto mb-8 max-w-4xl rounded-xl border border-amber-300 bg-amber-50 px-5 py-3 text-center text-sm font-semibold text-amber-950"><span className="mr-2 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] uppercase tracking-wide">Demo content</span>Illustrative development pricing only. These are not approved commercial offers or enforced software entitlements.</div>}

        {plans.length > 0 && <div className="mb-9 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex rounded-full border border-[#dce5dc] bg-white p-1 shadow-sm" role="group" aria-label="Billing period">
            {[['monthly', 'Monthly'], ['annual', 'Annually']].map(([key, label]) => <button type="button" key={key} aria-pressed={period === key} onClick={() => setPeriod(key)} className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${period === key ? 'bg-[#123c32] text-white' : 'text-slate-600 hover:text-[#123c32]'}`}>{label}</button>)}
          </div>
          {hasUsd && <div className="inline-flex rounded-full border border-[#dce5dc] bg-white p-1" role="group" aria-label="Price currency">{[['lkr', 'LKR'], ['usd', 'USD']].map(([key, label]) => <button type="button" key={key} aria-pressed={currency === key} onClick={() => setCurrency(key)} className={`rounded-full px-4 py-2 text-sm font-semibold ${currency === key ? 'bg-[#edf1ea] text-[#123c32]' : 'text-slate-500'}`}>{label}</button>)}</div>}
          {demoPricing && period === 'annual' && <span className="w-full text-center text-xs font-medium text-[#123c32]">Illustrative annual amounts reflect a 20% reduction from twelve monthly demonstration payments.</span>}
        </div>}

        {plans.length ? <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3 lg:items-stretch">
          {plans.map((plan, index) => {
            const shownPrice = getPlanPrice(plan, period, currency);
            return <Reveal key={plan.id} delay={index * .06} className={plan.popular ? 'lg:-translate-y-3 lg:scale-[1.025]' : ''}>
              <article className={`hotel-plan-card relative flex h-full flex-col rounded-[1.75rem] border bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_70px_-36px_rgba(7,31,27,.48)] md:p-8 ${plan.popular ? 'z-10 border-[#c9a96e] bg-[#fffcf5] shadow-[0_24px_65px_-38px_rgba(201,169,110,.8)] ring-1 ring-[#c9a96e]/45' : 'border-[#dce5dc] shadow-[0_20px_55px_-42px_rgba(7,31,27,.5)]'}`}>
                {plan.popular && <span className="absolute -top-3 left-7 rounded-full bg-[#c9a96e] px-3 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#071f1b]">Featured package</span>}
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf1ea] text-[#123c32]"><PricingPlanIcon emoji={plan.emoji} /></span>
                <h3 className="hotel-display mt-3 text-3xl text-[#172720]">{plan.name}</h3>
                <p className="mt-1 text-xs font-semibold uppercase leading-relaxed tracking-wide text-[#668071]">{plan.for}</p>
                <p className="mt-3 min-h-12 text-sm leading-relaxed text-slate-600">{plan.description}</p>
                <div className="mt-5 min-h-[5.5rem] border-y border-[#e8ece5] py-3"><AnimatePresence mode="wait"><motion.div key={`${plan.id}-${currency}-${period}`} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: .2 }}><div className="text-3xl font-bold tracking-tight text-[#123c32] md:text-[2.1rem]">{shownPrice.primary}</div><div className="mt-1 text-xs text-slate-500">{shownPrice.secondary}</div></motion.div></AnimatePresence></div>
                <ul className="mt-5 flex-1 space-y-2.5 text-sm leading-relaxed">{plan.features.map((feature) => <li key={feature} className="flex gap-2.5"><span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#edf1ea] text-[11px] font-bold text-[#123c32]">✓</span><span>{feature}</span></li>)}</ul>
                <a href="#contact" className={`mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-center text-sm font-semibold transition ${plan.popular ? 'bg-[#123c32] text-white hover:bg-[#071f1b]' : 'border border-[#b7c9bb] text-[#123c32] hover:bg-[#f1f3ed]'}`}>{plan.id === 'enterprise' ? 'Contact Sales' : plan.id === 'professional' ? 'Explore Professional' : 'Request a Demo'} <span aria-hidden="true">→</span></a>
              </article>
            </Reveal>;
          })}
        </div> : <div className="mx-auto max-w-3xl rounded-[2rem] border border-[#dce5dc] bg-white p-8 text-center shadow-[0_24px_70px_-38px_rgba(7,31,27,.35)] md:p-12"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf1ea] text-[#123c32]"><LineMark /></span><h3 className="hotel-display mt-5 text-3xl text-[#172720]">A solution shaped around your property</h3><p className="mx-auto mt-3 max-w-xl text-slate-600">Approved subscription pricing is not available yet. Talk with the product team about your operational requirements.</p><a href="#contact" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#123c32] px-7 font-semibold text-white transition hover:bg-[#071f1b]">Request a Product Demo <span aria-hidden="true" className="ml-2">→</span></a></div>}

        {plans.length > 0 && compare.length > 0 && <div className="mx-auto mt-20 max-w-6xl md:mt-24">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.17em] text-[#668071]">Plan overview</p><h3 className="hotel-display mt-2 text-3xl text-[#172720] md:text-4xl">Compare capabilities</h3></div>{demoPricing && <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-950">Illustrative package allocations</span>}</div>
          <div className="hidden overflow-x-auto rounded-2xl border border-[#dce5dc] bg-white shadow-sm md:block"><table className="w-full border-collapse text-sm"><thead className="sticky top-16 z-10 bg-[#f1f3ed]"><tr><th scope="col" className="p-4 text-left font-semibold text-[#172720]">Capability</th>{plans.map((plan) => <th scope="col" key={plan.id} className={`p-4 text-center font-semibold ${plan.popular ? 'bg-[#f8f1df] text-[#123c32]' : 'text-slate-600'}`}>{plan.name}{plan.popular && <span className="block text-[10px] font-normal uppercase tracking-wide">Featured</span>}</th>)}</tr></thead><tbody>{visibleRows.map(([feature, ...values], rowIndex) => <tr key={`${feature}-${rowIndex}`} className="border-t border-[#e8ece5] even:bg-[#fafaf7]"><th scope="row" className="p-4 text-left font-medium text-slate-700">{feature}</th>{plans.map((plan, index) => <td key={plan.id} className={`p-4 text-center ${plan.popular ? 'bg-[#fffcf5]' : ''}`}>{values[index] === true ? <span aria-label="Included" className="font-semibold text-[#123c32]">✓</span> : values[index] === false ? <span aria-label="Not listed" className="text-slate-400">—</span> : String(values[index] ?? '—')}</td>)}</tr>)}</tbody></table></div>
          <div className="grid gap-4 md:hidden">{plans.map((plan, planIndex) => <article key={plan.id} className={`rounded-2xl border bg-white p-5 ${plan.popular ? 'border-[#c9a96e] ring-1 ring-[#c9a96e]/40' : 'border-[#dce5dc]'}`}><h4 className="font-semibold text-[#123c32]">{plan.name}{plan.popular && <span className="ml-2 text-[10px] uppercase tracking-wide text-[#9b7837]">Featured</span>}</h4><dl className="mt-3 divide-y divide-[#edf0ea]">{visibleRows.map(([feature, ...values], rowIndex) => <div key={`${feature}-${rowIndex}`} className="flex justify-between gap-4 py-2.5 text-sm"><dt className="text-slate-600">{feature}</dt><dd className="text-right font-medium text-[#172720]">{values[planIndex] === true ? 'Included' : values[planIndex] === false || values[planIndex] == null ? 'Not listed' : String(values[planIndex])}</dd></div>)}</dl></article>)}</div>
          {comparisonRows.length > 6 && <div className="mt-5 text-center"><button type="button" aria-expanded={showFull} onClick={() => setShowFull((value) => !value)} className="rounded-full border border-[#b7c9bb] px-5 py-2.5 text-sm font-semibold text-[#123c32] transition hover:bg-[#f1f3ed]">{showFull ? 'Show less' : 'Show full comparison'}</button></div>}
        </div>}

        <div className="mt-20 md:mt-24"><SectionTitle kicker="Built for hospitality operations" title="More than a package list" sub="Explore product capabilities that support different property needs." /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{valueCards.map(([title, description], index) => <Reveal key={title} delay={index * .05}><article className="h-full rounded-2xl border border-[#dce5dc] bg-white p-6 transition hover:-translate-y-1 hover:shadow-[0_24px_60px_-40px_rgba(7,31,27,.55)]"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf1ea] text-[#123c32]"><LineMark className="h-5 w-5" /></span><h3 className="hotel-display mt-4 text-xl text-[#172720]">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p></article></Reveal>)}</div></div>

        {questions.length > 0 && <div className="mx-auto mt-20 max-w-4xl md:mt-24"><div className="mb-7 text-center"><p className="text-xs font-semibold uppercase tracking-[.17em] text-[#668071]">Common questions</p><h3 className="hotel-display mt-2 text-3xl text-[#172720] md:text-4xl">A few things you may be wondering</h3></div><div className="divide-y divide-[#dce5dc] rounded-2xl border border-[#dce5dc] bg-white px-5 sm:px-7">{questions.map((item, index) => <div key={item.question}><h4><button type="button" aria-expanded={openFaq === index} aria-controls={`commercial-faq-${index}`} onClick={() => setOpenFaq(openFaq === index ? -1 : index)} className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left font-semibold text-[#172720]"><span>{item.question}</span><span aria-hidden="true" className="text-xl font-normal text-[#668071]">{openFaq === index ? '−' : '+'}</span></button></h4><AnimatePresence initial={false}>{openFaq === index && <motion.div id={`commercial-faq-${index}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .2 }} className="overflow-hidden"><p className="max-w-3xl pb-5 pr-8 text-sm leading-relaxed text-slate-600">{item.answer}</p></motion.div>}</AnimatePresence></div>)}</div></div>}

        <div className="hotel-commercial-cta relative mt-20 overflow-hidden rounded-[2rem] p-8 text-white shadow-[0_34px_80px_-44px_rgba(7,31,27,.8)] sm:p-10 md:mt-24 md:p-14"><div aria-hidden="true" className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-[#c9a96e]/20" /><div aria-hidden="true" className="absolute -right-2 -top-10 h-52 w-52 rounded-full border border-[#c9a96e]/20" /><div className="relative max-w-3xl"><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#e5d2a9]">Discover what fits your property</p><h3 className="hotel-display mt-3 text-4xl leading-tight sm:text-5xl">Your next chapter in hospitality starts here.</h3><p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">Discover how Hotel PMS can support your property's guest experience, daily operations, and management requirements.</p><div className="mt-7 flex flex-wrap gap-3"><a href="#contact" className="inline-flex min-h-12 items-center rounded-full bg-[#e0c994] px-6 font-semibold text-[#071f1b] transition hover:bg-[#f0dfb5]">Request a Product Demo <span aria-hidden="true" className="ml-2">→</span></a><a href="#contact" className="inline-flex min-h-12 items-center rounded-full border border-white/30 px-6 font-semibold text-white transition hover:bg-white/10">Talk to Our Team</a></div></div></div>
      </div>
    </section>
  );
}

/* ---------- feedback ---------- */

function Feedback() {
  const addedT = useKind('testimonial');
  const addedV = useKind('voice');
  const testimonials = addedT.length ? addedT : TESTIMONIALS;
  const voices = addedV.length ? addedV : VOICE_VIDEOS;
  if (!testimonials.length && !voices.length) return null;
  return (
    <section data-section="feedback" className={`${WRAP} py-16 md:py-24`}>
      <SectionTitle id="feedback" kicker="Customer feedback" title="Customer stories" />
      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <Reveal key={t.id ?? i} delay={i * 0.1}>
            <Card className="relative h-full overflow-hidden p-7 transition hover:-translate-y-1.5">
              <span aria-hidden="true" className="absolute -right-2 -top-6 text-[110px] font-black leading-none text-blue-50">”</span>
              <div className="relative text-lg tracking-widest text-amber-400">{'★'.repeat(t.rating)}</div>
              <p className="relative mt-4 text-sm leading-relaxed text-slate-700 sm:text-base md:text-lg">“{t.text}”</p>
              <div className="relative mt-6 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 font-bold text-white">{t.name[0]}</span>
                <div><div className="font-bold">{t.name}</div><div className="text-sm text-slate-500">{t.shop}</div></div>
              </div>
            </Card>
          </Reveal>
        ))}
      </div>
      {voices.length > 0 && <><h3 className="mb-8 mt-14 text-center text-2xl font-bold tracking-tight md:mt-20 md:text-3xl">Customer voice videos</h3><div className="grid gap-6 md:grid-cols-3">
        {voices.map((v, i) => (
          <Reveal key={v.id ?? v.file} delay={i * 0.1}>
            <Card className="overflow-hidden transition hover:-translate-y-1.5">
              <Video file={v.file} youtube={v.youtube} label={`${v.name} — ${v.shop}`} />
              <div className="p-4"><div className="font-bold">{v.name}</div><div className="text-sm text-slate-500">{v.shop}</div></div>
            </Card>
          </Reveal>
        ))}
      </div></>}
    </section>
  );
}

/* ---------- interactive connected platform ---------- */

const DEPARTMENT_CONFIG = [
  { id: 'rooms', label: 'Rooms', role: 'manager', title: 'Room Oversight', shot: 'room-dashboard', points: [400, 42], description: 'Manage room inventory, availability, room categories, and operational status.' },
  { id: 'reservations', label: 'Reservations & Guests', role: 'staff', title: 'Front Desk', shot: 'admin-reservations', points: [630, 128], description: 'Coordinate reservation records, guest information, and supported stay lifecycle operations.' },
  { id: 'dining', label: 'Restaurant & Dining', role: 'admin', title: 'Restaurant Operations', shot: 'restaurant-operations', points: [700, 300], description: 'Explore dining reservations, menus, seating, orders, and billing operations.' },
  { id: 'events', label: 'Events & Banquets', role: 'admin', title: 'Event Management', shot: 'admin-events', points: [630, 470], description: 'Manage event venues, food packages, enquiries, and supported booking administration.' },
  { id: 'finance', label: 'Finance', role: 'finance', title: 'Financial Overview', shot: 'finance-dashboard', points: [400, 558], description: 'Review recorded revenue, expenses, payments, invoices, financial summaries, and supported exports.' },
  { id: 'housekeeping', label: 'Housekeeping', role: 'housekeeping', title: 'Housekeeping Tasks', shot: 'housekeeping-board', points: [150, 470], description: 'Track assignments, cleaning work, completion status, and supervisor inspection.' },
  { id: 'maintenance', label: 'Maintenance', role: 'maintenance', title: 'Maintenance Tickets', shot: 'maintenance-board', points: [100, 300], description: 'Track maintenance tickets, assignments, resolution, and authorized room availability controls.' },
  { id: 'administration', label: 'Administration', role: 'super_admin', title: 'Properties and Hotel Chains', shot: 'superadmin-properties', points: [170, 128], description: 'Manage property records, users, roles, hotel chains, and department access.' },
];

const DEPARTMENT_ICONS = {
  rooms: <><path d="M3 19V9h18v10M3 15h18M6 9V6h5v3m2 0V6h5v3" /><path d="M3 19v2m18-2v2" /></>,
  reservations: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2" /></>,
  dining: <><path d="M6 3v7m-3-7v4a3 3 0 0 0 6 0V3M6 10v11m9-18v18m0-18c4 3 4 9 0 11" /></>,
  events: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4m8-4v4M4 10h16m4 4 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" /></>,
  finance: <><path d="M4 20h16M6 17v-5m6 5V5m6 12V9" /><path d="m5 9 5-4 4 2 5-4" /></>,
  housekeeping: <><path d="m4 20 8-8m-5 3 4 4m5-16 3 3m-5-1 3 3m-7 1 5 5m-8 5 2 2m8-9 3 3" /><path d="M14 4 9 9" /></>,
  maintenance: <><path d="M14 6a5 5 0 0 0-6 6l-5 5a2 2 0 0 0 3 3l5-5a5 5 0 0 0 6-6l-3 3-3-3z" /></>,
  administration: <><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M8 10h1m6 0h1m-8 3h1m6 0h1" /></>,
};

function DepartmentIcon({ id, className = 'h-6 w-6' }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{DEPARTMENT_ICONS[id] ?? <path d="M12 3 21 12l-9 9-9-9zM12 8v8m-4-4h8" />}</svg>;
}

function departmentData(roles) {
  return DEPARTMENT_CONFIG.map((config) => {
    const role = roles.find((entry) => entry.id === config.role);
    const module = role?.modules?.find((entry) => entry.title === config.title) ?? role?.modules?.find((entry) => entry.shot === config.shot);
    return { ...config, name: module?.title ?? config.label, description: module?.desc || config.description, shot: module?.shot || config.shot, highlights: module?.subtopics ?? [] };
  });
}

function DepartmentPreview({ department, device }) {
  const sources = useShotSrcs(department.shot, device);
  return <div className="overflow-hidden rounded-2xl border border-[#dce5dc] bg-white shadow-[0_26px_70px_-45px_rgba(7,31,27,.65)]">
    <div className="flex h-10 items-center gap-2 border-b border-[#e8ece5] bg-[#fbfcf9] px-3"><div className="flex gap-1"><i className="h-2 w-2 rounded-full bg-[#d7dfd5]"/><i className="h-2 w-2 rounded-full bg-[#d7dfd5]"/><i className="h-2 w-2 rounded-full bg-[#d7dfd5]"/></div><span className="ml-2 truncate text-[10px] font-medium text-slate-500">Hotel PMS / {department.name}</span><span className="ml-auto hidden text-[9px] uppercase tracking-wide text-[#668071] sm:inline">{device === 'pc' ? 'Desktop view' : device === 'tab' ? 'Tablet view' : 'Mobile view'}</span></div>
    {sources.length ? <Img key={`${department.shot}-${device}`} srcs={sources} label={`${department.name} Hotel PMS interface preview (${device})`} className="block aspect-[16/10] w-full bg-[#edf1ea] object-contain" /> : <div className="flex aspect-[16/10] flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,#f1f3ed,white_70%)] p-5 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#dce5dc] bg-white text-[#123c32]"><DepartmentIcon id={department.id} /></span><p className="mt-3 text-sm font-semibold text-[#172720]">{department.name}</p><p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">An approved {device === 'pc' ? 'desktop' : device === 'tab' ? 'tablet' : 'mobile'} screenshot can be added in Admin → Screenshots.</p></div>}
  </div>;
}

function CapabilityIcon({ emoji, title }) {
  if (typeof emoji === 'string' && emoji.trim()) {
    return <ProductFactEmoji emoji={emoji} className="h-full w-full" />;
  }
  const text = String(title ?? '').toLowerCase();
  const icon = /dining|restaurant|food/.test(text) ? <><path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M17 3v18M17 3c3 2 3 6 0 8" /></>
    : /event|calendar/.test(text) ? <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m3 5 2 2 4-4"/></>
    : /reservation|booking|stay/.test(text) ? <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m5 5 2 2 4-4"/></>
    : /service|maintenance|housekeep/.test(text) ? <><path d="M3 12h18v8H3zM6 12V7h12v5M7 20v2m10-2v2M8 16h.01M12 16h.01M16 16h.01"/><path d="m17 3 4 4-7 7-4 1 1-4z"/></>
    : /role|access|admin/.test(text) ? <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1m2-13a3 3 0 0 1 0 6m1 2a5 5 0 0 1 3 5"/></>
    : <><circle cx="8" cy="8" r="3"/><circle cx="16" cy="16" r="3"/><path d="M10 10l4 4m-9-5a8 8 0 0 1 13-4m1 10a8 8 0 0 1-13 4"/></>;
  return <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>;
}

const JOURNEY_STAGES = [
  { number: '01', title: 'Discover & Reserve', description: 'Guest discovery, room availability, and supported reservation journeys.', highlights: ['Room availability', 'Guest bookings', 'Reservation management'], shot: 'customer-home', icon: 'discover' },
  { number: '02', title: 'Manage & Serve', description: 'Coordinate guest records, reservations, dining, events, and authorized staff workflows.', highlights: ['Guest services', 'Dining operations', 'Events and banquets'], shot: 'staff-dashboard', icon: 'serve' },
  { number: '03', title: 'Review & Prepare', description: 'Review financial records, checkout operations, room status, housekeeping, and maintenance workspaces.', highlights: ['Payments and invoices', 'Housekeeping', 'Maintenance'], shot: 'housekeeping-board', icon: 'prepare' },
];

function JourneyIcon({ type }) {
  const graphic = type === 'discover'
    ? <><path d="M3 5h13v14H3zM16 9h3l2 3v7h-5"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 9h6m-6 3h4"/></>
    : type === 'serve'
      ? <><path d="M4 20h16M6 20v-6a6 6 0 0 1 12 0v6M3 9h18"/><path d="M7 9a5 5 0 0 1 10 0M12 4V2m-8 7-2-2m18 2 2-2"/></>
      : <><path d="M3 12h18v8H3zM6 12V7h12v5M7 20v2m10-2v2"/><path d="m15 5 2 2 4-4"/></>;
  return <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{graphic}</svg>;
}

function JourneyStage({ stage, index, selected, onSelect, reduceMotion }) {
  const sources = useShotSrcs(stage.shot, 'pc');
  const select = () => onSelect(index);
  return <motion.article onMouseEnter={select} onFocusCapture={select} initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }} transition={{ duration: reduceMotion ? 0 : .45, delay: reduceMotion ? 0 : index * .08 }} className={`hotel-journey-stage relative flex min-w-0 items-start gap-3 lg:flex-col lg:items-stretch ${selected ? 'is-selected' : ''}`}>
    <button type="button" aria-pressed={selected} aria-label={`Highlight journey stage ${stage.number}: ${stage.title}`} onClick={select} className="hotel-journey-node relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border bg-white text-[#123c32] shadow-md transition duration-300 lg:mx-auto lg:h-16 lg:w-16">
      <JourneyIcon type={stage.icon} /><span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full border-2 border-white bg-[#c9a96e] px-1 text-[9px] font-bold text-[#172720]">{stage.number}</span>
    </button>
    <div className="hotel-journey-card min-w-0 flex-1 rounded-2xl border border-[#dce5dc] bg-white p-4 shadow-[0_18px_44px_-34px_rgba(18,60,50,.38)] transition duration-300 sm:p-5 lg:-mt-8 lg:flex lg:h-full lg:flex-col lg:pt-12">
      <p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#8b7043]">Journey stage {stage.number}</p>
      <h4 className="hotel-display mt-2 text-xl leading-tight text-[#172720] sm:text-2xl">{stage.title}</h4>
      <p className="mt-2 text-sm leading-relaxed text-[#52655c]">{stage.description}</p>
      <ul className="mt-4 flex flex-wrap gap-2">{stage.highlights.map((item) => <li key={item} className="rounded-full border border-[#dce5dc] bg-[#f3f6f1] px-2.5 py-1 text-[11px] font-medium text-[#36564a]">{item}</li>)}</ul>
      <div className="hotel-journey-preview mt-4 overflow-hidden rounded-xl border border-[#e5eae2] bg-[#f3f6f1]">
        {sources.length ? <><div className="flex h-6 items-center gap-1.5 border-b border-[#e5eae2] bg-white px-2.5"><i className="h-1.5 w-1.5 rounded-full bg-[#c9a96e]"/><i className="h-1.5 w-1.5 rounded-full bg-[#dce5dc]"/><i className="h-1.5 w-1.5 rounded-full bg-[#dce5dc]"/><span className="ml-1 truncate text-[9px] text-[#718078]">Hotel PMS / {stage.title}</span></div><Img key={stage.shot} srcs={sources} label={`${stage.title} product preview`} className="block aspect-[16/9] w-full object-contain" /></>
          : <div className="flex min-h-24 items-center gap-3 px-4 py-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8f1eb] text-[#123c32]"><JourneyIcon type={stage.icon}/></span><div><p className="text-xs font-semibold text-[#172720]">{stage.title}</p><p className="mt-1 text-[10px] leading-relaxed text-[#718078]">Product screenshot available through the existing Admin Screenshots library.</p></div></div>}
      </div>
    </div>
  </motion.article>;
}

function ConnectedPlatform() {
  const roles = useSection('roles', ROLES);
  const stats = useSection('stats', STATS);
  const benefits = useSection('why', WHY_US);
  const [activeJourneyStage, setActiveJourneyStage] = useState(0);
  const reduceMotion = useReducedMotion();
  const departments = departmentData(roles);
  const [selectedId, setSelectedId] = useState('rooms');
  const [device, setDevice] = useState('pc');
  const selected = departments.find((department) => department.id === selectedId) ?? departments[0];
  const facts = [
    ...stats.slice(0, 3).map(([emoji, value, label]) => [emoji, value, label]),
    ['', '3', 'Dedicated operational dashboards'], ['', '2', 'Financial export formats'],
  ];

  return <section id="platform" data-section="platform" className="hotel-ecosystem relative overflow-hidden py-20 text-white md:py-28">
    <div aria-hidden="true" className="hotel-ecosystem-glow absolute inset-0" />
    <div className={`${WRAP} relative`}>
      <SectionTitle kicker="The connected hospitality ecosystem" title="Every department. One powerful platform." sub="From the first guest reservation to daily hotel operations and financial oversight, explore the connected workspaces that support the modern hospitality business." light />
      <div className="grid items-start gap-8 xl:grid-cols-[1.1fr_.9fr] xl:gap-10">
        <div className="hotel-ecosystem-map relative mx-auto hidden w-full max-w-[820px] lg:block" aria-label="Interactive hotel platform department diagram">
          <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 800 600" preserveAspectRatio="none">{departments.map((department) => <line key={department.id} x1="400" y1="300" x2={department.points[0]} y2={department.points[1]} className={selected.id === department.id ? 'hotel-ecosystem-link is-active' : 'hotel-ecosystem-link'} />)}</svg>
          <div className="hotel-ecosystem-core absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#c9a96e]/55 text-center"><LineMark className="h-7 w-7 text-[#e0c994]"/><span className="mt-2 text-xs font-bold uppercase tracking-[.16em]">Hotel PMS</span><span className="mt-1 text-[10px] text-white/65">Connected core</span></div>
          {departments.map((department) => { const [x, y] = department.points; return <button type="button" key={department.id} aria-pressed={selected.id === department.id} onMouseEnter={() => setSelectedId(department.id)} onFocus={() => setSelectedId(department.id)} onClick={() => setSelectedId(department.id)} style={{ left: `${x / 8}%`, top: `${y / 6}%` }} className={`hotel-department-node absolute z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition duration-200 ${selected.id === department.id ? 'is-active border-[#c9a96e] bg-[#c9a96e] text-[#071f1b] shadow-[0_12px_35px_-16px_rgba(201,169,110,.65)]' : 'border-white/15 bg-[#123c32] text-white hover:border-[#c9a96e]/60'}`}><DepartmentIcon id={department.id} className="h-5 w-5 shrink-0"/><span className="max-w-[110px] text-[11px] font-semibold leading-tight">{department.label}</span></button>; })}
        </div>
        <div className="grid grid-cols-2 gap-2 lg:hidden" role="group" aria-label="Hotel departments">{departments.map((department) => <button type="button" key={department.id} aria-pressed={selected.id === department.id} onClick={() => setSelectedId(department.id)} className={`flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${selected.id === department.id ? 'border-[#c9a96e] bg-[#c9a96e] text-[#071f1b]' : 'border-white/15 bg-white/[.04] text-white'}`}><DepartmentIcon id={department.id} className="h-5 w-5 shrink-0"/><span>{department.label}</span></button>)}</div>
        <div className="min-w-0">
          <AnimatePresence mode="wait"><motion.div key={selected.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22 }}>
            <p className="text-xs font-semibold uppercase tracking-[.17em] text-[#e0c994]">Selected workspace</p><h3 className="hotel-display mt-2 text-3xl text-white sm:text-4xl">{selected.name}</h3><p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">{selected.description}</p>
            {!!selected.highlights.length && <ul className="mt-4 flex flex-wrap gap-2">{selected.highlights.slice(0, 4).map((highlight) => <li key={highlight} className="rounded-full border border-white/15 bg-white/[.04] px-3 py-1.5 text-xs text-white/80">{highlight}</li>)}</ul>}
          </motion.div></AnimatePresence>
          <div className="my-5 flex flex-wrap items-center justify-between gap-3"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-white/55">Product view</p><div className="flex rounded-full border border-white/15 bg-white/[.04] p-1" role="group" aria-label="Preview device">{[['pc','Desktop'],['tab','Tablet'],['mobile','Mobile']].map(([value,label]) => <button type="button" key={value} aria-pressed={device === value} onClick={() => setDevice(value)} className={`rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${device === value ? 'bg-[#e0c994] text-[#071f1b]' : 'text-white/65 hover:text-white'}`}>{label}</button>)}</div></div>
          <AnimatePresence mode="wait"><motion.div key={`${selected.id}-${device}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}><DepartmentPreview department={selected} device={device} /></motion.div></AnimatePresence>
          <p className="mt-3 text-[11px] leading-relaxed text-white/50">The diagram groups product capabilities. It does not represent verified direct automation between every department.</p>
        </div>
      </div>

      <div className="my-16 grid grid-cols-2 gap-3 border-y border-white/10 py-7 sm:grid-cols-3 lg:grid-cols-5">{facts.map(([emoji,value,label]) => <div key={label} className="px-3 py-2 text-center sm:px-4"><div className="mb-1 flex h-8 items-center justify-center text-xl text-[#e0c994]"><ProductFactEmoji emoji={emoji} className="h-full w-8" /></div><div className="hotel-display text-3xl text-[#e0c994] sm:text-4xl"><Counter value={value}/></div><p className="mt-1 text-[11px] leading-snug text-white/65 sm:text-xs">{label}</p></div>)}</div>

      {!!benefits.length && <div className="hotel-capabilities-band relative left-1/2 z-10 my-16 w-screen -translate-x-1/2 py-12 md:py-16">
        <div className={`${WRAP} text-[#172720]`}>
          <div className="mx-auto mb-8 max-w-3xl text-center md:mb-10"><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#8b7043]">Product capabilities</p><h3 className="hotel-display mt-3 text-3xl leading-tight text-[#123c32] sm:text-4xl">Powerful capabilities. Exceptional experiences.</h3><p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#52655c] sm:text-base">Everything your hospitality teams need to deliver a more connected guest experience.</p></div>
          <div className="hotel-capabilities-grid flex flex-wrap justify-center gap-4" style={{ '--capability-width': `calc((100% - ${Math.min(3, Math.max(0, benefits.length - 1))}rem) / ${Math.min(4, benefits.length)})` }}>
            {benefits.map(([emoji, title, description], index) => <Reveal key={`${title}-${index}`} delay={reduceMotion ? 0 : (index % 4) * .05} className="hotel-capability-item">
              <article className="hotel-capability-card h-full rounded-2xl border border-[#dce5dc] bg-white p-5 shadow-[0_16px_40px_-32px_rgba(18,60,50,.4)] sm:p-6">
                <div className="flex items-start justify-between gap-3"><span className={`hotel-capability-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${index % 3 === 1 ? 'bg-[#f5eddf] text-[#8b7043]' : 'bg-[#e8f1eb] text-[#123c32]'}`}><CapabilityIcon emoji={emoji} title={title} /></span><span className="hotel-display pt-1 text-xs font-semibold tracking-[.14em] text-[#9ca99f]">{String(index + 1).padStart(2, '0')}</span></div>
                <span className="hotel-capability-accent mt-5 block h-px w-10 bg-[#c9a96e] transition-all duration-300" />
                <h4 className="mt-4 text-base font-semibold leading-snug text-[#172720] sm:text-lg">{title}</h4><p className="mt-2 text-sm leading-relaxed text-[#52655c]">{description}</p>
              </article>
            </Reveal>)}
          </div>
        </div>
      </div>}

      <div className="hotel-journey-band relative left-1/2 z-10 -mb-20 w-screen -translate-x-1/2 py-12 md:-mb-28 md:py-16">
        <div className={`${WRAP} text-[#172720]`}>
          <div className="mx-auto mb-9 max-w-3xl text-center md:mb-12"><p className="text-xs font-semibold uppercase tracking-[.18em] text-[#8b7043]">A connected guest journey</p><h3 className="hotel-display mt-3 text-3xl leading-tight text-[#123c32] sm:text-4xl">Every moment of the stay, connected.</h3><p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#52655c] sm:text-base">From the first reservation to preparing the next guest&apos;s room, explore the workspaces supporting the hospitality journey.</p></div>
          <div className="hotel-journey-stages relative grid gap-4 lg:grid-cols-3 lg:gap-5">
            <motion.div aria-hidden="true" className="hotel-journey-track" initial={reduceMotion ? false : { scaleX: 0, scaleY: 0 }} whileInView={{ scaleX: 1, scaleY: 1 }} viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : .9, ease: EASE }} />
            <motion.div aria-hidden="true" className="hotel-journey-progress" animate={{ scaleX: activeJourneyStage / 2, scaleY: activeJourneyStage / 2 }} transition={{ duration: reduceMotion ? 0 : .35, ease: EASE }} />
            {JOURNEY_STAGES.map((stage, index) => <JourneyStage key={stage.number} stage={stage} index={index} selected={activeJourneyStage === index} onSelect={setActiveJourneyStage} reduceMotion={reduceMotion} />)}
          </div>
          <p className="mt-6 text-center text-xs leading-relaxed text-[#718078]">These stages group related product workspaces. Availability and actions depend on each configured role and operating process.</p>
        </div>
      </div>
    </div>
  </section>;
}

/* ---------- gallery ---------- */

function Gallery() {
  const [filter, setFilter] = useState('all');
  const [zoom, setZoom] = useState(null);
  const added = useKind('gallery');
  const all = added.length
    ? added.map((g) => ({ file: g.id, label: g.title, type: g.galleryType, src: g.imageUrl }))
    : GALLERY.map((g) => ({ ...g, src: `/portfolio/gallery/${g.file}` }));
  useEffect(() => {
    if (!zoom) return undefined;
    const onKey = (e) => e.key === 'Escape' && setZoom(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom]);

  if (!all.length) return <section data-section="gallery" className={`${WRAP} py-12 md:py-16`}><SectionTitle id="gallery" kicker="Product screenshots" title="A closer look at the platform" /><p className="mx-auto max-w-xl text-center text-sm text-slate-500">Approved product screenshots will appear here when they are added in the Admin CMS.</p></section>;
  const items = all.filter((g) => filter === 'all' || g.type === filter);

  return (
    <section data-section="gallery" className={`${WRAP} py-16 md:py-24`}>
      <SectionTitle id="gallery" kicker="Product screenshots" title="Platform in view" />
      <div className="mb-10 flex justify-center gap-2">
        {[['all', 'All'], ['system', 'Interface'], ['shop', 'Hotel environment']].map(([f, l]) => (
          <button type="button" key={f} onClick={() => setFilter(f)} className={`relative rounded-full px-6 py-2.5 text-sm font-bold transition-colors ${filter === f ? 'text-white' : 'border border-blue-100 bg-white text-slate-700 hover:border-blue-300'}`}>
            {filter === f && <motion.span layoutId="gal-pill" className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg shadow-blue-600/30" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative">{l}</span>
          </button>
        ))}
      </div>
      <motion.div layout className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {items.map((g) => (
            <motion.button layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35 }}
              type="button" key={g.file} onClick={() => setZoom(g)} className="group relative overflow-hidden rounded-2xl text-left shadow-md shadow-blue-900/10">
              <Img srcs={g.src} label={g.label} className="aspect-square w-full transition duration-500 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
              <span className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-sm font-bold text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">{g.label}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      <AnimatePresence>
        {zoom && (
          <motion.div role="dialog" aria-label={zoom.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoom(null)}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-blue-950/90 p-4 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} className="max-h-full max-w-5xl overflow-hidden rounded-2xl bg-white">
              <Img srcs={zoom.src} label={zoom.label} className="max-h-[80vh] w-full object-contain" />
              <div className="p-3 text-center font-bold">{zoom.label}</div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ---------- stack ---------- */

const WHATSAPP_MARK = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z';

const STACK_ICON_MARKS = {
  'React 19': {
    color: '#61DAFB',
    path: 'M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z',
  },
  'Next.js 15': {
    color: '#000000',
    path: 'M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z',
  },
  'Tailwind CSS': {
    color: '#06B6D4',
    path: 'M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zM6.001 12c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C7.666 17.818 9.027 19.2 12.001 19.2c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z',
  },
  'Framer Motion': {
    color: '#0055FF',
    path: 'M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z',
  },
  'Node.js': {
    color: '#5FA04E',
    path: 'M11.998 24c-.321 0-.641-.084-.922-.247l-2.936-1.737c-.438-.245-.224-.332-.08-.383.585-.203.703-.25 1.328-.604.065-.037.151-.023.218.017l2.256 1.339c.082.045.197.045.272 0l8.795-5.076c.082-.047.134-.141.134-.238V6.921c0-.099-.053-.192-.137-.242l-8.791-5.072c-.081-.047-.189-.047-.271 0L3.075 6.68c-.085.049-.139.145-.139.241v10.15c0 .097.054.189.139.235l2.409 1.392c1.307.654 2.108-.116 2.108-.89V7.787c0-.142.114-.253.256-.253h1.115c.139 0 .255.112.255.253v10.021c0 1.745-.95 2.745-2.604 2.745-.508 0-.909 0-2.026-.551L2.28 18.675c-.57-.329-.922-.945-.922-1.604V6.921c0-.659.353-1.275.922-1.603l8.795-5.082c.557-.315 1.296-.315 1.848 0l8.794 5.082c.57.329.924.944.924 1.603v10.15c0 .659-.354 1.273-.924 1.604l-8.794 5.078c-.28.163-.599.247-.925.247zm7.101-10.007c0-1.9-1.284-2.406-3.987-2.763-2.731-.361-3.009-.548-3.009-1.187 0-.528.235-1.233 2.258-1.233 1.807 0 2.473.389 2.747 1.607.024.115.129.199.247.199h1.141c.071 0 .138-.031.18-.081.048-.054.074-.123.067-.196-.177-2.098-1.571-3.076-4.388-3.076-2.508 0-4.004 1.058-4.004 2.833 0 1.925 1.488 2.457 3.895 2.695 2.88.282 3.103.703 3.103 1.269 0 .983-.789 1.402-2.642 1.402-2.327 0-2.839-.584-3.011-1.742-.02-.124-.126-.215-.253-.215h-1.137c-.141 0-.254.112-.254.253 0 1.482.806 3.248 4.655 3.248 2.528 0 4.237-.995 4.237-3.012z',
  },
  'Express': {
    color: '#000000',
    path: 'M24 18.588a1.529 1.529 0 0 1-1.895-.72l-3.45-4.771-.5-.667-4.003 5.444a1.466 1.466 0 0 1-1.802.708l5.158-6.92-4.798-6.251a1.595 1.595 0 0 1 1.9.666l3.576 4.83 3.596-4.81a1.435 1.435 0 0 1 1.788-.668L21.708 7.9l-2.522 3.283a.666.666 0 0 0 0 .994l4.804 6.412zM.002 11.576l.42-2.075c1.154-4.103 5.858-5.81 9.094-3.27 1.895 1.489 2.368 3.597 2.275 5.973H1.116C.943 16.447 4.005 19.009 7.92 17.7a4.078 4.078 0 0 0 2.582-2.876c.207-.666.548-.78 1.174-.588a5.417 5.417 0 0 1-2.589 3.957 6.272 6.272 0 0 1-7.306-.933 6.575 6.575 0 0 1-1.64-3.858c0-.235-.08-.455-.134-.666A88.33 88.33 0 0 1 0 11.577zm1.127-.286h9.654c-.06-3.076-2.001-5.258-4.59-5.278-2.882-.04-4.944 2.094-5.071 5.264z',
  },
  'MongoDB': {
    color: '#47A248',
    path: 'M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0 1 11.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 0 0 3.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z',
  },
  'JWT Auth': {
    color: '#D63AFF',
    path: 'M10.2 0v6.456L12 8.928l1.8-2.472V0zm3.6 6.456v3.072l2.904-.96L20.52 3.36l-2.928-2.136zm2.904 2.112-1.8 2.496 2.928.936 6.144-1.992-1.128-3.432zM17.832 12l-2.928.936 1.8 2.496 6.144 1.992 1.128-3.432zm-1.128 3.432-2.904-.96v3.072l3.792 5.232 2.928-2.136zM13.8 17.544 12 15.072l-1.8 2.472V24h3.6zm-3.6 0v-3.072l-2.904.96L3.48 20.64l2.928 2.136zm-2.904-2.112 1.8-2.496L6.168 12 .024 13.992l1.128 3.432zM6.168 12l2.928-.936-1.8-2.496-6.144-1.992-1.128-3.432zm1.128-3.432 2.904.96V6.456L6.408 1.224 3.48 3.36Z',
  },
  'Cloudinary': {
    color: '#3448C5',
    path: 'M24 14.8598c0 2.1729-1.3757 3.974-3.5903 4.6996l-.0995.0318V17.989c1.3777-.5805 2.1869-1.7275 2.1869-3.1291-.0072-2-1.6087-3.6288-3.6082-3.6699h-.5964l-.1432-.5686c-.7025-2.8996-3.2886-4.9489-6.2721-4.97a6.3915 6.3915 0 0 0-5.811 3.664l-.1828.3757-.4175.0437a4.4311 4.4311 0 0 0-3.3052 2.088c-1.2803 2.0856-.6274 4.8143 1.4583 6.0947v1.6897h-.01l-.149-.0675a5.9402 5.9402 0 0 1-3.3658-4.3494c-.5787-3.2291 1.57-6.3161 4.7991-6.8948a7.8766 7.8766 0 0 1 6.9839-4.149c3.4724.025 6.535 2.28 7.5901 5.5883 2.5789.3366 4.5138 2.5245 4.5327 5.1251zm-15.3176-1.322h.5647a.0656.0656 0 0 0 .0457-.1113L7.084 11.2158l-.0007-.0007a.0656.0656 0 0 0-.0927.0007L4.78 13.4265a.0656.0656 0 0 0 .0477.1113h.5566a.0656.0656 0 0 1 .0657.0656v5.0574c0 .6588.534 1.1928 1.1928 1.1928H9.247a.0656.0656 0 0 0 .0457-.1113l-.33-.33a1.1928 1.1928 0 0 1-.348-.839v-4.97a.0676.0676 0 0 1 .0676-.0655zm9.769 2.5466h.5667a.0655.0655 0 0 0 .0457-.1133l-2.2107-2.2087-.0015-.0015a.0636.0636 0 0 0-.0899.0015L14.551 15.971a.0657.0657 0 0 0 .0457.1133h.5567a.0656.0656 0 0 1 .0656.0656v2.5108c0 .6588.534 1.1928 1.1928 1.1928h2.6063a.0655.0655 0 0 0 .0457-.1113l-.33-.33a1.1928 1.1928 0 0 1-.348-.839V16.15a.0656.0656 0 0 1 .0657-.0656zm-4.8844-1.2743h.5646a.0656.0656 0 0 0 .0477-.1114l-2.2107-2.2027-.0006-.0006a.0656.0656 0 0 0-.0928.0006l-2.2087 2.2068a.0656.0656 0 0 0 .0457.1113h.5626a.0676.0676 0 0 1 .0657.0676v3.7791c0 .6588.534 1.1928 1.1928 1.1928h2.5983a.0656.0656 0 0 0 .0477-.1113l-.332-.33a1.193 1.193 0 0 1-.346-.839v-3.6956c0-.0366.0291-.0665.0657-.0676z',
  },
  WhatsApp: { color: '#25D366', path: WHATSAPP_MARK },
  Hostinger: {
    color: '#673DE6',
    path: 'M16.415 0v7.16l5.785 3.384V2.949L16.415 0ZM1.8 0v11.237h18.815L14.89 8.09l-7.457-.003V3.024L1.8 0Zm14.615 20.894v-5.019l-7.514-.005c.007.033-5.82-3.197-5.82-3.197l19.119.091V24l-5.785-3.106ZM1.8 13.551v7.343l5.633 2.949v-6.988L1.8 13.551Z',
  },
  Render: {
    color: '#46E3B7',
    path: 'M18.263.007c-3.121-.147-5.744 2.109-6.192 5.082-.018.138-.045.272-.067.405-.696 3.703-3.936 6.507-7.827 6.507-1.388 0-2.691-.356-3.825-.979a.2024.2024 0 0 0-.302.178V24H12v-8.999c0-1.656 1.338-3 2.987-3h2.988c3.382 0 6.103-2.817 5.97-6.244-.12-3.084-2.61-5.603-5.682-5.75',
  },
  Netlify: {
    color: '#00C7B7',
    path: 'M6.49 19.04h-.23L5.13 17.9v-.23l1.73-1.71h1.2l.15.15v1.2L6.5 19.04ZM5.13 6.31V6.1l1.13-1.13h.23L8.2 6.68v1.2l-.15.15h-1.2L5.13 6.31Zm9.96 9.09h-1.65l-.14-.13v-3.83c0-.68-.27-1.2-1.1-1.23-.42 0-.9 0-1.43.02l-.07.08v4.96l-.14.14H8.9l-.13-.14V8.73l.13-.14h3.7a2.6 2.6 0 0 1 2.61 2.6v4.08l-.13.14Zm-8.37-2.44H.14L0 12.82v-1.64l.14-.14h6.58l.14.14v1.64l-.14.14Zm17.14 0h-6.58l-.14-.14v-1.64l.14-.14h6.58l.14.14v1.64l-.14.14ZM11.05 6.55V1.64l.14-.14h1.65l.14.14v4.9l-.14.14h-1.65l-.14-.13Zm0 15.81v-4.9l.14-.14h1.65l.14.13v4.91l-.14.14h-1.65l-.14-.14Z',
  },
  Vercel: {
    color: '#000000',
    path: 'm12 1.608 12 20.784H0Z',
  },
};

export function StackIcon({ name }) {
  const aliases = { 'React.js': 'React 19', 'Express.js': 'Express', 'JWT Authentication': 'JWT Auth' };
  const mark = STACK_ICON_MARKS[aliases[name] ?? name];
  if (mark) {
    return <svg aria-hidden="true" className="h-7 w-7 shrink-0" viewBox="0 0 24 24" fill={mark.color}><path d={mark.path} /></svg>;
  }
  const badges = {
    JavaScript: ['JS', '#f7df1e', '#262626'],
    'React Router': ['RR', '#e8e8ff', '#5145cd'],
    Axios: ['AX', '#eef0ff', '#5a29e4'],
    CSS3: ['CSS', '#e7f3ff', '#1572b6'],
    Mongoose: ['MG', '#e8f5e9', '#4f8a45'],
    'REST API': ['API', '#e8f0ec', '#123c32'],
    'bcrypt.js': ['bc', '#e6f4f1', '#127c70'],
    'OpenAI SDK*': ['AI', '#eaf3ef', '#087e67'],
    'OpenAI SDK (optional, configuration-dependent)': ['AI', '#eaf3ef', '#087e67'],
  };
  if (badges[name]) {
    const [label, background, color] = badges[name];
    return <span aria-hidden="true" className="grid h-8 min-w-8 place-items-center rounded-lg px-1.5 text-xs font-bold tracking-tight" style={{ background, color }}>{label}</span>;
  }
  if (name === 'Chart.js') {
    return (
      <svg aria-hidden="true" className="h-7 w-7 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#ff6384" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 19V5m0 14h18M7 15l4-5 3 2 5-6" />
        <circle cx="19" cy="6" r="1.5" fill="#ff6384" stroke="none" />
      </svg>
    );
  }
  if (name === 'XLSX / Excel Reporting') {
    return <span aria-hidden="true" className="grid h-8 min-w-8 place-items-center rounded-lg bg-[#e7f3e8] px-1.5 text-[10px] font-bold tracking-tight text-[#217346]">XLSX</span>;
  }
  if (name.startsWith('PayHere Payment Integration')) {
    return (
      <svg aria-hidden="true" className="h-7 w-7 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#c9a96e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18M7 15h4" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" className="h-7 w-7 shrink-0" viewBox="0 0 24 24" fill="none" stroke="#668071" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
    </svg>
  );
}

function WhatsAppMark({ className }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="currentColor"><path d={WHATSAPP_MARK} /></svg>;
}

function Stack() {
  const stack = useSection('stack', STACK);
  return (
    <section data-section="stack" className="hotel-tech-section relative overflow-hidden py-16 md:py-24">
      <Blob className="-right-24 top-0 h-80 w-80 bg-[#c9a96e]/15" />
      <div className="relative mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <SectionTitle id="stack" kicker="TECHNOLOGY STACK" title="Powered by Modern Technology." sub="Built with modern technologies to support connected hospitality operations, intuitive user experiences, and efficient data management." />
        {stack.length ? <div className="hotel-stack-grid">
          {stack.map((s, i) => (
            <Reveal key={`${s.group}-${i}`} delay={i * 0.08} className="hotel-stack-card">
              <article className="hotel-stack-card__surface p-5 sm:p-6">
                <div className="mb-5 flex items-start gap-3">
                  <span aria-hidden="true" className="mt-0.5 h-8 w-1 shrink-0 rounded-full bg-[#c9a96e]" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#8b7447]">Product technology</p>
                    <h3 className="mt-1 text-lg font-semibold leading-snug text-[#123c32] sm:text-xl">{s.group}</h3>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {(s.items ?? []).map(([, n], itemIndex) => (
                    <motion.div whileHover={{ y: -3 }} key={`${n}-${itemIndex}`} className="hotel-stack-card__item flex flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center transition-colors hover:border-[#c9a96e]/70 hover:bg-white sm:p-4">
                      <span className="hotel-stack-logo"><StackIcon name={n} /></span>
                      <span className="w-full text-xs font-medium leading-snug text-[#263b31] sm:text-sm" title={n}>{n}</span>
                    </motion.div>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </div> : <p className="mx-auto max-w-3xl rounded-3xl border border-dashed border-[#dce5dc] bg-white/80 p-8 text-center text-slate-600">Technology details are not configured yet.</p>}
        <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-[#52675b]">* PayHere payment and OpenAI concierge integrations are optional and depend on configuration.</p>
      </div>
    </section>
  );
}

/* ---------- about ---------- */

function AboutReveal({ children, delay = 0, className = '' }) {
  const reduceMotion = useReducedMotion();
  return <motion.div className={className} initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: reduceMotion ? 0 : .65, delay: reduceMotion ? 0 : delay, ease: EASE }}>{children}</motion.div>;
}

function AboutDescription({ text }) {
  const [expanded, setExpanded] = useState(false);
  const tooLong = typeof text === 'string' && text.length > 420;
  if (!tooLong) return <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#52655c] sm:text-base md:text-lg">{text}</p>;
  return <div className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#52655c] sm:text-base md:text-lg"><p>{expanded ? text : `${text.slice(0, 420).trimEnd()}…`}</p><button type="button" aria-expanded={expanded} onClick={() => setExpanded((current) => !current)} className="mt-2 min-h-10 rounded-lg text-sm font-semibold text-[#123c32] underline decoration-[#c9a96e] decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8b7043]">Read {expanded ? 'less' : 'more'}</button></div>;
}

function AboutIcon({ emoji, kind }) {
  const configuredEmoji = configuredEmojiOrNull(emoji);
  if (configuredEmoji) return <span aria-hidden="true" className="hotel-emoji inline-flex h-full w-full items-center justify-center">{configuredEmoji}</span>;
  const shape = kind === 0
    ? <><path d="M12 7v14M12 7C9.5 5 7 4.5 3 5v14c4-.5 6.5 0 9 2m0-14c2.5-2 5-2.5 9-2v14c-4-.5-6.5 0-9 2"/><path d="M7 9h2m-2 4h2m6-4h2m-2 4h2"/></>
    : kind === 1
      ? <><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/><path d="m13 11 6-6"/></>
      : kind === 2
        ? <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>
        : kind === 3
          ? <><circle cx="7" cy="8" r="3"/><circle cx="17" cy="16" r="3"/><path d="m9 10 6 4M5 19h5m4-14h5"/></>
          : kind === 4
            ? <><path d="m12 3 8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="m8.5 12 2.2 2.2 4.8-5"/></>
            : <><path d="M8 11V8a4 4 0 0 1 8 0v3M5 11h14v9H5z"/><path d="m9 15 2 2 4-4"/></>;
  return <svg aria-hidden="true" className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{shape}</svg>;
}

const ABOUT_VALUE_META = [
  { label: 'Our story', highlight: 'Built around hospitality. Designed around people.' },
  { label: 'Our mission', highlights: ['Connect every department', 'Empower hospitality teams', 'Put guest experiences first'] },
  { label: 'Our vision', highlights: ['Modern hospitality technology', 'Better-connected experiences', 'Continuous innovation'] },
];

function AboutValueCard({ value, index, centerOnTablet = false }) {
  const [emoji, title, description = ''] = value;
  const [expanded, setExpanded] = useState(false);
  const tooLong = description.length > 360;
  const titleText = String(title ?? '').toLowerCase();
  const kind = /story/.test(titleText) ? 0 : /mission/.test(titleText) ? 1 : /vision/.test(titleText) ? 2 : index;
  const meta = ABOUT_VALUE_META[kind] ?? { label: 'Our product values' };
  const variant = kind === 1 ? 'mission' : kind === 2 ? 'vision' : kind === 0 ? 'story' : 'additional';
  const copyId = `about-value-copy-${index}`;
  const tabletPosition = centerOnTablet ? 'md:col-span-2 md:w-1/2 md:justify-self-center lg:col-span-1 lg:w-full' : '';
  return <AboutReveal delay={index * .09} className={`hotel-about-value hotel-about-value--${variant} ${tabletPosition}`}>
    <article className="hotel-about-card relative overflow-hidden rounded-3xl border p-6 sm:p-8">
      <span aria-hidden="true" className="hotel-about-card-number">{String(index + 1).padStart(2, '0')}</span>
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-3"><span className="hotel-about-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"><AboutIcon emoji={emoji} kind={kind} /></span><span className="text-right text-[10px] font-medium uppercase tracking-[.16em] sm:text-[11px]">{String(index + 1).padStart(2, '0')} — {meta.label}</span></div>
        <span aria-hidden="true" className="hotel-about-accent mt-4 block h-px w-12" />
        <h3 className="hotel-display mt-3 max-w-[34rem] text-xl font-semibold leading-tight sm:text-2xl">{title}</h3>
        <div id={copyId} className="mt-2 max-w-[42rem] text-sm leading-[1.75] sm:text-base">
          {tooLong && !expanded ? <p>{description.slice(0, 360).trimEnd()}…</p> : <p>{description}</p>}
        </div>
        {tooLong && <button type="button" aria-expanded={expanded} aria-controls={copyId} onClick={() => setExpanded((current) => !current)} className="mt-3 min-h-10 self-start rounded-lg text-sm font-semibold underline decoration-[#c9a96e] decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8b7043]">Read {expanded ? 'less' : 'more'}</button>}
        {meta.highlight && <p className="mt-4 border-t border-[#c9a96e]/25 pt-3 text-sm font-medium italic text-[#8b7043]">{meta.highlight}</p>}
        {!!meta.highlights?.length && <ul className="mt-4 flex flex-wrap gap-2">{meta.highlights.map((highlight) => <li key={highlight} className="rounded-full border border-current/15 bg-white/65 px-2.5 py-1.5 text-[10px] font-medium leading-tight sm:text-[11px]">{highlight}</li>)}</ul>}
      </div>
    </article>
  </AboutReveal>;
}

function About() {
  const BRAND = useBrand();
  const reduceMotion = useReducedMotion();
  const { content } = usePortfolio();
  const savedAbout = content.about;
  const demoAbout = DEMO_PRICING_ENABLED && savedAbout == null;
  const about = savedAbout ?? (demoAbout ? DEMO_ABOUT : ABOUT);
  const stats = useSection('stats', STATS);
  const roleFact = stats.find(([, , label]) => /product user role|role value/i.test(label));
  const facts = [roleFact ? [roleFact[1], 'Product user roles'] : null, ['1', 'Connected platform'], ['24/7', 'System accessibility']].filter(Boolean);
  const values = Array.isArray(about.values) ? about.values : [];
  return (
    <section id="about" data-section="about" className="hotel-about relative overflow-hidden py-16 md:py-24">
      <div aria-hidden="true" className="hotel-about-pattern absolute inset-0" />
      <div className={`${WRAP} relative`}>
        <header className="mx-auto mb-10 max-w-4xl text-center md:mb-14">
          <AboutReveal><p className="inline-flex items-center gap-2 rounded-full border border-[#dce5dc] bg-white/80 px-4 py-2 text-[10px] font-semibold uppercase tracking-[.19em] text-[#52655c] shadow-sm sm:text-xs"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#c9a96e]" />ABOUT US</p></AboutReveal>
          <AboutReveal delay={.06}><h2 className="dual-section-heading hotel-display mt-5 text-xl font-semibold leading-[1.14] tracking-tight sm:text-2xl md:text-3xl"><span className="section-heading-primary">About </span><span className="section-heading-accent">Raxwo (Pvt) Ltd</span></h2></AboutReveal>
          <motion.span aria-hidden="true" initial={reduceMotion ? false : { scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: reduceMotion ? 0 : .7, delay: reduceMotion ? 0 : .2, ease: EASE }} className="mx-auto mt-5 block h-[2px] w-16 origin-center rounded-full bg-[#c9a96e]" />
          <AboutReveal delay={.12}><p className="mx-auto mt-4 max-w-3xl text-sm leading-[1.75] text-slate-600 sm:text-base">Raxwo (Pvt) Ltd is a Sri Lankan software company focused on developing modern digital solutions for businesses. Serendib Sanctuary is our comprehensive hospitality management platform, designed to simplify hotel operations, enhance guest experiences, improve operational efficiency, and support business growth.</p></AboutReveal>
        </header>

        {values.length > 0 && <div className="hotel-about-bento grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
          {values.map((value, index) => <AboutValueCard key={`${value?.[1] ?? 'about-value'}-${index}`} value={value} index={index} centerOnTablet={values.length === 3 && index === 2} />)}
        </div>}

        {!!facts.length && <div className="hotel-about-facts mx-auto mt-10 grid max-w-4xl grid-cols-3 divide-x divide-[#dce5dc] rounded-2xl border border-[#dce5dc] bg-white/85 px-2 py-4 shadow-[0_14px_40px_-34px_rgba(18,60,50,.5)] sm:mt-12 sm:px-5 sm:py-5">
          {facts.map(([value, label]) => <div key={label} className="px-2 text-center sm:px-4"><p className="hotel-display text-2xl font-semibold leading-none text-[#123c32] sm:text-3xl"><Counter value={value} /></p><p className="mx-auto mt-2 max-w-36 text-[9px] leading-snug text-[#52655c] sm:text-xs">{label}</p></div>)}
        </div>}
        {BRAND.company && <p className="mt-7 text-center text-xs text-[#52655c]">Provided by <span className="font-semibold text-[#123c32]">{BRAND.company}</span></p>}
        {about.websites?.length > 0 && <ul className="mt-8 flex flex-wrap justify-center gap-3">{about.websites.map((site) => <li key={site.url}><a href={site.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-[#dce5dc] bg-white px-5 py-2 text-sm font-semibold text-[#123c32] transition hover:border-[#c9a96e] hover:bg-[#f5eddf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b7043]">{site.name} <span aria-hidden="true" className="ml-2">↗</span></a></li>)}</ul>}
      </div>
    </section>
  );
}

/* ---------- contact ---------- */

function Contact() {
  const BRAND = useBrand();
  const [opened, setOpened] = useState(false);
  const input = 'mt-1.5 w-full rounded-xl border-2 border-blue-100 bg-blue-50/40 px-4 py-3 outline-none transition focus:border-blue-500 focus:bg-white focus:shadow-[0_0_0_4px_rgba(59,130,246,0.12)]';
  const contacts = [
    BRAND.whatsapp && ['WhatsApp', BRAND.whatsapp, `https://wa.me/${String(BRAND.whatsapp).replace(/\D/g, '')}`],
    BRAND.email && ['Email', BRAND.email, `mailto:${BRAND.email}`],
    BRAND.address && ['Location', BRAND.address, null],
  ].filter(Boolean);
  const submit = (e) => {
    e.preventDefault();
    if (!BRAND.email) return;
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const subject = encodeURIComponent(`Hotel PMS product demo request — ${f.property}`);
    const body = encodeURIComponent(`Name: ${f.name}\nHotel / property: ${f.property}\nRole: ${f.role || '-'}\nEmail: ${f.email}\nPhone: ${f.phone || '-'}\n\n${f.message}`);
    window.location.href = `mailto:${BRAND.email}?subject=${subject}&body=${body}`;
    setOpened(true);
  };
  return (
    <section data-section="contact" className="bg-gradient-to-b from-blue-50 to-white py-16 md:py-24">
      <div className={`${WRAP} grid gap-8 lg:grid-cols-[1fr_1.3fr]`}>
        <Reveal><div id="contact" className="relative h-full scroll-mt-24 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 p-8 text-white shadow-2xl shadow-blue-700/30 md:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sky-300/30 blur-3xl" />
          <span className="relative inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em]">Product demo</span>
          <h2 className="relative mt-4 text-xl font-bold leading-tight tracking-tight sm:text-2xl md:text-3xl">Ready to elevate your hotel operations?</h2>
          <p className="relative mt-3 text-sm text-blue-100 md:text-base">Tell us about your hotel team and the workflows you would like to explore.</p>
          {contacts.length ? <div className="relative mt-8 space-y-3">{contacts.map(([k, v, href]) => <div key={k} className="flex items-center gap-4 rounded-2xl bg-white/10 p-4 backdrop-blur"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#123c32]"><LineMark /></span><div><div className="text-xs text-blue-200">{k}</div>{href ? <a href={href} className="font-bold hover:underline">{v}</a> : <div className="font-bold">{v}</div>}</div></div>)}</div> : <p className="relative mt-8 rounded-2xl bg-white/10 p-4 text-sm text-blue-100">Contact details are being prepared. The administrator can add approved details in the Brand and contact section.</p>}
        </div></Reveal>
        <Reveal delay={0.1}><Card className="p-6 md:p-10">
          {opened ? <div className="py-16 text-center"><h3 className="text-2xl font-bold md:text-3xl">Your email draft is ready</h3><p className="mt-2 text-slate-500">Review it in your email app and send it to submit your demo request.</p><button type="button" onClick={() => setOpened(false)} className="mt-6 font-bold text-blue-600">Send another →</button></div> : <>
            {!BRAND.email && <p className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Demo requests are not configured yet. Add an approved contact email under Admin → Website content → Brand and contact to enable this form.</p>}
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">Your name *<input name="name" required maxLength={80} className={input} /></label>
              <label className="text-sm font-bold">Hotel / property *<input name="property" required maxLength={100} className={input} /></label>
              <label className="text-sm font-bold">Your email *<input name="email" type="email" required maxLength={120} className={input} /></label>
              <label className="text-sm font-bold">Phone<input name="phone" type="tel" maxLength={20} className={input} /></label>
              <label className="text-sm font-bold sm:col-span-2">Role or team<input name="role" maxLength={100} className={input} placeholder="For example, hotel manager or finance team" /></label>
              <label className="text-sm font-bold sm:col-span-2">What would you like to explore? *<textarea name="message" required rows={4} maxLength={1000} className={input} /></label>
              <button disabled={!BRAND.email} className="rounded-full bg-gradient-to-r from-blue-600 to-blue-700 py-4 text-base font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2">Prepare demo request <span aria-hidden="true">→</span></button>
            </form>
          </>}
        </Card></Reveal>
      </div>
    </section>
  );
}

/* ---------- footer + floating actions ---------- */

function FooterContactIcon({ kind }) {
  if (kind === 'whatsapp') return <WhatsAppMark className="h-5 w-5" />;
  const paths = {
    phone: <><path d="M5 4h3l2 5-2 1.5a14 14 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2.2 2A17.8 17.8 0 0 1 3 6.2 2 2 0 0 1 5 4Z" /></>,
    email: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  };
  return <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[kind]}</svg>;
}

function FooterRoleMark({ role }) {
  const emoji = configuredEmojiOrNull(role.emoji);
  if (emoji) return <span aria-hidden="true" className="hotel-emoji inline-flex h-5 w-5 items-center justify-center">{emoji}</span>;
  const iconByRole = {
    customer: 'reservations', admin: 'administration', super_admin: 'administration', manager: 'administration',
    staff: 'rooms', finance: 'finance', housekeeping: 'housekeeping', maintenance: 'maintenance',
  };
  return <DepartmentIcon id={iconByRole[role.id] ?? 'administration'} className="h-4 w-4" />;
}

function Footer() {
  const BRAND = useBrand();
  const roles = useSection('roles', ROLES);
  const hasVideos = useKind('video').length > 0 || VIDEOS.length > 0;
  const productName = BRAND.footerName?.trim() || BRAND.name || 'Serendib Sanctuary';
  const productDescription = BRAND.footerDescription?.trim() || 'Intelligent Hotel Management. Exceptional Guest Experiences.';
  const companyName = (BRAND.company?.trim() || 'Raxwo (Pvt) Ltd.').replace(/[.,;:]+$/, '');
  const phone = String(BRAND.phone ?? '').trim();
  const phoneDigits = phone.replace(/\D/g, '');
  const whatsappDigits = String(BRAND.whatsapp ?? '').replace(/\D/g, '');
  const email = String(BRAND.email ?? '').trim();
  const validPhone = /^\+?[\d\s().-]+$/.test(phone) && phoneDigits.length >= 7 && phoneDigits.length <= 15;
  const validWhatsApp = /^\d{10,15}$/.test(whatsappDigits);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const contacts = [
    validPhone && { kind: 'phone', label: 'Telephone', value: phone, href: `tel:${phone.replace(/[^\d+]/g, '')}` },
    validWhatsApp && { kind: 'whatsapp', label: 'WhatsApp', value: BRAND.whatsapp, href: `https://wa.me/${whatsappDigits}` },
    validEmail && { kind: 'email', label: 'Email', value: email, href: `mailto:${email}` },
    BRAND.address?.trim() && { kind: 'location', label: 'Location', value: BRAND.address.trim(), href: null },
  ].filter(Boolean);
  const footerNav = [
    ['overview', 'Overview'], ['platform', 'Platform'], ['features', 'Workspaces'], ['pricing', 'Pricing'],
    ['gallery', 'Screenshots'], ['stack', 'Technology'], ['about', 'About Us'], ['contact', 'Contact'],
    ...(hasVideos ? [['videos', 'Feature Videos']] : []),
  ].filter(([id]) => id !== 'features' || roles.length > 0);
  const splitAt = Math.ceil(footerNav.length / 2);
  const productLogo = BRAND.logo?.trim() || '/hotel-pms-icon.svg';
  const companyLogo = BRAND.footerCompanyLogo?.trim() || '/raxwo-logo.png';
  const showCompanyLogo = BRAND.showFooterCompanyLogo !== false;
  return (
    <footer className="hotel-footer text-white">
      <div className={`${WRAP} hotel-footer-grid grid min-w-0 gap-x-8 gap-y-10 py-12 md:grid-cols-2 md:py-14 lg:grid-cols-[1.25fr_1.15fr_1fr_1fr] lg:py-16`}>
        <div className="min-w-0">
          <a href="#top" className="inline-flex max-w-full items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e1c68d]" aria-label={`${productName} home`}>
            <img src={productLogo} alt="" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/hotel-pms-icon.svg'; }} className="h-12 w-12 shrink-0 object-contain" />
            <span className="min-w-0 break-words text-2xl font-semibold leading-tight text-white sm:text-[1.7rem]">{productName}</span>
          </a>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#d1d5d3]">{productDescription}</p>
          <p className="mt-4 text-sm text-[#aab5af]">A product of {companyName}.</p>
        </div>

        <nav aria-label="Explore the website" className="min-w-0">
          <h2 className="hotel-footer-heading">Explore</h2>
          <div className="mt-4 grid grid-cols-2 gap-x-4">
            {[footerNav.slice(0, splitAt), footerNav.slice(splitAt)].map((column, index) => <ul key={index} className="space-y-3">
              {column.map(([id, label]) => <li key={id}><a href={`#${id}`} className="hotel-footer-link">{label}</a></li>)}
            </ul>)}
          </div>
        </nav>

        <div className="min-w-0">
          <h2 className="hotel-footer-heading">For Roles</h2>
          <ul className="mt-4 space-y-3">
            {roles.filter((role) => role?.id && role?.name).map((role) => <li key={role.id}>
              <a href={`/features?role=${encodeURIComponent(role.id)}`} className="hotel-footer-link flex min-w-0 items-center gap-2.5" title={`Explore ${role.name} workspace`}>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#e1c68d]"><FooterRoleMark role={role} /></span>
                <span className="min-w-0 break-words">{role.name}</span>
              </a>
            </li>)}
          </ul>
        </div>

        <div className="min-w-0">
          <h2 className="hotel-footer-heading">Contact</h2>
          {contacts.length ? <ul className="mt-4 space-y-3">
            {contacts.map(({ kind, label, value, href }) => <li key={kind} className="flex min-w-0 items-start gap-3">
              <span className={`mt-0.5 shrink-0 ${kind === 'whatsapp' ? 'text-[#25D366]' : 'text-[#c9a96e]'}`}><FooterContactIcon kind={kind} /></span>
              <div className="min-w-0">
                <span className="block text-[10px] font-medium uppercase tracking-[.16em] text-[#aab5af]">{label}</span>
                {href ? <a href={href} {...(kind === 'whatsapp' ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="mt-0.5 block break-words text-sm leading-relaxed text-[#d1d5d3] transition-colors hover:text-[#e1c68d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e1c68d]">{value}</a> : <span className="mt-0.5 block break-words text-sm leading-relaxed text-[#d1d5d3]">{value}</span>}
              </div>
            </li>)}
          </ul> : <p className="mt-4 text-sm text-[#aab5af]">Contact details are not configured.</p>}
          {showCompanyLogo && <div className="mt-7 border-t border-white/10 pt-5">
            <img src={companyLogo} alt="Raxwo — Next Level Tech" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/raxwo-logo.png'; }} className="h-auto max-h-[52px] w-full max-w-[180px] object-contain object-left" />
          </div>}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className={`${WRAP} flex min-h-14 items-center justify-center gap-3 py-4 text-center text-xs text-[#aab5af]`}>
          <span>© {new Date().getFullYear()} {companyName}. All rights reserved.</span>
          <a href="/admin/login" aria-label="Admin Login" title="Admin Login" className="rounded-sm text-[#aab5af] transition-colors hover:text-[#e1c68d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#e1c68d]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
          </a>
        </div>
      </div>
    </footer>
  );
}

function FloatingActions() {
  const BRAND = useBrand();
  const [show, setShow] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const whatsappDigits = String(BRAND.whatsapp ?? '').replace(/\D/g, '');
  const hasValidWhatsApp = /^\d{10,15}$/.test(whatsappDigits);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    const footer = document.querySelector('.hotel-footer');
    if (!footer || typeof IntersectionObserver !== 'function') return undefined;
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  return (
    <div aria-hidden={footerVisible || undefined} className={`fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 transition-opacity ${footerVisible ? 'pointer-events-none invisible opacity-0' : 'visible opacity-100'}`}>
      <AnimatePresence>
        {show && (
          <motion.a href="#top" aria-label="Back to top" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl font-bold text-blue-700 shadow-lg shadow-blue-900/20 transition hover:-translate-y-1">↑</motion.a>
        )}
      </AnimatePresence>
      {hasValidWhatsApp && <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
        className="flex h-14 w-14 items-center justify-center rounded-full animate-glow bg-[#25D366] text-white shadow-xl shadow-green-600/30 transition hover:scale-110">
        <WhatsAppMark className="h-7 w-7" />
      </a>}
    </div>
  );
}

function MarketingMetadata() {
  const brand = useBrand();
  useEffect(() => {
    document.title = brand.seoTitle || 'Hotel PMS | Connected Hotel Operations';
    document.querySelector('meta[name="description"]')?.setAttribute('content', brand.seoDescription || 'Explore a role-aware hotel management platform for rooms, reservations, guests, dining, events, housekeeping, maintenance, and financial operations.');
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', brand.seoTitle || brand.name);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', brand.seoDescription || brand.tagline);
  }, [brand.seoTitle, brand.seoDescription, brand.name, brand.tagline]);
  return null;
}

export default function Portfolio({ section, initialRole }) {
  return (
    <PortfolioProvider>
      <MotionConfig reducedMotion="user">
      <MarketingMetadata />
      {/* The site defaults to a dark theme; this page is light-only, so force light form controls/scrollbars. */}
      <div className="mobixa-page overflow-x-clip bg-white text-slate-900" style={{ colorScheme: 'light' }}>
        <Header />
        <Hero />
        <Clients />
        <Overview />
        <Band />
        <Features initialRole={initialRole ?? (section === 'customers' ? 'customer' : undefined)} />
        <Videos />
        <PremiumPricing />
        <Feedback />
        <ConnectedPlatform />
        <Band reverse />
        <Gallery />
        <Stack />
        <About />
        <Contact />
        <Footer />
        <FloatingActions />
      </div>
      </MotionConfig>
    </PortfolioProvider>
  );
}
