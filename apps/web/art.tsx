import { useId } from 'react'
import {
  Cloud,
  Cpu,
  Boxes,
  Database,
  RadioTower,
  FileCode2,
  Zap,
  MapPin,
  ShieldCheck,
  Package,
  Network
} from 'lucide-react'

// Small repeating texture keeps the hero light even on wide displays.
export function Binary() {
  const id = useId()
  return (
    <svg className="binary" aria-hidden="true">
      <defs>
        <pattern id={id} width="252" height="180" patternUnits="userSpaceOnUse">
          {Array.from({ length: 18 }, (_, i) => (
            <text
              key={i}
              x="0"
              y={9 + i * 10}
              textLength="252"
              lengthAdjust="spacingAndGlyphs"
              fontSize="10"
              fontFamily="monospace"
              fill="white"
            >
              {Array.from({ length: 42 }, (_, j) =>
                Math.sin(i * 47 + j * 137 + j * i) > 0 ? '0' : '1'
              ).join('')}
            </text>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={'url(#' + id + ')'} />
    </svg>
  )
}

const symbols = [
  Cpu,
  RadioTower,
  Cloud,
  ShieldCheck,
  FileCode2,
  Boxes,
  MapPin,
  Zap,
  Database,
  Network,
  Package
]
export function NetworkArt({ variant = 0 }: { variant?: number }) {
  const prefix = useId()
  const ref = (name: string) => 'url(#' + prefix + name + ')'
  const Main = symbols[variant % symbols.length]!
  return (
    <svg viewBox="0 0 560 380" className="w-full" aria-hidden="true">
      <defs>
        <linearGradient id={prefix + 'face'} x2="1" y2="1">
          <stop stopColor="#175b77" />
          <stop offset="1" stopColor="#001424" />
        </linearGradient>
        <linearGradient id={prefix + 'side'}>
          <stop stopColor="#006b87" />
          <stop offset=".5" stopColor="#14394f" />
          <stop offset=".501" stopColor="#00121e" />
          <stop offset="1" stopColor="#004a66" />
        </linearGradient>
        <pattern id={prefix + 'grid'} width="70" height="36" patternUnits="userSpaceOnUse">
          <path d="M0 18 35 0 70 18 35 36Z" fill="none" stroke="#4fc9ed" strokeWidth=".6" opacity=".35" />
        </pattern>
        <radialGradient id={prefix + 'light'}>
          <stop stopColor="#01edff" stopOpacity=".7" />
          <stop offset="1" stopColor="#00d6ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="560" height="380" fill={ref('grid')} />
      <ellipse cx="280" cy="217" rx="228" ry="124" fill={ref('light')} />
      <g fill="none" stroke="#1cefff" strokeWidth="2">
        {[1, -1].map((sign) => (
          <g key={sign} transform={'translate(280 216) scale(' + sign + ' 1)'}>
            <path d="M0 0 105 -54 105 -108 175 -144 M0 0 105 54 105 90 175 126 M70 0 175 -54 245 -18" />
            <path
              className="signal"
              strokeWidth="4"
              stroke="white"
              strokeDasharray="9 220"
              d="M0 0 105 -54 105 -108 175 -144 M0 0 105 54 105 90 175 126 M70 0 175 -54 245 -18"
            />
          </g>
        ))}
      </g>
      {[
        [105, 72],
        [455, 72],
        [35, 198],
        [525, 198],
        [105, 342],
        [455, 342]
      ].map(([x, y], i) => {
        const Icon = symbols[(variant + i + 1) % symbols.length]!
        return (
          <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
            <path d="M-32 -6 0 -23 32 -6V4L0 21 -32 4Z" fill={ref('side')} stroke="#1797ba" />
            <path d="M-32 -6 0 -23 32 -6 0 11Z" fill={ref('face')} stroke="#79edff" />
            <Icon x="-12" y="-36" size={24} color="#e6fbff" />
          </g>
        )
      })}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={'translate(280 ' + (218 - i * 23) + ')'}>
          <path d="M-117 0V15L0 76 117 15V0Z" fill={ref('side')} stroke="#0bbfdc" />
          <path d="M-117 0 0 -61 117 0 0 61Z" fill={ref('face')} stroke="#79edff" strokeWidth="1.5" />
          <path d="M-103 0 0 -53 103 0 0 53Z" stroke="#00d7ee" opacity=".5" fill="none" />
          <path d="M10 62 96 17" stroke="#1cdef7" strokeWidth="3" strokeDasharray="4 4" />
        </g>
      ))}
      <ellipse cx="280" cy="170" rx="93" ry="48" fill={ref('light')} />
      <path
        d="M216 89 280 56 344 89V158L280 192 216 158Z"
        stroke="#4edff7"
        strokeWidth="1.5"
        fill={ref('face')}
      />
      <Main size={68} x={246} y={90} color="#74f7ff" strokeWidth={1.4} />
    </svg>
  )
}
