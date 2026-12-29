'use client';
import Link from 'next/link';
import {Plus} from 'lucide-react';
import {SiteFrame,useBaldrSite} from '../site-frame';
import '../detail.css';
import '../studio.css';

export default function Services(){
  const site=useBaldrSite();
  const fa=site.isFa;
  const items=fa?[
    ['مشاورهٔ نورپردازی','پلان یا تصویری از فضا و شرح کاربری آن را با استودیو در میان بگذارید تا دربارهٔ جهت نور، شدت و دمای رنگ گفت‌وگو کنیم.'],
    ['انتخاب چراغ','با توجه به ارتفاع سقف، محل نصب و جنس سطوح، گزینه‌های مناسب پروژه را مقایسه می‌کنیم.'],
    ['اطلاعات فنی','برای دریافت نقشهٔ ابعاد یا اطلاعات نصب، نام یا کد چراغ را در فرم تماس بنویسید.']
  ]:[
    ['Lighting consultation','Share a plan or photograph and tell us how you use the space. We can discuss direction, brightness and colour temperature.'],
    ['Luminaire selection','Compare options for your ceiling height, mounting position and surface finishes.'],
    ['Technical resources','For dimensions or installation details, include the luminaire name or code in your enquiry.']
  ];
  return <SiteFrame site={site}><main className="detail studio-page">
    <div className="detail-lead">
      <figure className="detail-gallery"><div className="detail-picture"><img alt="" src="/images/project-art-gallery.webp"/></div></figure>
      <section className="detail-copy">
        <p className="studio-label">{fa?'جهان بالدر':'Baldr World'}</p>
        <h1 className="mb-10">{fa?'خدمات ما':'Our services'}</h1>
        {items.map(([name,body])=><details key={name} className="detail-fold">
          <summary>{name}<Plus size={18}/></summary><div><p>{body}</p></div>
        </details>)}
        <Link href={site.contactHref}>{fa?'ارتباط با ما':'Contact us'} ↗</Link>
      </section>
    </div>
  </main></SiteFrame>;
}
