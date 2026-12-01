import { useState } from 'react'
import TVWidget from '../components/TVWidget'

const CURR = 'USD,EUR,GBP,JPY,AUD,CAD,CHF,NZD,CNY'

const LEVELS = [
  { key: 'all', label: 'সব ইভেন্ট', importance: '-1,0,1', currencies: CURR, color: '#22d3ee', note: 'সবগুলো একসাথে' },
  { key: 'high', label: 'হাই ইমপ্যাক্ট', importance: '1', currencies: CURR, color: '#ff4d6d', note: 'বাজার জোরে নড়তে পারে, সবচেয়ে সাবধান' },
  { key: 'medium', label: 'মিডিয়াম ইমপ্যাক্ট', importance: '0', currencies: CURR, color: '#fb923c', note: 'মাঝারি প্রভাব' },
  { key: 'low', label: 'লো ইমপ্যাক্ট', importance: '-1', currencies: CURR, color: '#facc15', note: 'সামান্য প্রভাব' },
  { key: 'usd', label: 'শুধু USD', importance: '-1,0,1', currencies: 'USD', color: '#8b5cf6', note: 'ডলারের সব নিউজ' },
]

export default function News() {
  const [f, setF] = useState(LEVELS[1])

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">
          <span className="text-gradient">নিউজ ক্যালেন্ডার</span>
        </h1>
        <p className="text-sm text-slate-400">
          আজকের গ্লোবাল ইকোনমিক নিউজ, লাইভ আপডেট সহ। Actual ফোরকাস্টের চেয়ে ভালো হলে সবুজ, খারাপ হলে লাল।
        </p>
      </div>

      <div className="glass flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 text-sm">
        <span className="text-slate-400">ইমপ্যাক্ট গাইড:</span>
        <span className="flex items-center gap-2">
          <i className="h-3 w-3 rounded-full" style={{ background: '#ff4d6d' }} /> লাল = হাই
        </span>
        <span className="flex items-center gap-2">
          <i className="h-3 w-3 rounded-full" style={{ background: '#fb923c' }} /> কমলা = মিডিয়াম
        </span>
        <span className="flex items-center gap-2">
          <i className="h-3 w-3 rounded-full" style={{ background: '#facc15' }} /> হলুদ = লো
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {LEVELS.map((x) => {
          const on = f.key === x.key
          return (
            <button
              key={x.key}
              onClick={() => setF(x)}
              className="rounded-xl border px-4 py-2 text-sm transition"
              style={
                on
                  ? { borderColor: x.color, background: x.color + '26', color: '#fff', boxShadow: `0 0 18px ${x.color}33` }
                  : { borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }
              }
            >
              <i className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: x.color }} />
              {x.label}
            </button>
          )
        })}
      </div>

      <p className="text-xs" style={{ color: f.color }}>
        {f.note}
      </p>

      <div className="glass overflow-hidden p-1" style={{ height: 'calc(100vh - 340px)', minHeight: 480 }}>
        <TVWidget
          src="https://s3.tradingview.com/external-embedding/embed-widget-events.js"
          config={{
            colorTheme: 'dark',
            isTransparent: true,
            locale: 'en',
            width: '100%',
            height: '100%',
            importanceFilter: f.importance,
            currencyFilter: f.currencies,
          }}
        />
      </div>
    </div>
  )
}
