const SUMMARY_WIDTHS = [100, 92, 86, 70, 40]

export default function SkeletonCard() {
  return (
    <div className="glass animate-fade" style={{ borderRadius: 20, padding: 32 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
        <div className="skeleton" style={{ width: 52, height: 52, borderRadius: 14, flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <div className="skeleton" style={{ height: 20, width: '55%', marginBottom: 10 }} />
          <div className="skeleton" style={{ height: 22, width: '28%', borderRadius: 20 }} />
        </div>
      </div>

      <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', marginBottom: 24 }} />

      {/* Metrics */}
      <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginBottom: 28 }}>
        <div style={{ flex: 1 }}>
          <div className="skeleton" style={{ height: 11, width: '45%', marginBottom: 12 }} />
          <div className="skeleton" style={{ height: 26, width: '60%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 11, width: '35%' }} />
        </div>
        <div style={{ width: 1, height: 72, background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <div className="skeleton" style={{ width: 90, height: 90, borderRadius: '50%' }} />
        </div>
      </div>

      <div style={{ height: 1, background: 'rgba(255,255,255,0.05)', marginBottom: 20 }} />

      {/* Summary lines */}
      {SUMMARY_WIDTHS.map((w, i) => (
        <div
          key={i}
          className="skeleton"
          style={{ height: 13, width: `${w}%`, marginBottom: i < 4 ? 8 : 0 }}
        />
      ))}

      {/* Loader dots */}
      <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', gap: 4 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="dot"
              style={{ width: 6, height: 6, borderRadius: '50%', background: '#2563eb' }}
            />
          ))}
        </div>
        <span style={{ fontSize: 12, color: '#374151', fontWeight: 500 }}>
          IA analisando a empresa...
        </span>
      </div>
    </div>
  )
}
