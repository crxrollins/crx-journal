import { useState } from 'react'
import TVWidget from '../components/TVWidget'

const FILTERS = [
  { key: 'all', label: 'সব ইভেন্ট', importance: '-1,0,1', currencies: 'USD,EUR,GBP,JPY,AUD,CAD,CHF,NZD,CNY' },
  { key: 'high', label: 'শুধু হাই ইমপ্যাক্ট', importance: '1', currencies: 'USD,EUR,GBP,JPY,AUD,CAD,CHF,NZD,CNY' },
  { key: 'usd', label: 'শুধু USD', importance: '-1,0,1', currencies: 'USD' },
]

export default function News() {
  const [f, setF] = useState(FILTERS[1])

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold">
          <span className="text-gradient">নিউজ ক্যালেন্ডার</span>
        </h1>
        <p className="text-sm text-slate-400">
          আজকের গ্লোবাল ইকোনমিক নিউজ, লাইভ আপডেট সহ। Actual ফোরকাস্টের চেয়ে ভালো হলে সবুজ, খারাপ হলে লাল দেখায়।
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <button
            key={x.key}
            onClick={() => setF(x)}
            className={`rounded-xl border px-4 py-2 text-sm transition ${
              f.key === x.key
                ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                : 'border-white/10 text-slate-400 hover:bg-white/5'
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="glass overflow-hidden p-1" style={{ height: 'calc(100vh - 260px)', minHeight: 480 }}>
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
