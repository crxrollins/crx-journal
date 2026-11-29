import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, BarChart, Bar, Cell, PieChart, Pie,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { TrendingUp, Target, Trophy, Activity } from 'lucide-react'
import Orb3D from '../components/Orb3D'
import { useAuth } from '../lib/AuthContext'
import { equity, monthly, markets, recentTrades, heat } from '../lib/demoData'

function CountUp({ to, prefix = '', suffix = '', decimals = 0 }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    let raf
    const start = performance.now()
    const dur = 1400
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setV(to * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return (
    <span>
      {prefix}
      {v.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  )
}

function Stat({ icon: Icon, label, children, tone, delay }) {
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

const tip = {
  contentStyle: {
    background: '#0b1020',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12,
    color: '#e6edf7',
  },
}

export default function Dashboard() {
  const { user } = useAuth()
  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'ট্রেডার'

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass relative overflow-hidden"
      >
        <div className="grid items-center md:grid-cols-2">
          <div className="p-8">
            <p className="text-sm text-cyan-300">স্বাগতম ফিরে</p>
            <h1 className="mt-1 text-3xl font-bold md:text-4xl">
              {name}, <span className="text-gradient">আজকের বাজার জয় করুন</span>
            </h1>
            <p className="mt-3 text-slate-400">
              প্রতিটা ট্রেড লিখুন, ভুল থেকে শিখুন, ধারাবাহিক হন। নিচের সংখ্যাগুলো এখন ডেমো, আসল ট্রেড যোগ করলে এগুলো আপনার নিজের হিসাবে বদলে যাবে।
            </p>
            <div className="mt-6 flex flex-wrap gap-6">
              <div>
                <div className="text-xs text-slate-500">পোর্টফোলিও (ডেমো)</div>
                <div className="text-3xl font-bold text-gradient">
                  <CountUp to={2760} prefix="$" />
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">এই মাসে</div>
                <div className="text-3xl font-bold profit">
                  +<CountUp to={11.2} suffix="%" decimals={1} />
                </div>
              </div>
            </div>
          </div>
          <div className="h-64 md:h-80">
            <Orb3D />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={TrendingUp} label="নেট পিএনএল" tone="profit" delay={0.05}>
          +<CountUp to={1760} prefix="$" />
        </Stat>
        <Stat icon={Target} label="উইন রেট" tone="text-cyan-300" delay={0.1}>
          <CountUp to={64.3} suffix="%" decimals={1} />
        </Stat>
        <Stat icon={Trophy} label="মোট ট্রেড" tone="text-amber-300" delay={0.15}>
          <CountUp to={142} />
        </Stat>
        <Stat icon={Activity} label="সর্বোচ্চ লাভ" tone="profit" delay={0.2}>
          +<CountUp to={486} prefix="$" />
        </Stat>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="ইকুইটি কার্ভ" className="lg:col-span-2" delay={0.1}>
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={equity}>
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
          </div>
        </Card>

        <Card title="মার্কেট অনুযায়ী ভাগ" delay={0.15}>
          <div className="h-44">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={markets} dataKey="value" innerRadius={48} outerRadius={72} paddingAngle={3}>
                  {markets.map((m) => (
                    <Cell key={m.name} fill={m.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip {...tip} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5 text-sm">
            {markets.map((m) => (
              <div key={m.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-300">
                  <i className="h-2.5 w-2.5 rounded-full" style={{ background: m.color }} />
                  {m.name}
                </span>
                <span className="text-slate-400">{m.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="মাসিক পারফরম্যান্স (ডলার)" delay={0.2}>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={monthly}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="m" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                <Tooltip {...tip} />
                <Bar dataKey="pnl" radius={[6, 6, 0, 0]}>
                  {monthly.map((m, i) => (
                    <Cell key={i} fill={m.pnl >= 0 ? '#16e08a' : '#ff4d6d'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="ক্যালেন্ডার হিটম্যাপ" delay={0.25}>
          <div className="grid grid-cols-7 gap-1.5">
            {heat.map((v, i) => {
              const a = Math.min(Math.abs(v) / 140, 1)
              const bg = v >= 0 ? `rgba(22,224,138,${0.15 + a * 0.75})` : `rgba(255,77,109,${0.15 + a * 0.75})`
              return (
                <div
                  key={i}
                  title={`${v >= 0 ? '+' : ''}${v}$`}
                  className="aspect-square rounded-md transition hover:scale-110"
                  style={{ background: bg }}
                />
              )
            })}
          </div>
          <p className="mt-3 text-xs text-slate-500">সবুজ মানে লাভের দিন, লাল মানে লসের দিন</p>
        </Card>

        <Card title="সাম্প্রতিক ট্রেড" delay={0.3}>
          <div className="space-y-2">
            {recentTrades.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2.5"
              >
                <div>
                  <div className="text-sm font-semibold">{t.symbol}</div>
                  <div className="text-xs text-slate-500">
                    {t.market} · {t.side}
                  </div>
                </div>
                <div className={`text-sm font-bold ${t.pnl >= 0 ? 'profit' : 'loss'}`}>
                  {t.pnl >= 0 ? '+' : ''}
                  {t.pnl.toFixed(1)}$
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
