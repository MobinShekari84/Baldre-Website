'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import './editorial-home.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpLeft,
  ArrowUpRight,
  Download,
  CheckCircle2,
  X,
  ChevronDown,
  Menu,
  Play,
  Square,
} from 'lucide-react';
import {
  Lang,
  HomepagePayload,
  HomepageSectionContent,
  BaldrProduct,
  FALLBACK_HOMEPAGE_DATA,
  UI_TEXT,
} from '@/data/baldrData';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

interface TypologyItem {
  id: string;
  slug: string;
  name_fa: string;
  name_en: string;
  tagline_fa: string;
  tagline_en: string;
  image_url: string;
  studio_image: string;
  wide_image: string;
  sku: string;
  count: number;
}

const categoryCovers: Record<string, string> = {
  pendant: '/images/baldr-prod-pendant-studio.webp',
  magnetic: '/images/baldr-prod-systems-studio.webp',
  sculptural: '/images/baldr-prod-table-studio.webp',
  'wall-floor': '/images/baldr-prod-floor-studio.webp',
  outdoor: '/images/baldr-prod-outdoor-studio.webp',
};

const BALDR_TYPOLOGIES: TypologyItem[] = [
  {
    id: '01',
    slug: 'pendant',
    name_fa: 'چراغ‌های آویز و خطی',
    name_en: 'Suspension & Linear',
    tagline_fa: 'خطوط خالص نور معلق در فضا با خیرگی صفر (UGR <16)',
    tagline_en: 'Pure weightless suspended lines with zero glare optics',
    image_url: '/images/baldr-prod-pendant-arch.webp',
    studio_image: '/images/baldr-prod-pendant-studio.webp',
    wide_image: '/images/baldr-wide-pendant.webp',
    sku: 'BAL-VEC-SUS-01',
    count: 86,
  },
  {
    id: '02',
    slug: 'ceiling',
    name_fa: 'توکار و دان‌لایت وکتور R',
    name_en: 'Recessed Downlights',
    tagline_fa: 'تلفیق مقعر در سقف معماری با تفکیک رنگ استثنایی CRI >95',
    tagline_en: 'Architectural recessed ceiling flush with CRI >95 clarity',
    image_url: '/images/baldr-prod-ceiling-arch.webp',
    studio_image: '/images/baldr-prod-ceiling-studio.webp',
    wide_image: '/images/baldr-wide-ceiling.webp',
    sku: 'BAL-VEC-REC-02',
    count: 52,
  },
  {
    id: '03',
    slug: 'surface',
    name_fa: 'روکار استوانه‌ای وکتور SM',
    name_en: 'Surface Mounted Cylinders',
    tagline_fa: 'پروفیل یکپارچه آلومینیوم آنودایز شده بدون اتصالات نمایان',
    tagline_en: 'Seamless machined aluminum extrusion without visible fasteners',
    image_url: '/images/baldr-prod-surface-arch.webp',
    studio_image: '/images/baldr-prod-surface-studio.webp',
    wide_image: '/images/baldr-wide-surface.webp',
    sku: 'BAL-VEC-SM-03',
    count: 48,
  },
  {
    id: '04',
    slug: 'systems',
    name_fa: 'سیستم ریل مگنتی ۴۸V',
    name_en: '48V Magnetic Track Systems',
    tagline_fa: 'چیدمان ماژولار با پروتکل هوشمند DALI-2 و تغییر منعطف موقعیت',
    tagline_en: 'Modular magnetic track ecosystems with DALI-2 smart control',
    image_url: '/images/baldr-prod-systems-arch.webp',
    studio_image: '/images/baldr-prod-systems-studio.webp',
    wide_image: '/images/baldr-wide-systems.webp',
    sku: 'BAL-TRK-MAG-04',
    count: 64,
  },
  {
    id: '05',
    slug: 'table',
    name_fa: 'رومیزی تندیس‌گون آرلیا',
    name_en: 'Sculptural Table Lamps',
    tagline_fa: 'هم‌نشینی برنز تراش‌خورده و شیشه اپال دست‌ساز با دیمر لمسی',
    tagline_en: 'Hand-blown opal glass paired with milled bronze and tactile dimming',
    image_url: '/images/baldr-prod-table-arch.webp',
    studio_image: '/images/baldr-prod-table-studio.webp',
    wide_image: '/images/baldr-wide-table.webp',
    sku: 'BAL-AUR-TAB-05',
    count: 42,
  },
  {
    id: '06',
    slug: 'floor',
    name_fa: 'ایستاده مونولیت تراورتن',
    name_en: 'Monolith Floor Lamps',
    tagline_fa: 'تندیس صامت سنگ تراورتن طبیعی با بازتاب نرم نور بر دیوار',
    tagline_en: 'Natural travertine stone monolith radiating soft ambient grazing',
    image_url: '/images/baldr-prod-floor-arch.webp',
    studio_image: '/images/baldr-prod-floor-studio.webp',
    wide_image: '/images/baldr-wide-floor.webp',
    sku: 'BAL-MON-FLR-06',
    count: 34,
  },
  {
    id: '07',
    slug: 'wall',
    name_fa: 'دیواری و وال‌واشر اکلیپس',
    name_en: 'Wall Sconces & Washers',
    tagline_fa: 'هاله نور غیرمستقیم محاط بر هندسه دیوار و بافت‌های معماری',
    tagline_en: 'Atmospheric halo grazing sculpting wall relief and masonry',
    image_url: '/images/baldr-prod-wall-arch.webp',
    studio_image: '/images/baldr-prod-wall-studio.webp',
    wide_image: '/images/baldr-wide-wall.webp',
    sku: 'BAL-ECL-WAL-07',
    count: 48,
  },
  {
    id: '08',
    slug: 'outdoor',
    name_fa: 'محوطه و پرتابل ترا IP65',
    name_en: 'Landscape & Outdoor Bollards',
    tagline_fa: 'آلومینیوم مقاوم در برابر شرایط اقلیمی با باطری لیتیومی یکپارچه',
    tagline_en: 'All-weather architectural IP65 bollards with integrated battery',
    image_url: '/images/baldr-prod-outdoor-arch.webp',
    studio_image: '/images/baldr-prod-outdoor-studio.webp',
    wide_image: '/images/baldr-wide-outdoor.webp',
    sku: 'BAL-TER-OUT-08',
    count: 38,
  },
];

