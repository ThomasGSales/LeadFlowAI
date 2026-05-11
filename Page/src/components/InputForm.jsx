import { useState, useEffect, useRef } from 'react'
import {
  validateEmail,
  validateDomain,
  validateCompanyName,
  validateLinkedIn,
} from '../utils/validation'

const INPUT_TYPES = [
  {
    id:          'email',
    label:       'E-mail',
    longLabel:   'E-mail corporativo',
    placeholder: 'voce@empresa.com',
    inputType:   'email',
    validate:    validateEmail,
    hint:        'Apenas e-mails corporativos são aceitos',
  },
  {
    id:          'domain',
    label:       'Domínio',
    longLabel:   'Domínio da empresa',
    placeholder: 'empresa.com.br',
    inputType:   'text',
    validate:    validateDomain,
    hint:        'Ex: microsoft.com, empresa.com.br',
  },
  {
    id:          'company',
    label:       'Empresa',
    longLabel:   'Nome da empresa',
    placeholder: 'Nome da empresa',
    inputType:   'text',
    validate:    validateCompanyName,
    hint:        'Nome oficial ou nome fantasia',
  },
  {
    id:          'linkedin',
    label:       'LinkedIn',
    longLabel:   'LinkedIn da empresa',
    placeholder: 'linkedin.com/company/empresa',
    inputType:   'url',
    validate:    validateLinkedIn,
    hint:        'URL da página da empresa no LinkedIn',
  },
]

function buildPayload(area, activeType, primaryValue, extras) {
  const payload = { area: area.id, areaLabel: area.label }

  // Primary field (always wins over extras)
  if (activeType === 'email') {
    payload.email  = primaryValue.trim().toLowerCase()
    payload.domain = primaryValue.split('@')[1].toLowerCase()
  } else if (activeType === 'domain') {
    payload.domain = primaryValue.trim().toLowerCase()
  } else if (activeType === 'company') {
    payload.companyName = primaryValue.trim()
  } else if (activeType === 'linkedin') {
    payload.linkedin = primaryValue.trim()
  }

  // Extra fields — only fill gaps left by primary
  if (extras.email?.trim() && !payload.email) {
    payload.email  = extras.email.trim().toLowerCase()
    payload.domain = payload.domain ?? extras.email.split('@')[1].toLowerCase()
  }
  if (extras.domain?.trim()   && !payload.domain)       payload.domain      = extras.domain.trim().toLowerCase()
  if (extras.company?.trim()  && !payload.companyName)  payload.companyName = extras.company.trim()
  if (extras.linkedin?.trim() && !payload.linkedin)     payload.linkedin    = extras.linkedin.trim()

  return payload
}

