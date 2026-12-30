'use client';

import {AnimatePresence, motion, useReducedMotion} from "framer-motion";
import {Suspense, useState} from 'react';
import {useSearchParams} from 'next/navigation';
import Link from 'next/link';
import {ArrowUp, Images, Search, X} from 'lucide-react';
import {type Card, projectGroups, projectGroup, productCard, projectCard, unique} from './catalog-cards';
import {SiteFrame, useBaldrSite} from './site-frame';
import {MemberButton} from './member';
import './collection.css';

type Kind = 'products' | 'projects';
function Tile({card,base,fa,product}:{card:Card;base:string;fa:boolean;product:boolean}){
  const [failed,setFailed]=useState<string[]>([]);
  const [alternate,setAlternate]=useState(false);
  const pictures=unique([...card.photos,...card.backup]).filter(src=>!failed.includes(src)).slice(0,2);
  const reference=pictures.some(src=>!card.photos.includes(src));
  return <article className="index-tile" data-flipped={alternate}>
    <Link href={base+'/'+card.slug}>
      <div className="index-image">
        {pictures.map(src=><img alt="" key={src} src={src} loading="lazy" decoding="async"
          onError={()=>setFailed(prev=>[...prev,src])}/>)}
      </div>
      <h2>{card.name}</h2>
      {card.subtitle && <p>{card.subtitle}</p>}
      {reference && <small>{fa?'تصویر نمونه':'Reference imagery'}</small>}
    </Link>
    {product && <MemberButton slug={card.slug}/>}
    {pictures.length===2 && <button className="index-switch" type="button" aria-pressed={alternate}
      aria-label={fa?'تغییر عکس '+card.name:'Switch image of '+card.name}
      onClick={()=>setAlternate(v=>!v)}><Images size={17}/></button>}
  </article>;
}

function Index({kind}:{kind:Kind}) {
  const site=useBaldrSite();
  const reduced=useReducedMotion();
  const {data,isFa:fa,lightingTypes}=site;
  const product=kind==='products';
  const base=product?site.productsBase:site.projectsHref;
  const params=useSearchParams();
  const selected=params.get('category')||'';
  const [search,setSearch]=useState(params.get('q')||'');
  const [sort,setSort]=useState('default');
  const cards=product?data.products.map(p=>productCard(p,fa)):data.projects.map(p=>projectCard(p,fa));
  const options=product?lightingTypes.map(c=>[c.slug,c.label]):
    projectGroups(data.projects,fa);
  if (!product && selected && !options.some(([key])=>key===selected)) {
    const legacy=data.projects.find(p=>p.sector_en===selected);
    if (legacy) options.push([selected,fa?legacy.sector_fa:selected]);
  }
  const clean=(s:string)=>s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s‌-]/g,'');
  const results=cards.filter((c,i)=>(!selected||selected===c.group||(!product && selected===projectGroup(data.projects[i])))&&clean(c.keywords).includes(clean(search)));
  if(sort==='name') results.sort((a,b)=>a.name.localeCompare(b.name,site.lang));
  const title=product?(fa?'محصولات':'Products'):(fa?'پروژه‌ها':'Projects');
  const hint=product?(fa?'جست‌وجوی محصول':'Search for a product'):(fa?'جست‌وجوی پروژه':'Search for a project');
  const query=params.toString();
  return <SiteFrame site={site} query={query?'?'+query:''}>
    <main className="collection-index" data-kind={kind}>
      <h1 className="sr-only">{title}</h1>
      <nav className="index-filters" aria-label={title}>
        {[[ '',fa?'همه':'All'],...options].map(([value,label])=>
          <Link scroll={false} key={value} href={base+(value?'?category='+encodeURIComponent(value):'')}
            aria-current={selected===value?'page':undefined} onClick={()=>setSearch('')}>{label}</Link>)}
      </nav>
      <div className="index-tools">
        <label><Search size={16}/><input type="search" value={search} placeholder={hint} aria-label={hint} onChange={e=>setSearch(e.target.value)}/></label>
        {search && <button aria-label={fa?'پاک کردن':'Clear'} onClick={()=>setSearch('')}><X size={15}/></button>}
        <select aria-label={fa?'مرتب‌سازی':'Order by'} value={sort} onChange={e=>setSort(e.target.value)}>
          <option value="default">{fa?'ترتیب نمایش':'Order by'}</option>
          <option value="name">{fa?'الفبایی':'A–Z'}</option>
        </select>
      </div>
      <AnimatePresence mode="wait" initial={false}>
      <motion.div className="index-grid" key={selected+sort}
        initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-5}}
        transition={{duration:reduced?0:.22,ease:"easeOut",opacity:{duration:reduced?0:.16}}}>
        {results.map(card=><Tile key={card.slug} card={card} fa={fa} product={product} base={base}/>)}
      </motion.div>
      </AnimatePresence>
      {!results.length && <div className="index-empty" role="status">
        <p>{!product && !search ? (fa?'هنوز پروژه‌ای در این دسته ثبت نشده است.':'No projects in this category yet.') : fa?'نتیجه‌ای پیدا نشد.':'No matches found.'}</p>
        <Link href={base} onClick={()=>setSearch('')}>{fa?'نمایش همه':'Show all'}</Link>
      </div>}
      <button className="index-top" onClick={()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}>
        <ArrowUp size={17}/>{fa?'بازگشت به بالا':'Back to top'}
      </button>
    </main>
  </SiteFrame>;
}

export default function Collection({kind}:{kind:Kind}) {
  return <Suspense fallback={<main className="min-h-screen"/>}><Index kind={kind}/></Suspense>;
}
