'use client';
import React, {useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import {motion, AnimatePresence} from 'framer-motion';
import {ArrowUpLeft, ArrowUpRight, X, ChevronDown, Menu} from 'lucide-react';
import {projectGroups} from './catalog-cards';
import {HeaderSearch, ProductMenu} from './product-menu';
import {MemberButton} from './member';
import {Lang, HomepagePayload, FALLBACK_HOMEPAGE_DATA} from '@/data/baldrData';
import './editorial-home.css';

import {studioDefaults} from "./studio-data";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export function useBaldrSite() {
  const pathname = usePathname();
  const lang: Lang = pathname?.startsWith('/en') ? 'en' : 'fa';
  const isFa = lang === 'fa';
  const dir = isFa ? 'rtl' : 'ltr';
  const home = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  // Homepage data from backend with instant fallback
  const [catalogReady, setCatalogReady] = useState(false);
  const [data, setData] = useState<HomepagePayload>(FALLBACK_HOMEPAGE_DATA);
  const shortNames: Record<string, string> = isFa
    ? { pendant: 'آویز', magnetic: 'سقفی و ریلی', sculptural: 'رومیزی', 'wall-floor': 'دیواری و ایستاده', outdoor: 'فضای باز' }
    : { pendant: 'Pendant', magnetic: 'Ceiling & track', sculptural: 'Table', 'wall-floor': 'Wall & floor', outdoor: 'Outdoor' };

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    let mounted = true;
    fetch(`${API_BASE}/homepage/`, {signal: AbortSignal.timeout(10000)})
      .then((res) => {
        if (!res.ok) throw new Error('Offline');
        return res.json();
      })
      .then((payload: HomepagePayload) => {
        if (mounted && payload) {
          setData(payload.products?.length ? payload : {
            ...FALLBACK_HOMEPAGE_DATA,
            sections: payload.sections,
            studio: payload.studio,
          });
        }
      })
      .catch(() => {})
      .finally(() => { if (mounted) setCatalogReady(true); });
    return () => {
      mounted = false;
    };
  }, []);

  const productsBase = isFa ? '/products' : '/en/products';
  const projectsHref = isFa ? '/projects' : '/en/projects';
  const professionalsHref = isFa ? '/professionals' : '/en/professionals';
  const aboutHref = isFa ? '/about' : '/en/about';
  const contactHref = isFa ? '/contact' : '/en/contact';

  const lightingTypes = data.categories.map(category => ({
    ...category,
    label: shortNames[category.slug] ?? (isFa ? category.name_fa : category.name_en),
    href: `${productsBase}?category=${category.slug}`,
  }));

  return {studio:data.studio ?? studioDefaults, catalogReady, pathname, lang, dir, isFa, data, home, hero, lightingTypes, shortNames,
    productsBase, projectsHref, aboutHref, professionalsHref, contactHref};
}

type FrameProps = {
  site: ReturnType<typeof useBaldrSite>;
  children: React.ReactNode;
  query?: string;
};

