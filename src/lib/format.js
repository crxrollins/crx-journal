export const usd = (n) =>
  (n < 0 ? '-' : '') +
  '$' +
  Math.abs(Number(n) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

export const signed = (n) => (n > 0 ? '+' : '') + usd(n)

export const MARKETS = [
  {
    key: 'crypto',
    label: 'ক্রিপ্টো',
    color: '#22d3ee',
    desc: 'স্পট পোর্টফোলিও আর ফিউচার ট্রেড',
    types: [
      { key: 'spot', label: 'স্পট' },
      { key: 'futures', label: 'ফিউচার' },
    ],
    platforms: ['Binance', 'Bybit', 'OKX', 'Bitget', 'KuCoin', 'Gate.io', 'MEXC', 'Coinbase', 'Kraken', 'অন্যান্য'],
  },
  {
    key: 'forex',
    label: 'ফরেক্স',
    color: '#8b5cf6',
    desc: 'কারেন্সি পেয়ার ট্রেড, লেভারেজ সহ',
    types: [{ key: 'leverage', label: 'লেভারেজ ট্রেড' }],
    platforms: ['Exness', 'IC Markets', 'XM', 'FBS', 'OANDA', 'Pepperstone', 'HFM', 'অন্যান্য'],
  },
  {
    key: 'stock',
    label: 'স্টক',
    color: '#f5c04a',
    desc: 'শেয়ার মার্কেট, সাধারণ আর লেভারেজ ট্রেড',
    types: [
      { key: 'normal', label: 'সাধারণ' },
      { key: 'leverage', label: 'লেভারেজ' },
    ],
    platforms: ['Interactive Brokers', 'eToro', 'Robinhood', 'Webull', 'Trading 212', 'Fidelity', 'অন্যান্য'],
  },
  {
    key: 'commodity',
    label: 'কমোডিটি',
    color: '#16e08a',
    desc: 'সোনা, রুপা, তেল, লেভারেজ সহ',
    types: [
      { key: 'normal', label: 'সাধারণ' },
      { key: 'leverage', label: 'লেভারেজ' },
    ],
    platforms: ['Exness', 'IC Markets', 'XM', 'OANDA', 'Pepperstone', 'অন্যান্য'],
  },
  {
    key: 'binary',
    label: 'বাইনারি',
    color: '#ff4d6d',
    desc: 'বন্ধ হওয়া ট্রেড যোগ করুন, শুধু ফলাফল',
    types: [{ key: 'normal', label: 'সাধারণ' }],
    platforms: ['Quotex', 'IQ Option', 'Pocket Option', 'Olymp Trade', 'Binomo', 'Deriv', 'অন্যান্য'],
  },
]

export const marketOf = (key) => MARKETS.find((m) => m.key === key)
