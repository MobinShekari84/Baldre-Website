'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import {Search, X} from 'lucide-react';
import type {BaldrProduct, HomepagePayload} from '@/data/baldrData';

export const categoryCovers: Record<string, string> = {
  pendant: '/images/baldr-prod-pendant-studio.webp',
  magnetic: '/images/baldr-prod-systems-studio.webp',
  sculptural: '/images/baldr-prod-table-studio.webp',
  'wall-floor': '/images/baldr-prod-floor-studio.webp',
  outdoor: '/images/baldr-prod-outdoor-studio.webp',
};


function MenuPhoto({product,fa}:{product:BaldrProduct;fa:boolean}) {
  const [failed, setFailed] = useState('');
  const source = product.media.hero_image_url;
  const fallback = !source || failed === source;
  const cover = categoryCovers[product.category_slug];
  if (fallback && !cover) return null;
  return <figure>
    <img alt="" src={fallback ? cover : source} onError={()=>setFailed(source)}/>
    {fallback && <figcaption>{fa?'تصویر گروه':'Category image'}</figcaption>}
  </figure>;
}

type Props = {open:boolean; toggle:()=>void; data: HomepagePayload; fa: boolean; close: () => void};

function matches(product: BaldrProduct, query: string) {
  const clean = (s:string) => s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s‌-]/g,'');
  return [product.identity.name_fa, product.identity.name_en, product.sku]
    .some(field => clean(field).includes(clean(query)));
}

export function HeaderSearch({data, fa, close, open, toggle}: Props) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(()=>{
    if (open) input.current?.focus({preventScroll:true});
    else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setQuery("");
  },[open]);
  const [query, setQuery] = useState('');
  const results = query.trim() ? data.products.filter(p=>matches(p,query)) : [];
  const label = fa ? 'نام یا کد چراغ' : 'Product name or SKU';
  return <div className="search-slot" data-open={open}>
    <button className="search-trigger" type="button" aria-label={fa?'جست‌وجو':'Search'}
      inert={open} onClick={toggle}><Search size={20}/></button>
    <form inert={!open} onTransitionEnd={event=>{
      if(!open && event.target===event.currentTarget) setQuery('');
    }} role="search" className="header-search" onSubmit={event=>{
    event.preventDefault();
    event.currentTarget.querySelector('a')?.click();
  }}>
    <input ref={input} type="search" placeholder={label} aria-label={label} value={query}
      onChange={event=>setQuery(event.target.value)} />
    <button type="submit" disabled={!results.length} aria-label={fa?'اولین نتیجه':'First result'}><Search size={17}/></button>
    <button type="button" onClick={close} aria-label={fa?'بستن جست‌وجو':'Close search'}><X size={17}/></button>
    {query.trim() && <div className="quick-results">
      {!results.length && <p role="status">{fa?'چراغی پیدا نشد.':'No lights found.'}</p>}
      {results.map(p=><Link key={p.slug} href={(fa?'':'/en')+'/products/'+p.slug}>
        <MenuPhoto product={p} fa={fa}/>
        <span>{fa?p.identity.name_fa:p.identity.name_en}<small dir="ltr">{p.sku}</small></span>
      </Link>)}
    </div>}
  </form></div>;
}

type MenuProps = {
  open:boolean;
  base?:string;
  projects?:boolean;
  types: {href: string; label: string}[];
  fa: boolean;
  close: () => void;
};

export function ProductMenu({types, fa, close, open, base, projects}: MenuProps) {
  return (
    <nav inert={!open} id={projects?'projects-menu':base?'products-menu':'world-menu'} aria-label={projects?(fa?'پروژه‌ها':'Projects'):!base?(fa?'جهان بالدر':'Baldr World'):fa ? 'محصولات' : 'Products'} className="product-menu"
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      {types.map(({href, label}, index) => (
        <Link key={href} href={href} onClick={close} style={{transitionDelay: open ? `${index * 25}ms` : undefined}}>
          {label}
        </Link>
      ))}
      {base && <Link className="menu-collection" href={base} onClick={close}>{projects?(fa?'همهٔ پروژه‌ها':'All projects'):fa?'مجموعهٔ کامل':'Full collection'}</Link>}
    </nav>
  );
}
