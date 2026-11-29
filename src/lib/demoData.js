export const equity = [
  { d: 'Jan', v: 1000 }, { d: 'Feb', v: 1180 }, { d: 'Mar', v: 1090 },
  { d: 'Apr', v: 1420 }, { d: 'May', v: 1610 }, { d: 'Jun', v: 1530 },
  { d: 'Jul', v: 1890 }, { d: 'Aug', v: 2150 }, { d: 'Sep', v: 2040 },
  { d: 'Oct', v: 2480 }, { d: 'Nov', v: 2760 },
]

export const monthly = [
  { m: 'Jan', pnl: 180 }, { m: 'Feb', pnl: -90 }, { m: 'Mar', pnl: 330 },
  { m: 'Apr', pnl: 190 }, { m: 'May', pnl: -80 }, { m: 'Jun', pnl: 360 },
  { m: 'Jul', pnl: 260 }, { m: 'Aug', pnl: -110 }, { m: 'Sep', pnl: 440 },
  { m: 'Oct', pnl: 280 },
]

export const markets = [
  { name: 'Crypto', value: 38, color: '#22d3ee' },
  { name: 'Forex', value: 27, color: '#8b5cf6' },
  { name: 'Stock', value: 18, color: '#f5c04a' },
  { name: 'Commodity', value: 11, color: '#16e08a' },
  { name: 'Binary', value: 6, color: '#ff4d6d' },
]

export const recentTrades = [
  { id: 1, symbol: 'BTC/USDT', market: 'Crypto', side: 'Buy', pnl: 142.5 },
  { id: 2, symbol: 'EUR/USD', market: 'Forex', side: 'Sell', pnl: -38.2 },
  { id: 3, symbol: 'XAU/USD', market: 'Commodity', side: 'Buy', pnl: 96.0 },
  { id: 4, symbol: 'AAPL', market: 'Stock', side: 'Buy', pnl: 54.8 },
  { id: 5, symbol: 'ETH/USDT', market: 'Crypto', side: 'Sell', pnl: -21.4 },
]

export const tickers = [
  { s: 'BTC', p: '97,420', c: 2.31 },
  { s: 'ETH', p: '3,684', c: 1.12 },
  { s: 'EUR/USD', p: '1.0562', c: -0.18 },
  { s: 'GOLD', p: '2,648', c: 0.74 },
  { s: 'SILVER', p: '30.41', c: 1.38 },
  { s: 'AAPL', p: '237.8', c: -0.42 },
  { s: 'TSLA', p: '352.1', c: 3.05 },
  { s: 'SOL', p: '241.6', c: 4.2 },
]

// calendar heatmap: 35 days, positive = profit, negative = loss
export const heat = Array.from({ length: 35 }, (_, i) => {
  const x = Math.sin(i * 1.7) * 100 + Math.cos(i * 0.6) * 60
  return Math.round(x)
})
