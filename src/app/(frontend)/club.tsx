'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Member } from '@/payload-types'

type View = 'home' | 'members' | 'tour' | 'passport'
type Account = {
  id: string | number; displayName: string; country: string; bio?: string
  passportNumber: string; createdAt: string
}
type Stop = NonNullable<Member['dates']>[number] & { member: Member }
const colors: Record<string, string> = {
  pink: 'bg-[#efcfda]', blue: 'bg-[#b9d5eb]', gold: 'bg-[#e9dc9c]',
  teal: 'bg-[#b7dbcb]', silver: 'bg-[#d7dddd]',
}
const button = 'inline-flex min-h-11 items-center justify-center gap-3 border border-ink bg-ink px-5 py-3 text-sm font-semibold text-white transition hover:bg-sea focus-visible:ring-2 disabled:cursor-wait disabled:opacity-70'
const field = 'mt-2 min-h-11 w-full border border-[#a4bcbc] bg-white px-3 py-2 text-base text-ink focus:border-sea'
const tiny = 'font-mono text-xs uppercase tracking-[0.12em]'

function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <svg className={`h-5 w-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    {name === 'arrow' ? <path d="M4 12h15m-6-6 6 6-6 6" /> :
      name === 'globe' ? <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18M5 6.5h14M5 17.5h14" /></> :
      name === 'star' ? <path d="m12 2 2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z" /> :
        name === 'passport' ? <><rect x="5" y="3" width="14" height="18" rx="1" /><circle cx="12" cy="10" r="4" /><path d="M8 17h8M8 10h8M12 6v8" /></> :
          name === 'pin' ? <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z" /><circle cx="12" cy="10" r="2" /></> :
            <path d="m6 6 12 12M6 18 18 6" />}
  </svg>
}

function Orb({ className = '' }: { className?: string }) {
  return <svg viewBox="0 0 300 300" className={className} fill="none" aria-hidden="true">
    <defs><radialGradient id="chrome"><stop stopColor="#f9ffff" /><stop offset=".45" stopColor="#b5dddd" /><stop offset=".7" stopColor="#588b91" /><stop offset=".86" stopColor="#ecffff" /><stop offset="1" stopColor="#547a84" /></radialGradient></defs>
    <circle cx="150" cy="150" r="111" fill="url(#chrome)" />
    <g stroke="#eaffff" strokeWidth=".8"><circle cx="150" cy="150" r="111" /><ellipse cx="150" cy="150" rx="75" ry="111" /><ellipse cx="150" cy="150" rx="32" ry="111" /><ellipse cx="150" cy="150" rx="111" ry="37" /><ellipse cx="150" cy="150" rx="111" ry="78" /><path d="M39 150h222M150 39v222" /></g>
    <ellipse cx="150" cy="150" rx="146" ry="40" stroke="#124f58" strokeWidth="2" transform="rotate(-32 150 150)" />
    <circle cx="266" cy="77" r="7" fill="#e2ffce" stroke="#124f58" />
  </svg>
}

function Portrait({ member, large = false }: { member: Member; large?: boolean }) {
  const [failed, setFailed] = useState(false)
  const media = member.portrait && typeof member.portrait === 'object' ? member.portrait : null
  return <div className={`relative overflow-hidden bg-[#dce5e3] ${large ? 'h-80' : 'h-52 xl:h-60'}`}>
    {media?.url && !failed ? <Image src={media.url} alt={media.alt || member.name} fill sizes={large ? '500px' : '(max-width: 800px) 50vw, 240px'} className="object-cover object-top grayscale transition duration-500 group-hover:grayscale-0" onError={() => setFailed(true)} /> :
      <div className="flex h-full flex-col items-center justify-center text-sea"><Icon name="star" className="!h-12 !w-12" /><span className="mt-3 font-display text-5xl">{member.name.split(' ').map(n => n[0]).join('')}</span><span className="mt-3 text-xs">Portrait unavailable</span></div>}
    <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,#143f430c_4px)]" />
  </div>
}

function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    ref.current?.showModal()
    ref.current?.querySelector<HTMLElement>('input, button')?.focus()
    return () => { previous?.focus() }
  }, [])
  return <dialog ref={ref} onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }} role="dialog" aria-modal="true" aria-labelledby="dialog-title" className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-2xl overflow-y-auto border border-ink bg-[#f4f7f3] p-0 text-ink shadow-2xl">
    <div className="sticky top-0 z-20 flex items-center justify-between border-b border-ink bg-[#d6e9e7] pl-5">
      <h2 id="dialog-title" className={`${tiny} font-bold`}>{title}</h2>
      <button aria-label="Close dialog" onClick={onClose} className="flex min-h-12 min-w-12 items-center justify-center border-l border-ink hover:bg-white"><Icon name="close" /></button>
    </div>{children}
  </dialog>
}

