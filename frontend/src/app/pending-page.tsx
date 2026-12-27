'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const labels: Record<string, [string, string]> = {
  about: ['دربارهٔ بالدر', 'About Baldr'],
  contact: ['ارتباط با ما', 'Contact us'],
  professionals: ['معماران و متخصصان', 'Architects & Professionals'],
  products: ['محصولات', 'Products'],
  projects: ['پروژه‌ها', 'Projects'],
  showroom: ['نمایشگاه', 'Showroom'],
};

export default function PendingPage() {
  const path = usePathname();
  const en = path.startsWith('/en/');
  const section = path.split('/')[en ? 2 : 1];
  const lang = en ? 'en' : 'fa';
  const dir = en ? 'ltr' : 'rtl';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  return (
    <main lang={lang} dir={dir} className={`grid min-h-svh place-content-center gap-4 p-6 text-center ${section === "professionals" ? "professionals-intro" : ""}`}>
      <h1 className="text-xl">{labels[section]?.[en ? 1 : 0]}</h1>
      <p>{en ? 'This page is being redesigned.' : 'این صفحه در حال بازطراحی است.'}</p>
      <Link className="underline underline-offset-4" href={en ? '/en' : '/'}>
        {en ? 'Back to home' : 'بازگشت به صفحهٔ اصلی'}
      </Link>
    </main>
  );
}
