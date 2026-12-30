import type {BaldrProduct, BaldrProject} from '@/data/baldrData';

export type Card = {
  slug: string;
  name: string;
  group: string;
  subtitle?: string;
  keywords: string;
  photos: string[];
  backup: string[];
};

// The first local catalog predates the current photo library.
const legacyPhotos: Record<string,string> = {
  'linear-suspension-01':'pendant', 'monolith-travertine-floor-lamp':'floor',
  'aurelia-blown-glass-cluster':'pendant', 'eclipse-alabaster-wall-sconce':'wall',
  'taccia-architectural-table-lamp':'table', 'helios-magnetic-spot-48v':'systems',
  'terra-travertine-landscape-bollard':'outdoor', 'bell-portable-rechargeable-lamp':'outdoor',
  'helios-48v-zoom-optical-spot':'ceiling', 'ic-poised-opal-sphere-table-lamp':'table',
  'seki-timber-brass-pendant':'pendant', 'arco-carrara-marble-arch-lamp':'floor',
};
const groups: Record<string,string> = {pendant:'pendant',magnetic:'systems',sculptural:'table','wall-floor':'wall',outdoor:'outdoor'};
export const unique = (urls:string[]) => [...new Set(urls.filter(Boolean))];

export function productCard(p:BaldrProduct, fa:boolean):Card {
  const {name_fa, name_en}=p.identity;
  const family=legacyPhotos[p.slug] || groups[p.category_slug] || 'pendant';
  const base='/images/baldr-prod-'+family;
  const old=legacyPhotos[p.slug] && /^\/images\/(flos-|product-)/.test(p.media.hero_image_url);
  const gallery=unique(p.media.gallery_images || []);
  const photos=old ? [] : unique([...gallery.slice(0,1),p.media.hero_image_url,...gallery.slice(1)]);
  const wide=['aurelia-blown-glass-cluster','arco-carrara-marble-arch-lamp','ic-poised-opal-sphere-table-lamp','bell-portable-rechargeable-lamp'].includes(p.slug);
  return {slug:p.slug,name:fa?name_fa:name_en,group:p.category_slug,keywords:[name_fa,name_en,p.sku].join(' '),
    photos,backup:[wide?'/images/baldr-wide-'+family+'.webp':base+'-arch.webp',base+'-studio.webp']};
}

export function projectCard(p:BaldrProject, fa:boolean):Card {
  const photos=unique([p.image_url,...(p.gallery_images || [])])
    .filter(url=>!['/images/flos-hero-seki.webp','/images/flos-hero-maap.webp'].includes(url));
  return {slug:p.slug,name:(fa?p.title_fa:p.title_en).split(' — ')[0],
    subtitle:fa?p.location_fa:p.location_en,group:p.sector_en,
    keywords:[p.title_fa,p.title_en,p.location_fa,p.location_en,p.architect_fa,p.architect_en,p.code].join(' '),
    photos,backup:['/images/hero-architectural-lighting.webp','/images/project-art-gallery.webp']};
}


export function projectGroups(projects: BaldrProject[], fa: boolean): string[][] {
  const groups = new Map([
    ['residential', fa ? 'مسکونی' : 'Residential'],
    ['office', fa ? 'اداری' : 'Office'],
    ['commercial', fa ? 'تجاری' : 'Commercial'],
  ]);
  for (const p of projects) {
    const key = projectGroup(p);
    if (!groups.has(key)) groups.set(key, fa ? p.sector_fa.split(' (')[0] : p.sector_en);
  }
  return [...groups];
}

export function projectGroup(p: BaldrProject) {
  const sector = p.sector_en + ' ' + p.sector_fa;
  if (/office|administrative|اداری/i.test(sector)) return 'office';
  if (/commercial|retail|تجاری/i.test(sector)) return 'commercial';
  if (/residen|villa|مسکونی|ویلا/i.test(sector)) return 'residential';
  return p.sector_en;
}
