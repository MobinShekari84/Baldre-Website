'use client';
import Link from 'next/link';
import {useState} from 'react';
import {SiteFrame,useBaldrSite} from '../site-frame';

const rooms=[
  ['فضای باز','Outdoor','baldr-wide-outdoor','outdoor'],
  ['استودیو','Studio','baldr-wide-table','sculptural'],
  ['ناهارخوری','Dining room','baldr-wide-pendant','pendant'],
  ['نشیمن','Living room','project-tehran-penthouse','wall-floor'],
  ['راهرو','Hallway','baldr-wide-wall','wall-floor'],
  ['آشپزخانه','Kitchen','baldr-wide-systems','magnetic'],
  ['اتاق خواب','Bedroom','flos-room-bedroom','sculptural'],
  ['حمام','Bathroom','baldr-wide-surface','magnetic'],
];
export default function Inspiration(){
  const site=useBaldrSite();
  const {isFa,productsBase,contactHref,projectsHref}=site;
  const [active,select]=useState(2);
  const label=isFa?0:1;
  return <SiteFrame site={site}>
    <main className="room-page">
      <section className="room-picker">
        <div>
          <h1>{isFa?'فضای خود را انتخاب کنید':'Choose your room'}</h1>
          {rooms.map((room,i)=><button type="button" key={room[1]} aria-pressed={i===active}
            onMouseEnter={()=>select(i)} onClick={()=>select(i)} onFocus={()=>select(i)}>{room[label]}</button>)}
          <Link className="room-advice" href={contactHref}>{isFa?'مشاوره با استودیو':'Ask the studio'} ↗</Link>
        </div>
        <Link className="room-view" href={productsBase+'?category='+rooms[active][3]}>
          {rooms.map((room,i)=><img key={room[2]} alt="" src={'/images/'+room[2]+'.webp'} data-visible={active===i}/>)}
          <span>{rooms[active][label]} / {isFa?'دیدن چراغ‌ها':'Explore lighting'} ↗</span>
        </Link>
      </section>
      <Link className="room-projects" href={projectsHref}>{isFa?'نور در پروژه‌های بالدر':'Light in Baldr projects'} ↗</Link>
    </main>
  </SiteFrame>;
}
