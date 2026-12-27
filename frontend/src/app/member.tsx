'use client';

import {createContext, useContext, useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import {Heart, UserRound, X} from 'lucide-react';
import Link from 'next/link';

type Saved = {slug:string; name_fa:string; name_en:string};
type Account = {name?:string; email:string; saved:Saved[]; csrf:string};
const Members = createContext<{name?:string; saved:Saved[]; open:(slug?:string)=>void; busy:boolean}>({saved:[],open:()=>{},busy:false});

export function MemberButton({slug,onOpen}:{slug?:string;onOpen?:()=>void}) {
  const {name,saved,open,busy} = useContext(Members);
  const fa = !usePathname().startsWith('/en');
  const liked = saved.some(p=>p.slug===slug);
  const label = slug ? (liked ? (fa?'حذف از منتخب‌ها':'Remove from saved') : (fa?'ذخیره محصول':'Save product')) : (fa?'حساب و منتخب‌ها':'Account and saved products');
  return <button type="button" className="inline-flex items-center gap-2 min-h-10 hover:text-[#e40521] cursor-pointer" disabled={busy} onClick={()=>{onOpen?.();void open(slug)}} aria-label={label} title={label} aria-pressed={slug?liked:undefined}>
    {slug ? <><Heart size={18} fill={liked?'#e40521':'none'} color={liked?'#e40521':'currentColor'}/><span className="text-xs">{label}</span></> : <><UserRound size={20}/>{name && <bdi className="member-name">{name}</bdi>}</>}
  </button>
}

export function MembersProvider({children}:{children:React.ReactNode}) {
  const path=usePathname();
  const fa=!path.startsWith('/en');
  const dialog=useRef<HTMLDialogElement>(null);
  const [account,setAccount]=useState<Account>();
  const [pending,setPending]=useState('');
  const [register,setRegister]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{dialog.current?.close()},[path]);
  useEffect(()=>{void request()},[]);
  async function request(action='', fields:Record<string,string>={}, token=account?.csrf):Promise<Account|undefined>{
    setBusy(true);
    setError('');
    try {
      if(action && !token){
        const initial=await fetch('/member',{cache:'no-store'});
        token=(await initial.json()).csrf;
      }
      const result=await fetch('/member',action?{method:'POST',headers:{'Content-Type':'application/json','X-CSRFToken':token||''},body:JSON.stringify({action,...fields})}:{cache:'no-store'});
      if(!result.ok){
        if(result.status===403) setAccount(undefined);
        setError(result.status===404 ? (fa?'این محصول در پایگاه داده موجود نیست.':'Product unavailable in the database.') :
          result.status>=500 ? (fa?'اتصال به سرور برقرار نشد.':'Server unavailable.') :
          (fa?'درخواست انجام نشد. ایمیل، رمز یا وضعیت ورود را بررسی کنید.':'Request failed. Check your email, password or session.'));
        return;
      }
      const next:Account=await result.json();
      setAccount(next);
      return next;
    } catch {setError(fa?'اتصال به سرور برقرار نشد.':'Server unavailable.')}
    finally {setBusy(false)}
  }
  async function open(slug=''){
    setPending(slug);
    setRegister(false);
    setError('');
    if(slug && account?.email){
      if(await request(account.saved.some(p=>p.slug===slug)?'remove':'save',{slug})) return;
    } else if(!account) void request();
    dialog.current?.showModal();
  }
  const name = account?.name || account?.email.split('@')[0];
  return <Members.Provider value={{name,saved:account?.saved||[],open,busy}}>
    {children}
    <dialog aria-labelledby="member-heading" ref={dialog} onClose={()=>{dialog.current?.querySelector('form')?.reset();setPending('')}} dir={fa?'rtl':'ltr'} className="member-dialog m-auto w-[min(92vw,26rem)] p-7 backdrop:bg-black/50 text-[#141416]">
      <div className="flex items-center justify-between mb-6">
        <h2 id="member-heading" className="text-xl break-all">{account?.email?name:register?(fa?'ثبت نام':'Register'):(fa?'ورود':'Sign in')}</h2>
        <button aria-label={fa?'بستن':'Close'} onClick={()=>dialog.current?.close()}><X/></button>
      </div>
      {account?.email ? <>
        <p dir="ltr" className="text-sm break-all mb-4">{account.email}</p>
        <h3 className="mb-3">{fa?'منتخب‌های من':'Saved products'}</h3>
        {!account.saved.length && <p>{fa?'هنوز محصولی ذخیره نکرده‌اید.':'No saved products yet.'}</p>}
        {account.saved.map(p=><div key={p.slug} className="flex justify-between gap-3 border-t border-neutral-200 py-3">
          <Link onClick={()=>dialog.current?.close()} href={(fa?'':'/en')+'/products/'+p.slug}>{fa?p.name_fa:p.name_en}</Link>
          <button disabled={busy} aria-label={fa?'حذف':'Remove'} onClick={()=>request('remove',{slug:p.slug})}><X size={16}/></button>
        </div>)}
        <button disabled={busy} className="mt-6 border-t border-neutral-200 w-full pt-4 text-start cursor-pointer" onClick={()=>request('logout')}>{fa?'خروج':'Sign out'}</button>
      </> : <form className="grid gap-4" onSubmit={async e=>{
        e.preventDefault();
        const fields=new FormData(e.currentTarget);
        const result=await request(register?'register':'login',{name:String(fields.get('name')||''),email:String(fields.get('email')),password:String(fields.get('password'))});
        if(result && pending) await request('save',{slug:pending},result.csrf);
      }}>
        {pending && <p>{fa?'برای ذخیرهٔ این چراغ وارد شوید.':'Sign in to save this light.'}</p>}
        {register && <label>{fa?'نام نمایشی':'Display name'}<input className="block border p-2 w-full" name="name" autoComplete="name" maxLength={80} required pattern=".*\S.*"/></label>}
        <label>{fa?'ایمیل':'Email'}<input className="block border p-2 w-full" dir="ltr" name="email" type="email" autoComplete="username" required/></label>
        <label>{fa?'رمز عبور':'Password'}<input className="block border p-2 w-full" dir="ltr" name="password" type="password" minLength={register?10:1} autoComplete={register?'new-password':'current-password'} required/></label>
        {register && <small>{fa?'حداقل ۱۰ کاراکتر':'At least 10 characters'}</small>}
        <button disabled={busy} className="bg-black text-white p-3">{register?(fa?'ثبت نام':'Register'):(fa?'ورود':'Sign in')}</button>
        <button type="button" onClick={()=>{setRegister(!register);setError('')}}>{register?(fa?'حساب دارم':'Already registered?'):(fa?'ساخت حساب':'Create account')}</button>
      </form>}
      {error && <p role="alert" className="text-red-700 mt-4">{error}</p>}
    </dialog>
  </Members.Provider>
}
