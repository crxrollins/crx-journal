import { useEffect, useRef, memo } from 'react'

function TVWidget({ src, config, height = '100%' }) {
  const box = useRef(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    el.innerHTML = ''

    const inner = document.createElement('div')
    inner.className = 'tradingview-widget-container__widget'
    inner.style.height = 'calc(100% - 4px)'
    inner.style.width = '100%'
    el.appendChild(inner)

    const s = document.createElement('script')
    s.src = src
    s.type = 'text/javascript'
    s.async = true
    s.innerHTML = JSON.stringify(config)
    el.appendChild(s)

    return () => {
      el.innerHTML = ''
    }
  }, [src, JSON.stringify(config)])

  return (
    <div
      ref={box}
      className="tradingview-widget-container"
      style={{ height, width: '100%' }}
    />
  )
}

export default memo(TVWidget)
