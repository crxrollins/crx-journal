import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, BookOpen, Newspaper, LineChart, Link2, LogOut, Menu, X,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'
import { tickers } from '../lib/demoData'

const links = [
  { to: '/', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
  { to: '/journal', label: 'ট্রেড জার্নাল', icon: BookOpen },
  { to: '/news', label: 'নিউজ ক্যালেন্ডার', icon: Newspaper },
  { to: '/charts', label: 'চার্ট', icon: LineChart },
  { to: '/exchanges', label: 'এক্সচেঞ্জ হাব', icon: Link2 },
]

function Ticker() {
  const items = [...tickers, ...tickers]
  return (
    <div className="overflow-hidden border-b border-white/5 bg-black/30 py-2 text-xs">
      <div className="ticker-track">
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-2 whitespace-nowrap">
            <b className="text-slate-200">{t.s}</b>
            <span className="text-slate-400">{t.p}</span>
            <span className={t.c >= 0 ? 'profit' : 'loss'}>
              {t.c >= 0 ? '▲' : '▼'} {Math.abs(t.c)}%
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Layout({ children }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  const nav = (
    <nav className="mt-8 space-y-1">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
              isActive
                ? 'bg-gradient-to-r from-cyan-400/20 to-violet-500/10 text-cyan-200 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.25)]'
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen">
      <Ticker />
      <div className="flex">
        <aside className="glass sticky top-0 m-3 hidden h-[calc(100vh-1.5rem)] w-64 shrink-0 flex-col p-5 md:flex">
          <div className="text-2xl font-bold tracking-tight">
            <span className="text-gradient">CRX</span> Journal
          </div>
          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
            <span className="pulse-dot" /> বাজার লাইভ
          </div>
          {nav}
          <div className="mt-auto border-t border-white/10 pt-4">
            <div className="truncate text-xs text-slate-500">{user?.email}</div>
            <button
              onClick={() => supabase.auth.signOut()}
              className="mt-3 flex w-full items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              <LogOut size={16} /> লগআউট
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between p-4 md:hidden">
            <div className="text-xl font-bold">
              <span className="text-gradient">CRX</span> Journal
            </div>
            <button onClick={() => setOpen(true)} className="glass p-2">
              <Menu size={22} />
            </button>
          </div>

          {open && (
            <div className="fixed inset-0 z-50 bg-black/70 md:hidden" onClick={() => setOpen(false)}>
              <div
                className="glass h-full w-72 p-5"
                style={{ borderRadius: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold">
                    <span className="text-gradient">CRX</span> Journal
                  </span>
                  <button onClick={() => setOpen(false)}>
                    <X size={22} />
                  </button>
                </div>
                {nav}
                <button
                  onClick={() => supabase.auth.signOut()}
                  className="mt-6 flex w-full items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm"
                >
                  <LogOut size={16} /> লগআউট
                </button>
              </div>
            </div>
          )}

          <main className="p-4 md:p-6">{children}</main>
        </div>
      </div>
    </div>
  )
}