export default function BaldrFoscariniEditorialHomePage() {
  const pathname = usePathname();
  const lang: Lang = pathname?.startsWith('/en') ? 'en' : 'fa';
  const isFa = lang === 'fa';
  const dir = isFa ? 'rtl' : 'ltr';
  const t = UI_TEXT[lang];

  const [hasPassedHero, setHasPassedHero] = useState(false);

  // Mega menu and mobile drawer states
  const [isVisualMegaMenuOpen, setIsVisualMegaMenuOpen] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  const home = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [playFilm, setPlayFilm] = useState(false);

  // Product modal state
  const [activeProductModal, setActiveProductModal] = useState<BaldrProduct | null>(null);
  const [modalTab, setModalTab] = useState<'identity' | 'electrical'>('identity');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Homepage data from backend with instant fallback
  const [data, setData] = useState<HomepagePayload>(FALLBACK_HOMEPAGE_DATA);

  const [previewSlug, setPreviewSlug] = useState('pendant');
  const preview = data.categories.find(category => category.slug === previewSlug) ?? data.categories[0];
  const shortNames: Record<string, string> = isFa
    ? { pendant: 'آویز', magnetic: 'سقفی و ریلی', sculptural: 'رومیزی', 'wall-floor': 'دیواری و ایستاده', outdoor: 'فضای باز' }
    : { pendant: 'Pendant', magnetic: 'Ceiling & track', sculptural: 'Table', 'wall-floor': 'Wall & floor', outdoor: 'Outdoor' };

  const sections = data.sections ?? {};
  const studioImages = sections.studio?.images?.length
    ? sections.studio.images
    : ['/images/baldr-inspiration-magnet-system.webp'];
  const localizedCopy = (section: HomepageSectionContent | undefined, field: 'title' | 'body', fa = '', en = '') =>
    section?.[`${field}_${lang}`]?.trim() || (isFa ? fa : en);
  const craftBody = localizedCopy(sections.craft, 'body');

  // Arrow icons matching language direction
  const ActionArrow = isFa ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    const heroSection = hero.current;
    if (!heroSection) return;

    let lastY = window.scrollY;
    const updateHeaderTheme = () => {
      setHasPassedHero(heroSection.getBoundingClientRect().bottom <= 0);
    };
    const handleScroll = () => {
      const y = Math.max(0, window.scrollY);
      updateHeaderTheme();
      if (Math.abs(y - lastY) < 6 && y > 30) return;
      setHeaderHidden(y > 80 && y > lastY);
      lastY = y;
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateHeaderTheme);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateHeaderTheme);
    };
  }, []);

  useEffect(() => {
    if (!home.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('editorial-enter');
        observer.unobserve(entry.target);
      }
    });
    home.current.querySelectorAll('.spread h2, .spread p, .spread-label').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let mounted = true;
    fetch(`${API_BASE}/homepage/`)
      .then((res) => {
        if (!res.ok) throw new Error('Offline');
        return res.json();
      })
      .then((payload: HomepagePayload) => {
        if (mounted && payload) {
          setData(payload.products?.length ? payload : {
            ...FALLBACK_HOMEPAGE_DATA,
            sections: payload.sections,
          });
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const productsBase = isFa ? '/products' : '/en/products';
  const projectsHref = isFa ? '/projects' : '/en/projects';
  const professionalsHref = isFa ? '/professionals' : '/en/professionals';
  const aboutHref = isFa ? '/about' : '/en/about';
  const contactHref = isFa ? '/contact' : '/en/contact';

  const findProductBySku = (sku: string): BaldrProduct | undefined => {
    return data.products.find((p) => p.sku === sku);
  };

  return (
    <div ref={home} dir={dir} className="editorial-home min-h-screen bg-white text-[#141416] font-farsi selection:bg-[#141416] selection:text-[#FFFFFF]">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 start-6 z-50 flex items-center gap-3 bg-[#141416] text-white px-5 py-3.5 rounded-none border border-white/10 text-xs shadow-xl"
          >
            <CheckCircle2 className="w-4 h-4 text-[#E40521] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
          QUIET FLOATING LUXURY HEADER (Foscarini Benchmark)
          - Translucent background with crisp micro borders
          - Red Baldr mark + 3 clean editorial links
          - Visual Mega Menu with authentic photographs
          - Minimal Fa/En toggle + subtle PDF link (NO loud button pills)
         ===================================================================== */}
      <header
        data-hidden={headerHidden && !isMobileMenuOpen && !isVisualMegaMenuOpen}
        className={`fixed top-0 inset-x-0 z-40 w-full transition-all duration-300 ${
          hasPassedHero
            ? 'bg-white border-b border-black/10 text-[#141416]'
            : 'bg-transparent text-white border-b border-white/15'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 h-20 flex items-center justify-between gap-6">
          {/* Brand Logo */}
          <Link href={isFa ? '/' : '/en'} className="flex items-center group shrink-0 cursor-pointer">
            <img
              src="/images/baldr-logo-red.webp"
              alt="Baldr Lighting"
              className="h-7 sm:h-8 w-auto object-contain"
            />
          </Link>

          {/* Center: 3 Editorial Navigation Links */}
          <nav className="hidden lg:flex items-center gap-10 text-[13px] tracking-wide font-medium">
            <button
              type="button"
              onClick={() => setIsVisualMegaMenuOpen(!isVisualMegaMenuOpen)}
              className="group inline-flex items-center gap-1.5 transition-colors cursor-pointer hover:text-[#E40521]"
            >
              <span>{isFa ? 'محصولات' : 'Product'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-transform duration-300 ${
                  isVisualMegaMenuOpen ? 'rotate-180 text-[#E40521]' : ''
                }`}
              />
            </button>
            <Link href="#manifesto" className="transition-colors hover:text-[#E40521] cursor-pointer">
              {isFa ? 'جهان بالدر' : 'World of Baldr'}
            </Link>
            <Link href="#projects-spread" className="transition-colors hover:text-[#E40521] cursor-pointer">
              {isFa ? 'معماران و پروژه‌ها' : 'Professionals & Projects'}
            </Link>
          </nav>

          {/* End: Utilities (Subtle Language Switcher & PDF Archive) */}
          <div className="flex items-center gap-5 shrink-0">
            {/* Minimal Language Switcher */}
            <div dir="ltr" className="flex items-center gap-2 text-xs font-medium">
              <Link
                href="/"
                className={`transition-colors cursor-pointer ${
                  isFa
                    ? 'font-bold text-[#E40521]'
                    : hasPassedHero
                    ? 'text-[#666666] hover:text-[#141416]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Fa
              </Link>
              <span className={`text-[10px] ${hasPassedHero ? 'text-[#CCCCCC]' : 'text-white/30'}`}>|</span>
              <Link
                href="/en"
                className={`transition-colors cursor-pointer ${
                  !isFa
                    ? 'font-bold text-[#E40521]'
                    : hasPassedHero
                    ? 'text-[#666666] hover:text-[#141416]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                En
              </Link>
            </div>

            {/* Subtle Catalogue Archive Link */}
            <a
              href="/downloads/Baldr-2026-Catalogue.pdf"
              download
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer ${
                hasPassedHero
                  ? 'text-[#444444] hover:text-[#E40521]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-[#E40521]" />
              <span>{isFa ? 'کاتالوگ ۲۰۲۶ (PDF)' : 'Catalogue 2026'}</span>
            </a>

            {/* Mobile Menu Icon */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-1.5 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* ===================================================================
            VISUAL MEGA MENU (DESKTOP)
            - 8 authentic Baldr categories with real photography
            - Clean editorial layout with zero button clutter
           =================================================================== */}
        <AnimatePresence>
          {isVisualMegaMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="absolute top-full inset-x-0 bg-[#0F0F10] text-white border-b border-white/10 shadow-2xl z-50"
            >
              <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-8">
                {/* Header row */}
                <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                  <span className="text-xs uppercase tracking-widest text-[#888888] font-mono">
                    {isFa ? 'کالکشن جامع چراغ‌های معماری بالدر ۲۰۲۶' : 'BALDR ARCHITECTURAL LUMINAIRES — 2026 COLLECTION'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsVisualMegaMenuOpen(false)}
                    className="text-xs text-[#888888] hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span>{isFa ? 'بستن' : 'Close'}</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* 8 Categories Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {BALDR_TYPOLOGIES.map((item) => (
                    <Link
                      key={item.id}
                      href={`${productsBase}?category=${item.slug}`}
                      onClick={() => setIsVisualMegaMenuOpen(false)}
                      className="group flex flex-col bg-[#161618] border border-white/10 hover:border-[#E40521] transition-all duration-300 rounded-none overflow-hidden"
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-black relative">
                        <img
                          src={item.image_url}
                          alt={isFa ? item.name_fa : item.name_en}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute bottom-2 start-2 text-[10px] text-white/70 font-mono">
                          {item.count} {isFa ? 'محصول' : 'SKUs'}
                        </span>
                      </div>
                      <div className="p-3">
                        <h4 className="text-xs font-medium text-white group-hover:text-[#E40521] transition-colors leading-snug">
                          {isFa ? item.name_fa : item.name_en}
                        </h4>
                        <p className="text-[11px] text-[#888888] mt-1 line-clamp-1">
                          {isFa ? item.tagline_fa : item.tagline_en}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Fullscreen Visual Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, x: isFa ? 100 : -100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isFa ? 100 : -100 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-50 bg-[#0F0F10] text-white flex flex-col overflow-y-auto lg:hidden"
            >
              <div className="px-6 h-20 flex items-center justify-between border-b border-white/10 shrink-0">
                <img src="/images/baldr-logo-red.webp" alt="Baldr" className="h-7 w-auto" />
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-white/70 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 flex flex-col gap-4">
                <span className="text-[11px] uppercase tracking-widest text-[#888888] font-mono">
                  {isFa ? 'جهان بالدر' : 'WORLD OF BALDR'}
                </span>
                <Link
                  href={productsBase}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 text-lg font-medium border-b border-white/10 flex items-center justify-between"
                >
                  <span>{isFa ? 'کالکشن محصولات' : 'Products & Luminaires'}</span>
                  <ActionArrow className="w-4 h-4 text-[#E40521]" />
                </Link>
                <Link
                  href="#manifesto"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 text-lg font-medium border-b border-white/10 flex items-center justify-between"
                >
                  <span>{isFa ? 'فلسفه فرم و نور' : 'Philosophy of Light'}</span>
                  <ActionArrow className="w-4 h-4 text-[#E40521]" />
                </Link>
                <Link
                  href={projectsHref}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 text-lg font-medium border-b border-white/10 flex items-center justify-between"
                >
                  <span>{isFa ? 'پروژه‌های معماری' : 'Architectural Projects'}</span>
                  <ActionArrow className="w-4 h-4 text-[#E40521]" />
                </Link>
                <Link
                  href={professionalsHref}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 text-lg font-medium border-b border-white/10 flex items-center justify-between"
                >
                  <span>{isFa ? 'معماران و همکاران فنی' : 'For Professionals & CAD'}</span>
                  <ActionArrow className="w-4 h-4 text-[#E40521]" />
                </Link>
                <Link
                  href={contactHref}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 text-lg font-medium border-b border-white/10 flex items-center justify-between"
                >
                  <span>{isFa ? 'شوروم و ارتباط' : 'Showroom & Contact'}</span>
                  <ActionArrow className="w-4 h-4 text-[#E40521]" />
                </Link>

                <div className="pt-6 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-[#888888]">{isFa ? 'تغییر زبان:' : 'Language:'}</span>
                  <div dir="ltr" className="flex items-center gap-3 font-semibold">
                    <Link
                      href="/"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={isFa ? 'text-[#E40521]' : 'text-white/60'}
                    >
                      فارسی
                    </Link>
                    <span className="text-white/30">|</span>
                    <Link
                      href="/en"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={!isFa ? 'text-[#E40521]' : 'text-white/60'}
                    >
                      English
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* =====================================================================
          SPREAD 0: CINEMATIC ARCHITECTURAL HERO
          - Full viewport architectural scene with 1080p ambient video loop
          - Pure typographic quiet manifesto in the corner + single red arrow link
         ===================================================================== */}
      <section ref={hero} className="editorial-hero relative w-full overflow-hidden bg-black">
        <img src={sections.hero?.images?.[0] ?? "/images/hero-architectural-lighting.webp"} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        {playFilm && <video src="/videos/baldr-screen-loop.mp4" autoPlay loop muted playsInline className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/40 pointer-events-none" />

        <div className="relative z-10 h-full w-full px-6 sm:px-10 lg:px-14 pb-5 sm:pb-8 flex flex-col justify-end">
          <div className="hero-copy ml-auto max-w-xl text-right">
            {/* Layer 1: Kicker */}
            <span className="block text-xs uppercase tracking-widest text-white/70 font-mono mb-3">
              BALDR LIGHTING STUDIO
            </span>

            {/* Layer 2 & 3: Headline with Red Arrow */}
            <Link
              href={productsBase}
              className="group inline-flex items-start gap-3 text-white cursor-pointer mb-4"
            >
              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-medium leading-[1.2] tracking-tight group-hover:text-white/90 transition-colors">
                {localizedCopy(sections.hero, 'title', 'جایی که نور زندگی می‌کند', 'Where light lives.')}
              </h1>
              <ActionArrow className="w-6 sm:w-8 h-6 sm:h-8 text-[#E40521] shrink-0 mt-1 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>

            {/* Layer 4: Narrative Body */}
            <p className="text-[15px] sm:text-base text-white/80 leading-relaxed font-light">
              {localizedCopy(
                sections.hero, 'body',
                'چراغ‌هایی برای روشن کردن خانه، از میز غذاخوری تا گوشهٔ مطالعه.',
                'Lighting for everyday spaces, from the dining table to a reading corner.',
              )}
            </p>
            <button type="button" onClick={() => setPlayFilm(!playFilm)}
              className="group mt-4 inline-flex min-h-11 items-center gap-3 text-base font-medium text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <span className="grid size-11 shrink-0 place-items-center bg-[#E40521] transition-colors group-hover:bg-[#BE041C]">
                {playFilm
                  ? <Square aria-hidden="true" className="size-4 fill-current" />
                  : <Play aria-hidden="true" className="size-5 fill-current" />}
              </span>
              {playFilm ? (isFa ? 'توقف فیلم' : 'Stop film') : (isFa ? 'پخش فیلم' : 'Play film')}
            </button>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SPREAD 1: EDITORIAL PHILOSOPHY (Foscarini Section 1 Formula)
          - 1/3 Text Column on one side, 2/3 Architectural Image on the other
          - Exact 4-layer typographic hierarchy (12px kicker, red ↗, 24px title, 15px body)
         ===================================================================== */}
      <section id="manifesto" className="spread photo-spread">
        <div className="spread-inner">
          <span lang="en" className="spread-label">STUDIO</span>
          <div className="photo-spread-grid grid grid-cols-1 md:grid-cols-12">
            {/* 1/3 Text Column (4 cols) */}
            <div className="md:col-span-4 self-center">
              <div>
                {/* Layer 1: Kicker */}
                

                {/* Layer 2 & 3: Red Arrow + Headline */}
                <Link
                  href={aboutHref}
                  className="group inline-flex items-start gap-3 text-[#141416] hover:text-[#E40521] transition-colors mb-4 cursor-pointer"
                >
                  <h2 className="text-xl sm:text-2xl font-medium leading-snug tracking-tight">
                    {localizedCopy(sections.studio, 'title', 'چراغ چیست؟', "What's in a lamp?")}
                  </h2>
                  <ActionArrow className="w-5 h-5 text-[#E40521] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>

                {/* Layer 4: Narrative Body */}
                <p className="text-[15px] text-[#444444] leading-relaxed text-justify font-light mb-6">
                  {localizedCopy(
                    sections.studio, 'body',
                    'چراغ برای بالدر هرگز یک کالای مصرفی نبوده است؛ بلکه تندیسی نوری است که در سکوت روز فضا را می‌آراید و با فرارسیدن شامگاه، احساسات انسان و اتمسفر معماری را بیدار می‌سازد.',
                    'To Baldr, a lamp is never a commodity; it is a sculpted presence that inhabits space in daytime stillness and awakens the soul of architecture at dusk.',
                  )}
                </p>

                {/* Poetic Footnote */}
                <div className="pt-4 border-t border-[#E5E4E0] text-xs text-[#888888] font-light">
                  {isFa ? 'نور گرم برای عصرهای خانه' : 'Warm light for evenings at home'}
                </div>
              </div>
            </div>

            <div className="studio-gallery md:col-span-8" data-count={studioImages.length}>
              {studioImages.map(image => (
                <Link key={image} href={aboutHref} className="spread-image group"
                  aria-label={isFa ? 'آشنایی با استودیو بالدر' : 'About Baldr Studio'}
                >
                  <img loading="lazy" decoding="async" src={image} alt=""
                    className="w-full object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="projects-spread" className="spread photo-spread">
        <div className="spread-inner">
          <span lang="en" className="spread-label">PROJECTS</span>
          <div className="photo-spread-grid grid grid-cols-1 md:grid-cols-12">
            <Link href={projectsHref} className="spread-image group md:col-span-8">
              <img loading="lazy" decoding="async"
                src={sections.projects?.images?.[0] ?? "/images/project-tehran-penthouse.webp"}
                alt={sections.projects?.images?.length ? (isFa ? "عکس پروژهٔ بالدر" : "Baldr project photo") : "Tehran Contemporary Residence"}
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
              />
            </Link>

            <div className="md:col-span-4 self-center">
              <Link
                href={projectsHref}
                className="group inline-flex items-start gap-3 text-[#141416] hover:text-[#E40521] transition-colors mb-3"
              >
                <h2 className="text-xl sm:text-2xl font-medium leading-snug tracking-tight">
                  {localizedCopy(
                    sections.projects, 'title',
                    'زیست‌بوم نور در فضا — تعامل خطوط نوری با مقیاس‌های بزرگ معماری',
                    'Living With Light — Interplay of linear clarity and architectural volumes',
                  )}
                </h2>
                <ActionArrow className="w-5 h-5 text-[#E40521] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <p className="text-[15px] text-[#444444] leading-relaxed text-start font-light">
                {localizedCopy(
                  sections.projects, 'body',
                  'در پنت‌هاوس تهران، چراغ آویز فضای نشیمن را روشن می‌کند و نور ملایم کنار دیوار، بافت آن را نشان می‌دهد. در بخش پروژه‌ها ببینید نور چطور حال‌وهوای خانه‌ها و فضاهای دیگر را تغییر می‌دهد.',
                  'In this Tehran penthouse, a pendant lights the seating area while a soft wash brings out the texture of the wall. Explore our projects to see how light changes the feel of homes and other spaces.',
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="spread home-scene product-spread">
        <picture>
          <source media="(max-width: 640px)" srcSet={sections.product?.images?.[0] ?? "/images/baldr-prod-pendant-arch.webp"} />
          <img loading="lazy" decoding="async" src={sections.product?.images?.[0] ?? "/images/baldr-wide-pendant.webp"} alt="" />
        </picture>
        <div className="scene-copy">
          <span lang="en" className="spread-label">PRODUCT</span>
          <h2><Link href={`${productsBase}/vector-linear-suspension`}>{localizedCopy(sections.product, 'title', 'چراغ آویز وکتور', 'Vector pendant')} <ActionArrow /></Link></h2>
          <p>
            {localizedCopy(
              sections.product, 'body',
              'خطی باریک از نور، بالای میز.',
              'A slender line of light above the table.',
            )}
          </p>
        </div>
      </section>

      <section className="spread photo-spread catalogue-spread">
        <div className="spread-inner">
          <span lang="en" className="spread-label">CATALOGUE</span>
          <div className="photo-spread-grid grid grid-cols-1 md:grid-cols-12">
            <a
              href="/downloads/Baldr-2026-Catalogue.pdf"
              download
              className="spread-image aspect-[16/10] md:col-span-8 group border border-[#EBEAE6]"
            >
              <img loading="lazy" decoding="async"
                src={sections.catalogue?.images?.[0] ?? "/images/baldr-catalogue-spread.webp"}
                alt="Baldr 2026 Official Catalogue"
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
              />
            </a>

            <div className="md:col-span-4 self-center">
              <a
                href="/downloads/Baldr-2026-Catalogue.pdf"
                download
                className="group inline-flex items-start gap-3 text-[#141416] hover:text-[#E40521] transition-colors mb-4 cursor-pointer"
              >
                <h2 className="text-xl sm:text-2xl font-medium leading-snug tracking-tight">
                  {localizedCopy(sections.catalogue, 'title', 'کاتالوگ چراغ‌های بالدر ۲۰۲۶', 'The 2026 Baldr lighting catalogue')}
                </h2>
                <ActionArrow className="w-5 h-5 text-[#E40521] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <p className="text-[15px] text-[#444444] leading-relaxed text-justify font-light mb-6">
                {localizedCopy(
                  sections.catalogue, 'body',
                  'مدل‌ها و اندازه‌ها را کنار هم ببینید و چراغ مناسب فضای خود را پیدا کنید.',
                  'Browse designs and dimensions to find a light for your space.',
                )}
              </p>

              {/* Single understated link */}
              <a
                href="/downloads/Baldr-2026-Catalogue.pdf"
                download
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#E40521] hover:underline"
              >
                <Download className="w-4 h-4" />
                <span>{isFa ? 'دانلود مستقیم کاتالوگ (PDF — ۶۱ مگابایت) ↗' : 'Download Complete PDF Catalogue (61 MB) ↗'}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="spread home-scene">
        <img loading="lazy" decoding="async" src={sections.craft?.images?.[0] ?? "/images/ai-docs/baldr-artistic-atelier.webp"} alt="" />
        <div className="scene-copy">
          <span lang="en" className="spread-label">CRAFT</span>
          <h2><Link href={aboutHref}>{localizedCopy(sections.craft, 'title', 'از سنگ و فلز تا چراغ', 'From stone and metal to light')} <ActionArrow /></Link></h2>
          {craftBody && <p>{craftBody}</p>}
        </div>
      </section>

      {preview && <section className="spread type-spread">
        <div className="type-gallery">
          <nav className="typology-index" aria-label={isFa ? 'نوع چراغ' : 'Lighting by type'}>
            <h2 className="spread-label" lang="en">LIGHTING BY TYPE</h2>
            {data.categories.map(category => (
              <Link key={category.slug} href={`${productsBase}?category=${category.slug}`}
                data-active={preview.slug === category.slug}
                onMouseEnter={() => setPreviewSlug(category.slug)} onFocus={() => setPreviewSlug(category.slug)}>
                <span className="type-marker" aria-hidden="true">{'\\'}</span>
                {shortNames[category.slug] ?? (isFa ? category.name_fa : category.name_en)}
              </Link>
            ))}
          </nav>
          <Link className="type-preview" href={`${productsBase}?category=${preview.slug}`} aria-label={shortNames[preview.slug] ?? preview.name_en}>
            {data.categories.map(category => (
              <img key={category.slug} src={categoryCovers[category.slug] ?? category.image_url}
                data-active={category.slug === preview.slug} alt="" loading="lazy" decoding="async" />
            ))}
          </Link>
        </div>
      </section>}

      {/* =====================================================================
          QUIET MINIMALIST FOOTER
          - Clean 3-column layout
          - Red Baldr mark + copyright + subtle contact lines
         ===================================================================== */}
      <footer className="py-16 sm:py-20 bg-[#141416] text-white/80 border-t border-white/10 text-xs font-light">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Col 1: Brand Info (5 cols) */}
            <div className="md:col-span-5">
              <img
                src="/images/baldr-logo-red.webp"
                alt="Baldr Lighting"
                className="h-7 w-auto object-contain mb-4"
              />
              <p className="text-white/60 leading-relaxed max-w-sm text-justify">
                {isFa
                  ? 'استودیو طراحی و مهندسی روشنایی معماری بالدر — تهران. خلق تندیس‌های نوری پایدار و بدون خیرگی برای پروژه‌های شاخص معاصر.'
                  : 'Baldr Architectural Lighting Studio — Tehran. Crafting timeless glare-free sculptural luminaires for visionary contemporary architecture.'}
              </p>
              <div className="mt-4 text-[11px] text-[#888888] font-mono">
                {isFa ? 'شعار رسمی: جایی که نور زندگی می‌کند' : 'Official Motto: Where Light Lives'}
              </div>
            </div>

            {/* Col 2: Navigation (3 cols) */}
            <div className="md:col-span-3">
              <span className="block text-xs uppercase tracking-widest text-white font-medium mb-4">
                {isFa ? 'ناوبری' : 'Navigation'}
              </span>
              <ul className="space-y-2 text-white/70">
                <li><Link href={productsBase} className="hover:text-[#E40521] transition-colors">{isFa ? 'محصولات و کالکشن‌ها' : 'Products'}</Link></li>
                <li><Link href={projectsHref} className="hover:text-[#E40521] transition-colors">{isFa ? 'پروژه‌های معماری' : 'Projects'}</Link></li>
                <li><Link href={aboutHref} className="hover:text-[#E40521] transition-colors">{isFa ? 'فلسفه و جهان بالدر' : 'About & Philosophy'}</Link></li>
                <li><Link href={professionalsHref} className="hover:text-[#E40521] transition-colors">{isFa ? 'معماران و مدارک CAD' : 'For Professionals'}</Link></li>
                <li><Link href={contactHref} className="hover:text-[#E40521] transition-colors">{isFa ? 'شوروم و ارتباط' : 'Contact & Showroom'}</Link></li>
              </ul>
            </div>

            {/* Col 3: Contact & Atelier (4 cols) */}
            <div className="md:col-span-4">
              <span className="block text-xs uppercase tracking-widest text-white font-medium mb-4">
                {isFa ? 'شوروم و دفتر مرکزی' : 'Showroom & Studio'}
              </span>
              <address className="not-italic space-y-2 text-white/70">
                <p>{isFa ? 'تهران، الهیه، خیابان فرشته، پلاک ۱۴۲' : 'No. 142, Fereshteh St., Elahiyeh, Tehran'}</p>
                <p dir="ltr" className="text-start font-mono">+98 (21) 2620 4800</p>
                <p className="font-mono">info@baldr.ir</p>
                <p className="text-[#888888] text-[11px] pt-2">
                  {isFa ? 'ساعات کاری: شنبه تا چهارشنبه ۹:۰۰ الی ۱۸:۰۰' : 'Saturday to Wednesday: 09:00 — 18:00'}
                </p>
              </address>
            </div>
          </div>

          {/* Bottom Copyright & Language Switch */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/50">
            <span>© ۲۰۲۶ {isFa ? 'استودیو روشنایی بالدر. تمامی حقوق محفوظ است.' : 'Baldr Architectural Lighting Studio. All rights reserved.'}</span>
            <div dir="ltr" className="flex items-center gap-3">
              <Link href="/" className={isFa ? 'text-[#E40521] font-bold' : 'hover:text-white'}>فارسی</Link>
              <span>|</span>
              <Link href="/en" className={!isFa ? 'text-[#E40521] font-bold' : 'hover:text-white'}>English</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