function Countdown({ stop }: { stop?: Stop }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = stop && now ? Math.max(0, Math.floor((new Date(stop.date).getTime() - now) / 1000)) : null
  const values = seconds === null ? ['--', '--', '--', '--'] :
    [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60].map(v => String(v).padStart(2, '0'))
  return <div className="relative overflow-hidden bg-ink p-6 text-white sm:p-7">
    <div className="flex items-center justify-between"><span className={`${tiny} text-[#c7e8de]`}>● Countdown to departure</span><Icon name="globe" /></div>
    <div className="my-4 flex items-center gap-2 sm:gap-5 md:gap-2 lg:gap-3 xl:gap-5">{values.map((value, i) => <div key={i} className="flex items-start gap-2 sm:gap-5 md:gap-2 lg:gap-3 xl:gap-5">
      <div><span className="font-display text-5xl font-medium leading-none tracking-wide sm:text-7xl md:text-5xl lg:text-6xl xl:text-7xl">{value}</span><p className="mt-2 font-mono text-xs tracking-widest text-[#c7e8de]">{['DAYS', 'HRS', 'MIN', 'SEC'][i]}</p></div>{i < 3 && <span className="pt-1 font-display text-4xl text-[#c7e8de]">:</span>}
    </div>)}</div>
    <div className="mt-6 flex gap-2 border-t border-[#63908c] pt-4 text-sm"><Icon name="pin" /><p>{stop ? `${stop.city} · ${stop.member.name} · Dec ${new Date(stop.date).getUTCDate()}, 2026` : 'All chapters complete. Stay in orbit.'}<span className="mt-1 block text-xs text-[#c7e8de]">{stop ? `12:00 PM ${stop.zone} / ${stop.venue}` : 'Watch this space for the next departure.'}</span></p></div>
  </div>
}

function AccountForm({ mode, setMode, onSuccess }: { mode: 'register' | 'login'; setMode: (m: 'register' | 'login') => void; onSuccess: (a: Account) => void }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError('')
    const data = Object.fromEntries(new FormData(e.currentTarget))
    try {
      const response = await fetch('/api/passport', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, action: mode }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      onSuccess(result.user)
    } catch (err) { setError(err instanceof Error ? err.message : 'Connection interrupted. Try again.') }
    finally { setBusy(false) }
  }
  return <div className="p-6 sm:p-9">
    <span className={tiny}>STAY / CITIZEN SERVICES</span>
    <h3 className="mt-3 font-display text-5xl font-semibold uppercase">{mode === 'register' ? 'Your orbit starts here.' : 'Welcome back, traveler.'}</h3>
    <p className="mt-3 text-sm text-[#486266]">One passport. Five members. A December to remember.</p>
    <form onSubmit={submit} className="mt-7 space-y-4">
      {mode === 'register' && <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">Passport name<input name="displayName" required minLength={2} maxLength={40} autoComplete="nickname" className={field} placeholder="What should we call you?" /></label>
        <label className="text-sm">Country / territory<input name="country" required maxLength={60} autoComplete="country-name" className={field} placeholder="Your home base" /></label>
      </div>}
      <label className="block text-sm">Email address<input type="email" name="email" autoComplete="email" required className={field} placeholder="you@yourworld.com" /></label>
      <label className="block text-sm">Password<input type="password" name="password" minLength={8} maxLength={128} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required className={field} placeholder="At least 8 characters" /></label>
      {mode === 'register' && <p className="text-xs leading-relaxed text-[#486266]">Your email and passport profile stay private. This is an independent fan project, not an official travel document or ticket.</p>}
      {error && <p role="alert" className="border border-red-700 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <button disabled={busy} className={`${button} w-full`}>{busy ? 'Connecting…' : mode === 'register' ? 'Issue my passport' : 'Sign in'}<Icon name="arrow" /></button>
    </form>
    <button className="mt-4 min-h-11 text-sm underline underline-offset-4" onClick={() => { setError(''); setMode(mode === 'register' ? 'login' : 'register') }}>{mode === 'register' ? 'Already in orbit? Sign in' : 'New here? Register a passport'}</button>
  </div>
}

