'use client';

import {useEffect, useState, useRef} from 'react';
import Link from 'next/link';
import {Sun, Moon, ArrowUpLeft, ArrowUpRight, Play, Square, Download} from 'lucide-react';
import type {HomepageSectionContent} from '@/data/baldrData';
import {categoryCovers} from './product-menu';
import {SiteFrame, useBaldrSite} from './site-frame';

export default function BaldrHome() {
  const site = useBaldrSite();
  const {data, isFa, lang, home, hero, shortNames, lightingTypes, productsBase, aboutHref, projectsHref} = site;
  const [night,setNight] = useState(false);
  const [playFilm, setPlayFilm] = useState(false);
  const [previewSlug, setPreviewSlug] = useState('pendant');
  const preview = data.categories.find(category => category.slug === previewSlug) ?? data.categories[0];
  const sections = data.sections ?? {};
  const studioImages = sections.studio?.images?.length
    ? [...sections.studio.images]
    : ['/images/baldr-inspiration-magnet-system.webp'];
  const track=useRef<HTMLDivElement>(null);
  const selectLight=(value:boolean)=>{
    const el=track.current;
    if(!el) return;
    const distance=el.offsetHeight-(el.firstElementChild?.clientHeight??0);
    if(distance<=0 || matchMedia('(prefers-reduced-motion: reduce)').matches){
      el.style.setProperty('--dusk',value?'1':'0');
      setNight(value);
      return;
    }
    window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top+(value?distance:0),behavior:'smooth'});
  };
  useEffect(()=>{
    const el=track.current;
    const scene=el?.firstElementChild;
    if(!el || !scene) return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0;
    let previous=-1;
    const update=()=>{
      frame=0;
      const distance=el.offsetHeight-scene.clientHeight;
      if(reduced.matches || distance<=0){previous=-1;return;}
      const t=Math.min(1,Math.max(0,(-el.getBoundingClientRect().top/distance-.08)/.84));
      if(t===previous) return;
      const mix=t*t*(3-2*t);
      el.style.setProperty('--dusk',String(mix));
      if(previous<0 || (previous>=.5)!==(t>=.5)) setNight(t>=.5);
      previous=t;
    };
    const schedule=()=>{if(!frame) frame=requestAnimationFrame(update)};
    const observer=new ResizeObserver(schedule);
    observer.observe(el);
    observer.observe(scene);
    observer.observe(document.body);
    reduced.addEventListener('change',schedule);
    window.addEventListener('scroll',schedule,{passive:true});
    update();
    return ()=>{
      observer.disconnect();
      reduced.removeEventListener('change',schedule);
      window.removeEventListener('scroll',schedule);
      cancelAnimationFrame(frame);
    };
  },[]);
  const localizedCopy = (section: HomepageSectionContent | undefined, field: 'title' | 'body', fa = '', en = '') =>
    section?.[`${field}_${lang}`]?.trim() || (isFa ? fa : en);
  const craftBody = localizedCopy(sections.craft, 'body');

  // Arrow icons matching language direction
  const ActionArrow = isFa ? ArrowUpLeft : ArrowUpRight;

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

  return (
    <SiteFrame site={site}>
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
            <Link href={isFa?'/inspiration':'/en/inspiration'}>
              {isFa ? 'الهام گرفتن' : 'Get inspired'}
            </Link>

          </div>
        </div>
        <button className="film-control" aria-pressed={playFilm} type="button" onClick={()=>setPlayFilm(!playFilm)}>
              {playFilm ? <Square size={14} fill="currentColor"/> : <Play size={16} fill="currentColor"/>}
              {playFilm ? (isFa ? 'توقف فیلم' : 'Stop film') : (isFa ? 'پخش فیلم' : 'Play film')}
            </button>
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

            <div className="studio-gallery md:col-span-8" data-count="1">
              {studioImages.slice(0,1).map(image => (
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
            <div className="project-pair md:col-span-8">
            <Link href={projectsHref} className="spread-image group">
              <img loading="lazy" decoding="async"
                src={sections.projects?.images?.[0] ?? "/images/project-tehran-penthouse.webp"}
                alt={sections.projects?.images?.length ? (isFa ? "عکس پروژهٔ بالدر" : "Baldr project photo") : "Tehran Contemporary Residence"}
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700"
              />
            </Link>
            <Link href={projectsHref} className="spread-image" aria-label={isFa?'پروژه‌ها':'Projects'}>
              <img src={studioImages[1] || '/images/baldr-prod-table-arch.webp'} alt="" loading="lazy"/>
            </Link>
            </div>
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

      <div ref={track} className="day-track">
      <section className="spread home-scene product-spread" data-night={night}>
        <div className="dusk-rail" dir="ltr">
          {[false,true].map(value=><button type="button" key={String(value)} aria-pressed={night===value}
            aria-label={value?(isFa?'شب':'Night'):(isFa?'روز':'Day')} onClick={()=>selectLight(value)}>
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

      </div>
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
            {lightingTypes.map(category => (
              <Link key={category.slug} href={category.href}
                data-active={preview.slug === category.slug}
                onMouseEnter={() => setPreviewSlug(category.slug)} onFocus={() => setPreviewSlug(category.slug)}>
                <span className="type-marker" aria-hidden="true">{'\\'}</span>
                {category.label}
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
    </SiteFrame>
  );
}
