import { useId } from 'react'
import { Zap, Wifi, MapPin, Terminal, BatteryCharging } from 'lucide-react'
import { NetworkArt } from './art'
import sample from '../../examples/invoice-review.json'

function Cabinet() {
  const id = useId()
  return (
    <g>
      <defs>
        <linearGradient id={id + 'metal'} x2=".6" y2="1">
          <stop stopColor="#9bc2d0" />
          <stop offset=".5" stopColor="#3f6d80" />
          <stop offset="1" stopColor="#234659" />
        </linearGradient>
        <linearGradient id={id + 'box'} x2="1" y2="0">
          <stop stopColor="#163249" />
          <stop offset=".7" stopColor="#386179" />
          <stop offset="1" stopColor="#153d54" />
        </linearGradient>
      </defs>
      <ellipse cx="275" cy="316" rx="178" ry="24" fill="#021621" opacity=".6" />
      <path d="M152 81 212 43 414 62 358 102Z" fill={'url(#' + id + 'metal)'} />
      <path d="M358 102 414 62V278L358 332Z" fill={'url(#' + id + 'box)'} />
      <path d="M152 81 358 102V332L152 308Z" fill={'url(#' + id + 'metal)'} />
      <g transform="matrix(1 .105 0 1 157 88)">
        <rect width="195" height="214" rx="4" fill="#132d40" stroke="#87a6af" />
        <rect x="5" y="4" width="185" height="44" rx="4" fill="#02131d" />
        <Zap x="12" y="13" size={24} fill="cyan" color="cyan" />
        <text x="45" y="31" fontSize="16" fontWeight="800" letterSpacing="1.5" fill="white">
          OpenKindo
        </text>
        <Wifi x="160" y="16" size={19} color="cyan" />
        {Array.from({ length: 12 }, (_, i) => (
          <g
            key={i}
            transform={'translate(' + (6 + (i % 3) * 62) + ' ' + (54 + Math.floor(i / 3) * 39) + ')'}
          >
            <rect width="59" height="36" rx="3" fill="#030e18" stroke="#436378" />
            <rect x="3" y="3" width="53" height="29" rx="2" fill={'url(#' + id + 'box)'} />
            <rect x="10" y="8" width="38" height="5" rx="2" fill="#02131c" />
            <rect
              x="10"
              y="8"
              width={i === 8 ? 8 : 34}
              height="4"
              fill={i === 8 ? '#ffb745' : '#3effdf'}
              rx="2"
            />
            <path d="M19 23H41" stroke="#061a27" strokeWidth="5" strokeLinecap="round" />
          </g>
        ))}
      </g>
      <g transform="matrix(1 -.83 0 1 366 118)" stroke="#001a24" strokeWidth="3">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={'M5 ' + i * 6 + 'h30'} />
        ))}
      </g>
      <BatteryCharging x="60" y="110" size={50} color="#67fcff" />
      <path d="M62 170H124L177 224" stroke="cyan" fill="none" />
      <circle cx="177" cy="224" r="4" fill="cyan" />
      <path d="M388 198L438 148H510" stroke="cyan" fill="none" />
      <text x="457" y="134" fontSize="16" fill="white">
        92%
      </text>
    </g>
  )
}

function Coverage() {
  return (
    <g>
      <g transform="rotate(-21 280 190)" stroke="#26617c" strokeWidth="5">
        {Array.from({ length: 56 }, (_, i) => (
          <rect
            key={i}
            x={(i % 8) * 110 - 134}
            y={Math.floor(i / 8) * 92 - 123}
            width="90"
            height="72"
            rx="7"
            fill="#0d4259"
          />
        ))}
        <path d="M-40 157h345v92h340" stroke="#00daec" strokeWidth="9" fill="none" />
        <path
          d="M-40 157h345v92h340"
          stroke="white"
          strokeWidth="4"
          strokeDasharray="18 60"
          className="signal"
          fill="none"
        />
      </g>
      {[
        [105, 224],
        [291, 146],
        [458, 185]
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
          <ellipse rx="67" ry="31" stroke="#03edff" fill="#00ceff35" />
          <ellipse rx="28" ry="12" fill="#00e5ff60" />
          <MapPin x="-28" y="-52" size="56" fill="#023141" stroke="#72efff" />
        </g>
      ))}
    </g>
  )
}

