import React, { useState } from 'react'
import {
  Download,
  LockKeyhole,
  Shuffle,
  Repeat2,
  Users,
  Pencil,
  Check,
  X,
  ClipboardList,
  UserRoundSearch,
} from 'lucide-react'
import {
  availableIds,
  makeSeats,
  mixSeats,
  makeTeams,
  newList,
  parseList,
  shuffled,
  downloadCsv,
} from './roster'
import './rollbook.css'

function Roster({ d, names, change }) {
  const [draft, setDraft] = useState(null)
  const list = draft ?? ''
  const size = parseList(list).length
  const existing = names.length > 0
  const valid = Number.isInteger(+d.last) && d.last >= 1 && d.last <= 500
  const apply = (text) => {
    if (
      existing &&
      d.list !== text &&
      !window.confirm('更換名單會清除出席、抽籤、分組和座位紀錄。確定更換嗎？')
    )
      return
    if (d.list !== text) change(newList(text))
    setDraft(null)
  }
  if (existing && draft === null)
    return (
      <div className="entry rosterLinks">
        <strong>
          <Users /> 全班 {names.length} 人
        </strong>
        <button className="soft" onClick={() => setDraft(d.list)}>
          <Pencil /> 編輯名單
        </button>
      </div>
    )
  return (
    <div className="rosterSetup">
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
          disabled={!valid}
          onClick={() => apply(Array.from({ length: +d.last }, (_, i) => i + 1 + ' 號').join('\n'))}
        >
          使用座號
        </button>
      </div>
      <label>
        或貼上名單（每人一行，最多 500 人）
        <textarea
          value={list}
          rows={3}
          maxLength={6000}
          autoComplete="off"
          spellCheck={false}
          placeholder="貼上名單或使用座號"
          onChange={(e) => setDraft(e.target.value)}
        />
      </label>
      <div className="chips">
        <button disabled={!size || size > 500} onClick={() => apply(list)}>
          套用名單 · {size} 人
        </button>
        {existing && (
          <>
            <button onClick={() => setDraft(null)}>取消</button>
            <button onClick={() => apply('')}>清除名單</button>
          </>
        )}
      </div>
      <small>共用於出席、點名、分組與座位表。只留在本頁，重新整理即清除。投影時建議用座號。</small>
    </div>
  )
}

const toggleItem = (arr, i) => (arr.includes(i) ? arr.filter((n) => n !== i) : [...arr, i])

function Attendance({ names, d, change, big, select }) {
  const update = (absent) => change({ absent, teams: [] })
  return (
    <>
      <div className="totals" aria-live="polite">
        {['應到', '實到', '缺席'].map((label, i) => (
          <div key={label}>
            {label}
            <b>{[names.length, names.length - d.absent.length, d.absent.length][i]}</b>
          </div>
        ))}
      </div>
      {!big && (
        <>
          <small>
            預設全員到齊，點選缺席者，再點一次恢復。變更出席會清除分組結果，保留抽籤和座位。放大投影只顯示人數。
          </small>
          <div className="rollList">
            {names.map((name, i) => {
              const out = d.absent.includes(i)
              return (
                <button key={i} aria-pressed={out} onClick={() => update(toggleItem(d.absent, i))}>
                  {out ? <X /> : <Check />}
                  {name}
                </button>
              )
            })}
          </div>
          <div className="chips">
            <button disabled={!d.absent.length} onClick={() => update([])}>
              全員到齊
            </button>
            <button
              onClick={() =>
                downloadCsv('出席紀錄', [
                  ['序號', '名單', '出席狀態'],
                  ...names.map((n, i) => [i + 1, n, d.absent.includes(i) ? '缺席' : '出席']),
                ])
              }
            >
              <Download />
              出席 CSV
            </button>
            <button onClick={() => select('pick')}>
              <UserRoundSearch />
              隨機點名
            </button>
            <button onClick={() => select('groups')}>
              <Users />
              隨機分組
            </button>
          </div>
        </>
      )}
    </>
  )
}

