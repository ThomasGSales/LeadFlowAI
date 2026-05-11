import { SECTORS } from '../../constants/sectors'

export default function SectorBadge({ sector }) {
  const c = SECTORS[sector] ?? SECTORS.default
  return (
    <span style={{
      background: c.bg,
      color: c.text,
      border: `1px solid ${c.border}`,
      padding: '2px 10px',
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 500,
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
    }}>
      {sector}
    </span>
  )
}
