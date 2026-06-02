interface Stat { label: string; value: string }
interface Props { stats: Stat[] }

export default function AtelierStatBand({ stats }: Props) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 32 }}>
      {stats.map((stat, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{
            fontSize: 11,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: '#6B4E35',
            fontFamily: 'Inter Tight, sans-serif',
            fontWeight: 600,
          }}>
            {stat.label}
          </div>
          <div style={{
            fontFamily: 'Fraunces, Georgia, serif',
            fontSize: 24,
            fontWeight: 500,
            letterSpacing: '-0.01em',
            color: '#1A0F08',
            fontVariationSettings: '"opsz" 60, "SOFT" 20',
          }}>
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  );
}
