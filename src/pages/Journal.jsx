import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { useTrades } from '../lib/useTrades'
import { MARKETS, usd, signed } from '../lib/format'

const empty = {
  exchange: '',
  symbol: '',
  side: 'buy',
  entry_price: '',
  exit_price: '',
  amount_usd: '',
  stop_loss: '',
  take_profit: '',
  pnl_usd: '',
  reason: '',
  notes: '',
  traded_at: new Date().toISOString().slice(0, 16),
}

const num = (v) => (v === '' || v === null ? null : Number(v))

function Field({ label, children }) {
  return (
    <label className="block text-xs text-slate-400">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  )
}

const input =
  'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400'

export default function Journal() {
  const { trades, loading, error, addTrade, updateTrade, removeTrade } = useTrades()
  const [market, setMarket] = useState('crypto')
  const [form, setForm] = useState(null)
  const [editId, setEditId] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const list = useMemo(() => trades.filter((t) => t.market === market), [trades, market])

  const stats = useMemo(() => {
    const wins = list.filter((t) => Number(t.pnl_usd) > 0)
    const losses = list.filter((t) => Number(t.pnl_usd) < 0)
    const net = list.reduce((s, t) => s + Number(t.pnl_usd || 0), 0)
    const sum = (a) => a.reduce((s, t) => s + Number(t.pnl_usd), 0)
    return {
      count: list.length,
      net,
      winRate: list.length ? (wins.length / list.length) * 100 : 0,
      avgWin: wins.length ? sum(wins) / wins.length : 0,
      avgLoss: losses.length ? sum(losses) / losses.length : 0,
      best: list.length ? Math.max(...list.map((t) => Number(t.pnl_usd))) : 0,
      worst: list.length ? Math.min(...list.map((t) => Number(t.pnl_usd))) : 0,
    }
  }, [list])

  function openNew() {
    setEditId(null)
    setForm({ ...empty, traded_at: new Date().toISOString().slice(0, 16) })
    setMsg('')
  }

  function openEdit(t) {
    setEditId(t.id)
    setForm({
      exchange: t.exchange || '',
      symbol: t.symbol || '',
      side: t.side,
      entry_price: t.entry_price ?? '',
      exit_price: t.exit_price ?? '',
      amount_usd: t.amount_usd ?? '',
      stop_loss: t.stop_loss ?? '',
      take_profit: t.take_profit ?? '',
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
      exchange: form.exchange.trim() || null,
      symbol: form.symbol.trim().toUpperCase(),
      side: form.side,
      entry_price: num(form.entry_price),
      exit_price: num(form.exit_price),
      amount_usd: Number(form.amount_usd),
      stop_loss: num(form.stop_loss),
      take_profit: num(form.take_profit),
      pnl_usd: Number(form.pnl_usd || 0),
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
  const current = MARKETS.find((m) => m.key === market)

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            <span className="text-gradient">ট্রেড জার্নাল</span>
          </h1>
          <p className="text-sm text-slate-400">মার্কেট বেছে নিন, তারপর ট্রেড যোগ করুন</p>
        </div>
        <button
          onClick={openNew}
          className="glow-btn flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Plus size={18} /> নতুন ট্রেড
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {MARKETS.map((m) => {
          const on = m.key === market
          const n = trades.filter((t) => t.market === m.key).length
          return (
            <button
              key={m.key}
              onClick={() => setMarket(m.key)}
              className={`rounded-xl border px-4 py-2 text-sm transition ${
                on ? 'text-white' : 'border-white/10 text-slate-400 hover:bg-white/5'
              }`}
              style={on ? { borderColor: m.color, background: m.color + '22' } : {}}
            >
              {m.label} <span className="ml-1 text-xs opacity-70">{n}</span>
            </button>
          )
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['নেট পিএনএল', signed(stats.net), stats.net >= 0 ? 'profit' : 'loss'],
          ['উইন রেট', stats.winRate.toFixed(1) + '%', 'text-cyan-300'],
          ['গড় লাভ', signed(stats.avgWin), 'profit'],
          ['গড় লস', signed(stats.avgLoss), 'loss'],
          ['মোট ট্রেড', String(stats.count), 'text-amber-300'],
          ['সবচেয়ে বড় লাভ', signed(stats.best > 0 ? stats.best : 0), 'profit'],
          ['সবচেয়ে বড় লস', signed(stats.worst < 0 ? stats.worst : 0), 'loss'],
        ].map(([label, val, tone]) => (
          <div key={label} className="glass glass-hover p-4">
            <div className="text-xs text-slate-400">{label}</div>
            <div className={`mt-1 text-2xl font-bold ${tone}`}>{val}</div>
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="glass overflow-hidden">
        <div className="overflow-x-auto scroll-thin">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-white/[0.03] text-left text-xs text-slate-400">
              <tr>
                <th className="p-3">তারিখ</th>
                <th className="p-3">সিম্বল</th>
                <th className="p-3">এক্সচেঞ্জ</th>
                <th className="p-3">ধরন</th>
                <th className="p-3 text-right">পরিমাণ</th>
                <th className="p-3 text-right">লাভ/লস</th>
                <th className="p-3">কারণ</th>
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
                  <td colSpan={8} className="p-10 text-center text-slate-500">
                    {current.label} মার্কেটে এখনো কোনো ট্রেড নেই। ওপরের নতুন ট্রেড বাটনে চাপুন।
                  </td>
                </tr>
              )}
              {list.map((t) => {
                const p = Number(t.pnl_usd)
                const pct = Number(t.amount_usd) ? (p / Number(t.amount_usd)) * 100 : 0
                return (
                  <tr key={t.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="p-3 whitespace-nowrap text-slate-400">
                      {new Date(t.traded_at).toLocaleDateString('en-GB')}
                    </td>
                    <td className="p-3 font-semibold">{t.symbol}</td>
                    <td className="p-3 text-slate-400">{t.exchange || '-'}</td>
                    <td className="p-3">
                      <span className={t.side === 'buy' ? 'profit' : 'loss'}>
                        {t.side === 'buy' ? 'কেনা' : 'বেচা'}
                      </span>
                    </td>
                    <td className="p-3 text-right">{usd(t.amount_usd)}</td>
                    <td className={`p-3 text-right font-bold ${p >= 0 ? 'profit' : 'loss'}`}>
                      {signed(p)}
                      <div className="text-xs font-normal opacity-70">{pct.toFixed(1)}%</div>
                    </td>
                    <td className="max-w-[220px] truncate p-3 text-slate-400" title={t.reason || ''}>
                      {t.reason || '-'}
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
              style={{ background: 'rgba(8,12,22,0.96)' }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">
                  {editId ? 'ট্রেড এডিট' : 'নতুন ট্রেড'} · <span style={{ color: current.color }}>{current.label}</span>
                </h2>
                <button type="button" onClick={() => setForm(null)}>
                  <X size={20} />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="তারিখ ও সময়">
                  <input type="datetime-local" className={input} value={form.traded_at} onChange={set('traded_at')} />
                </Field>
                <Field label="এক্সচেঞ্জ বা প্ল্যাটফর্ম">
                  <input className={input} value={form.exchange} onChange={set('exchange')} placeholder="যেমন Binance" />
                </Field>
                <Field label="সিম্বল বা অ্যাসেট">
                  <input className={input} value={form.symbol} onChange={set('symbol')} placeholder="যেমন BTCUSDT" />
                </Field>
                <Field label="কেনা না বেচা">
                  <select className={input} value={form.side} onChange={set('side')}>
                    <option value="buy">কেনা (Buy)</option>
                    <option value="sell">বেচা (Sell)</option>
                  </select>
                </Field>
                <Field label="এন্ট্রি প্রাইস">
                  <input type="number" step="any" className={input} value={form.entry_price} onChange={set('entry_price')} />
                </Field>
                <Field label="এক্সিট প্রাইস">
                  <input type="number" step="any" className={input} value={form.exit_price} onChange={set('exit_price')} />
                </Field>
                <Field label="কত ডলার দিয়ে ট্রেড">
                  <input type="number" step="any" className={input} value={form.amount_usd} onChange={set('amount_usd')} />
                </Field>
                <Field label="লাভ হলে ধনাত্মক, লস হলে ঋণাত্মক (ডলার)">
                  <input type="number" step="any" className={input} value={form.pnl_usd} onChange={set('pnl_usd')} placeholder="যেমন 45 বা -20" />
                </Field>
                <Field label="স্টপ লস">
                  <input type="number" step="any" className={input} value={form.stop_loss} onChange={set('stop_loss')} />
                </Field>
                <Field label="টেক প্রফিট">
                  <input type="number" step="any" className={input} value={form.take_profit} onChange={set('take_profit')} />
                </Field>
              </div>

              <div className="mt-3 space-y-3">
                <Field label="লাভ বা লসের কারণ">
                  <textarea rows={2} className={input} value={form.reason} onChange={set('reason')} />
                </Field>
                <Field label="নোট">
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
