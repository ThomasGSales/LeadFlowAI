import { useState, useCallback } from 'react'
import { MIDDLEWARE_URL, TENANT_ID, TENANT_API_KEY } from './config'
import AreaSelector from './components/AreaSelector'
import InputForm from './components/InputForm'
import SkeletonCard from './components/SkeletonCard'
import ResultCard from './components/ResultCard'
import ErrorCard from './components/ErrorCard'

export default function App() {
  const [state,  setState]  = useState('selecting') // selecting | idle | loading | result | error
  const [area,   setArea]   = useState(null)
  const [result, setResult] = useState(null)

  const handleAreaSelect = useCallback((selectedArea) => {
    setArea(selectedArea)
    setState('idle')
  }, [])

  const handleChangeArea = useCallback(() => {
    setState('selecting')
  }, [])

  const handleSubmit = useCallback(async (payload) => {
    setState('loading')
    try {
      const res = await fetch(`${MIDDLEWARE_URL}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': TENANT_ID,
          'x-api-key':   TENANT_API_KEY,
        },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()
      setResult(data)
      setState('result')
    } catch (err) {
      console.error('[LeadFlow] Webhook error:', err)
      setState('error')
    }
  }, [])

  const handleReset = useCallback(() => {
    setState('selecting')
    setArea(null)
    setResult(null)
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '24px 16px',
    }}>
      {/* Ambient glow */}
      <div style={{
        position: 'fixed', top: '35%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 700, height: 420, pointerEvents: 'none',
        background: 'radial-gradient(ellipse, rgba(37,99,235,0.07) 0%, transparent 68%)',
      }} />

      {/* Brand */}
      <div style={{ marginBottom: 44, textAlign: 'center', userSelect: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2.5 8.5 6 12 13.5 4" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span style={{ fontSize: 21, fontWeight: 700, color: '#fff', letterSpacing: '-0.03em' }}>
            LeadFlow <span style={{ color: '#3b82f6' }}>AI</span>
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: '#374151' }}>
          Inteligência de leads em segundos
        </p>
      </div>

      {/* State machine */}
      <div style={{ width: '100%', maxWidth: 520 }}>
        {state === 'selecting' && (
          <AreaSelector onSelect={handleAreaSelect} initialArea={area} />
        )}
        {state === 'idle' && (
          <InputForm area={area} onChangeArea={handleChangeArea} onSubmit={handleSubmit} />
        )}
        {state === 'loading' && <SkeletonCard />}
        {state === 'result'  && result && <ResultCard data={result} onReset={handleReset} />}
        {state === 'error'   && <ErrorCard onReset={handleReset} />}
      </div>

      <p style={{ marginTop: 32, fontSize: 11, color: '#1f2937' }}>
        LeadFlow AI © 2025 — Análise de leads potencializada por IA
      </p>
    </div>
  )
}
