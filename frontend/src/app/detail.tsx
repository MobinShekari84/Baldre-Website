'use client';

import {useState, type ReactNode} from 'react';
import {useParams} from 'next/navigation';
import Link from 'next/link';
import {ArrowDownToLine, ArrowLeft, ArrowRight, Plus} from 'lucide-react';
import {FALLBACK_HOMEPAGE_DATA, type BaldrProduct, type BaldrProject} from '@/data/baldrData';
import {SiteFrame, useBaldrSite} from './site-frame';
import {MemberButton} from './member';
import {productCard, projectCard, unique, type Card} from './catalog-cards';
import './detail.css';

type Kind = 'products' | 'projects';
type Row = [string, string | number | undefined];
type Site = ReturnType<typeof useBaldrSite>;

function Fold({title,children}:{title:string;children:ReactNode}) {
  return <details className="detail-fold">
    <summary>{title}<Plus size={19} strokeWidth={1.4} aria-hidden/></summary>
    <div>{children}</div>
  </details>;
}

function Rows({items}:{items:Row[]}) {
  return <dl>{items.map(([label,value])=>value !== undefined && value !== '' &&
    <div key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl>;
}

function Gallery({card,fa}:{card:Card;fa:boolean}) {
  const [index,setIndex]=useState(0);
  const [failed,setFailed]=useState<string[]>([]);
  const valid=card.photos.filter(url=>!failed.includes(url));
  const images=unique([...valid,...card.backup.filter(url=>!failed.includes(url))]).slice(0,Math.max(2,valid.length));
  const current=index % (images.length || 1);
  const src=images[current];
  const move=(step:number)=>setIndex((current+step+images.length)%images.length);
  return <figure className="detail-gallery">
    <div className="detail-picture">
      {src && <img key={src} src={src} fetchPriority="high" alt={valid.includes(src)?card.name:(fa?'تصویر نمونه':'Reference image')}
        onError={()=>setFailed(list=>[...list,src])}/>}
    </div>
    <figcaption>
      <span>{!valid.includes(src) && (fa?'تصویر نمونه':'Reference image')}</span>
      {images.length>1 && <div dir="ltr">
        <button aria-label={fa?'عکس قبلی':'Previous image'} onClick={()=>move(-1)}><ArrowLeft size={18}/></button>
        <span aria-live="polite">{String(current+1).padStart(2,'0')} / {String(images.length).padStart(2,'0')}</span>
        <button aria-label={fa?'عکس بعدی':'Next image'} onClick={()=>move(1)}><ArrowRight size={18}/></button>
      </div>}
    </figcaption>
  </figure>;
}

function ProductSpecs({p,site}:{p:BaldrProduct;site:Site}) {
  const {isFa:fa,lang}=site;
  const {identity:id,physical_specs:body,electrical_and_lighting:light,compliance}=p;
  const d=body.dimensions;
  const description=id[`long_description_${lang}`];
  const drawing=p.slug==='linear-suspension-01' && d.length_mm===1200 && d.width_mm===35 && d.height_mm===40
    ? '/diagrams/linear-01.svg' : p.slug==='vector-r-recessed-downlight'
    ? '/diagrams/baldr-vector-r-profile.webp' : p.slug==='vector-sm-surface-mounted'
    ? '/diagrams/baldr-vector-sm-profile.webp' : null;
  return <>
    <p className="detail-intro">{id[`short_description_${lang}`]}</p>
    <div className="detail-actions">
      {site.data.products.some(item=>item.slug===p.slug) && <MemberButton slug={p.slug}/>}
      {description && description!==id[`short_description_${lang}`] &&
        <details><summary>{fa?'دربارهٔ طراحی':'Design story'}</summary><p>{description}</p></details>}
    </div>
    <Fold title={fa?'نور و مشخصات الکتریکی':'Light & electrical specifications'}>
      <Rows items={[
        [fa?'کد محصول':'Product code',p.sku],
        [fa?'منبع نور':'Light source',light[`light_source_${lang}`]],
        [fa?'توان':'Power',light.wattage_w+' W'],
        [fa?'شار نوری':'Luminous flux',light.luminous_flux_lm+' lm'],
        [fa?'دمای رنگ':'Colour temperature',light[`color_temperature_cct_${lang}`]],
        [fa?'نمود رنگ (CRI)':'Colour rendering (CRI)',light.color_rendering_index_cri],
        [fa?'زاویهٔ تابش':'Beam angle',light.beam_angle_degrees+'°'],
        [fa?'کنترل شدت نور':'Dimming',light[`dimmability_${lang}`]],
        [fa?'ولتاژ ورودی':'Input voltage',light.input_voltage],
        [fa?'درجهٔ حفاظت':'Ingress protection',compliance.ip_rating],
        [fa?'کلاس عایق':'Insulation class',compliance[`insulation_class_${lang}`]],
        [fa?'ردهٔ انرژی':'Energy class',compliance.energy_class],
      ]}/>
    </Fold>
    <Fold title={fa?'ابعاد، متریال و نصب':'Dimensions, materials & mounting'}>
      <Rows items={[
        [fa?'طول × عرض × ارتفاع':'L × W × H', [d.length_mm,d.width_mm,d.height_mm].join(' × ')+' mm'],
        [fa?'وزن':'Weight',body.weight_kg+' kg'],
        [fa?'جنس':'Materials',body[`materials_${lang}`].join(fa?'، ':', ')],
        [fa?'پرداخت':'Finish',body[`finish_color_${lang}`]],
        [fa?'روش نصب':'Mounting',body[`mounting_type_${lang}`]],
        [fa?'محل درایور':'Driver location',light[`driver_location_${lang}`]],
        [fa?'حداکثر طول کابل آویز':'Max. suspension length',body.suspension_cable_max_mm?body.suspension_cable_max_mm+' mm':undefined],
        [fa?'طراح':'Designer',id[`designer_${lang}`]],
        [fa?'سال طراحی':'Design year',id.year],
      ]}/>
      {p.variants.length>1 && <ul className="detail-finishes">{p.variants.map(v=>
        <li key={v.sku}><i style={{backgroundColor:v.hex}}/>{v[`name_${lang}`]}<bdi>{v.sku}</bdi></li>)}</ul>}
    </Fold>
    <Fold title={fa?'فایل‌ها و کاتالوگ':'Downloads'}>
      {drawing && <a download href={drawing}>{fa?'نقشهٔ ابعاد':'Dimension drawing'}<ArrowDownToLine size={17}/></a>}
      <a download href="/downloads/Baldr-2026-Catalogue.pdf">{fa?'کاتالوگ بالدر ۲۰۲۶':'Baldr catalogue 2026'}<ArrowDownToLine size={17}/></a>
    </Fold>
  </>;
}

function ProjectSpecs({p,site}:{p:BaldrProject;site:Site}) {
  const {isFa:fa,lang,data,productsBase}=site;
  const m=p.metrics_json;
  const story=[p[`description_${lang}`],p[`challenge_${lang}`],p[`solution_${lang}`]].filter(Boolean);
  return <>
    <p className="detail-location">{p[`location_${lang}`]} / {p.year}</p>
    <p className="detail-intro">{p[`summary_${lang}`]}</p>
    {story.length>0 && <Fold title={fa?'روایت پروژه':'Project story'}>
      {story.map((text,i)=><p key={i}>{text}</p>)}
    </Fold>}
    <Fold title={fa?'اطلاعات پروژه و نورپردازی':'Project & lighting details'}>
      <Rows items={[
        [fa?'معمار':'Architect',p[`architect_${lang}`]],
        [fa?'کاربری':'Sector',p[`sector_${lang}`]],
        [fa?'مساحت':'Area',m?.area_sqm?m.area_sqm+' m²':undefined],
        [fa?'دمای رنگ':'Colour temperature',m?.cct],
        [fa?'نمود رنگ':'CRI',m?.cri],
        [fa?'کنترل نور':'Lighting control',m?.control],
        [fa?'کد پروژه':'Project code',p.code],
      ]}/>
    </Fold>
    {!!p.luminaires_used?.length && <Fold title={fa?'چراغ‌های این پروژه':'Products used'}>
      {p.luminaires_used.map(sku=>{
        const item=data.products.find(light=>light.sku===sku || light.variants.some(v=>v.sku===sku));
        return item ? <Link key={sku} href={productsBase+'/'+item.slug}>
          {item.identity[`name_${lang}`]}{fa?<ArrowLeft size={17}/>:<ArrowRight size={17}/>}
        </Link> : <p dir="ltr" key={sku}>{sku}</p>;
      })}
    </Fold>}
  </>;
}

export default function Detail({kind}:{kind:Kind}) {
  const site=useBaldrSite();
  const {isFa:fa,data,catalogReady}=site;
  const {slug}=useParams<{slug:string}>();
  const product=kind==='products';
  const base=product?site.productsBase:site.projectsHref;
  const heading=product?(fa?'محصولات':'Products'):(fa?'پروژه‌ها':'Projects');
  const light=product ? data.products.find(p=>p.slug===slug) ??
    FALLBACK_HOMEPAGE_DATA.products.find(p=>p.slug===slug) : undefined;
  const project=!product?data.projects.find(p=>p.slug===slug):undefined;
  const card=light?productCard(light,fa):project?projectCard(project,fa):undefined;
  const group=light?site.lightingTypes.find(c=>c.slug===light.category_slug)?.label:
    project?.[`sector_${site.lang}`].split(' (')[0];
  const siblings=product?data.products:data.projects;
  const next=siblings[(siblings.findIndex(p=>p.slug===slug)+1)%siblings.length];
  return <SiteFrame site={site}>
    <main className="detail" key={slug}>
      {card ? <>
        <div className="detail-lead">
          <Gallery card={card} fa={fa}/>
          <div className="detail-copy">
            <nav><Link href={base}>{heading}</Link>{group && <> / <Link href={base+'?category='+encodeURIComponent(card.group)}>{group}</Link></>}</nav>
            <h1>{card.name}</h1>
            {light && <ProductSpecs p={light} site={site}/>}
            {project && <ProjectSpecs p={project} site={site}/>}
          </div>
        </div>
        <nav className="detail-next">
          <Link href={base}>{fa?'همهٔ '+heading:'All '+heading.toLowerCase()}</Link>
          {next && next.slug!==slug && <Link href={base+'/'+next.slug}>
            {product?(fa?'چراغ بعدی':'Next light'):(fa?'پروژهٔ بعدی':'Next project')}
            {fa?<ArrowLeft size={18}/>:<ArrowRight size={18}/>}
          </Link>}
        </nav>
      </> : <div className="detail-empty" role="status">
        {catalogReady?<><p>{fa?'این مورد در فهرست موجود نیست.':'This item is unavailable.'}</p><Link href={base}>{heading}</Link></>:fa?'در حال بارگذاری…':'Loading…'}
      </div>}
    </main>
  </SiteFrame>;
}
