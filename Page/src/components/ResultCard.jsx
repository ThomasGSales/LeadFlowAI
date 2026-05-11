import ScoreRing from './ui/ScoreRing'
import SectorBadge from './ui/SectorBadge'
import Divider from './ui/Divider'
import { scoreColor } from '../utils/validation'

function fitLabel(score) {
  if (score >= 71) return 'Alto Potencial'
  if (score >= 41) return 'Potencial Médio'
  return 'Baixo Potencial'
}

function companyInitials(name) {
  return (name || '??')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function ResultCard({ data, onReset }) {
  const color = scoreColor(data.fitScore)
  const label = fitLabel(data.fitScore)

  return (
    <div className="glass animate-enter" style={{ borderRadius: 20, padding: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14, flexShrink: 0,
            background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 700, color: '#fff', letterSpacing: '0.02em',
          }}>
            {companyInitials(data.companyName)}
          </div>
          <div>
            <h2 style={{ margin: '0 0 7px', fontSize: 20, fontWeight: 700, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              {data.companyName}
            </h2>
            <SectorBadge sector={data.sector} />
          </div>
        </div>

        <button
          onClick={onReset}
          style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, width: 28, height: 28, cursor: 'pointer',
            color: '#6b7280', fontSize: 13,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s', flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#d1d5db'
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#6b7280'
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
          }}
        >
          ✕
        </button>
      </div>

      <Divider />

      {/* Metrics */}
      <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Equipe
          </p>
          <p style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700, color: '#fff', lineHeight: 1 }}>
            {data.teamSize}
          </p>
          <p style={{ margin: 0, fontSize: 12, color: '#4b5563' }}>
            funcionários
          </p>
        </div>

        <div style={{ width: 1, height: 80, background: 'rgba(255,255,255,0.06)', flexShrink: 0 }} />

        <div style={{ flex: 1 }}>
          <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Score de Fit
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ScoreRing score={data.fitScore} />
            <span style={{
              fontSize: 11, fontWeight: 600, color,
              background: `${color}18`,
              border: `1px solid ${color}30`,
              padding: '3px 8px', borderRadius: 12,
            }}>
              {label}
            </span>
          </div>
        </div>
      </div>

      <Divider />

      {/* AI Summary */}
      <div>
        <p style={{ margin: '0 0 10px', fontSize: 11, fontWeight: 600, color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Análise de IA
        </p>
        <p style={{ margin: 0, fontSize: 14, color: '#9ca3af', lineHeight: 1.7 }}>
          {data.summary}
        </p>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
          <span style={{ fontSize: 11, color: '#374151', fontWeight: 500 }}>LeadFlow AI</span>
        </div>
        <button
          onClick={onReset}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 12, color: '#2563eb', fontWeight: 600,
            padding: '4px 10px', borderRadius: 8, transition: 'background 0.2s',
            display: 'flex', alignItems: 'center', gap: 5,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(37,99,235,0.1)' }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'none' }}
        >
          Analisar outro lead
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
