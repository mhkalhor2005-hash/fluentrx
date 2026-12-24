import { useState } from 'react'
import type { Chart } from '../../data/study/types'

// Categorical colours checked for colour-blind separation on the app's dark surface; order is fixed.
const C = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b']
const INK = '#e7ecf7', DIM = '#94a3b8', GRID = 'rgba(255,255,255,.09)'

/** Practice charts for Writing Task 1. The numbers are readable without hovering, because the learner has to write about them. */
export function ChartView({ c }: { c: Chart }) {
  const [table, setTable] = useState(false)
  const title = <p className="en mb-3 text-center text-sm font-bold">{c.title}</p>
  if (c.k === 'process') return (
    <div dir="ltr">{title}
      <ol className="en space-y-2">{c.steps.map((s, i) => <li key={i} className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 text-left text-sm"><b className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mint/20 text-mint">{i + 1}</b>{s}</li>)}</ol>
    </div>
  )
  if (c.k === 'table') return <div dir="ltr">{title}<Table cols={c.cols} rows={c.rows} /></div>
  const t = c.k === 'pie'
    ? { cols: ['', ...c.pies.map(p => p.n)], rows: c.pies[0].parts.map(([n], i) => [n, ...c.pies.map(p => `${p.parts[i][1]}%`)]) }
    : { cols: ['', ...c.x], rows: c.series.map(s => [s.n, ...s.v.map(v => `${v}${c.unit}`)]) }
  const names = c.k === 'pie' ? c.pies[0].parts.map(p => p[0]) : c.series.map(s => s.n)
  return (
    <div dir="ltr">
      {title}
      {table ? <Table {...t} /> : (
        <>
          {c.k === 'pie' ? <Pies c={c} /> : c.k === 'line' ? <Lines c={c} /> : <Bars c={c} />}
          <ul className="en mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-slate-300">{names.map((n, i) => <li key={n} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: C[i] }} />{n}</li>)}</ul>
        </>
      )}
      <button dir="rtl" className="mt-3 w-full text-center text-xs font-bold text-slate-400" onClick={() => setTable(!table)}>{table ? 'نمایش نمودار' : 'نمایش جدول عددها'}</button>
    </div>
  )
}

const Table = ({ cols, rows }: { cols: string[]; rows: (string | number)[][] }) => (
  <div className="overflow-x-auto"><table className="en w-full text-sm">
    <thead><tr>{cols.map((c, i) => <th key={i} className="border-b border-white/15 px-2 py-2 text-left text-xs text-slate-400">{c}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, k) => <td key={k} className={`border-b border-white/5 px-2 py-2 text-left tabular-nums ${k ? '' : 'font-bold'}`}>{typeof v === 'number' ? v.toLocaleString('en-US') : v}</td>)}</tr>)}</tbody>
  </table></div>
)

const W = 340, H = 230, L = 34, R = 34, T = 12, B = 26
const scale = (vals: number[]) => { const top = Math.ceil(Math.max(...vals) / 10) * 10; return { top, y: (v: number) => H - B - (v / top) * (H - T - B), ticks: [0, top / 2, top] } }
const Grid = ({ s, unit }: { s: ReturnType<typeof scale>; unit: string }) => <>{s.ticks.map(v => <g key={v}><line x1={L} x2={W - 8} y1={s.y(v)} y2={s.y(v)} stroke={GRID} /><text x={L - 6} y={s.y(v) + 3.5} textAnchor="end" fontSize="10" fill={DIM}>{v}{unit}</text></g>)}</>

