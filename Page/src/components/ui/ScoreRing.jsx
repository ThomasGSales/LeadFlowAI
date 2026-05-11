import { useState, useEffect } from 'react'
import { scoreColor } from '../../utils/validation'

const R = 45
const CIRCUMFERENCE = 2 * Math.PI * R // ≈ 282.74

export default function ScoreRing({ score }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    let start = null
    const duration = 1500

    const tick = (ts) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(eased * score))
      if (p < 1) requestAnimationFrame(tick)
    }

    requestAnimationFrame(tick)
  }, [score])

  const offset = CIRCUMFERENCE - (display / 100) * CIRCUMFERENCE
  const color = scoreColor(score)

  return (
    <div style={{ position: 'relative', width: 110, height: 110 }}>
      <svg width="110" height="110" viewBox="0 0 110 110">
        {/* Track */}
        <circle
          cx="55" cy="55" r={R}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="8"
        />
        {/* Animated arc */}
        <circle
          cx="55" cy="55" r={R}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: '55px 55px',
            transition: 'stroke-dashoffset 0.04s linear',
          }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: 26, fontWeight: 700, color: '#fff', lineHeight: 1 }}>
          {display}
        </span>
        <span style={{ fontSize: 10, color: '#4b5563', fontWeight: 600, marginTop: 2, letterSpacing: '0.05em' }}>
          /100
        </span>
      </div>
    </div>
  )
}
