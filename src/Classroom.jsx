import React, { useEffect, useState, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  UserRoundSearch,
  Users,
  TrafficCone,
  Presentation,
  QrCode,
  Dices,
  Trophy,
  Megaphone,
  Mic,
  Minus,
  Plus,
  Eraser,
  Undo2,
  Download,
  Timer,
  Maximize,
  Minimize,
} from 'lucide-react'
import { Dialog, Icon } from './shared'

const tools = [
  ['pick', '隨機點名', UserRoundSearch],
  ['groups', '隨機分組', Users],
  ['message', '投影公告', Megaphone],
  ['board', '電子白板', Presentation],
  ['qr', 'QR Code', QrCode],
  ['signal', '課堂號誌', TrafficCone],
  ['score', '分組計分', Trophy],
  ['dice', '擲骰子', Dices],
  ['noise', '音量計', Mic],
  ['pomodoro', '番茄鐘', Timer],
]
function shuffled(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[k]] = [copy[k], copy[i]]
  }
  return copy
}

function Board({ data, set }) {
  const canvas = useRef(),
    drawing = useRef(null)
  const [color, change] = useState('#362317')
  const [width, size] = useState(6)
  const paint = () => {
    const c = canvas.current.getContext('2d')
    c.fillStyle = 'white'
    c.fillRect(0, 0, 1600, 900)
    for (const line of data) {
      c.strokeStyle = line.color
      c.lineWidth = line.width
      c.lineJoin = c.lineCap = 'round'
      c.beginPath()
      c.moveTo(...line.points[0])
      for (const p of line.points) c.lineTo(...p)
      c.stroke()
    }
  }
  useEffect(paint, [data])
  function draw(e) {
    if (!drawing.current) return
    const r = canvas.current.getBoundingClientRect()
    drawing.current.points.push([
      ((e.clientX - r.left) * 1600) / r.width,
      ((e.clientY - r.top) * 900) / r.height,
    ])
    paint()
  }
  return (
    <>
      <div className="chips">
        {['#362317', '#c53921', '#196789', '#087e5c'].map((c) => (
          <button
            key={c}
            aria-label={'筆色 ' + c}
            style={{ background: c }}
            aria-pressed={color === c}
            onClick={() => change(c)}
          />
        ))}
        <Icon label="橡皮擦" icon={Eraser} aria-pressed={color === 'white'} onClick={() => change('white')} />
        <input
          type="range"
          min="2"
          max="28"
          value={width}
          aria-label="筆畫粗細"
          onChange={(e) => size(+e.target.value)}
        />
        <Icon label="復原" icon={Undo2} disabled={!data.length} onClick={() => set(data.slice(0, -1))} />
        <button onClick={() => set([])}>清空</button>
        <Icon
          label="下載圖片"
          icon={Download}
          onClick={() => {
            const a = document.createElement('a')
            a.download = '時墨白板.png'
            a.href = canvas.current.toDataURL()
            a.click()
          }}
        />
      </div>
      <canvas
        ref={canvas}
        width={1600}
        height={900}
        aria-label="繪圖區"
        onPointerDown={(e) => {
          if (drawing.current) return
          canvas.current.setPointerCapture(e.pointerId)
          const r = canvas.current.getBoundingClientRect()
          const p = [((e.clientX - r.left) * 1600) / r.width, ((e.clientY - r.top) * 900) / r.height]
          drawing.current = { width: color === 'white' ? 48 : width, color, points: [p, p] }
          set([...data, drawing.current])
        }}
        onPointerMove={draw}
        onLostPointerCapture={() => (drawing.current = null)}
      />
    </>
  )
}

