export const usd = (n) =>
  (n < 0 ? '-' : '') +
  '$' +
  Math.abs(Number(n) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

export const signed = (n) => (n > 0 ? '+' : '') + usd(n)

export const MARKETS = [
  { key: 'crypto', label: 'ক্রিপ্টো', color: '#22d3ee' },
  { key: 'forex', label: 'ফরেক্স', color: '#8b5cf6' },
  { key: 'stock', label: 'স্টক', color: '#f5c04a' },
  { key: 'commodity', label: 'কমোডিটি', color: '#16e08a' },
  { key: 'binary', label: 'বাইনারি', color: '#ff4d6d' },
]