// The image contains the seating plan only, never attendance or pinned status.
function seatImage(cells, cols, flipped) {
  const canvas = document.createElement('canvas')
  const w = 210,
    h = 108
  canvas.width = Math.max(740, cols * w + 80)
  canvas.height = (cells.length / cols) * h + 200
  const g = canvas.getContext('2d')
  g.fillStyle = '#fffaf0'
  g.fillRect(0, 0, canvas.width, canvas.height)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#276858'
  g.font = 'bold 40px sans-serif'
  g.fillText('講 台', canvas.width / 2, flipped ? canvas.height - 65 : 65)
  g.font = 'bold 31px sans-serif'
  cells.forEach((name, i) => {
    const x = (canvas.width - cols * w) / 2 + (i % cols) * w,
      y = (flipped ? 40 : 160) + Math.floor(i / cols) * h
    g.fillStyle = name ? '#f3e5cd' : '#f9f4eb'
    g.fillRect(x + 5, y + 5, w - 10, h - 10)
    g.fillStyle = name ? '#462d20' : '#89765c'
    g.fillText(name || '空位', x + w / 2, y + h / 2, w - 26)
  })
  const a = document.createElement('a')
  a.download = '時墨座位表.png'
  a.href = canvas.toDataURL()
  a.click()
}

function Seats({ names, d, change, big }) {
  const [first, choose] = useState(null)
  const [pinning, pin] = useState(false)
  if (names.length > 120) return <p role="alert">座位表最多 120 人，請縮減名單或分班安排。</p>
  const { cols, extra, pins, flipped } = d
  const seats = d.seats.length ? d.seats : makeSeats(names.length, cols, extra)
  const ids = seats.map((_, i) => i)
  if (flipped) ids.reverse()
  const cells = ids.map((i) => names[seats[i]] ?? '')
  const label = <div className="lectern">講 台</div>
  function revise(patch) {
    choose(null)
    change(patch)
  }
  function resize(patch) {
    if (
      (pins.length || d.seats.length) &&
      !window.confirm('更改排法會解除固定座位，並依名單順序重新排座。要繼續嗎？')
    )
      return
    revise({ ...patch, pins: [], seats: [] })
  }
  function press(i) {
    if (pinning) return revise({ pins: toggleItem(pins, i) })
    if (pins.includes(i)) return
    if (first === null) return choose(i)
    const updated = seats.slice()
    ;[updated[first], updated[i]] = [updated[i], updated[first]]
    revise({ seats: updated })
  }
  return (
    <>
      {!big && (
        <div className="chips seatControls">
          <label>
            每排
            <select aria-label="每排座位" value={cols} onChange={(e) => resize({ cols: +e.target.value })}>
              {Array.from({ length: 11 }, (_, i) => (
                <option key={i} value={i + 2}>
                  {i + 2} 位
                </option>
              ))}
            </select>
          </label>
          <button aria-pressed={extra} onClick={() => resize({ extra: !extra })}>
            多留一排
          </button>
          <button onClick={() => revise({ flipped: !flipped })}>
            <Repeat2 />
            {flipped ? '學生視角' : '老師視角'}
          </button>
          <button
            aria-pressed={!pinning}
            onClick={() => {
              choose(null)
              pin(false)
            }}
          >
            交換座位
          </button>
          <button
            aria-pressed={pinning}
            onClick={() => {
              choose(null)
              pin(true)
            }}
          >
            <LockKeyhole />
            固定座位
          </button>
          <button onClick={() => revise({ seats: mixSeats(seats, pins) })}>
            <Shuffle />
            隨機排座
          </button>
        </div>
      )}
      <section className={'seatMap' + (big ? ' presenting' : '')} aria-label="座位配置">
        {!flipped && label}
        <div className="seatScroller">
          <div className="seatRows" style={{ '--cols': cols, '--rows': seats.length / cols }}>
            {ids.map((i, k) =>
              big ? (
                <div className="seat" key={i}>
                  {cells[k] || '空位'}
                </div>
              ) : (
                <button
                  key={i}
                  className={'seat' + (pins.includes(i) ? ' pinned' : '')}
                  aria-pressed={pinning ? pins.includes(i) : first === i}
                  aria-disabled={!pinning && pins.includes(i)}
                  aria-label={`第 ${Math.floor(k / cols) + 1} 排第 ${(k % cols) + 1} 位 ${cells[k] || '空位'}${pins.includes(i) ? ' 已固定' : ''}`}
                  onClick={() => press(i)}
                >
                  {pins.includes(i) && <LockKeyhole />}
                  <span>{cells[k] || '空位'}</span>
                </button>
              ),
            )}
          </div>
        </div>
        {flipped && label}
      </section>
      {!big && (
        <>
          <small aria-live="polite">
            {pinning
              ? '點一下固定或解除，空位也能固定。'
              : first === null
                ? '依序點兩個座位交換。固定的座位不參與交換與重排。'
                : '再點另一個座位交換，點原位取消。'}{' '}
            座位表包含缺席者，改排數或每排人數會重新排座。
          </small>
          <div className="chips">
            <button onClick={() => seatImage(cells, cols, flipped)}>
              <Download />
              座位圖 PNG
            </button>
            <button
              onClick={() =>
                downloadCsv('座位表', [
                  ['講台在' + (flipped ? '下方' : '上方')],
                  ...Array.from({ length: cells.length / cols }, (_, i) =>
                    cells.slice(i * cols, (i + 1) * cols),
                  ),
                ])
              }
            >
              <Download />
              座位 CSV
            </button>
          </div>
        </>
      )}
    </>
  )
}