function Lines({ c }: { c: Extract<Chart, { k: 'line' | 'bar' }> }) {
  const [at, setAt] = useState<number | null>(null)
  const s = scale(c.series.flatMap(x => x.v))
  const x = (i: number) => L + 14 + (i / (c.x.length - 1)) * (W - L - R - 20)
  // End labels are pushed apart when two lines finish close together.
  const ends = c.series.map((q, i) => ({ i, v: q.v.at(-1)!, y: s.y(q.v.at(-1)!) })).sort((a, b) => a.y - b.y)
  ends.forEach((e, k) => { if (k && e.y - ends[k - 1].y < 12) e.y = ends[k - 1].y + 12 })
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="en w-full" role="img" aria-label={c.title}>
      <Grid s={s} unit={c.unit} />
      {at !== null && <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} stroke="rgba(255,255,255,.35)" />}
      {c.series.map((q, i) => (
        <g key={q.n}>
          <polyline points={q.v.map((v, k) => `${x(k)},${s.y(v)}`).join(' ')} fill="none" stroke={C[i]} strokeWidth="2" strokeLinejoin="round" />
          {q.v.map((v, k) => <circle key={k} cx={x(k)} cy={s.y(v)} r="4" fill={C[i]} stroke="#111831" strokeWidth="2" />)}
        </g>
      ))}
      {at === null && ends.map(e => <text key={e.i} x={x(c.x.length - 1) + 9} y={e.y + 3.5} fontSize="10" fill={INK}>{e.v}{c.unit}</text>)}
      {c.x.map((l, k) => <text key={l} x={x(k)} y={H - 8} textAnchor="middle" fontSize="11" fill={at === k ? INK : DIM}>{l}</text>)}
      {at !== null && <Tip x={x(at)} rows={c.series.map((q, i) => [q.n, `${q.v[at]}${c.unit}`, C[i]])} />}
      {c.x.map((l, k) => <rect key={l} x={x(k) - 32} y={0} width={64} height={H} fill="transparent" onPointerEnter={() => setAt(k)} onPointerLeave={() => setAt(null)} onClick={() => setAt(k)} />)}
    </svg>
  )
}

const Tip = ({ x, rows }: { x: number; rows: [string, string, string][] }) => {
  const w = 108, left = x > W / 2 ? x - w - 10 : x + 10
  return <g pointerEvents="none"><rect x={left} y={T} width={w} height={rows.length * 15 + 10} rx="8" fill="#27325a" />{rows.map(([n, v, c], i) => <g key={n}><rect x={left + 8} y={T + 9 + i * 15} width="7" height="7" rx="2" fill={c} /><text x={left + 20} y={T + 16 + i * 15} fontSize="10" fill={INK}>{n}</text><text x={left + w - 8} y={T + 16 + i * 15} textAnchor="end" fontSize="10" fontWeight="700" fill={INK}>{v}</text></g>)}</g>
}

function Bars({ c }: { c: Extract<Chart, { k: 'line' | 'bar' }> }) {
  const s = scale(c.series.flatMap(x => x.v))
  const gw = (W - L - 10) / c.x.length, bw = Math.min(20, (gw - 14) / c.series.length)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="en w-full" role="img" aria-label={c.title}>
      <Grid s={s} unit={c.unit} />
      {c.x.map((l, k) => {
        const x0 = L + 4 + k * gw + (gw - bw * c.series.length) / 2
        return (
          <g key={l}>
            {c.series.map((q, i) => {
              const h = H - B - s.y(q.v[k]), x = x0 + i * bw + 1, w = bw - 2, r = Math.min(4, h)
              return <g key={q.n}><path d={`M${x},${H - B} v${-(h - r)} q0,${-r} ${r},${-r} h${w - 2 * r} q${r},0 ${r},${r} v${h - r} z`} fill={C[i]} /><text x={x + w / 2} y={s.y(q.v[k]) - 4} textAnchor="middle" fontSize="9.5" fill={INK}>{q.v[k]}</text></g>
            })}
            <text x={L + 4 + k * gw + gw / 2} y={H - 8} textAnchor="middle" fontSize="11" fill={DIM}>{l}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Pies({ c }: { c: Extract<Chart, { k: 'pie' }> }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {c.pies.map(p => {
        let a = -Math.PI / 2
        return (
          <figure key={p.n}>
            <svg viewBox="-62 -62 124 124" className="en w-full" role="img" aria-label={`${c.title}, ${p.n}`}>
              {p.parts.map(([n, v], i) => {
                const a0 = a, a1 = (a += (v / 100) * Math.PI * 2), m = (a0 + a1) / 2
                const pt = (r: number, q: number) => `${(Math.cos(q) * r).toFixed(2)},${(Math.sin(q) * r).toFixed(2)}`
                const out = v < 9
                return <g key={n}><path d={`M0,0 L${pt(46, a0)} A46,46 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(46, a1)} Z`} fill={C[i]} stroke="#111831" strokeWidth="1.5" /><text x={Math.cos(m) * (out ? 54 : 31)} y={Math.sin(m) * (out ? 54 : 31) + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill={out ? INK : '#070b16'}>{v}%</text></g>
              })}
            </svg>
            <figcaption className="en text-center text-sm font-bold">{p.n}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}