function Graph({ financial }: { financial: boolean }) {
  return (
    <g>
      <rect x="50" y="47" width="460" height="285" rx="15" fill="#061e2e" stroke="#39708a" />
      <text x="82" y="87" fontSize="15" fontWeight="bold" fill="#83eaff" letterSpacing="2">
        {financial ? 'REVENUE  /  CNY' : 'CONNECTED ASSETS'}
      </text>
      <text x="82" y="134" fontSize="27" fontWeight="bold" fill="white">
        {financial ? 'INV-42' : 'SWAP-01'}
      </text>
      <text x="465" textAnchor="end" y="131" fontSize="16" fill="#48f6e2">
        {financial ? 'Billing' : '● Online'}
      </text>
      {[165, 203, 241, 279].map((y) => (
        <path key={y} d={'M82 ' + y + 'H478'} stroke="#265268" strokeDasharray="4 3" />
      ))}
      {financial ? (
        sample.sandboxes.map((s, i) => (
          <g key={s.org} transform={'translate(82 ' + (182 + i * 63) + ')'}>
            <text y="5" fill="white" fontSize="14">
              Sandbox {s.org}
            </text>
            <rect
              y="14"
              width={s.invoice.OutstandingMinor__c / 4}
              height="15"
              rx="4"
              fill={i ? '#5089ff' : '#00daec'}
            />
            <text x="390" y="27" fill="white" textAnchor="end" fontSize="17">
              {(s.invoice.OutstandingMinor__c / 100).toFixed(2)}
            </text>
          </g>
        ))
      ) : (
        <>
          <path
            d="M82 237 110 240 127 205 160 227 190 211 205 215 246 160 263 178 284 168 303 202 325 198 360 238 390 243 410 174 434 181 455 166 478 168V279H82Z"
            fill="#00ffff20"
            stroke="#00edff"
            strokeWidth="2"
          />
          <text x="82" y="305" fontSize="13" fill="#8faebe">
            00:00　　　 06:00　　　 12:00　　　 18:00　　　 24:00
          </text>
        </>
      )}
    </g>
  )
}

function Code() {
  const invoice = sample.sandboxes[0]!.invoice
  const lines = JSON.stringify({ ...invoice, attributes: undefined }, null, 2).split('\n')
  return (
    <g>
      <rect x="46" y="50" width="468" height="280" fill="#00101e" rx="10" stroke="#39708a" />
      <Terminal x="70" y="70" size="22" stroke="#61f6ff" />
      <text x="106" y="86" fill="#79f6ff" fontSize="16">
        OpenKindo / Sandbox A
      </text>
      <path stroke="#285068" d="M46 108H514" />
      <g fontFamily="monospace" fontSize="15" xmlSpace="preserve">
        {lines.map((line, i) => (
          <g transform={'translate(75 ' + (149 + i * 28) + ')'} key={i}>
            <text fill="#517389">{i + 1}</text>
            <text x="34" fill="#acfcdd">
              {line}
            </text>
          </g>
        ))}
      </g>
    </g>
  )
}

export function Illustration({ index }: { index: number }) {
  return (
    <div className="illustration">
      {index === 1 ? (
        <NetworkArt variant={1} />
      ) : (
        <svg viewBox="0 0 560 380" aria-hidden="true" className="w-full">
          {index === 5 ? (
            <Cabinet />
          ) : index === 2 ? (
            <Coverage />
          ) : index === 4 ? (
            <Code />
          ) : (
            <Graph financial={index === 3} />
          )}
        </svg>
      )}
    </div>
  )
}
