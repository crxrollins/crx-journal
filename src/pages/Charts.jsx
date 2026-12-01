import { useEffect, useRef, useState } from 'react'
import { Search, ExternalLink, Maximize2, Minimize2 } from 'lucide-react'
import TVWidget from '../components/TVWidget'

const QUICK = [
  ['BTC', 'BINANCE:BTCUSDT'],
  ['ETH', 'BINANCE:ETHUSDT'],
  ['সোনা', 'OANDA:XAUUSD'],
  ['রুপা', 'OANDA:XAGUSD'],
  ['EUR/USD', 'FX:EURUSD'],
  ['GBP/USD', 'FX:GBPUSD'],
  ['AAPL', 'NASDAQ:AAPL'],
  ['TSLA', 'NASDAQ:TSLA'],
  ['তেল', 'TVC:USOIL'],
]

export default function Charts() {
  const [symbol, setSymbol] = useState('BINANCE:BTCUSDT')
  const [text, setText] = useState('')
  const [full, setFull] = useState(false)
  const box = useRef(null)

  useEffect(() => {
    const onChange = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  function toggleFull() {
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else if (box.current?.requestFullscreen) {
      box.current.requestFullscreen()
    }
  }

  function go(e) {
    e.preventDefault()
    const v = text.trim().toUpperCase()
    if (v) setSymbol(v)
  }

  const tvUrl = 'https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(symbol)

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            <span className="text-gradient">চার্ট ও বিশ্লেষণ</span>
          </h1>
          <p className="text-sm text-slate-400">
            শেয়ার, ক্রিপ্টো, সোনা, রুপা, ফরেক্স, যেকোনো কিছু সার্চ করে বিশ্লেষণ করুন
          </p>
        </div>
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
            <ExternalLink size={16} /> TradingView-তে খুলুন
          </a>
        </div>
      </div>

      <form onSubmit={go} className="flex gap-2">
        <div className="glass flex flex-1 items-center gap-2 px-4">
          <Search size={18} className="text-slate-500" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="সিম্বল লিখুন, যেমন NASDAQ:NVDA বা BINANCE:SOLUSDT"
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </div>
        <button className="glow-btn rounded-xl px-6 text-sm font-semibold text-white">দেখুন</button>
      </form>

      <div className="flex flex-wrap gap-2">
        {QUICK.map(([label, sym]) => (
          <button
            key={sym}
            onClick={() => setSymbol(sym)}
            className={`rounded-lg border px-3 py-1.5 text-xs transition ${
              symbol === sym
                ? 'border-cyan-400 bg-cyan-400/15 text-cyan-200'
                : 'border-white/10 text-slate-400 hover:bg-white/5'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        ref={box}
        className="glass relative overflow-hidden p-1"
        style={full ? { height: '100vh', borderRadius: 0, background: '#04060c' } : { height: 'calc(100vh - 340px)', minHeight: 520 }}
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
  )
}
