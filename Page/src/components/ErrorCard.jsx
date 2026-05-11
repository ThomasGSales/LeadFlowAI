export default function ErrorCard({ onReset }) {
  return (
    <div
      className="glass animate-enter"
      style={{
        borderRadius: 20,
        padding: 32,
        textAlign: 'center',
        border: '1px solid rgba(239,68,68,0.18)',
      }}
    >
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: 'rgba(239,68,68,0.1)',
        border: '1px solid rgba(239,68,68,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 16px', fontSize: 22,
      }}>
        ⚠
      </div>

      <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 600, color: '#f9fafb' }}>
        Não foi possível concluir a análise
      </h3>
      <p style={{ margin: '0 0 24px', fontSize: 14, color: '#6b7280', lineHeight: 1.6 }}>
        Tente novamente em alguns instantes. Se o problema persistir, verifique sua conexão.
      </p>

      <button
        onClick={onReset}
        className="btn-primary"
        style={{
          border: 'none', borderRadius: 10, padding: '10px 28px',
          cursor: 'pointer', color: '#fff', fontSize: 14, fontWeight: 600,
        }}
      >
        Tentar novamente
      </button>
    </div>
  )
}
