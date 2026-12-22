import type { TsuboPoint } from '@/lib/tsubo';

function Figure({ back = false }: { back?: boolean }) {
  return (
    <g transform={`translate(${back ? 226 : 94} 0)`}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M0 32 Q21 32 19 56 C25 51 22 68 17 67 L11 76 Q10 85 15 88 L31 94
            C41 97 43 106 43 120 L48 153 C53 169 53 193 58 210 L63 224
            Q65 232 60 225 L58 223 L61 243 Q60 248 57 243 L54 232 L56 246
            Q54 251 52 245 L49 232 L50 244 Q48 248 46 240 L45 229 L44 238
            Q41 241 41 235 L42 221 L46 210 Q44 192 35 164 L29 142
            Q22 163 27 181 C38 218 35 241 31 270 L28 299
            C27 307 33 317 31 335 L24 383 Q23 392 31 401 Q36 407 29 409
            L13 409 Q9 409 11 400 L12 383 Q11 364 7 339 C5 323 10 313 7 300
            L2 246 L0 230" />
          <g strokeWidth=".85">
            {back ? (
              <path d="M0 72 Q8 71 16 66 M6 77 Q5 93 24 101 M10 116 Q31 109 20 137
                M2 211 Q15 224 28 213 M9 306 Q17 301 25 305 M14 388 L16 397 M52 216 L49 227" />
            ) : (
              <path d="M0 80 Q6 80 12 74 M5 55 Q10 52 14 55 M5 59 Q9 61 13 59
                M2 69 L0 69 M4 73 L0 73 M3 105 Q11 99 28 99 M29 142 L30 119
                M5 194 L30 211 M11 294 Q16 312 24 295 M17 315 L17 368
                M46 211 L57 209 M45 223 L54 218 M53 219 Q51 226 56 229" />
            )}
          </g>
        </g>
      ))}
      {back ? <path d="M0 89 V174 M0 204 V217" strokeWidth=".8" /> : <path d="M0 61 v5 M0 172 v2" />}
    </g>
  );
}

export function BodyMap({ points, selected, onSelect }: {
  points: TsuboPoint[];
  selected: TsuboPoint;
  onSelect: (point: TsuboPoint) => void;
}) {
  return (
    <div role="group" aria-label="人体図" className="relative mx-auto aspect-[320/456] w-full max-w-[24rem]">
      <svg aria-hidden="true" viewBox="0 0 320 456" className="w-full">
        <g fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" className="text-muted">
          <Figure />
          <Figure back />
          <path d="M144 330 C143 320 150 317 150 311 C150 300 159 299 159 311
            Q161 299 166 306 L166 313 Q171 302 173 315 Q179 309 178 321
            Q185 317 181 331 C178 343 174 352 174 364 C174 383 148 386 151 365
            Q155 349 144 330 Z M149 322 Q161 318 174 327" />
        </g>
        <g className="fill-muted text-sm" textAnchor="middle">
          <text x="94" y="440">前面</text>
          <text x="226" y="440">背面</text>
          <text x="160" y="293">足裏</text>
        </g>
        {points.map(({ id, pin, mapCoord: { x, y } }) => (
          <g key={id} className={id === selected.id ? 'text-accent' : 'text-muted'}>
            <line x1={x} y1={y} x2={pin.x} y2={pin.y} stroke="currentColor" strokeWidth={id === selected.id ? 2 : 1} />
            <circle cx={x} cy={y} r="4" fill="currentColor" className="stroke-paper" />
            {id === selected.id && <circle cx={x} cy={y} r="8" fill="none" stroke="currentColor" />}
          </g>
        ))}
      </svg>
      {points.map((point) => (
        <button
          key={point.id}
          type="button"
          aria-label={`${point.indexLabel} ${point.name}（${point.areaLabel}）`}
          aria-pressed={selected.id === point.id}
          aria-controls="tsubo-detail"
          style={{ left: `${point.pin.x / 320 * 100}%`, top: `${point.pin.y / 456 * 100}%` }}
          className="group absolute grid size-[44px] -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-sm active:opacity-75"
          onClick={() => onSelect(point)}
        >
          <span className="grid size-8 place-items-center rounded-sm border border-muted bg-card font-num text-sm font-bold tabular-nums transition-colors duration-150 group-hover:border-accent group-hover:text-accent group-aria-pressed:border-accent group-aria-pressed:bg-accent group-aria-pressed:text-white group-focus-visible:transition-none">
            {point.indexLabel}
          </span>
        </button>
      ))}
    </div>
  );
}