function Noise() {
  const [status, set] = useState('ready')
  const [level, show] = useState(0)
  const [limit, adjust] = useState(60)
  useEffect(() => {
    if (status !== 'on') return
    let stream,
      ctx,
      frame,
      cancelled = false
    async function start() {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }
      ctx = new AudioContext()
      const node = ctx.createAnalyser()
      ctx.createMediaStreamSource(stream).connect(node)
      const buf = new Float32Array(node.fftSize)
      function read() {
        node.getFloatTimeDomainData(buf)
        const rms = Math.sqrt(buf.reduce((a, x) => a + x * x, 0) / buf.length)
        show(Math.max(0, Math.min(100, Math.round(100 + 40 * Math.log10(rms)))))
        frame = requestAnimationFrame(read)
      }
      read()
    }
    start().catch(() => {
      if (!cancelled) set('error')
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      ctx?.close()
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [status])
  return (
    <>
      <p>使用麥克風顯示相對音量，僅在本機分析。關閉工具即停止，不儲存錄音。數值非分貝。</p>
      {status === 'on' && (
        <>
          <div className="result" style={{ color: level > limit ? '#b6321c' : '#146249' }}>
            {level > limit ? '請降低音量' : '音量適中'}
          </div>
          <progress value={level} max="100" />
          <label>
            提示門檻 {limit}%<input type="range" value={limit} onChange={(e) => adjust(+e.target.value)} />
          </label>
        </>
      )}
      {status === 'error' && <p role="alert">找不到可用的麥克風，請檢查權限及裝置。</p>}
      <button className="primary" onClick={() => set(status === 'on' ? 'ready' : 'on')}>
        {status === 'on' ? '停止偵測' : '啟用麥克風'}
      </button>
    </>
  )
}

export default function Classroom({ tool, select, close, store, edit, plan }) {
  const [big, expand] = useState(false)
  const d = store.current
  const [, render] = useState(0)
  function change(patch) {
    Object.assign(d, patch)
    render((n) => n + 1)
  }
  const names = d.list
    .split(/[\n,，、]+/)
    .map((x) => x.trim())
    .filter(Boolean)
  const title = tools.find((t) => t[0] === tool)?.[1]
  const pick = tool === 'pick'
  function reset(list) {
    change({ list, chosen: [], teams: [] })
  }
  function run() {
    if (pick) {
      const remaining = names.map((_, i) => i).filter((i) => !d.chosen.includes(i))
      change({ chosen: [shuffled(remaining)[0], ...d.chosen] })
    } else {
      const teams = Array.from({ length: Math.min(d.count, names.length) }, () => [])
      shuffled(names).forEach((v, i) => teams[i % teams.length].push(v))
      change({ teams })
    }
  }
  return (
    <Dialog
      title={title || '課堂工具'}
      close={close}
      back={title ? () => select('tools') : null}
      wide={big || tool === 'board'}
    >
      {!title ? (
        <div className="toolGrid">
          {tools.map(([id, label, Glyph]) => (
            <button
              key={id}
              onClick={() => (id === 'message' ? edit() : id === 'pomodoro' ? plan() : select(id))}
            >
              <Glyph />
              {label}
            </button>
          ))}
        </div>
      ) : (
        <>
          {tool !== 'board' && (
            <button className="expand" onClick={() => expand(!big)}>
              {big ? <Minimize /> : <Maximize />}
              {big ? '縮小' : '放大投影'}
            </button>
          )}
          {(pick || tool === 'groups') && (
            <>
              {pick && (
                <div className="result" aria-live="polite">
                  {names[d.chosen[0]] || '準備抽籤'}
                </div>
              )}
              {!pick && d.teams.length > 0 && (
                <div className="teams">
                  {d.teams.map((g, i) => (
                    <p key={i}>
                      <b>第 {i + 1} 組</b>
                      <br />
                      {g.join('、')}
                    </p>
                  ))}
                </div>
              )}
              {!big && (
                <>
                  <label>
                    名單（每人一行，或以逗號分隔）
                    <textarea
                      value={d.list}
                      rows={4}
                      maxLength={6000}
                      placeholder="貼上名單或使用座號"
                      onChange={(e) => reset(e.target.value)}
                    />
                  </label>
                  <div className="entry">
                    座號 1 到
                    <input
                      type="number"
                      aria-label="最後座號"
                      min="1"
                      max="500"
                      value={d.last}
                      onChange={(e) => change({ last: e.target.value })}
                    />
                    <button
                      className="soft"
                      disabled={d.last < 1 || d.last > 500}
                      onClick={() =>
                        reset(Array.from({ length: +d.last }, (_, i) => i + 1 + ' 號').join('\n'))
                      }
                    >
                      使用座號
                    </button>
                  </div>
                </>
              )}
              <div className="entry">
                共 {names.length} 人{' '}
                {pick ? (
                  '・已抽 ' + d.chosen.length + ' 人'
                ) : (
                  <>
                    <input
                      aria-label="組數"
                      type="number"
                      value={d.count}
                      min="1"
                      max="100"
                      onChange={(e) => change({ count: e.target.value })}
                    />
                    組
                  </>
                )}
                <button className="soft" onClick={() => reset(d.list)}>
                  重抽全部
                </button>
              </div>
              <button
                className="primary"
                disabled={
                  pick
                    ? d.chosen.length === names.length
                    : !names.length ||
                      d.count < 1 ||
                      d.count > 100 ||
                      Number(d.count) > names.length ||
                      !Number.isInteger(+d.count)
                }
                onClick={run}
              >
                {pick ? '抽出下一位' : '開始分組'}
              </button>
              {pick && !big && d.chosen.length > 0 && (
                <small>已抽出 {d.chosen.map((i) => names[i]).join('、')}</small>
              )}
            </>
          )}
          {tool === 'qr' && (
            <>
              <div className="center">
                {d.url && <QRCodeSVG value={d.url} size={big ? 480 : 250} marginSize={4} />}
              </div>
              <label>
                網址或文字
                <input
                  maxLength={500}
                  value={d.url}
                  placeholder="https://"
                  onChange={(e) => change({ url: e.target.value })}
                />
              </label>
            </>
          )}
          {tool === 'board' && <Board data={d.lines} set={(lines) => change({ lines })} />}
          {tool === 'noise' && <Noise />}
          {tool === 'dice' && (
            <>
              <div className="result">{d.rolls.map((v) => String.fromCodePoint(0x267f + v))}</div>
              <div className="entry">
                骰子數量
                <select value={d.dice} onChange={(e) => change({ dice: +e.target.value, rolls: [] })}>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                合計 {d.rolls.reduce((a, b) => a + b, 0)}
              </div>
              <button
                className="primary"
                onClick={() =>
                  change({ rolls: Array.from({ length: d.dice }, () => 1 + Math.floor(Math.random() * 6)) })
                }
              >
                擲骰子
              </button>
            </>
          )}
          {tool === 'signal' && (
            <>
              <div className="result" style={{ color: ['#ae301e', '#805800', '#156240'][d.signal] }}>
                {['保持安靜', '輕聲討論', '自由討論'][d.signal]}
              </div>
              <div className="signals">
                {['#e9452c', '#ffbf22', '#1aa565'].map((color, i) => (
                  <button
                    key={i}
                    aria-label={['紅燈', '黃燈', '綠燈'][i]}
                    aria-pressed={d.signal === i}
                    style={{ background: color }}
                    onClick={() => change({ signal: i })}
                  />
                ))}
              </div>
            </>
          )}
          {tool === 'score' && (
            <>
              {d.scores.map(({ name, n }, i) => {
                const update = (patch) =>
                  change({ scores: d.scores.map((s, j) => (i === j ? { ...s, ...patch } : s)) })
                return (
                  <div className="entry score" key={i}>
                    <input
                      maxLength={12}
                      aria-label={'組名 ' + (i + 1)}
                      value={name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                    <Icon icon={Minus} label="減一分" onClick={() => update({ n: n - 1 })} />
                    <b>{n}</b>
                    <Icon icon={Plus} label="加一分" onClick={() => update({ n: n + 1 })} />
                  </div>
                )
              })}
              <div className="chips">
                <button
                  disabled={d.scores.length >= 10}
                  onClick={() =>
                    change({ scores: [...d.scores, { name: '第 ' + (d.scores.length + 1) + ' 組', n: 0 }] })
                  }
                >
                  增加一組
                </button>
                <button
                  disabled={d.scores.length <= 2}
                  onClick={() => change({ scores: d.scores.slice(0, -1) })}
                >
                  移除末組
                </button>
                <button onClick={() => change({ scores: d.scores.map((s) => ({ ...s, n: 0 })) })}>
                  分數歸零
                </button>
              </div>
            </>
          )}
        </>
      )}
    </Dialog>
  )
}

export const classroomData = () => ({
  list: '',
  last: 30,
  count: 4,
  chosen: [],
  teams: [],
  rolls: [],
  dice: 1,
  signal: 0,
  lines: [],
  url: location.origin,
  scores: [
    { name: '第一組', n: 0 },
    { name: '第二組', n: 0 },
  ],
})
