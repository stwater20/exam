import React, { useEffect, useState, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  UserRoundSearch,
  ClipboardList,
  Armchair,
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
import RollBook from './RollBook'
import { newList, downloadCsv } from './roster'
import { Dialog, Icon } from './shared'

const tools = [
  ['attendance', '出席登記', ClipboardList],
  ['seats', '座位表', Armchair],
  ['pick', '隨機點名', UserRoundSearch],
  ['groups', '隨機分組', Users],
  ['score', '分組計分', Trophy],
  ['dice', '擲骰子', Dices],
  ['message', '投影公告', Megaphone],
  ['board', '電子白板', Presentation],
  ['qr', 'QR Code', QrCode],
  ['signal', '課堂號誌', TrafficCone],
  ['noise', '音量計', Mic],
  ['pomodoro', '番茄鐘', Timer],
]
export const rosterTools = ['attendance', 'seats', 'pick', 'groups']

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
  const title = tools.find((t) => t[0] === tool)?.[1]
  const book = rosterTools.includes(tool)
  return (
    <Dialog
      title={title || '課堂工具'}
      close={close}
      back={title ? () => select('tools') : null}
      action={
        title &&
        tool !== 'board' &&
        (!book || !!d.list) && (
          <button className="expand" onClick={() => expand(!big)}>
            {big ? <Minimize /> : <Maximize />}
            {big ? '縮小' : tool === 'attendance' ? '只投影人數' : '放大投影'}
          </button>
        )
      }
      wide={big || tool === 'board' || (tool === 'seats' && !!d.list)}
    >
      {!title ? (
        <div className="toolGrid">
          {tools.map(([id, label, Glyph]) => (
            <button
              key={id}
              onClick={() => (id === 'message' ? edit() : id === 'pomodoro' ? plan() : select(id))}
            >
              <span>
                <Glyph />
              </span>
              {label}
            </button>
          ))}
        </div>
      ) : (
        <>
          {book && <RollBook {...{ tool, d, change, big, select }} />}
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
                <button
                  onClick={() =>
                    downloadCsv('分組計分', [['組名', '分數'], ...d.scores.map((s) => [s.name, s.n])])
                  }
                >
                  <Download />
                  分數 CSV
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
  ...newList(),
  cols: 6,
  extra: false,
  last: 30,
  count: 4,

  rolls: [],
  dice: 1,
  signal: 0,
  lines: [],
  url: location.origin,
  scores: [
    { name: '第 1 組', n: 0 },
    { name: '第 2 組', n: 0 },
  ],
})
