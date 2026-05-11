import { useState } from 'react'
import { AREAS } from '../constants/areas'

export default function AreaSelector({ onSelect, initialArea = null }) {
  const [selected, setSelected] = useState(initialArea)

  return (
    <div className="glass animate-enter" style={{ borderRadius: 20, padding: 32 }}>
      <h1 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, color: '#fff', letterSpacing: '-0.025em' }}>
        Para qual área?
      </h1>
      <p style={{ margin: '0 0 24px', fontSize: 14, color: '#6b7280', lineHeight: 1.55 }}>
        Escolha o segmento para que a IA adapte a análise ao seu contexto.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 24 }}>
        {AREAS.map((area) => {
          const isSelected = selected?.id === area.id
          return (
            <button
              key={area.id}
              onClick={() => setSelected(area)}
              style={{
                background: isSelected ? 'rgba(37,99,235,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1.5px solid ${isSelected ? 'rgba(37,99,235,0.45)' : 'rgba(255,255,255,0.07)'}`,
                borderRadius: 12,
                padding: '12px 14px',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.055)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.13)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
                }
              }}
            >
              <p style={{
                margin: '0 0 3px', fontSize: 13, fontWeight: 600, lineHeight: 1.3,
                color: isSelected ? '#60a5fa' : '#e5e7eb',
              }}>
                {area.label}
              </p>
              <p style={{ margin: 0, fontSize: 11, color: '#4b5563', lineHeight: 1.4 }}>
                {area.description}
              </p>
            </button>
          )
        })}
      </div>

      <button
        onClick={() => selected && onSelect(selected)}
        disabled={!selected}
        className="btn-primary"
        style={{
          width: '100%', border: 'none', borderRadius: 12,
          padding: '14px', cursor: selected ? 'pointer' : 'not-allowed',
          color: '#fff', fontSize: 15, fontWeight: 600,
          letterSpacing: '-0.01em', opacity: selected ? 1 : 0.38,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        }}
      >
        Continuar
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 7h10M7.5 2.5 12 7l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}