function PassportProfile({ account, onSave, stops }: { account: Account; onSave: (a: Account | null) => void; stops: Stop[] }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage('')
    try {
      const response = await fetch('/api/passport', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)
      onSave(result.user); setMessage('Passport updated. You’re all set.')
    } catch (err) { setMessage(err instanceof Error ? err.message : 'Unable to save.') }
    finally { setBusy(false) }
  }
  return <section className="grid gap-8 py-9 md:grid-cols-2">
    <div className="border border-ink bg-[#dce9e0] p-8">
      <div className="flex items-center justify-between"><span className={tiny}>Republic of STAY</span><Icon name="passport" /></div>
      <h2 className="mt-12 font-display text-6xl uppercase">{account.displayName}</h2>
      <p className="mt-4 font-mono text-sm">{account.passportNumber}</p>
      <p className="mt-2 text-sm">{account.country} · Issued {new Date(account.createdAt).toLocaleDateString('en-GB')}</p>
      <p className="mt-7 min-h-16 text-sm">{account.bio || 'A new traveler. An unwritten chapter.'}</p>
      <div className="mt-5 border-t border-ink pt-5"><span className={tiny}>Itinerary access / {stops.length} pages</span><p className="mt-3 text-sm">Your passport is ready. Tour dates unlock in December 2026. No attendance stamps are claimed automatically.</p></div>
    </div>
    <form onSubmit={save} className="space-y-5">
      <h2 className="font-display text-4xl uppercase">Personal details</h2>
      <label className="block text-sm">Passport name<input name="displayName" defaultValue={account.displayName} required minLength={2} maxLength={40} className={field} /></label>
      <label className="block text-sm">Country / territory<input name="country" defaultValue={account.country} required maxLength={60} className={field} /></label>
      <label className="block text-sm">A little about you<textarea name="bio" defaultValue={account.bio} rows={3} maxLength={240} className={field} /></label>
      <p aria-live="polite" className="text-sm">{message}</p>
      <div className="flex flex-wrap gap-3"><button disabled={busy} className={button}>{busy ? 'Saving…' : 'Save passport'}<Icon name="arrow" /></button>
        <button type="button" className="min-h-11 px-4 text-sm underline" onClick={async () => {
          try { const r = await fetch('/api/passport', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'logout' }) }); if (r.ok) onSave(null); else setMessage('Sign out failed. Please try again.') } catch { setMessage('Connection interrupted. Please try again.') }
        }}>Sign out</button></div>
    </form>
  </section>
}

