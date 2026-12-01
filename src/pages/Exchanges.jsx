import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Pencil, Trash2, X, ArrowUp, ArrowDown, ExternalLink, Search, Mail, User, Info, Tag, StickyNote,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

const CATS = ['ক্রিপ্টো', 'ফরেক্স', 'স্টক', 'কমোডিটি', 'বাইনারি', 'অন্যান্য']

const empty = {
  name: '', url: '', logo_url: '', account_email: '', username: '', category: 'ক্রিপ্টো', notes: '',
}

const input =
  'w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-cyan-400'

function fixUrl(u) {
  const t = (u || '').trim()
  if (!t) return ''
  return /^https?:\/\//i.test(t) ? t : 'https://' + t
}

function host(u) {
  try {
    return new URL(u).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function Logo({ x, size = 64 }) {
  const [step, setStep] = useState(0)
  const h = host(x.url)
  const sources = []
  if (x.logo_url) sources.push(x.logo_url)
  if (h) {
    sources.push(`https://www.google.com/s2/favicons?domain=${h}&sz=128`)
    sources.push(`https://icons.duckduckgo.com/ip3/${h}.ico`)
  }
  const src = sources[step]
  if (!src) {
    return (
      <div
        className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/30 to-violet-500/30 font-bold"
        style={{ width: size, height: size, fontSize: size / 2.2 }}
      >
        {(x.name || '?').slice(0, 1).toUpperCase()}
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={x.name}
      onError={() => setStep(step + 1)}
      className="rounded-2xl bg-white/95 object-contain p-2"
      style={{ width: size, height: size }}
    />
  )
}

export default function Exchanges() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null)
  const [editId, setEditId] = useState(null)
  const [detail, setDetail] = useState(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function load() {
    setLoading(true)
    const { data, error } = await supabase
      .from('exchanges')
      .select('*')
      .order('position', { ascending: true })
      .order('created_at', { ascending: true })
    if (error) setMsg(error.message)
    else setItems(data || [])
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return items
    return items.filter((x) =>
      [x.name, x.url, x.category, x.account_email, x.username].some((v) => (v || '').toLowerCase().includes(s))
    )
  }, [items, q])

  function openNew() {
    setEditId(null)
    setForm({ ...empty })
    setMsg('')
  }

  function openEdit(x) {
    setDetail(null)
    setEditId(x.id)
    setForm({
      name: x.name || '',
      url: x.url || '',
      logo_url: x.logo_url || '',
      account_email: x.account_email || '',
      username: x.username || '',
      category: x.category || 'অন্যান্য',
      notes: x.notes || '',
    })
    setMsg('')
  }

  async function save(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.url.trim()) {
      setMsg('এক্সচেঞ্জের নাম আর সাইটের লিঙ্ক অবশ্যই দিতে হবে')
      return
    }
    setBusy(true)
    const payload = {
      name: form.name.trim(),
      url: fixUrl(form.url),
      logo_url: form.logo_url.trim() || null,
      account_email: form.account_email.trim() || null,
      username: form.username.trim() || null,
      category: form.category,
      notes: form.notes.trim() || null,
    }
    let error
    if (editId) {
      ;({ error } = await supabase.from('exchanges').update(payload).eq('id', editId))
    } else {
      payload.position = items.length
      ;({ error } = await supabase.from('exchanges').insert(payload))
    }
    setBusy(false)
    if (error) setMsg(error.message)
    else {
      setForm(null)
      load()
    }
  }

  async function del(id) {
    if (!window.confirm('এই এক্সচেঞ্জটা মুছে ফেলবেন?')) return
    const { error } = await supabase.from('exchanges').delete().eq('id', id)
    if (error) setMsg(error.message)
    else {
      setDetail(null)
      load()
    }
  }

  async function move(i, dir) {
    const j = i + dir
    if (j < 0 || j >= items.length) return
    const a = items[i]
    const b = items[j]
    await Promise.all([
      supabase.from('exchanges').update({ position: j }).eq('id', a.id),
      supabase.from('exchanges').update({ position: i }).eq('id', b.id),
    ])
    load()
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            <span className="text-gradient">এক্সচেঞ্জ হাব</span>
          </h1>
          <p className="text-sm text-slate-400">লোগোতে চাপুন, সরাসরি এক্সচেঞ্জে ঢুকে যান</p>
        </div>
        <button
          onClick={openNew}
          className="glow-btn flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Plus size={18} /> নতুন এক্সচেঞ্জ
        </button>
      </div>

      <div className="glass flex items-center gap-2 px-4">
        <Search size={18} className="text-slate-500" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="এক্সচেঞ্জের নাম বা ক্যাটাগরি দিয়ে খুঁজুন"
          className="w-full bg-transparent py-3 text-sm outline-none"
        />
      </div>

      <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-xs text-amber-200">
        নিরাপত্তা: এখানে পাসওয়ার্ড রাখা হয় না। পাসওয়ার্ডের জন্য Bitwarden-এর মতো একটা পাসওয়ার্ড ম্যানেজার ব্যবহার করুন।
      </div>

      {msg && !form && <p className="text-sm text-amber-300">{msg}</p>}

      {loading ? (
        <p className="text-slate-500">লোড হচ্ছে...</p>
      ) : shown.length === 0 ? (
        <div className="glass p-10 text-center text-slate-500">
          {items.length === 0
            ? 'এখনো কোনো এক্সচেঞ্জ যোগ করা হয়নি। ওপরের নতুন এক্সচেঞ্জ বাটনে চাপুন।'
            : 'এই নামে কিছু পাওয়া যায়নি।'}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((x, i) => (
            <motion.div
              key={x.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.4) }}
              className="glass glass-hover group relative flex flex-col items-center p-5 text-center"
            >
              <a
                href={x.url}
                target="_blank"
                rel="noreferrer"
                className="flex w-full flex-col items-center"
                title={x.name + ' এ যান'}
              >
                <Logo x={x} size={72} />
                <div className="mt-3 w-full truncate text-base font-bold">{x.name}</div>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  {host(x.url)} <ExternalLink size={11} />
                </div>
              </a>

              <div className="mt-4 flex w-full items-center justify-center gap-2">
                <button
                  onClick={() => setDetail(x)}
                  className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-white/5"
                >
                  <Info size={13} /> ডিটেলস
                </button>
                {!q && (
                  <>
                    <button onClick={() => move(i, -1)} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-cyan-300">
                      <ArrowUp size={13} />
                    </button>
                    <button onClick={() => move(i, 1)} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-cyan-300">
                      <ArrowDown size={13} />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {detail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={() => setDetail(null)}
          >
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass scroll-thin max-h-[90vh] w-full max-w-md overflow-y-auto p-6"
              style={{ background: 'rgba(8,12,22,0.97)' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <Logo x={detail} size={56} />
                  <div>
                    <div className="text-xl font-bold">{detail.name}</div>
                    <div className="text-xs text-slate-500">{host(detail.url)}</div>
                  </div>
                </div>
                <button onClick={() => setDetail(null)}>
                  <X size={20} />
                </button>
              </div>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail size={16} className="mt-0.5 text-cyan-300" />
                  <div>
                    <div className="text-xs text-slate-500">কোন ইমেইল দিয়ে খোলা</div>
                    <div className="break-all">{detail.account_email || '-'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <User size={16} className="mt-0.5 text-cyan-300" />
                  <div>
                    <div className="text-xs text-slate-500">ইউজারনেম বা আইডি</div>
                    <div className="break-all">{detail.username || '-'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Tag size={16} className="mt-0.5 text-cyan-300" />
                  <div>
                    <div className="text-xs text-slate-500">ক্যাটাগরি</div>
                    <div>{detail.category || '-'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <StickyNote size={16} className="mt-0.5 text-cyan-300" />
                  <div>
                    <div className="text-xs text-slate-500">নোট</div>
                    <div className="whitespace-pre-wrap">{detail.notes || '-'}</div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <a
                  href={detail.url}
                  target="_blank"
                  rel="noreferrer"
                  className="glow-btn flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-white"
                >
                  এক্সচেঞ্জে যান <ExternalLink size={15} />
                </a>
                <button onClick={() => openEdit(detail)} className="rounded-xl border border-white/10 px-4 py-2.5 text-slate-300 hover:text-cyan-300">
                  <Pencil size={16} />
                </button>
                <button onClick={() => del(detail.id)} className="rounded-xl border border-white/10 px-4 py-2.5 text-slate-300 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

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
              className="glass scroll-thin max-h-[90vh] w-full max-w-lg overflow-y-auto p-6"
              style={{ background: 'rgba(8,12,22,0.97)' }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">{editId ? 'এক্সচেঞ্জ এডিট' : 'নতুন এক্সচেঞ্জ'}</h2>
                <button type="button" onClick={() => setForm(null)}>
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3">
                <label className="block text-xs text-slate-400">
                  এক্সচেঞ্জের নাম
                  <input className={input + ' mt-1'} value={form.name} onChange={set('name')} placeholder="যেমন Binance" />
                </label>
                <label className="block text-xs text-slate-400">
                  সাইটের লিঙ্ক
                  <input className={input + ' mt-1'} value={form.url} onChange={set('url')} placeholder="যেমন binance.com" />
                </label>
                <label className="block text-xs text-slate-400">
                  লোগোর ছবির লিঙ্ক (ঐচ্ছিক, না দিলে নিজে থেকে আসবে)
                  <input className={input + ' mt-1'} value={form.logo_url} onChange={set('logo_url')} placeholder="https://.../logo.png" />
                </label>

                {(form.url || form.logo_url) && (
                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <Logo x={{ name: form.name, url: fixUrl(form.url), logo_url: form.logo_url.trim() }} size={44} />
                    <span className="text-xs text-slate-400">লোগোর প্রিভিউ। না এলে ওপরে ছবির লিঙ্ক বসান।</span>
                  </div>
                )}

                <label className="block text-xs text-slate-400">
                  কোন ইমেইল দিয়ে খোলা
                  <input type="email" className={input + ' mt-1'} value={form.account_email} onChange={set('account_email')} />
                </label>
                <label className="block text-xs text-slate-400">
                  ইউজারনেম বা ইউজার আইডি
                  <input className={input + ' mt-1'} value={form.username} onChange={set('username')} />
                </label>
                <label className="block text-xs text-slate-400">
                  ক্যাটাগরি
                  <select className={input + ' mt-1'} value={form.category} onChange={set('category')}>
                    {CATS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs text-slate-400">
                  নোট (পাসওয়ার্ড লিখবেন না)
                  <textarea rows={2} className={input + ' mt-1'} value={form.notes} onChange={set('notes')} />
                </label>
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