export default function InputForm({ area, onChangeArea, onSubmit }) {
  const [activeType,    setActiveType]    = useState('email')
  const [primaryValue,  setPrimaryValue]  = useState('')
  const [touched,       setTouched]       = useState(false)
  const [showExtra,     setShowExtra]     = useState(false)
  const [extras,        setExtras]        = useState({ email: '', domain: '', company: '', linkedin: '' })
  const inputRef = useRef(null)

  // Reset primary field when switching input type
  useEffect(() => {
    setPrimaryValue('')
    setTouched(false)
  }, [activeType])

  useEffect(() => {
    inputRef.current?.focus()
  }, [activeType])

  const typeDef     = INPUT_TYPES.find((t) => t.id === activeType)
  const primaryError = typeDef.validate(primaryValue)
  const isValid      = primaryValue.length > 0 && !primaryError
  const showError    = touched && !!primaryError && primaryValue.length > 0

  const borderColor = showError  ? 'rgba(239,68,68,0.5)'
                    : isValid    ? 'rgba(37,99,235,0.5)'
                    :              'rgba(255,255,255,0.08)'

  const boxShadow   = showError  ? '0 0 0 3px rgba(239,68,68,0.12)'
                    : isValid    ? '0 0 0 3px rgba(37,99,235,0.14)'
                    :              'none'

  const handleSubmit = () => {
    setTouched(true)
    if (!isValid) return
    onSubmit(buildPayload(area, activeType, primaryValue, showExtra ? extras : {}))
  }

  const extraTypes = INPUT_TYPES.filter((t) => t.id !== activeType)

  return (
    <div className="glass animate-enter" style={{ borderRadius: 20, padding: 32 }}>

      {/* Area badge + back link */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={{
          fontSize: 12, fontWeight: 500, color: '#60a5fa',
          background: 'rgba(37,99,235,0.12)',
          border: '1px solid rgba(37,99,235,0.25)',
          padding: '3px 10px', borderRadius: 20,
        }}>
          {area.label}
        </span>
        <button
          onClick={onChangeArea}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 12, color: '#4b5563', fontWeight: 500,
            display: 'flex', alignItems: 'center', gap: 4,
            padding: '2px 0', transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#9ca3af' }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#4b5563' }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M7.5 1.5 2.5 6l5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Alterar área
        </button>
      </div>

      <h1 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 700, color: '#fff', letterSpacing: '-0.025em' }}>
        Analise um lead
      </h1>
      <p style={{ margin: '0 0 20px', fontSize: 14, color: '#6b7280', lineHeight: 1.55 }}>
        Informe o que você tiver sobre a empresa — quanto mais dados, mais precisa a análise.
      </p>

      {/* Input type tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        {INPUT_TYPES.map((type) => {
          const active = activeType === type.id
          return (
            <button
              key={type.id}
              onClick={() => setActiveType(type.id)}
              style={{
                flex: 1,
                background: active ? 'rgba(37,99,235,0.15)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${active ? 'rgba(37,99,235,0.4)' : 'rgba(255,255,255,0.07)'}`,
                borderRadius: 8,
                padding: '7px 4px',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: active ? 600 : 500,
                color: active ? '#60a5fa' : '#6b7280',
                transition: 'all 0.15s',
              }}
            >
              {type.label}
            </button>
          )
        })}
      </div>

      {/* Primary field */}
      <div style={{ marginBottom: 6 }}>
        <div style={{ position: 'relative' }}>
          <input
            ref={inputRef}
            type={typeDef.inputType}
            value={primaryValue}
            onChange={(e) => setPrimaryValue(e.target.value)}
            onBlur={() => setTouched(true)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder={typeDef.placeholder}
            style={{
              width: '100%',
              background: 'rgba(255,255,255,0.04)',
              border: `1.5px solid ${borderColor}`,
              borderRadius: 12,
              padding: '13px 44px 13px 14px',
              fontSize: 15,
              color: '#fff',
              caretColor: '#3b82f6',
              boxShadow,
              transition: 'border-color 0.2s, box-shadow 0.2s',
            }}
          />
          {/* Right validation icon */}
          {primaryValue.length > 0 && (
            <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }}>
              {isValid ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" fill="rgba(16,185,129,0.14)" stroke="#10b981" strokeWidth="1.4" />
                  <path d="M5 8l2 2 4-4" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : showError ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" fill="rgba(239,68,68,0.12)" stroke="#ef4444" strokeWidth="1.4" />
                  <path d="M6 6l4 4M10 6l-4 4" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              ) : null}
            </div>
          )}
        </div>

        {/* Error or hint */}
        {showError ? (
          <p className="animate-fade" style={{
            margin: '7px 0 0', fontSize: 12, color: '#f87171',
            display: 'flex', alignItems: 'center', gap: 5, lineHeight: 1.4,
          }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
              <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
              <path d="M6 3.5v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="6" cy="9" r="0.6" fill="currentColor" />
            </svg>
            {primaryError}
          </p>
        ) : (
          <p style={{ margin: '7px 0 0', fontSize: 12, color: '#374151' }}>
            {typeDef.hint}
          </p>
        )}
      </div>

      {/* Extra details toggle */}
      <button
        onClick={() => setShowExtra((v) => !v)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 12, color: '#4b5563', fontWeight: 500,
          padding: '12px 0 4px',
          display: 'flex', alignItems: 'center', gap: 5,
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = '#9ca3af' }}
        onMouseLeave={(e) => { e.currentTarget.style.color = '#4b5563' }}
      >
        <svg
          width="12" height="12" viewBox="0 0 12 12" fill="none"
          style={{ transform: showExtra ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
        >
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {showExtra ? 'Ocultar detalhes adicionais' : 'Adicionar mais detalhes'}
      </button>

      {/* Extra fields (optional) */}
      {showExtra && (
        <div className="animate-fade" style={{
          marginTop: 4, marginBottom: 12,
          padding: '14px 0 4px',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}>
          <p style={{ margin: '0 0 12px', fontSize: 11, fontWeight: 600, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Informações adicionais (opcional)
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {extraTypes.map((type) => (
              <div key={type.id}>
                <label style={{
                  display: 'block', fontSize: 11, fontWeight: 500,
                  color: '#4b5563', marginBottom: 5,
                }}>
                  {type.longLabel}
                </label>
                <input
                  type={type.inputType}
                  value={extras[type.id]}
                  onChange={(e) => setExtras((prev) => ({ ...prev, [type.id]: e.target.value }))}
                  placeholder={type.placeholder}
                  style={{
                    width: '100%',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 10,
                    padding: '10px 12px',
                    fontSize: 13,
                    color: '#d1d5db',
                    caretColor: '#3b82f6',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={(e)  => { e.target.style.borderColor = 'rgba(37,99,235,0.35)' }}
                  onBlur={(e)   => { e.target.style.borderColor = 'rgba(255,255,255,0.07)' }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!isValid}
        className="btn-primary"
        style={{
          width: '100%', border: 'none', borderRadius: 12,
          padding: '14px', cursor: isValid ? 'pointer' : 'not-allowed',
          color: '#fff', fontSize: 15, fontWeight: 600,
          letterSpacing: '-0.01em', opacity: isValid ? 1 : 0.38,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          marginTop: showExtra ? 8 : 0,
        }}
      >
        Analisar empresa
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 7h10M7.5 2.5 12 7l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  )
}
