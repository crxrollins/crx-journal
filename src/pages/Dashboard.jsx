import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, BarChart, Bar, Cell, PieChart, Pie,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { TrendingUp, Target, Trophy, Activity } from 'lucide-react'
import Orb3D from '../components/Orb3D'
import { useAuth } from '../lib/AuthContext'
import { useTrades } from '../lib/useTrades'
import { MARKETS, usd, signed } from '../lib/format'

function CountUp({ to, prefix = '', suffix = '', decimals = 0 }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf
    const start = performance.now()
    const dur = 1200
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1)
      setV(to * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return (
    <span>
      {prefix}
      {v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  )
}

function Stat({ icon: Icon, label, tone, delay, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="glass glass-hover p-5"
    >
      <div className="flex items-center justify-between text-slate-400">
        <span className="text-sm">{label}</span>
        <Icon size={18} className={tone} />
      </div>
      <div className={`mt-3 text-3xl font-bold ${tone}`}>{children}</div>
    </motion.div>
  )
}

function Card({ title, children, className = '', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className={`glass p-5 ${className}`}
    >
      <h3 className="mb-4 text-sm font-semibold tracking-wide text-slate-300">{title}</h3>
      {children}
    </motion.div>
  )
}

const Empty = ({ text }) => (
  <div className="flex h-full min-h-[8rem] items-center justify-center text-center text-sm text-slate-500">
    {text}
  </div>
)

const tip = {
  contentStyle: {
    background: '#0b1020',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12,
    color: '#e6edf7',
  },
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function Dashboard() {
  const { user } = useAuth()
  const { trades, loading } = useTrades()
  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'ট্রেডার'

  const d = useMemo(() => {
    const pnl = (t) => Number(t.pnl_usd) || 0
    const net = trades.reduce((s, t) => s + pnl(t), 0)
    const wins = trades.filter((t) => pnl(t) > 0)
    const winRate = trades.length ? (wins.length / trades.length) * 100 : 0
    const best = trades.length ? Math.max(0, ...trades.map(pnl)) : 0

    const asc = [...trades].sort((a, b) => new Date(a.traded_at) - new Date(b.traded_at))
    let run = 0
    const equity = asc.map((t) => {
      run += pnl(t)
      return { d: new Date(t.traded_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), v: Math.round(run * 100) / 100 }
    })

    const byMonth = {}
    asc.forEach((t) => {
      const dt = new Date(t.traded_at)
      const key = dt.getFullYear() + '-' + String(dt.getMonth()).padStart(2, '0')
      byMonth[key] = byMonth[key] || { m: MONTHS[dt.getMonth()], pnl: 0 }
      byMonth[key].pnl += pnl(t)
    })
    const monthly = Object.keys(byMonth).sort().slice(-8).map((k) => byMonth[k])

    const split = MARKETS.map((m) => ({
      name: m.label,
      color: m.color,
      value: trades.filter((t) => t.market === m.key).length,
    })).filter((m) => m.value > 0)

    const days = {}
    trades.forEach((t) => {
      const k = new Date(t.traded_at).toISOString().slice(0, 10)
      days[k] = (days[k] || 0) + pnl(t)
    })
    const heat = Array.from({ length: 35 }, (_, i) => {
      const dt = new Date()
      dt.setDate(dt.getDate() - (34 - i))
      return days[dt.toISOString().slice(0, 10)] || 0
    })
    const maxAbs = Math.max(1, ...heat.map((v) => Math.abs(v)))

    return { net, winRate, best, equity, monthly, split, heat, maxAbs, recent: trades.slice(0, 5) }
  }, [trades])

  const none = !loading && trades.length === 0

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass relative overflow-hidden">
        <div className="grid items-center md:grid-cols-2">
          <div className="p-8">
            <p className="text-sm text-cyan-300">স্বাগতম ফিরে</p>
            <h1 className="mt-1 text-3xl font-bold md:text-4xl">
              {name}, <span className="text-gradient">আজকের বাজার জয় করুন</span>
            </h1>
            <p className="mt-3 text-slate-400">
              {none
                ? 'এখনো কোনো ট্রেড যোগ করা হয়নি। ট্রেড জার্নালে গিয়ে প্রথম ট্রেডটা লিখুন, তাহলে এই ড্যাশবোর্ড আপনার নিজের হিসাবে ভরে যাবে।'
                : 'প্রতিটা ট্রেড লিখুন, ভুল থেকে শিখুন, ধারাবাহিক হন।'}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <div>
                <div className="text-xs text-slate-500">নেট পিএনএল</div>
                <div className={`text-3xl font-bold ${d.net >= 0 ? 'profit' : 'loss'}`}>{signed(d.net)}</div>
              </div>
              <Link to="/journal" className="glow-btn rounded-xl px-5 py-2.5 text-sm font-semibold text-white">
                ট্রেড জার্নাল খুলুন
              </Link>
            </div>
          </div>
          <div className="h-64 md:h-80">
            <Orb3D />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={TrendingUp} label="নেট পিএনএল" tone={d.net >= 0 ? 'profit' : 'loss'} delay={0.05}>
          {d.net < 0 ? '-' : d.net > 0 ? '+' : ''}<CountUp to={Math.abs(d.net)} prefix="$" decimals={2} />
        </Stat>
        <Stat icon={Target} label="উইন রেট" tone="text-cyan-300" delay={0.1}>
          <CountUp to={d.winRate} suffix="%" decimals={1} />
        </Stat>
        <Stat icon={Trophy} label="মোট ট্রেড" tone="text-amber-300" delay={0.15}>
          <CountUp to={trades.length} />
        </Stat>
        <Stat icon={Activity} label="সর্বোচ্চ লাভ" tone="profit" delay={0.2}>
          +<CountUp to={d.best} prefix="$" decimals={2} />
        </Stat>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="ইকুইটি কার্ভ (মোট লাভ-লসের ধারা)" className="lg:col-span-2" delay={0.1}>
          <div className="h-72">
            {d.equity.length === 0 ? (
              <Empty text="ট্রেড যোগ করলে এখানে আপনার ইকুইটি কার্ভ আঁকা হবে" />
            ) : (
              <ResponsiveContainer>
                <AreaChart data={d.equity}>
                  <defs>
                    <linearGradient id="eq" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="d" stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                  <Tooltip {...tip} />
                  <Area type="monotone" dataKey="v" stroke="#22d3ee" strokeWidth={2.5} fill="url(#eq)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card title="মার্কেট অনুযায়ী ট্রেড সংখ্যা" delay={0.15}>
          {d.split.length === 0 ? (
            <Empty text="এখনো কোনো ট্রেড নেই" />
          ) : (
            <>
              <div className="h-44">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie data={d.split} dataKey="value" innerRadius={48} outerRadius={72} paddingAngle={3}>
                      {d.split.map((m) => (
                        <Cell key={m.name} fill={m.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip {...tip} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5 text-sm">
                {d.split.map((m) => (
                  <div key={m.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-slate-300">
                      <i className="h-2.5 w-2.5 rounded-full" style={{ background: m.color }} />
                      {m.name}
                    </span>
                    <span className="text-slate-400">{m.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="মাসিক পারফরম্যান্স (ডলার)" delay={0.2}>
          <div className="h-56">
            {d.monthly.length === 0 ? (
              <Empty text="মাস অনুযায়ী লাভ-লস এখানে দেখা যাবে" />
            ) : (
              <ResponsiveContainer>
                <BarChart data={d.monthly}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="m" stroke="#64748b" tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                  <Tooltip {...tip} />
                  <Bar dataKey="pnl" radius={[6, 6, 0, 0]}>
                    {d.monthly.map((m, i) => (
                      <Cell key={i} fill={m.pnl >= 0 ? '#16e08a' : '#ff4d6d'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card title="ক্যালেন্ডার হিটম্যাপ (শেষ ৩৫ দিন)" delay={0.25}>
          <div className="grid grid-cols-7 gap-1.5">
            {d.heat.map((v, i) => {
              const a = Math.min(Math.abs(v) / d.maxAbs, 1)
              const bg =
                v === 0
                  ? 'rgba(255,255,255,0.05)'
                  : v > 0
                  ? `rgba(22,224,138,${0.2 + a * 0.7})`
                  : `rgba(255,77,109,${0.2 + a * 0.7})`
              return (
                <div
                  key={i}
                  title={signed(v)}
                  className="aspect-square rounded-md transition hover:scale-110"
                  style={{ background: bg }}
                />
              )
            })}
          </div>
          <p className="mt-3 text-xs text-slate-500">সবুজ লাভের দিন, লাল লসের দিন, ধূসর মানে ট্রেড নেই</p>
        </Card>

        <Card title="সাম্প্রতিক ট্রেড" delay={0.3}>
          {d.recent.length === 0 ? (
            <Empty text="এখনো কোনো ট্রেড নেই" />
          ) : (
            <div className="space-y-2">
              {d.recent.map((t) => {
                const p = Number(t.pnl_usd)
                const m = MARKETS.find((x) => x.key === t.market)
                return (
                  <div key={t.id} className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2.5">
                    <div>
                      <div className="text-sm font-semibold">{t.symbol}</div>
                      <div className="text-xs text-slate-500">
                        {m?.label} · {t.side === 'buy' ? 'কেনা' : 'বেচা'} · {usd(t.amount_usd)}
                      </div>
                    </div>
                    <div className={`text-sm font-bold ${p >= 0 ? 'profit' : 'loss'}`}>{signed(p)}</div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