export default function RollBook({ tool, d, change, big, select }) {
  const names = parseList(d.list)
  const present = availableIds(names, d.absent)
  const remaining = availableIds(names, d.absent, d.chosen)
  const pick = tool === 'pick'
  const canGroup = Number.isInteger(+d.count) && d.count >= 1 && d.count <= Math.min(100, present.length)
  const hasResults = pick ? d.chosen.length : d.teams.length
  const groupNames = (team) => team.map((i) => names[i])
  function run() {
    if (pick) change({ chosen: [shuffled(remaining)[0], ...d.chosen] })
    else change({ teams: makeTeams(present, +d.count) })
  }
  return (
    <>
      {(!big || !names.length) && <Roster {...{ d, names, change }} />}
      {names.length > 0 &&
        (tool === 'attendance' ? (
          <Attendance {...{ names, d, change, big, select }} />
        ) : tool === 'seats' ? (
          <Seats key={d.list} {...{ names, d, change, big }} />
        ) : (
          <>
            {pick ? (
              <div className="result" aria-live="polite">
                {names[d.chosen[0]] || '準備抽籤'}
              </div>
            ) : (
              d.teams.length > 0 && (
                <div className="teams">
                  {d.teams.map((g, i) => (
                    <p key={i}>
                      <b>第 {i + 1} 組</b>
                      <br />
                      {groupNames(g).join('、')}
                    </p>
                  ))}
                </div>
              )
            )}
            {!big && (
              <div className="entry">
                <span>出席 {present.length} 人</span>
                <button className="soft" onClick={() => select('attendance')}>
                  <ClipboardList />
                  出席登記
                </button>
              </div>
            )}
            <div className="entry rosterActions">
              {pick ? (
                '尚可抽 ' + remaining.length + ' 人'
              ) : (
                <label>
                  分成
                  <input
                    aria-label="組數"
                    type="number"
                    value={d.count}
                    min="1"
                    max="100"
                    onChange={(e) => change({ count: e.target.value })}
                  />
                  組
                </label>
              )}
              <button
                className="soft"
                disabled={!hasResults}
                onClick={() => change(pick ? { chosen: [] } : { teams: [] })}
              >
                重抽全部
              </button>
            </div>
            {!pick && !canGroup && <small>請設定 1 至 100 組，組數不能超過出席人數。</small>}
            <button className="primary" disabled={pick ? !remaining.length : !canGroup} onClick={run}>
              {pick ? '抽出下一位' : '開始分組'}
            </button>
            {!big && hasResults > 0 && (
              <>
                {pick && <small>已抽出 {d.chosen.map((i) => names[i]).join('、')}</small>}
                <div className="chips">
                  <button
                    onClick={() =>
                      downloadCsv(
                        pick ? '抽籤順序' : '分組結果',
                        pick
                          ? [
                              ['順序', '名單'],
                              ...d.chosen
                                .slice()
                                .reverse()
                                .map((id, i) => [i + 1, names[id]]),
                            ]
                          : [
                              ['組別', '名單'],
                              ...d.teams.flatMap((g, i) => groupNames(g).map((n) => [i + 1, n])),
                            ],
                      )
                    }
                  >
                    <Download />
                    {pick ? '抽籤 CSV' : '分組 CSV'}
                  </button>
                  {!pick && d.teams.length <= 10 && (
                    <button
                      onClick={() => {
                        if (
                          d.scores.some((s, i) => s.n !== 0 || s.name !== '第 ' + (i + 1) + ' 組') &&
                          !window.confirm('將以目前分組取代組名並清空分數。確定繼續嗎？')
                        )
                          return
                        change({ scores: d.teams.map((_, i) => ({ name: '第 ' + (i + 1) + ' 組', n: 0 })) })
                        select('score')
                      }}
                    >
                      依分組計分
                    </button>
                  )}
                </div>
              </>
            )}
          </>
        ))}
    </>
  )
}
