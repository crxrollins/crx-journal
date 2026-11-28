import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Globe3D from '../components/Globe3D'

export default function Login() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    if (mode === 'signup') {
      if (password.length < 8) {
        setMsg('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে')
        setBusy(false)
        return
      }
      const { error } = await supabase.auth.signUp({ email, password })
      setMsg(error ? error.message : 'অ্যাকাউন্ট তৈরি হয়েছে। ইমেইলে আসা লিঙ্কে ক্লিক করে ভেরিফাই করুন।')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMsg(error.message)
      else navigate('/')
    }
    setBusy(false)
  }

  async function google() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0">
        <Globe3D />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#05070d]/40 to-[#05070d]" />

      <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="glass w-full max-w-md p-8"
        >
          <h1 className="text-center text-4xl font-bold tracking-tight">
            <span className="text-cyan-300">CRX</span> Journal
          </h1>
          <p className="mt-2 text-center text-sm text-slate-400">
            আপনার ট্রেডিং, এক জায়গায়, প্রফেশনাল লেভেলে
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-xl bg-white/5 p-1 text-sm">
            {['login', 'signup'].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-lg py-2 transition ${mode === m ? 'bg-cyan-400/20 text-cyan-200' : 'text-slate-400'}`}
              >
                {m === 'login' ? 'লগইন' : 'সাইন আপ'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <input
              type="email"
              required
              placeholder="ইমেইল"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
            />
            <input
              type="password"
              required
              placeholder="পাসওয়ার্ড"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-cyan-400"
            />
            <button disabled={busy} className="glow-btn w-full rounded-xl py-3 font-semibold text-white">
              {busy ? 'অপেক্ষা করুন...' : mode === 'login' ? 'লগইন করুন' : 'অ্যাকাউন্ট খুলুন'}
            </button>
          </form>

          <button
            onClick={google}
            className="mt-3 w-full rounded-xl border border-white/10 py-3 text-sm text-slate-300 hover:bg-white/5"
          >
            Google দিয়ে চালিয়ে যান
          </button>

          {msg && <p className="mt-4 text-center text-sm text-amber-300">{msg}</p>}
        </motion.div>
      </div>
    </div>
  )
}
