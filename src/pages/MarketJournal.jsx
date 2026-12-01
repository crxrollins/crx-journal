import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link, useParams, Navigate } from 'react-router-dom'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import {
  ArrowLeft, Plus, Pencil, Trash2, X, CheckCircle2, Maximize2, Minimize2, Search, ExternalLink,
} from 'lucide-react'
import TVWidget from '../components/TVWidget'
import { useTrades } from '../lib/useTrades'
import { marketOf, usd, signed } from '../lib/format'

const input =
  'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400'

const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v))
const nowLocal = () => new Date().toISOString().slice(0, 16)

const DEFAULT_SYMBOL = {
  crypto: 'BINANCE:BTCUSDT',
  forex: 'FX:EURUSD',
  stock: 'NASDAQ:AAPL',
  commodity: 'OANDA:XAUUSD',
  binary: 'FX:EURUSD',
}

function Field({ label, children, wide }) {
  return (
    <label className={`block text-xs text-slate-400 ${wide ? 'sm:col-span-2' : ''}`}>
      {label}
      <div className="mt-1">{children}</div>
    </label>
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

export default function MarketJournal() {
  const { market } = useParams()
  const m = marketOf(market)
  const { trades, loading, error, addTrade, updateTrade, removeTrade } = useTrades()

  const [tab, setTab] = useState(m ? m.types[0].key : 'normal')
  const [form, setForm] = useState(null)
  const [editId, setEditId] = useState(null)
  const [closeId, setCloseId] = useState(null)
  const [closePrice, setClosePrice] = useState('')
  const [closePnl, setClosePnl] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const [symbol, setSymbol] = useState(DEFAULT_SYMBOL[market] || 'BINANCE:BTCUSDT')
  const [symText, setSymText] = useState('')
  const [full, setFull] = useState(false)
  const chartBox = useRef(null)

  useEffect(() => {
    setSymbol(DEFAULT_SYMBOL[market] || 'BINANCE:BTCUSDT')
    if (m) setTab(m.types[0].key)
  }, [market])

  useEffect(() => {
    const onChange = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  function toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (chartBox.current?.requestFullscreen) chartBox.current.requestFullscreen()
  }

  function goSymbol(e) {
    e.preventDefault()
    const v = symText.trim().toUpperCase()
    if (v) setSymbol(v)
  }

  const isCrypto = market === 'crypto'
  const isBinary = market === 'binary'
  const isSpot = isCrypto && tab === 'spot'
  const hasLeverage = !isSpot && !isBinary && (isCrypto || market === 'forex' || tab === 'leverage')

  const all = useMemo(() => trades.filter((t) => t.market === market), [trades, market])
  const list = useMemo(
    () => (m && m.types.length > 1 ? all.filter((t) => t.trade_type === tab) : all),
    [all, tab, m]
  )

  const closed = list.filter((t) => t.status !== 'open')
  const open = list.filter((t) => t.status === 'open')
  const pnlOf = (t) => Number(t.pnl_usd) || 0

  const stats = useMemo(() => {
    const wins = closed.filter((t) => pnlOf(t) > 0)
    const losses = closed.filter((t) => pnlOf(t) < 0)
    const sum = (a) => a.reduce((s, t) => s + pnlOf(t), 0)
    return {
      net: sum(closed),
      winRate: closed.length ? (wins.length / closed.length) * 100 : 0,
      avgWin: wins.length ? sum(wins) / wins.length : 0,
      avgLoss: losses.length ? sum(losses) / losses.length : 0,
      best: closed.length ? Math.max(0, ...closed.map(pnlOf)) : 0,
      worst: closed.length ? Math.min(0, ...closed.map(pnlOf)) : 0,
    }
  }, [closed])

  const equity = useMemo(() => {
    let run = 0
    return [...closed]
      .sort((a, b) => new Date(a.traded_at) - new Date(b.traded_at))
      .map((t) => {
        run += pnlOf(t)
        return {
          d: new Date(t.traded_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          v: Math.round(run * 100) / 100,
        }
      })
  }, [closed])

  const holdings = useMemo(() => {
    if (!isSpot) return []
    const map = {}
    open.forEach((t) => {
      const k = t.symbol
      map[k] = map[k] || { symbol: k, qty: 0, cost: 0 }
      map[k].qty += Number(t.quantity) || 0
      map[k].cost += Number(t.amount_usd) || 0
    })
    return Object.values(map).map((h) => ({ ...h, avg: h.qty ? h.cost / h.qty : 0 }))
  }, [open, isSpot])

  if (!m) return <Navigate to="/journal" replace />

  const emptyForm = () => ({
    exchange: m.platforms[0],
    symbol: '',
    side: 'buy',
    direction: 'long',
    status: isBinary ? 'closed' : isSpot ? 'open' : 'closed',
    entry_price: '',
    exit_price: '',
    quantity: '',
    amount_usd: '',
    leverage: '',
    stop_loss: '',
    take_profit: '',
    liquidation_price: '',
    fee_usd: '',
    pnl_usd: '',
    reason: '',
    notes: '',
    traded_at: nowLocal(),
  })

  function openNew() {
    setEditId(null)
    setForm(emptyForm())
    setMsg('')
  }

  function openEdit(t) {
    setEditId(t.id)
    setForm({
      exchange: t.exchange || m.platforms[0],
      symbol: t.symbol || '',
      side: t.side || 'buy',
      direction: t.direction || 'long',
      status: t.status || 'closed',
      entry_price: t.entry_price ?? '',
      exit_price: t.exit_price ?? '',
      quantity: t.quantity ?? '',
      amount_usd: t.amount_usd ?? '',
      leverage: t.leverage ?? '',
      stop_loss: t.stop_loss ?? '',
      take_profit: t.take_profit ?? '',
      liquidation_price: t.liquidation_price ?? '',
      fee_usd: t.fee_usd ?? '',
      pnl_usd: t.pnl_usd ?? '',
      reason: t.reason || '',
      notes: t.notes || '',
      traded_at: new Date(t.traded_at).toISOString().slice(0, 16),
    })
    setMsg('')
  }

  async function save(e) {
    e.preventDefault()
    if (!form.symbol.trim() || form.amount_usd === '') {
      setMsg('সিম্বল আর ট্রেডের ডলার পরিমাণ অবশ্যই দিতে হবে')
      return
    }
    setBusy(true)
    const payload = {
      market,
      trade_type: m.types.length > 1 ? tab : m.types[0].key,
      status: isBinary ? 'closed' : form.status,
      exchange: form.exchange || null,
      symbol: form.symbol.trim().toUpperCase(),
      side: isBinary || hasLeverage ? (form.direction === 'short' ? 'sell' : 'buy') : form.side,
      direction: hasLeverage ? form.direction : null,
      entry_price: num(form.entry_price),
      exit_price: num(form.exit_price),
      quantity: num(form.quantity),
      amount_usd: Number(form.amount_usd),
      leverage: hasLeverage ? num(form.leverage) : null,
      stop_loss: num(form.stop_loss),
      take_profit: num(form.take_profit),
      liquidation_price: hasLeverage ? num(form.liquidation_price) : null,
      fee_usd: num(form.fee_usd) ?? 0,
      pnl_usd: form.status === 'open' && !isBinary ? 0 : Number(form.pnl_usd || 0),
      reason: form.reason.trim() || null,
      notes: form.notes.trim() || null,
      traded_at: new Date(form.traded_at).toISOString(),
    }
    const err = editId ? await updateTrade(editId, payload) : await addTrade(payload)
    setBusy(false)
    if (err) setMsg(err)
    else setForm(null)
  }

  async function doClose(e) {
    e.preventDefault()
    const err = await updateTrade(closeId, {
      status: 'closed',
      exit_price: num(closePrice),
      pnl_usd: Number(closePnl || 0),
    })
    if (err) setMsg(err)
    else {
      setCloseId(null)
      setClosePrice('')
      setClosePnl('')
    }
  }

  async function del(id) {
    if (!window.confirm('এই ট্রেডটা মুছে ফেলবেন?')) return
    const err = await removeTrade(id)
    if (err) setMsg(err)
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const Row = ({ t, isOpen }) => {
    const p = pnlOf(t)
    const pct = Number(t.amount_usd) ? (p / Number(t.amount_usd)) * 100 : 0
    return (
      <tr className="border-t border-white/5 hover:bg-white/[0.02]">
        <td className="whitespace-nowrap p-3 text-slate-400">
          {new Date(t.traded_at).toLocaleDateString('en-GB')}
        </td>
        <td className="p-3 font-semibold">{t.symbol}</td>
        <td className="p-3 text-slate-400">{t.exchange || '-'}</td>
        <td className="p-3">
          {t.direction ? (
            <span className={t.direction === 'long' ? 'profit' : 'loss'}>
              {t.direction === 'long' ? 'লং' : 'শর্ট'}
              {t.leverage ? ` ${t.leverage}x` : ''}
            </span>
          ) : (
            <span className={t.side === 'buy' ? 'profit' : 'loss'}>{t.side === 'buy' ? 'কেনা' : 'বেচা'}</span>
          )}
        </td>
        <td className="p-3 text-right">{t.entry_price ?? '-'}</td>
        <td className="p-3 text-right">{usd(t.amount_usd)}</td>
        <td className={`p-3 text-right font-bold ${isOpen ? 'text-amber-300' : p >= 0 ? 'profit' : 'loss'}`}>
          {isOpen ? 'চলমান' : signed(p)}
          {!isOpen && <div className="text-xs font-normal opacity-70">{pct.toFixed(1)}%</div>}
        </td>
        <td className="p-3">
          <div className="flex justify-end gap-2">
            {isOpen && (
              <button
                onClick={() => {
                  setCloseId(t.id)
                  setClosePrice('')
                  setClosePnl('')
                }}
                className="text-slate-400 hover:text-green-400"
                title="ট্রেড বন্ধ করুন"
              >
                <CheckCircle2 size={16} />
              </button>
            )}
            <button onClick={() => openEdit(t)} className="text-slate-400 hover:text-cyan-300">
              <Pencil size={16} />
            </button>
            <button onClick={() => del(t.id)} className="text-slate-400 hover:text-red-400">
              <Trash2 size={16} />
            </button>
          </div>
        </td>
      </tr>
    )
  }

  const Table = ({ rows, isOpen, empty }) => (
    <div className="glass overflow-hidden">
      <div className="scroll-thin overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-white/[0.03] text-left text-xs text-slate-400">
            <tr>
              <th className="p-3">তারিখ</th>
              <th className="p-3">সিম্বল</th>
              <th className="p-3">প্ল্যাটফর্ম</th>
              <th className="p-3">ধরন</th>
              <th className="p-3 text-right">এন্ট্রি</th>
              <th className="p-3 text-right">পরিমাণ</th>
              <th className="p-3 text-right">লাভ/লস</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-slate-500">লোড হচ্ছে...</td>
              </tr>
            )}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-500">{empty}</td>
              </tr>
            )}
            {rows.map((t) => (
              <Row key={t.id} t={t} isOpen={isOpen} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )

  const tvUrl = 'https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(symbol)

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/journal" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300">
            <ArrowLeft size={14} /> সব মার্কেট
          </Link>
          <h1 className="text-3xl font-bold" style={{ color: m.color }}>
            {m.label} জার্নাল
          </h1>
        </div>
        <button
          onClick={openNew}
          className="glow-btn flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Plus size={18} /> নতুন ট্রেড
        </button>
      </div>

      {m.types.length > 1 && (
        <div className="flex gap-2">
          {m.types.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="rounded-xl border px-5 py-2 text-sm transition"
              style={
                tab === t.key
                  ? { borderColor: m.color, background: m.color + '22', color: '#fff' }
                  : { borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }
              }
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['নেট পিএনএল', signed(stats.net), stats.net >= 0 ? 'profit' : 'loss'],
          ['উইন রেট', stats.winRate.toFixed(1) + '%', 'text-cyan-300'],
          ['বন্ধ ট্রেড', String(closed.length), 'text-amber-300'],
          ['অনগোয়িং', isBinary ? '-' : String(open.length), 'text-amber-300'],
          ['গড় লাভ', signed(stats.avgWin), 'profit'],
          ['গড় লস', signed(stats.avgLoss), 'loss'],
          ['সবচেয়ে বড় লাভ', signed(stats.best), 'profit'],
          ['সবচেয়ে বড় লস', signed(stats.worst), 'loss'],
        ].map(([label, val, tone]) => (
          <div key={label} className="glass glass-hover p-4">
            <div className="text-xs text-slate-400">{label}</div>
            <div className={`mt-1 text-2xl font-bold ${tone}`}>{val}</div>
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="glass space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-300">
            লাইভ চার্ট · <span style={{ color: m.color }}>{symbol}</span>
          </h3>
          <div className="flex gap-2">
            <button
              onClick={toggleFull}
              className="flex items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-200 hover:bg-cyan-400/20"
            >
              <Maximize2 size={16} /> ফুল স্ক্রিন
            </button>
            <a
              href={tvUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              <ExternalLink size={16} /> TradingView
            </a>
          </div>
        </div>

        <form onSubmit={goSymbol} className="flex gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3">
            <Search size={16} className="text-slate-500" />
            <input
              value={symText}
              onChange={(e) => setSymText(e.target.value)}
              placeholder="সিম্বল লিখুন, যেমন BINANCE:SOLUSDT"
              className="w-full bg-transparent py-2.5 text-sm outline-none"
            />
          </div>
          <button className="glow-btn rounded-xl px-5 text-sm font-semibold text-white">দেখুন</button>
        </form>

        <div
          ref={chartBox}
          className="relative overflow-hidden rounded-xl"
          style={full ? { height: '100vh', background: '#04060c' } : { height: 520 }}
        >
          {full && (
            <button
              onClick={toggleFull}
              className="absolute right-4 top-4 z-10 flex items-center gap-2 rounded-lg border border-white/20 bg-black/70 px-3 py-1.5 text-xs text-slate-200 hover:bg-black"
            >
              <Minimize2 size={14} /> বন্ধ করুন
            </button>
          )}
          <TVWidget
            src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js"
            config={{
              autosize: true,
              symbol,
              interval: 'D',
              timezone: 'Asia/Dhaka',
              theme: 'dark',
              style: '1',
              locale: 'en',
              backgroundColor: 'rgba(4, 6, 12, 1)',
              allow_symbol_change: true,
              withdateranges: true,
              hide_side_toolbar: false,
              calendar: false,
              support_host: 'https://www.tradingview.com',
            }}
          />
        </div>
      </div>

      <div className="glass p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-300">ইকুইটি কার্ভ</h3>
        <div className="h-56">
          {equity.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              বন্ধ ট্রেড যোগ করলে এখানে কার্ভ আঁকা হবে
            </div>
          ) : (
            <ResponsiveContainer>
              <AreaChart data={equity}>
                <defs>
                  <linearGradient id="mk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={m.color} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={m.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="d" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                <Tooltip {...tip} />
                <Area type="monotone" dataKey="v" stroke={m.color} strokeWidth={2.5} fill="url(#mk)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {isSpot && (
        <div className="glass overflow-hidden">
          <div className="border-b border-white/5 p-4 text-sm font-semibold text-slate-300">স্পট পোর্টফোলিও (হোল্ডিং)</div>
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-white/[0.03] text-left text-xs text-slate-400">
                <tr>
                  <th className="p-3">টোকেন</th>
                  <th className="p-3 text-right">পরিমাণ</th>
                  <th className="p-3 text-right">গড় কেনা দাম</th>
                  <th className="p-3 text-right">মোট খরচ</th>
                </tr>
              </thead>
              <tbody>
                {holdings.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">
                      কোনো হোল্ডিং নেই। নতুন ট্রেডে অনগোয়িং স্পট যোগ করলে এখানে পোর্টফোলিও তৈরি হবে।
                    </td>
                  </tr>
                )}
                {holdings.map((h) => (
                  <tr key={h.symbol} className="border-t border-white/5">
                    <td className="p-3 font-semibold">{h.symbol}</td>
                    <td className="p-3 text-right">{h.qty}</td>
                    <td className="p-3 text-right">{usd(h.avg)}</td>
                    <td className="p-3 text-right">{usd(h.cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!isBinary && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-amber-300">অনগোয়িং ট্রেড</h3>
          <Table rows={open} isOpen empty="কোনো অনগোয়িং ট্রেড নেই" />
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold text-slate-300">বন্ধ ট্রেডের ইতিহাস</h3>
        <Table rows={closed} empty="এখনো কোনো বন্ধ ট্রেড নেই। ওপরের নতুন ট্রেড বাটনে চাপুন।" />
      </div>

      <AnimatePresence>
        {form && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={() => setForm(null)}
          >
            <motion.form
              onSubmit={save}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass scroll-thin max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6"
              style={{ background: 'rgba(8,12,22,0.97)' }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {editId ? 'ট্রেড এডিট' : 'নতুন ট্রেড'} ·{' '}
                  <span style={{ color: m.color }}>
                    {m.label}
                    {m.types.length > 1 ? ' · ' + m.types.find((x) => x.key === tab).label : ''}
                  </span>
                </h2>
                <button type="button" onClick={() => setForm(null)}>
                  <X size={20} />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="তারিখ ও সময়">
                  <input type="datetime-local" className={input} value={form.traded_at} onChange={set('traded_at')} />
                </Field>
                <Field label="প্ল্যাটফর্ম">
                  <select className={input} value={form.exchange} onChange={set('exchange')}>
                    {m.platforms.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </Field>
                <Field label="সিম্বল বা অ্যাসেট">
                  <input className={input} value={form.symbol} onChange={set('symbol')} placeholder="যেমন BTCUSDT" />
                </Field>

                {hasLeverage || isBinary ? (
                  <Field label={isBinary ? 'ওপরে না নিচে' : 'লং না শর্ট'}>
                    <select className={input} value={form.direction} onChange={set('direction')}>
                      <option value="long">{isBinary ? 'ওপরে (Up)' : 'লং (Long)'}</option>
                      <option value="short">{isBinary ? 'নিচে (Down)' : 'শর্ট (Short)'}</option>
                    </select>
                  </Field>
                ) : (
                  <Field label="কেনা না বেচা">
                    <select className={input} value={form.side} onChange={set('side')}>
                      <option value="buy">কেনা (Buy)</option>
                      <option value="sell">বেচা (Sell)</option>
                    </select>
                  </Field>
                )}

                {!isBinary && (
                  <Field label="ট্রেডের অবস্থা">
                    <select className={input} value={form.status} onChange={set('status')}>
                      <option value="open">অনগোয়িং (এখনো খোলা)</option>
                      <option value="closed">বন্ধ হয়ে গেছে</option>
                    </select>
                  </Field>
                )}

                <Field label={isBinary ? 'এন্ট্রি প্রাইস (ঐচ্ছিক)' : 'এন্ট্রি বা কেনা প্রাইস'}>
                  <input type="number" step="any" className={input} value={form.entry_price} onChange={set('entry_price')} />
                </Field>

                {isSpot && (
                  <Field label="কয়টা টোকেন কিনেছেন (পরিমাণ)">
                    <input type="number" step="any" className={input} value={form.quantity} onChange={set('quantity')} />
                  </Field>
                )}

                <Field label="কত ডলার দিয়ে ট্রেড">
                  <input type="number" step="any" className={input} value={form.amount_usd} onChange={set('amount_usd')} />
                </Field>

                {hasLeverage && (
                  <>
                    <Field label="লেভারেজ (যেমন 10)">
                      <input type="number" step="any" className={input} value={form.leverage} onChange={set('leverage')} />
                    </Field>
                    <Field label="লিকুইডেশন প্রাইস">
                      <input type="number" step="any" className={input} value={form.liquidation_price} onChange={set('liquidation_price')} />
                    </Field>
                  </>
                )}

                {!isBinary && (
                  <>
                    <Field label="স্টপ লস">
                      <input type="number" step="any" className={input} value={form.stop_loss} onChange={set('stop_loss')} />
                    </Field>
                    <Field label="টেক প্রফিট">
                      <input type="number" step="any" className={input} value={form.take_profit} onChange={set('take_profit')} />
                    </Field>
                  </>
                )}

                {(form.status === 'closed' || isBinary) && (
                  <>
                    <Field label="এক্সিট প্রাইস">
                      <input type="number" step="any" className={input} value={form.exit_price} onChange={set('exit_price')} />
                    </Field>
                    <Field label="লাভ হলে ধনাত্মক, লস হলে ঋণাত্মক (ডলার)">
                      <input type="number" step="any" className={input} value={form.pnl_usd} onChange={set('pnl_usd')} placeholder="যেমন 45 বা -20" />
                    </Field>
                  </>
                )}

                <Field label="ফি (ডলার, ঐচ্ছিক)">
                  <input type="number" step="any" className={input} value={form.fee_usd} onChange={set('fee_usd')} />
                </Field>

                <Field label="লাভ বা লসের কারণ" wide>
                  <textarea rows={2} className={input} value={form.reason} onChange={set('reason')} />
                </Field>
                <Field label="নোট" wide>
                  <textarea rows={2} className={input} value={form.notes} onChange={set('notes')} />
                </Field>
              </div>

              {msg && <p className="mt-3 text-sm text-amber-300">{msg}</p>}

              <div className="mt-5 flex justify-end gap-3">
                <button type="button" onClick={() => setForm(null)} className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300">
                  বাতিল
                </button>
                <button disabled={busy} className="glow-btn rounded-xl px-6 py-2.5 text-sm font-semibold text-white">
                  {busy ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}

        {closeId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={() => setCloseId(null)}
          >
            <motion.form
              onSubmit={doClose}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="glass w-full max-w-md p-6"
              style={{ background: 'rgba(8,12,22,0.97)' }}
            >
              <h2 className="mb-4 text-lg font-bold">ট্রেড বন্ধ করুন</h2>
              <div className="space-y-3">
                <Field label="এক্সিট প্রাইস">
                  <input type="number" step="any" className={input} value={closePrice} onChange={(e) => setClosePrice(e.target.value)} />
                </Field>
                <Field label="লাভ হলে ধনাত্মক, লস হলে ঋণাত্মক (ডলার)">
                  <input type="number" step="any" className={input} value={closePnl} onChange={(e) => setClosePnl(e.target.value)} placeholder="যেমন 45 বা -20" />
                </Field>
              </div>
              <div className="mt-5 flex justify-end gap-3">
                <button type="button" onClick={() => setCloseId(null)} className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-slate-300">
                  বাতিল
                </button>
                <button className="glow-btn rounded-xl px-6 py-2.5 text-sm font-semibold text-white">বন্ধ করুন</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