export default function Club({ members }: { members: Member[] }) {
  const [view, setView] = useState<View>('home')
  const [selected, setSelected] = useState<Member | null>(null)
  const [auth, setAuth] = useState<'register' | 'login' | null>(null)
  const [account, setAccount] = useState<Account | null>(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [now, setNow] = useState<number | null>(null)
  const stops: Stop[] = members.flatMap(member => (member.dates ?? []).map(date => ({ ...date, member }))).sort((a, b) => a.page - b.page)
  const next = [...stops].sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).find(s => now === null || Date.parse(s.date) > now)
  const wins = members.reduce((sum, m) => sum + m.wins, 0)
  const cities = new Set(stops.map(s => s.city)).size
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    setNow(Date.now())
    fetch('/api/passport').then(r => r.json()).then(r => setAccount(r.user)).catch(() => {}).finally(() => setSessionLoading(false))
    return () => clearInterval(timer)
  }, [])
  const navigate = (v: View) => { setView(v); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const openPassport = () => account ? navigate('passport') : setAuth('register')
  return <div className="min-h-screen overflow-x-hidden bg-[#f1f3ed] text-ink">
    <div className="border-b border-[#a9bfbc] bg-[#e0e9e4]">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-5 py-2 font-mono text-xs uppercase tracking-wider md:px-10"><span>Independent frequencies. Shared coordinates.</span><span className="hidden sm:block">Est. 2021 / connected worldwide ↗</span></div>
    </div>
    <div className="mx-auto max-w-[1320px] px-5 md:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-ink py-5">
        <button onClick={() => navigate('home')} aria-label="STAY home" className="flex min-h-11 items-center gap-2"><Icon name="star" className="!h-10 !w-10" /><span className="font-display text-5xl font-bold italic leading-none tracking-[-2px]">STAY<span className="text-sea">.</span></span><span className="ml-3 hidden border-l border-[#94aca7] pl-4 text-left font-mono text-xs leading-4 sm:block">THE PROXY<br />PASSPORT CLUB</span></button>
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1 sm:gap-5">
          {(['home', 'members', 'tour', 'passport'] as View[]).map(v => <button key={v} onClick={() => navigate(v)} aria-current={view === v ? 'page' : undefined} className={`min-h-11 border-b px-2 font-mono text-xs uppercase tracking-wider ${view === v ? 'border-ink font-bold' : 'border-transparent hover:border-sea'}`}>{v === 'tour' ? 'Tour directory' : v === 'passport' ? 'My passport' : v}</button>)}
          <button onClick={() => account ? navigate('passport') : setAuth('login')} className="ml-1 flex min-h-11 items-center gap-2 border border-ink px-4 font-mono text-xs uppercase hover:bg-[#d4e4dc]">{sessionLoading ? 'Connecting' : account ? account.displayName : 'Member login'}<Icon name="arrow" className="!h-4 !w-4" /></button>
        </nav>
      </header>
      <main>
      {view === 'home' && <>
        <section className="relative mt-5 grid min-h-[440px] overflow-hidden border border-[#a2bdb8] bg-[#d8e9e6] md:grid-cols-[1.15fr_1fr]">
          <div className="absolute inset-0 bg-[linear-gradient(110deg,#dce9e0_10%,#d5e4e4_50%,#c8e2e7_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(#346e7310_1px,transparent_1px),linear-gradient(90deg,#346e7310_1px,transparent_1px)] bg-[size:45px_45px]" />
          <div className="relative z-10 flex flex-col items-start p-7 sm:p-10 lg:p-12">
            <div className="flex items-center gap-3"><span className="h-2 w-2 rounded-full bg-sea" /><span className={tiny}>Proxy tour 2026 / Registration open</span></div>
            <h1 className="mt-6 font-display text-[72px] font-semibold italic leading-[.85] tracking-[-3px] sm:text-[105px] md:text-[82px] lg:text-[110px] xl:text-[124px]">five souls.<br /><span className="text-sea">one orbit.</span></h1>
            <p className="mt-6 max-w-[310px] text-sm leading-relaxed">Different worlds. The same frequency.<br />Your all-access passport to the STAY universe.</p>
            <button onClick={openPassport} className={`${button} mt-6`}>Get your passport<Icon name="arrow" /></button>
            <span className="mt-4 font-mono text-xs text-[#355d61]">NO BORDERS. JUST CONNECTION.</span>
          </div>
          <div className="relative flex min-h-[380px] items-center justify-center md:min-h-full">
            <div className="absolute h-[340px] w-[340px] rounded-full border border-[#709c9b]" /><div className="absolute h-[400px] w-[400px] rounded-full border border-[#91b5b2]" />
            <span className="absolute right-6 top-6 font-mono text-xs">37°33′ N / 126°58′ E<br /><span className="text-sea">SEOUL → EVERYWHERE</span></span>
            <div className="relative mb-6 h-[306px] w-[225px] -rotate-12 rounded-r-xl border border-[#84a5a2] bg-[linear-gradient(130deg,#f3fcf3_0%,#d8e5d4_30%,#9bbed0_55%,#e1f4de_72%,#b1d0d8_100%)] px-6 py-6 shadow-[18px_24px_30px_#345d6230,inset_4px_0_4px_#ffffff80]">
              <div className="absolute inset-y-0 left-2 border-l border-white/70" /><p className="text-center font-mono text-xs tracking-[.25em]">REPUBLIC OF STAY</p>
              <div className="mt-1 text-center font-display text-6xl font-semibold italic tracking-tight">STAY.</div>
              <Orb className="mx-auto -mt-1 h-40 w-40" />
              <p className="-mt-2 text-center font-mono text-sm tracking-[.25em]">PASSPORT</p><p className="mt-1 text-center font-mono text-xs">여권 / ALL WORLDS ACCESS</p>
            </div>
            <div className="absolute bottom-11 right-3 rotate-6 border border-ink bg-[#edf4e6] px-5 py-3 shadow-md lg:right-5"><span className="font-mono text-xs">VALID FOR EVERY VERSION OF YOU.</span><div className="mt-2 h-4 bg-[repeating-linear-gradient(90deg,#143f43_0px,#143f43_2px,transparent_2px,transparent_5px,#143f43_5px,#143f43_6px,transparent_6px,transparent_9px)]" /></div>
            <span className="absolute bottom-5 left-6 font-mono text-xs">ISSUE 001 — THE DECEMBER CHAPTER</span>
          </div>
        </section>
        <div className="flex items-center justify-between gap-5 overflow-hidden border-x border-b border-[#a2bdb8] bg-[#e5eddf] px-5 py-3 font-mono text-xs uppercase tracking-wider"><span>✳ Five members. {cities} cities. {stops.length} chapters.</span><span className="hidden sm:block">Your world just got a little bigger.</span><Icon name="star" className="!h-4 !w-4" /></div>
        <section className="my-7 grid gap-5 md:grid-cols-2">
          <Countdown stop={next} />
          <div className="flex flex-col justify-between border border-[#a7bdb5] p-6 sm:p-7">
            <div className="flex justify-between"><span className={tiny}>Not a place. A feeling.</span><Icon name="star" /></div>
            <h2 className="my-3 font-display text-4xl font-medium leading-none sm:text-[43px]">Some connections<br />don’t need a map.</h2>
            <div className="flex items-end justify-between gap-5"><p className="max-w-[300px] text-sm leading-relaxed text-[#486266]">A little corner of the internet for five familiar souls. Meet the members, follow the tour, and find your place in the orbit.</p><button aria-label="Meet the members" onClick={() => navigate('members')} className="flex min-h-12 min-w-12 items-center justify-center rounded-full border border-ink hover:bg-[#d4e4dc]"><Icon name="arrow" /></button></div>
          </div>
        </section>
      </>}

      {(view === 'home' || view === 'members') && <section className="pb-8 pt-2">
        <div className="mb-5 flex items-end justify-between gap-3 border-b border-ink pb-4"><div><p className={tiny}>The people behind the frequency</p><h2 className="mt-2 font-display text-5xl font-medium uppercase">Meet your orbit<span className="ml-3 align-top font-mono text-sm">[{String(members.length).padStart(2, '0')}]</span></h2></div><button onClick={() => navigate(view === 'home' ? 'members' : 'tour')} className="flex min-h-11 items-center gap-2 text-sm underline underline-offset-4">{view === 'home' ? 'Member directory' : 'Follow the tour'}<Icon name="arrow" /></button></div>
        {members.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">{members.map((member, i) => <button key={member.id} onClick={() => setSelected(member)} className="group min-w-0 border border-[#a7bdb5] bg-[#f8faf5] text-left transition hover:-translate-y-1 hover:border-sea">
          <div className={`flex min-h-8 items-center justify-between px-3 ${colors[member.color]}`}><span className="font-mono text-xs">MEMBER / 0{i + 1}</span><Icon name="star" className="!h-3 !w-3" /></div>
          <Portrait member={member} /><div className="p-3 lg:p-4"><p className="font-mono text-xs text-[#486266]">{member.group}</p><h3 className="mt-1 font-display text-[28px] font-semibold leading-none">{member.name}</h3><p className="mt-2 text-xs text-[#486266]">{member.korean}</p><div className="mt-4 flex items-center justify-between border-t border-[#c2cec4] pt-3 text-xs"><span>{member.wins} PROXY WINS</span><Icon name="arrow" className="!h-4 !w-4" /></div></div>
        </button>)}</div> : <p className="border border-[#a7bdb5] p-8 text-sm">The member directory is getting ready for departure. Check back soon.</p>}
        <div className="mt-5 flex flex-wrap justify-between gap-3 font-mono text-xs text-[#486266]"><span>{wins} COLLECTIVE WINS / COUNTLESS SHARED MOMENTS</span><span>FIVE INDIVIDUALS. ONE UNIVERSE.</span></div>
      </section>}

      {view === 'tour' && <section className="py-9">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-5"><div><p className={tiny}>December 01—27 / 2026</p><h1 className="mt-2 font-display text-6xl uppercase">The tour directory</h1><p className="mt-3 text-sm text-[#486266]">Every stop, every timezone. All times are local to the destination.</p></div>
          <label className="text-sm">Filter by member<select className={field} value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All members / {stops.length} pages</option>{members.map(m => <option key={m.id} value={String(m.id)}>{m.name}</option>)}</select></label></div>
        <div className="mb-7 max-w-xl"><Countdown stop={next} /></div>
        <div className="space-y-3">{stops.filter(s => filter === 'all' || String(s.member.id) === filter).map(stop => <article key={stop.page} className="grid gap-4 border border-[#afc0b6] bg-[#f8faf5] p-5 sm:grid-cols-[60px_130px_1fr_auto] sm:items-center">
          <div className="font-display text-4xl text-sea"><span className="block font-mono text-xs">PAGE</span>{String(stop.page).padStart(2, '0')}</div>
          <div><p className="font-display text-3xl uppercase">Dec {new Date(stop.date).getUTCDate()}</p><p className="mt-1 font-mono text-xs">12:00 PM {stop.zone}</p></div>
          <div><h2 className="text-base font-semibold">{stop.city}, {stop.country}</h2><p className="mt-1 text-sm text-[#486266]">{stop.venue}</p><p className="mt-1 text-sm text-[#486266]">{stop.event}</p></div>
          <button onClick={() => setSelected(stop.member)} className={`min-h-11 border border-[#a7bdb5] px-3 text-sm ${colors[stop.member.color]}`}>{stop.member.name} ↗</button>
        </article>)}</div>
        <p className="mt-5 text-xs text-[#486266]">Fan-provided proxy itinerary. Dates are interpreted as December 2026; not official ticketing information.</p>
      </section>}

      {view === 'passport' && <section className="py-9"><p className={tiny}>Citizen services / Your personal space</p><h1 className="mt-2 font-display text-6xl uppercase">My passport</h1>
        {account ? <PassportProfile account={account} onSave={setAccount} stops={stops} /> : <div className="my-8 grid gap-8 border border-[#a7bdb5] bg-[#e0eae2] p-8 md:grid-cols-2"><Orb className="mx-auto h-64 w-64" /><div className="flex flex-col items-start justify-center"><h2 className="font-display text-5xl">A place in the orbit.<br />A passport of your own.</h2><p className="my-5 max-w-sm text-sm leading-relaxed">Register to create your private traveler profile and keep your passport with you, wherever you log in.</p><button className={button} onClick={() => setAuth('register')}>Create your passport<Icon name="arrow" /></button><button className="mt-3 min-h-11 text-sm underline" onClick={() => setAuth('login')}>Already registered? Sign in</button></div></div>}
      </section>}

      <section className="mb-8 mt-3 flex flex-wrap items-center justify-between gap-6 border-y border-ink bg-[#e0e9de] px-6 py-6"><div className="flex items-center gap-5"><Icon name="globe" className="!h-10 !w-10" /><div><p className="font-display text-3xl font-medium">Your next chapter is waiting.</p><p className="mt-1 text-sm text-[#486266]">Same frequency. Wherever you are.</p></div></div><button onClick={openPassport} className="flex min-h-11 items-center gap-4 border-b border-ink text-sm font-semibold">{account ? 'Open my passport' : 'Become a citizen'}<Icon name="arrow" /></button></section>
      </main>
      <footer className="flex flex-wrap justify-between gap-6 pb-7 text-xs text-[#486266]"><div className="flex items-start gap-3"><span className="font-display text-3xl font-bold italic text-ink">STAY.</span><div><p>An independent fan-made universe.<br />Not affiliated with the artists or their agencies.</p><a href="/PHOTO-CREDITS.txt" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Photo credits & licenses ↗</a></div></div><p className="font-mono text-right leading-relaxed">© 2026 STAY PASSPORT CLUB<br />DESIGNED FOR CONNECTION, NOT PERFECTION.</p></footer>
    </div>
    {auth && <Dialog title={auth === 'register' ? 'Passport application / 001' : 'Member access / 001'} onClose={() => setAuth(null)}><AccountForm mode={auth} setMode={setAuth} onSuccess={a => { setAccount(a); setAuth(null); navigate('passport') }} /></Dialog>}
    {selected && <Dialog title="Member dossier / STAY archives" onClose={() => setSelected(null)}>
      <div className="grid sm:grid-cols-[220px_1fr]"><Portrait member={selected} large /><div className={`p-6 ${colors[selected.color]}`}><p className={tiny}>{selected.group} / GEN {selected.generation}</p><h2 className="mt-4 font-display text-5xl font-semibold">{selected.name}</h2><p className="mt-2 text-base">{selected.korean}</p><p className="mt-5 text-sm">{selected.positions}</p><p className="mt-4 font-display text-4xl">{selected.wins}<span className="ml-2 font-mono text-xs">PROXY WINS</span></p><p className="mt-3 text-xs uppercase">Signature / {selected.color === 'gold' ? 'Yellow / Gold' : selected.color === 'teal' ? 'Green / Teal' : selected.color === 'silver' ? 'Silver / Grey' : selected.color}</p></div></div>
      <div className="space-y-5 p-6"><p className="text-sm leading-7">{selected.bio}</p><dl className="grid gap-4 border-y border-[#a7bdb5] py-5 text-sm sm:grid-cols-2">{[['Born', `${selected.birthDate} / ${selected.birthplace}`], ['Group / Company', `${selected.group} / ${selected.company}`], ['Debut', selected.debut], ['First proxy win', selected.firstWin]].map(([label, value]) => <div key={label}><dt className={`${tiny} mb-2 text-[#486266]`}>{label}</dt><dd>{value}</dd></div>)}</dl>
        <h3 className="font-display text-3xl uppercase">Passport coordinates</h3>
        {(selected.dates ?? []).map(date => <div key={date.page} className="border-l-2 border-sea pl-4"><p className="text-sm font-semibold">Page {date.page} / Dec {new Date(date.date).getUTCDate()} · 12:00 PM {date.zone}</p><p className="mt-1 text-sm">{date.city}, {date.country} — {date.venue}</p><p className="mt-1 text-sm text-[#486266]">{date.event}</p></div>)}
        <p className="text-xs text-[#486266]">{selected.photoCredit || 'Artist dossier supplied by the club.'} · Fan-provided profile and itinerary.</p>
      </div>
    </Dialog>}
  </div>
}
