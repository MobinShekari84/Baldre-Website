'use client';
import {MemberButton} from '@/app/member';

import {Search, Sun, Moon} from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import './editorial-home.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpLeft,
  ArrowUpRight,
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

const categoryCovers: Record<string, string> = {
  pendant: '/images/baldr-prod-pendant-studio.webp',
  magnetic: '/images/baldr-prod-systems-studio.webp',
  sculptural: '/images/baldr-prod-table-studio.webp',
  'wall-floor': '/images/baldr-prod-floor-studio.webp',
  outdoor: '/images/baldr-prod-outdoor-studio.webp',
};


export default function BaldrFoscariniEditorialHomePage() {
  const pathname = usePathname();
  const lang: Lang = pathname?.startsWith('/en') ? 'en' : 'fa';
  const isFa = lang === 'fa';
  const dir = isFa ? 'rtl' : 'ltr';
  const t = UI_TEXT[lang];

  const [hasPassedHero, setHasPassedHero] = useState(false);

  // Mega menu and mobile drawer states
  const [panel,setPanel] = useState('');
  const [night,setNight] = useState(false);
  const toggle = (id:string) => setPanel(current=>current===id?'':id);
  useEffect(()=>{
    const root=home.current;
    if(!root) return;
    const dismiss=(e:PointerEvent)=>{if(!(e.target as Element).closest('header')) setPanel('')};
    const closeMenus = () => {
      setPanel('');
      setIsMobileMenuOpen(false);
    };
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') closeMenus(); };
    const desktop = window.matchMedia('(min-width: 1024px)');
    desktop.addEventListener('change', closeMenus);
    window.addEventListener('pageshow', closeMenus);
    window.addEventListener('popstate', closeMenus);
    document.addEventListener('pointerdown',dismiss);
    document.addEventListener('keydown',escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
      desktop.removeEventListener('change', closeMenus);
      window.removeEventListener('pageshow', closeMenus);
      window.removeEventListener('popstate', closeMenus);
    };
  },[]);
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
    ? [...sections.studio.images]
    : ['/images/baldr-inspiration-magnet-system.webp'];
  if(studioImages.length===1) studioImages.push(studioImages[0].includes('wall-arch')?'/images/baldr-prod-table-arch.webp':'/images/baldr-prod-wall-arch.webp');

  useEffect(()=>{
    const studio=home.current?.querySelector<HTMLElement>('#manifesto');
    const first=studio?.querySelector<HTMLElement>('.studio-gallery a');
    const second=home.current?.querySelector<HTMLElement>('#projects-spread .spread-image');
    if(!studio || !first || !second) return;
    const position=()=>{
      const a=first.getBoundingClientRect(), b=second.getBoundingClientRect(), box=studio.getBoundingClientRect();
      studio.style.setProperty('--line-x',Math.max(1,a.left-box.left-1)+'px');
      studio.style.setProperty('--line-y',a.bottom-box.top+12+'px');
      studio.style.setProperty('--line-height',Math.max(0,b.top-a.bottom-24)+'px');
    };
    const observer=new ResizeObserver(position);
    [studio,first,second,second.parentElement!].forEach(el=>observer.observe(el));
    position();
    return ()=>observer.disconnect();
  },[data,lang]);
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
      if (y > lastY) setPanel('');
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

  const navigation = [
    {href: productsBase, label: isFa ? 'محصولات' : 'Products'},
    {href: projectsHref, label: isFa ? 'پروژه‌ها' : 'Projects'},
    {href: professionalsHref, label: isFa ? 'معماران و متخصصان' : 'Architects & Professionals'},
    {href: contactHref, label: isFa ? 'ارتباط با ما' : 'Contact us'},
  ];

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

      <header
        data-over-hero={!hasPassedHero}
        data-panel-open={Boolean(panel)}
        onFocusCapture={() => setHeaderHidden(false)}
        onClickCapture={event => {
          if ((event.target as Element).closest('a')) {
            setPanel('');
            setIsMobileMenuOpen(false);
          }
        }}
        data-hidden={headerHidden && !isMobileMenuOpen && !panel}
        className={`fixed top-0 inset-x-0 z-40 w-full transition-all duration-300 ${
          hasPassedHero
            ? 'bg-white border-b border-black/10 text-[#141416]'
            : 'bg-transparent text-white'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 h-20 flex items-center justify-between gap-2 sm:gap-6">
          {/* Brand Logo */}
          <Link href={isFa ? '/' : '/en'} className="flex items-center group shrink-0 cursor-pointer">
            <img
              src="/images/baldr-logo-red.webp"
              alt="Baldr Lighting"
              className="h-7 sm:h-8 w-auto object-contain"
            />
          </Link>

          <nav aria-label={isFa ? 'منوی اصلی' : 'Main navigation'} className="home-links hidden lg:flex">
            {navigation.map(({href,label}) => href === productsBase ? (
              <button key={href} type="button" aria-expanded={panel==='products'}
                onClick={()=>toggle('products')} className="inline-flex items-center gap-1 cursor-pointer">
                {label}<ChevronDown size={14} className={panel==='products'?'rotate-180':''}/>
              </button>
            ) : <Link key={href} href={href}>{label}</Link>)}
          </nav>
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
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

            <button type="button" aria-label={isFa?'جست‌وجو':'Search'} aria-expanded={panel==='search'}
              onClick={()=>toggle('search')} className="hover:text-[#e40521] cursor-pointer"><Search size={20}/></button>
            <MemberButton/>
            {/* Mobile Menu Icon */}
            <button
              type="button"
              onClick={() => {setPanel('');setIsMobileMenuOpen(!isMobileMenuOpen)}}
              className="lg:hidden p-1.5 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
              aria-expanded={isMobileMenuOpen}
              aria-label={isFa ? 'باز کردن منو' : 'Open menu'}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {panel && <div className="baldr-panel">
          <button className="absolute end-6 top-5" aria-label={isFa?'بستن':'Close'} onClick={()=>setPanel('')}><X size={20}/></button>
          {panel==='search' ? <form action={productsBase} className="flex max-w-xl mx-auto border-b py-3 gap-3">
            <input autoFocus required name="q" type="search" className="flex-1 min-w-0 outline-none" placeholder={isFa?'نام یا کد چراغ':'Product name or SKU'} aria-label={isFa?'جست‌وجوی محصول':'Search products'}/>
            <button aria-label={isFa?'جست‌وجو':'Search'}><Search size={20}/></button>
          </form> : <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              <Link href={productsBase}>{isFa?'همهٔ محصولات':'All products'} <ActionArrow/></Link>
              {data.categories.map(c=><Link key={c.slug} href={productsBase+'?category='+c.slug}>
                <img alt="" src={categoryCovers[c.slug] ?? c.image_url} width="88" height="60" className="object-cover h-15"/>
                {isFa?c.name_fa:c.name_en}
              </Link>)}
          </div>}
        </div>}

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
                  aria-label={isFa ? 'بستن منو' : 'Close menu'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-white/70 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 flex flex-col gap-4">
                <nav aria-label={isFa ? 'منوی اصلی' : 'Main navigation'}>
                  {navigation.map(({href,label})=>(
                    <Link key={href} href={href} className="py-5 text-xl border-b border-white/20 flex items-center justify-between">
                      {label}<ActionArrow size={20} className="text-[#e40521]"/>
                    </Link>
                  ))}
                </nav>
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
        <div className="hero-shade absolute inset-0 pointer-events-none" />
        <div className="hero-copy">
          <h1>{localizedCopy(sections.hero, 'title', 'جایی که نور زندگی می‌کند', 'Where light lives.')}</h1>
          <p>{localizedCopy(sections.hero, 'body',
            'چراغ‌هایی برای روشن کردن خانه، از میز غذاخوری تا گوشهٔ مطالعه.',
            'Lighting for everyday spaces, from the dining table to a reading corner.')}</p>
          <div className="hero-actions">
            <Link href={productsBase}>
              {isFa ? 'مشاهدهٔ محصولات' : 'Explore products'} <ActionArrow size={18}/>
            </Link>
            <button type="button" onClick={()=>setPlayFilm(!playFilm)}>
              {playFilm ? <Square size={14} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}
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

          <div className="photo-spread-grid grid grid-cols-1 md:grid-cols-12">
            {/* 1/3 Text Column (4 cols) */}
            <div className="md:col-span-4 self-center">
              <span lang="en" className="spread-label">STUDIO</span>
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
                <div className="pt-4 text-xs text-[#888888] font-light">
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

          <div className="photo-spread-grid grid grid-cols-1 md:grid-cols-12">
            <Link href={projectsHref} className="spread-image group md:col-span-8">
              <img loading="lazy" decoding="async"
                src={sections.projects?.images?.[0] ?? "/images/project-tehran-penthouse.webp"}
                alt={sections.projects?.images?.length ? (isFa ? "عکس پروژهٔ بالدر" : "Baldr project photo") : "Tehran Contemporary Residence"}
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
              />
            </Link>

            <div className="md:col-span-4 self-center">
              <span lang="en" className="spread-label">PROJECTS</span>
              <Link
                href={projectsHref}
                className="group inline-flex items-start gap-3 text-[#141416] hover:text-[#E40521] transition-colors mb-3"
              >
                <h2 className="text-xl sm:text-2xl font-medium leading-snug tracking-tight">
                  {localizedCopy(
                    sections.projects, 'title',
                    'نور در پنت‌هاوس تهران',
                    'Light in a Tehran penthouse',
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

      <section className="spread home-scene product-spread" data-night={night}>
        <div className="light-controls" dir="ltr">
          {[false,true].map(value=><button type="button" key={String(value)} aria-pressed={night===value}
            aria-label={value?(isFa?'شب':'Night'):(isFa?'روز':'Day')} onClick={()=>setNight(value)}>
            {value?<Moon size={18}/>:<Sun size={18}/>}
          </button>)}
        </div>
        <picture>
          <source media="(max-width: 640px)" srcSet={sections.product?.images?.[0] ?? "/images/baldr-prod-pendant-arch.webp"} />
          <img loading="lazy" decoding="async" src={sections.product?.images?.[0] ?? "/images/baldr-wide-pendant.webp"} alt="" />
        </picture>
        {sections.product?.images?.[1] && <img className="night-image" loading="lazy" src={sections.product.images[1]} alt=""/>}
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
              <span lang="en" className="spread-label">CATALOGUE</span>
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

              <p className="text-[15px] text-[#444444] leading-relaxed text-justify font-light">
                {localizedCopy(
                  sections.catalogue, 'body',
                  'مدل‌ها و اندازه‌ها را کنار هم ببینید و چراغ مناسب فضای خود را پیدا کنید.',
                  'Browse designs and dimensions to find a light for your space.',
                )}
              </p>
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
