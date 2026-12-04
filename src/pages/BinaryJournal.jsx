import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'
import { ArrowLeft, Plus, Pencil, Trash2, X } from 'lucide-react'
import { useTrades } from '../lib/useTrades'
import { usd, signed, marketOf } from '../lib/format'
import { PAIRS } from '../lib/pairs'

const m = marketOf('binary')

const input =
  'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400'

const nowLocal = () => new Date().toISOString().slice(0, 16)
const ymd = (d) => new Date(d).toISOString().slice(0, 10)

const tip = {
  contentStyle: {
    background: '#0b1020',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12,
    color: '#e6edf7',
  },
}

function Field({ label, children, wide }) {
  return (
    <label className={`block text-xs text-slate-400 ${wide ? 'sm:col-span-2' : ''}`}>
      {label}
      <div className="mt-1">{children}</div>
    </label>
  )
}

const today = () => new Date().toISOString().slice(0, 10)
const daysAgo = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}
const monthStart = (offset = 0) => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + offset, 1).toISOString().slice(0, 10)
}
const monthEnd = (offset = 0) => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth() + offset + 1, 0).toISOString().slice(0, 10)
}

function PairPicker({ value, onChange }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const list = PAIRS.filter((p) => p.toLowerCase().includes(q.toLowerCase()))

  return (
    <div className="relative">
      <input
        className={input}
        value={open ? q : value}
        placeholder="পেয়ার বেছে নিন বা লিখুন"
        onFocus={() => {
          setOpen(true)
          setQ('')
        }}
        onChange={(e) => {
          setQ(e.target.value)
          onChange(e.target.value.toUpperCase())
        }}
      />
      {open && (
        <div
          className="scroll-thin absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-white/10"
          style={{ background: '#0b1020' }}
        >
          {list.length === 0 && (
            <div className="p-3 text-xs text-slate-500">তালিকায় নেই। যা লিখেছেন সেটাই সেভ হবে।</div>
          )}
          {list.map((p) => (
            <button
              type="button"
              key={p}
              onClick={() => {
                onChange(p)
                setOpen(false)
                setQ('')
              }}
              className="block w-full px-3 py-2 text-left text-sm text-slate-200 hover:bg-white/10"
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="block w-full border-t border-white/10 px-3 py-2 text-center text-xs text-slate-400 hover:bg-white/5"
          >
            বন্ধ করুন
          </button>
        </div>
      )}
    </div>
  )
}

export default function BinaryJournal() {
  const { trades, loading, error, addTrade, updateTrade, removeTrade, load } = useTrades()

  const [account, setAccount] = useState('demo')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [picked, setPicked] = useState([])
  const [form, setForm] = useState(null)
  const [editId, setEditId] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const mine = useMemo(
    () => trades.filter((t) => t.market === 'binary' && (t.account_type || 'demo') === account),
    [trades, account]
  )

  const list = useMemo(() => {
    const rows = mine.filter((t) => {
      const d = ymd(t.traded_at)
      if (from && d < from) return false
      if (to && d > to) return false
      return true
    })
    return rows.sort((a, b) => new Date(b.traded_at) - new Date(a.traded_at))
  }, [mine, from, to])

  const pnlOf = (t) => Number(t.pnl_usd) || 0

  const stats = useMemo(() => {
    const wins = list.filter((t) => pnlOf(t) > 0)
    const losses = list.filter((t) => pnlOf(t) < 0)
    const sum = (a) => a.reduce((s, t) => s + pnlOf(t), 0)
    return {
      total: list.length,
      winCount: wins.length,
      lossCount: losses.length,
      net: sum(list),
      winRate: list.length ? (wins.length / list.length) * 100 : 0,
      avgWin: wins.length ? sum(wins) / wins.length : 0,
      avgLoss: losses.length ? sum(losses) / losses.length : 0,
      best: list.length ? Math.max(0, ...list.map(pnlOf)) : 0,
      worst: list.length ? Math.min(0, ...list.map(pnlOf)) : 0,
    }
  }, [list])

  const equity = useMemo(() => {
    let run = 0
    return [...list]
      .sort((a, b) => new Date(a.traded_at) - new Date(b.traded_at))
      .map((t) => {
        run += pnlOf(t)
        return {
          d: new Date(t.traded_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
          v: Math.round(run * 100) / 100,
        }
      })
  }, [list])

  const allPicked = list.length > 0 && list.every((t) => picked.includes(t.id))

  function togglePick(id) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  }

  function toggleAll() {
    setPicked(allPicked ? [] : list.map((t) => t.id))
  }

  async function deletePicked() {
    if (picked.length === 0) return
    if (!window.confirm(`${picked.length}টা ট্রেড মুছে ফেলবেন? এটা ফেরানো যাবে না।`)) return
    for (const id of picked) {
      await removeTrade(id)
    }
    setPicked([])
  }

  async function deleteRange() {
    if (list.length === 0) return
    const label = from || to ? `${from || '...'} থেকে ${to || '...'} পর্যন্ত` : 'সব'
    if (!window.confirm(`${account === 'live' ? 'লাইভ' : 'ডেমো'} ট্যাবের ${label} ${list.length}টা ট্রেড মুছে ফেলবেন? এটা ফেরানো যাবে না।`)) return
    for (const t of list) {
      await removeTrade(t.id)
    }
    setPicked([])
  }

  function quick(a, b) {
    setFrom(a)
    setTo(b)
    setPicked([])
  }

  const emptyForm = () => ({
    exchange: m.platforms[0],
    symbol: '',
    direction: 'long',
    amount_usd: '',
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
      direction: t.direction || 'long',
      amount_usd: t.amount_usd ?? '',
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
      setMsg('পেয়ার আর ট্রেডের ডলার পরিমাণ অবশ্যই দিতে হবে')
      return
    }
    setBusy(true)
    const payload = {
      market: 'binary',
      trade_type: 'normal',
      account_type: account,
      status: 'closed',
      exchange: form.exchange || null,
      symbol: form.symbol.trim().toUpperCase(),
      side: form.direction === 'short' ? 'sell' : 'buy',
      direction: form.direction,
      amount_usd: Number(form.amount_usd),
      pnl_usd: Number(form.pnl_usd || 0),
      fee_usd: 0,
      reason: form.reason.trim() || null,
      notes: form.notes.trim() || null,
      traded_at: new Date(form.traded_at).toISOString(),
    }
    const err = editId ? await updateTrade(editId, payload) : await addTrade(payload)
    setBusy(false)
    if (err) setMsg(err)
    else setForm(null)
  }

  async function del(id) {
    if (!window.confirm('এই ট্রেডটা মুছে ফেলবেন?')) return
    const err = await removeTrade(id)
    if (err) setMsg(err)
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const rangeOn = Boolean(from || to)

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/journal" className="mb-2 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300">
            <ArrowLeft size={14} /> সব মার্কেট
          </Link>
          <h1 className="text-3xl font-bold" style={{ color: m.color }}>
            বাইনারি জার্নাল
          </h1>
        </div>
        <button
          onClick={openNew}
          className="glow-btn flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Plus size={18} /> নতুন ট্রেড
        </button>
      </div>

      <div className="flex gap-2">
        {[
          ['live', 'লাইভ মার্কেট', '#16e08a'],
          ['demo', 'ডেমো', '#f5c04a'],
        ].map(([k, label, c]) => (
          <button
            key={k}
            onClick={() => {
              setAccount(k)
              setPicked([])
            }}
            className="rounded-xl border px-6 py-2.5 text-sm font-semibold transition"
            style={
              account === k
                ? { borderColor: c, background: c + '22', color: '#fff', boxShadow: `0 0 18px ${c}33` }
                : { borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div className="glass space-y-3 p-4">
        <div className="text-sm font-semibold text-slate-300">তারিখ বেছে হিসাব দেখুন</div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs text-slate-400">
            কোন তারিখ থেকে
            <input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value)
                setPicked([])
              }}
              className={input + ' mt-1'}
            />
          </label>
          <label className="text-xs text-slate-400">
            কোন তারিখ পর্যন্ত
            <input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value)
                setPicked([])
              }}
              className={input + ' mt-1'}
            />
          </label>
          {rangeOn && (
            <button onClick={() => quick('', '')} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5">
              সব দেখুন
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          {[
            ['আজ', today(), today()],
            ['শেষ ৭ দিন', daysAgo(6), today()],
            ['এই মাস', monthStart(0), monthEnd(0)],
            ['গত মাস', monthStart(-1), monthEnd(-1)],
          ].map(([label, a, b]) => (
            <button
              key={label}
              onClick={() => quick(a, b)}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-slate-300 hover:border-cyan-400 hover:text-cyan-200"
            >
              {label}
            </button>
          ))}
        </div>
        {rangeOn && (
          <p className="text-xs text-cyan-300">
            নিচের সব হিসাব শুধু {from || 'শুরু'} থেকে {to || 'আজ'} পর্যন্ত ট্রেডের।
          </p>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['নেট পিএনএল', signed(stats.net), stats.net >= 0 ? 'profit' : 'loss'],
          ['উইন রেট', stats.winRate.toFixed(1) + '%', 'text-cyan-300'],
          ['মোট ট্রেড', String(stats.total), 'text-amber-300'],
          ['মোট উইন / লস', `${stats.winCount} / ${stats.lossCount}`, 'text-white'],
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
      {msg && !form && <p className="text-sm text-amber-300">{msg}</p>}

      <div className="glass p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-300">ইকুইটি কার্ভ</h3>
        <div className="h-56">
          {equity.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              ট্রেড যোগ করলে এখানে কার্ভ আঁকা হবে
            </div>
          ) : (
            <ResponsiveContainer>
              <AreaChart data={equity}>
                <defs>
                  <linearGradient id="bn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={m.color} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={m.color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="d" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} />
                <Tooltip {...tip} />
                <Area type="monotone" dataKey="v" stroke={m.color} strokeWidth={2.5} fill="url(#bn)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-300">
            ট্রেডের ইতিহাস ({account === 'live' ? 'লাইভ' : 'ডেমো'}), নতুন ওপরে
          </h3>
          <div className="flex flex-wrap gap-2">
            {picked.length > 0 && (
              <button
                onClick={deletePicked}
                className="flex items-center gap-2 rounded-lg border border-red-400/40 bg-red-400/10 px-3 py-1.5 text-xs text-red-300 hover:bg-red-400/20"
              >
                <Trash2 size={14} /> বাছাই করা {picked.length}টা মুছুন
              </button>
            )}
            {list.length > 0 && (
              <button
                onClick={deleteRange}
                className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 hover:border-red-400/40 hover:text-red-300"
              >
                <Trash2 size={14} /> {rangeOn ? 'এই সময়ের সব মুছুন' : 'সব মুছুন'}
              </button>
            )}
          </div>
        </div>

        <div className="glass overflow-hidden">
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-white/[0.03] text-left text-xs text-slate-400">
                <tr>
                  <th className="w-10 p-3">
                    <input type="checkbox" checked={allPicked} onChange={toggleAll} className="h-4 w-4 accent-cyan-400" />
                  </th>
                  <th className="p-3">তারিখ</th>
                  <th className="p-3">পেয়ার</th>
                  <th className="p-3">প্ল্যাটফর্ম</th>
                  <th className="p-3">ধরন</th>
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
                {!loading && list.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-slate-500">
                      এই ট্যাবে এখনো কোনো ট্রেড নেই। ওপরের নতুন ট্রেড বাটনে চাপুন।
                    </td>
                  </tr>
                )}
                {list.map((t) => {
                  const p = pnlOf(t)
                  const pct = Number(t.amount_usd) ? (p / Number(t.amount_usd)) * 100 : 0
                  return (
                    <tr key={t.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={picked.includes(t.id)}
                          onChange={() => togglePick(t.id)}
                          className="h-4 w-4 accent-cyan-400"
                        />
                      </td>
                      <td className="whitespace-nowrap p-3 text-slate-400">
                        {new Date(t.traded_at).toLocaleDateString('en-GB')}
                        <div className="text-xs opacity-60">
                          {new Date(t.traded_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="p-3 font-semibold">{t.symbol}</td>
                      <td className="p-3 text-slate-400">{t.exchange || '-'}</td>
                      <td className="p-3">
                        <span className={t.direction === 'short' ? 'loss' : 'profit'}>
                          {t.direction === 'short' ? 'নিচে' : 'ওপরে'}
                        </span>
                      </td>
                      <td className="p-3 text-right">{usd(t.amount_usd)}</td>
                      <td className={`p-3 text-right font-bold ${p >= 0 ? 'profit' : 'loss'}`}>
                        {signed(p)}
                        <div className="text-xs font-normal opacity-70">{pct.toFixed(1)}%</div>
                      </td>
                      <td className="p-3">
                        <div className="flex justify-end gap-2">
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
                })}
              </tbody>
            </table>
          </div>
        </div>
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
              className="glass scroll-thin max-h-[90vh] w-full max-w-xl overflow-y-auto p-6"
              style={{ background: 'rgba(8,12,22,0.97)' }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {editId ? 'ট্রেড এডিট' : 'নতুন ট্রেড'} ·{' '}
                  <span style={{ color: account === 'live' ? '#16e08a' : '#f5c04a' }}>
                    {account === 'live' ? 'লাইভ' : 'ডেমো'}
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
                <Field label="কারেন্সি পেয়ার">
                  <PairPicker value={form.symbol} onChange={(v) => setForm({ ...form, symbol: v })} />
                </Field>
                <Field label="ওপরে না নিচে">
                  <select className={input} value={form.direction} onChange={set('direction')}>
                    <option value="long">ওপরে (Up)</option>
                    <option value="short">নিচে (Down)</option>
                  </select>
                </Field>
                <Field label="কত ডলার দিয়ে ট্রেড">
                  <input type="number" step="any" className={input} value={form.amount_usd} onChange={set('amount_usd')} />
                </Field>
                <Field label="লাভ হলে ধনাত্মক, লস হলে ঋণাত্মক (ডলার)">
                  <input type="number" step="any" className={input} value={form.pnl_usd} onChange={set('pnl_usd')} placeholder="যেমন 45 বা -20" />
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
      </AnimatePresence>
    </div>
  )
}
