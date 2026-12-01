import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Bitcoin, CandlestickChart, Landmark, Gem, Timer } from 'lucide-react'
import Orb3D from '../components/Orb3D'
import { useTrades } from '../lib/useTrades'
import { MARKETS, signed } from '../lib/format'

const ICONS = {
  crypto: Bitcoin,
  forex: CandlestickChart,
  stock: Landmark,
  commodity: Gem,
  binary: Timer,
}

function TiltCard({ m, stats, loading, index }) {
  const ref = useRef(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 180, damping: 18 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 180, damping: 18 })
  const gx = useTransform(mx, [-0.5, 0.5], ['0%', '100%'])
  const gy = useTransform(my, [-0.5, 0.5], ['0%', '100%'])
  const glow = useTransform([gx, gy], ([x, y]) => `radial-gradient(260px circle at ${x} ${y}, ${m.color}40, transparent 60%)`)
  const Icon = ICONS[m.key]

  function move(e) {
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  function leave() {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, rotateX: -25 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: 0.15 + index * 0.1, type: 'spring', stiffness: 90, damping: 14 }}
      style={{ perspective: 1000 }}
    >
      <motion.div
        ref={ref}
        onMouseMove={move}
        onMouseLeave={leave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
      >
        <Link
          to={`/journal/${m.key}`}
          className="glass group relative block overflow-hidden p-6"
          style={{ boxShadow: `inset 0 0 0 1px ${m.color}40, 0 20px 50px -20px ${m.color}55` }}
        >
          <motion.div className="pointer-events-none absolute inset-0" style={{ background: glow }} />
          <div
            className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full blur-3xl"
            style={{ background: m.color + '30' }}
          />

          <div className="relative" style={{ transform: 'translateZ(40px)' }}>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold" style={{ color: m.color }}>
                {m.label}
              </div>
              <div
                className="flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{ background: m.color + '22', boxShadow: `0 0 24px ${m.color}44` }}
              >
                <Icon size={24} style={{ color: m.color }} />
              </div>
            </div>
            <p className="mt-1 text-sm text-slate-400">{m.desc}</p>

            <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
              <div>
                <div className="text-xs text-slate-500">মোট ট্রেড</div>
                <div className="mt-0.5 text-lg font-bold">{loading ? '-' : stats.count}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">নেট পিএনএল</div>
                <div className={`mt-0.5 text-lg font-bold ${stats.net >= 0 ? 'profit' : 'loss'}`}>
                  {loading ? '-' : signed(stats.net)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">অনগোয়িং</div>
                <div className="mt-0.5 text-lg font-bold text-amber-300">
                  {m.key === 'binary' || loading ? '-' : stats.open}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-sm font-semibold" style={{ color: m.color }}>
              ভেতরে ঢুকুন <ArrowRight size={16} className="transition group-hover:translate-x-1.5" />
            </div>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  )
}

export default function JournalHome() {
  const { trades, loading } = useTrades()

  const statsOf = (key) => {
    const list = trades.filter((t) => t.market === key)
    const closed = list.filter((t) => t.status !== 'open')
    return {
      count: list.length,
      open: list.filter((t) => t.status === 'open').length,
      net: closed.reduce((s, t) => s + Number(t.pnl_usd || 0), 0),
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass relative overflow-hidden"
      >
        <div className="grid items-center md:grid-cols-5">
          <div className="p-8 md:col-span-3">
            <p className="text-sm text-cyan-300">CRX ট্রেড জার্নাল</p>
            <h1 className="mt-1 text-3xl font-bold md:text-4xl">
              <span className="text-gradient">মার্কেট বেছে নিন</span>, জার্নালে ঢুকুন
            </h1>
            <p className="mt-3 max-w-xl text-slate-400">
              প্রতিটা মার্কেটের নিজস্ব ড্যাশবোর্ড, নিজস্ব হিসাব। কার্ডে চাপুন, ভেতরে আপনার উইন রেট, লাভ-লস আর সব ট্রেড আলাদাভাবে পাবেন।
            </p>
          </div>
          <div className="h-52 md:col-span-2 md:h-60">
            <Orb3D />
          </div>
        </div>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {MARKETS.map((m, i) => (
          <TiltCard key={m.key} m={m} stats={statsOf(m.key)} loading={loading} index={i} />
        ))}
      </div>
    </div>
  )
}