export function SiteFrame({site, children, query = ''}: FrameProps) {
  const {studio, lang, pathname, isFa, dir, data, home, hero, lightingTypes, productsBase, projectsHref,
    aboutHref, professionalsHref, contactHref} = site;
  const route = pathname.replace(/^\/en(?=\/|$)/, '');
  const faHref = (route || '/') + query;
  const enHref = '/en' + (route === '/' ? '' : route) + query;
  const [hasPassedHero, setHasPassedHero] = useState(Boolean(route && route !== '/'));
  // Mega menu and mobile drawer states
  const [panel,setPanel] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const menuOpen = panel === 'projects' || panel === 'products' || panel === 'world';
  const closePanel = () => setPanel('');
  useEffect(() => {
    if (!menuOpen && !isMobileMenuOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = previous; };
  },[menuOpen,isMobileMenuOpen]);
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


  const [headerHidden, setHeaderHidden] = useState(false);
  const ActionArrow = isFa ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    const heroSection = hero.current;


    let lastY = window.scrollY;
    const updateHeaderTheme = () => {
      setHasPassedHero(!heroSection || heroSection.getBoundingClientRect().bottom <= 0);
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

  const projectLinks = projectGroups(data.projects,isFa).map(([key,label])=>({
    label, href: projectsHref+'?category='+encodeURIComponent(key),
  }));
  const navigation = [
    {href: productsBase, menu: 'products', label: isFa ? 'محصولات' : 'Products'},
    {href: projectsHref, menu: 'projects', label: isFa ? 'پروژه‌ها' : 'Projects'},
    {href: professionalsHref, label: isFa ? 'معماران و متخصصان' : 'Architects & Professionals'},
    {href: 'world', menu: 'world', label: isFa ? 'جهان بالدر' : 'Baldr World'},
  ];
  const world = [
    {href: isFa?'/services':'/en/services', label:isFa?'خدمات ما':'Our services'},
    {href: aboutHref, label: isFa ? 'دربارهٔ ما' : 'About us'},
    {href: contactHref, label: isFa ? 'ارتباط با ما' : 'Contact us'},
  ];

  return (
    <div ref={home} dir={dir} className="editorial-home min-h-screen bg-white text-[#141416] font-farsi selection:bg-[#141416] selection:text-[#FFFFFF]">
      <header
        data-over-hero={!hasPassedHero}
        data-panel={panel}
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
            {navigation.map(({href,label,menu}) => menu ? (
              <button key={href} type="button" aria-controls={menu+'-menu'} aria-expanded={panel===menu}
                onClick={()=>toggle(menu)} className="inline-flex items-center gap-1 cursor-pointer">
                {label}<ChevronDown size={14} className={panel===menu?'rotate-180':''}/>
              </button>
            ) : <Link key={href} href={href}>{label}</Link>)}
          </nav>
          <div className="home-tools flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Minimal Language Switcher */}
            <div dir="ltr" className="flex items-center gap-2 text-xs font-medium">
              <Link
                href={faHref}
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
                href={enHref}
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

            <HeaderSearch data={data} fa={isFa} open={panel==='search'} toggle={()=>toggle('search')} close={closePanel}/>
            <MemberButton onOpen={closePanel}/>
            {/* Mobile Menu Icon */}
            <button
              type="button"
              onClick={() => {closePanel(); if(!menuOpen) setIsMobileMenuOpen(!isMobileMenuOpen)}}
              className="lg:hidden p-1.5 cursor-pointer opacity-80 hover:opacity-100 transition-opacity"
              aria-expanded={isMobileMenuOpen || menuOpen}
              aria-label={menuOpen ? (isFa?'بستن منو':'Close menu') : (isFa ? 'باز کردن منو' : 'Open menu')}
            >
              {isMobileMenuOpen || menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <ProductMenu projects open={panel==='projects'} base={projectsHref} types={projectLinks} fa={isFa} close={closePanel}/>
        <ProductMenu open={panel==='world'} types={world} fa={isFa} close={closePanel}/>
        <ProductMenu open={panel==='products'} base={productsBase} types={lightingTypes} fa={isFa} close={closePanel}/>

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
                  {navigation.map(({href,label,menu}) => menu ? (
                    <button key={href} className="w-full py-5 text-xl border-b border-white/20 flex items-center justify-between"
                      onClick={()=>{setIsMobileMenuOpen(false);setPanel(menu)}}>
                      {label}<ChevronDown size={20}/>
                    </button>
                  ) : (
                    <Link key={href} href={href} className="py-5 text-xl border-b border-white/20 flex items-center justify-between">
                      {label}<ActionArrow size={20} className="text-[#e40521]"/>
                    </Link>
                  ))}
                </nav>
                <div className="pt-6 mt-4 border-t border-white/10 flex items-center justify-between text-xs">
                  <span className="text-[#888888]">{isFa ? 'تغییر زبان:' : 'Language:'}</span>
                  <div dir="ltr" className="flex items-center gap-3 font-semibold">
                    <Link
                      href={faHref}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={isFa ? 'text-[#E40521]' : 'text-white/60'}
                    >
                      فارسی
                    </Link>
                    <span className="text-white/30">|</span>
                    <Link
                      href={enHref}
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

      {children}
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
                <p>{studio[`address_${lang}`]}</p>
                <p className="font-mono"><a dir="ltr" href={'tel:'+studio.phone.replace(/[^+0-9]/g,'')}>{studio.phone}</a></p>
                <p className="font-mono"><a href={'mailto:'+studio.email}>{studio.email}</a></p>
                <p className="text-[#888888] text-[11px] pt-2">{studio[`hours_${lang}`]}</p>
              </address>
            </div>
          </div>

          {/* Bottom Copyright & Language Switch */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/50">
            <span>© ۲۰۲۶ {isFa ? 'استودیو روشنایی بالدر. تمامی حقوق محفوظ است.' : 'Baldr Architectural Lighting Studio. All rights reserved.'}</span>
            <div dir="ltr" className="flex items-center gap-3">
              <Link href={faHref} className={isFa ? 'text-[#E40521] font-bold' : 'hover:text-white'}>فارسی</Link>
              <span>|</span>
              <Link href={enHref} className={!isFa ? 'text-[#E40521] font-bold' : 'hover:text-white'}>English</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
