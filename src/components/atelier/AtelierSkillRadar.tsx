interface RadarAxis {
  axis: string;
  v: number;
}

interface Props {
  axes: RadarAxis[];
}

const SIZE = 220;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = 88;
const RINGS = 5;

function polarToXY(angle: number, radius: number): [number, number] {
  const rad = (angle - 90) * (Math.PI / 180);
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)];
}

export default function AtelierSkillRadar({ axes }: Props) {
  const n = axes.length;
  const angleStep = 360 / n;

  const dataPoints = axes.map((a, i) => {
    const angle = i * angleStep;
    const r = (a.v / 10) * R;
    return polarToXY(angle, r);
  });

  const polygon = dataPoints.map(([x, y]) => `${x},${y}`).join(' ');

  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.18em] font-semibold text-ink-500 mb-4"
         style={{ fontFamily: 'Inter Tight, sans-serif' }}>
        Skill radar
      </p>
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mx-auto"
      >
        {/* concentric rings */}
        {Array.from({ length: RINGS }, (_, ri) => {
          const ringR = ((ri + 1) / RINGS) * R;
          const ringPoints = axes.map((_, i) => {
            const [x, y] = polarToXY(i * angleStep, ringR);
            return `${x},${y}`;
          }).join(' ');
          return (
            <polygon
              key={ri}
              points={ringPoints}
              fill="none"
              stroke="#E8DABD"
              strokeWidth={1}
            />
          );
        })}

        {/* axis lines */}
        {axes.map((_, i) => {
          const [x, y] = polarToXY(i * angleStep, R);
          return (
            <line
              key={i}
              x1={CX} y1={CY}
              x2={x} y2={y}
              stroke="#E8DABD"
              strokeWidth={1}
            />
          );
        })}

        {/* data polygon fill */}
        <polygon
          points={polygon}
          fill="#E08A2A"
          fillOpacity={0.16}
          stroke="#E08A2A"
          strokeWidth={1.5}
        />

        {/* data dots */}
        {dataPoints.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3} fill="#C06E15" />
        ))}

        {/* axis labels */}
        {axes.map((a, i) => {
          const angle = i * angleStep;
          const labelR = R + 18;
          const [x, y] = polarToXY(angle, labelR);
          return (
            <text
              key={i}
              x={x} y={y}
              textAnchor="middle"
              dominantBaseline="central"
              style={{
                fontFamily: 'Inter Tight, sans-serif',
                fontSize: '10px',
                fontWeight: 600,
                fill: '#6B4E35',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {a.axis}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
