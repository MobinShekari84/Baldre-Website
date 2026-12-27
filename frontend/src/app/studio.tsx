'use client';

import Link from 'next/link';
import {useState, type FormEvent} from 'react';
import {ArrowUpLeft,ArrowUpRight,Plus} from 'lucide-react';
import {API_BASE,SiteFrame,useBaldrSite} from './site-frame';
import './detail.css';
import './studio.css';

function Inquiry({fa}:{fa:boolean}) {
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('');
  const [sent,setSent]=useState(false);
  const Arrow=fa?ArrowUpLeft:ArrowUpRight;
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy) return;
    const form=event.currentTarget;
    const fields=new FormData(form);
    setBusy(true);
    setNotice('');
    setSent(false);
    try {
      const response=await fetch(API_BASE+'/inquiries/',{
        method:'POST',body:fields,signal:AbortSignal.timeout(15000),
      });
      if(response.status===429) {
        setNotice(fa?'کمی صبر کنید و دوباره تلاش کنید.':'Please wait a minute and try again.');
        return;
      }
      if(response.status===400) {
        const errors=await response.json();
        const key=['full_name','phone_or_email','message'].find(name=>errors[name]);
        if(key) form.querySelector<HTMLElement>('[name="'+key+'"]')?.focus();
        setNotice(errors.phone_or_email ? (fa?'ایمیل یا شمارهٔ تماس معتبر وارد کنید.':'Enter a valid phone number or email.')
          :(fa?'نام و متن پیام را بررسی کنید.':'Check your name and message.'));
        return;
      }
      if(response.status!==201 || (await response.json()).status!=='ok') throw new Error();
      form.reset();
      setSent(true);
      setNotice(fa?'پیام شما ثبت شد. سپاس از شما.':'Thank you. We received your message.');
    } catch {
      setNotice(fa?'ثبت پیام تأیید نشد. متن شما در فرم باقی مانده است. می‌توانید با استودیو تماس بگیرید.':'We could not confirm receipt. Your text is still here. You can also contact the studio directly.');
    } finally {setBusy(false)}
  }
  return <form onSubmit={submit} aria-busy={busy} onChange={()=>setNotice('')}>
    <input type="hidden" name="project_type" value="Studio contact"/>
    <label>{fa?'نام و نام خانوادگی':'Full name'}<input name="full_name" autoComplete="name" dir="auto" required maxLength={150} readOnly={busy}/></label>
    <label>{fa?'ایمیل یا شمارهٔ تماس':'Email or phone'}<input name="phone_or_email" dir="ltr" required maxLength={150} readOnly={busy}/></label>
    <label>{fa?'پیام شما':'Your message'}<textarea name="message" rows={3} dir="auto" required maxLength={4000} readOnly={busy}/></label>
    <button disabled={busy}>{busy?(fa?'در حال ثبت…':'Sending…'):(fa?'ارسال پیام':'Send message')} <Arrow size={17}/></button>
    <div role="status" data-error={!sent}>{notice}</div>
  </form>;
}

export default function Studio({about=false}:{about?:boolean}) {
  const site=useBaldrSite();
  const {isFa:fa,lang,studio}=site;
  const Arrow=fa?ArrowUpLeft:ArrowUpRight;
  const title=about?(fa?'دربارهٔ بالدر':'About Baldr'):(fa?'ارتباط با ما':'Contact us');
  const fallback=about?'/images/baldr-inspiration-magnet-system.webp':'/images/baldr-prod-wall-arch.webp';
  const picture=about?studio.about_image:studio.contact_image;
  return <SiteFrame site={site}>
    <main className="detail studio-page">
      <div className="detail-lead">
        <figure className="detail-gallery">
          <div className="detail-picture"><img src={picture||fallback} alt="" onError={e=>{if(e.currentTarget.getAttribute('src')!==fallback)e.currentTarget.src=fallback}}/></div>
        </figure>
        <section className="detail-copy">
          <p className="studio-label">{fa?'استودیوی بالدر / تهران':'Baldr Studio / Tehran'}</p>
          <h1>{title}</h1>
          {about ? <>
            <p className="detail-intro">{studio[`about_${lang}`]}</p>
            <Link href={site.projectsHref}>{fa?'پروژه‌ها':'Projects'} <Arrow size={17}/></Link>
          </> : <>
            <address>
              <a dir="ltr" href={'mailto:'+studio.email}>{studio.email}</a>
              <a dir="ltr" href={'tel:'+studio.phone.replace(/[^+0-9]/g,'')}>{studio.phone}</a>
            </address>
            <details className="detail-fold">
              <summary>{fa?'ارسال پیام':'Send a message'}<Plus size={19} aria-hidden/></summary>
              <div><Inquiry fa={fa}/></div>
            </details>
            <details className="detail-fold">
              <summary>{fa?'نشانی و ساعت کاری':'Address & opening hours'}<Plus size={19} aria-hidden/></summary>
              <div><p>{studio[`address_${lang}`]}</p><p>{studio[`hours_${lang}`]}</p></div>
            </details>
          </>}
          <Link href={about?site.contactHref:site.aboutHref}>{about?(fa?'ارتباط با ما':'Contact us'):(fa?'دربارهٔ بالدر':'About Baldr')} <Arrow size={17}/></Link>
        </section>
      </div>
    </main>
  </SiteFrame>;
}
