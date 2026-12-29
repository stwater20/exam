import React, { useState } from 'react'
import { CalendarDays, Plus, Trash2 } from 'lucide-react'
import { Icon, load, save } from './shared'
import { compileDay, dateKey, sampleDay } from './schedule'
import { wallTime, minute } from './time'

export default function Schedule({ current, apply }) {
  const [draft, set] = useState(() => current || load('examDay', null) || sampleDay(Date.now()))
  const [notice, tell] = useState('')
  const { day, rows } = draft
  const now = Date.now()
  const compiled = compileDay(draft)
  function change(patch) {
    tell('')
    set({ ...draft, ...patch })
  }
  function add() {
    const end = new Date(day + 'T' + rows.at(-1).end).getTime()
    const at = (n) => (dateKey(end + n * minute) === day ? wallTime(end + n * minute, false) : '')
    change({ rows: [...rows, { name: '', start: at(10), end: at(60) }] })
  }
  const expired = compiled.last <= now
  return (
    <form
      className="planner"
      onSubmit={(event) => {
        event.preventDefault()
        if (compiled.error || compiled.last <= Date.now()) return
        apply(compiled.plan, compiled.anchor)
      }}
    >
      <div className="plannerDate">
        <label>
          考試日期
          <input type="date" required value={day} onChange={(e) => change({ day: e.target.value })} />
        </label>
        <button type="button" className="soft" onClick={() => change({ day: dateKey(Date.now()) })}>
          今天
        </button>
      </div>
      <small>
        依這台裝置的時間自動開考、交卷，場次之間顯示休息倒數。可在考試途中加入，時間固定，無法暫停或加時。
      </small>
      <div className="sessionList">
        {rows.map((row, i) => {
          const update = (field, value) =>
            change({ rows: rows.map((entry, j) => (i === j ? { ...entry, [field]: value } : entry)) })
          const gap = (new Date(day + 'T' + row.start) - new Date(day + 'T' + rows[i - 1]?.end)) / minute
          return (
            <React.Fragment key={i}>
              {gap > 0 && <small className="gapLabel">休息 {gap} 分鐘</small>}
              <div className="sessionRow">
                <span>{i + 1}</span>
                <input
                  aria-label={'第 ' + (i + 1) + ' 場科目'}
                  placeholder="科目"
                  required
                  maxLength={16}
                  value={row.name}
                  onChange={(e) => update('name', e.target.value)}
                />
                <Icon
                  label={'刪除第 ' + (i + 1) + ' 場'}
                  icon={Trash2}
                  disabled={rows.length === 1}
                  onClick={() => change({ rows: rows.filter((_, j) => i !== j) })}
                />
                <div>
                  {['start', 'end'].map((key, j) => (
                    <label key={key}>
                      {j ? '交卷' : '開考'}
                      <input
                        type="time"
                        required
                        aria-label={'第 ' + (i + 1) + ' 場' + (j ? '交卷' : '開考')}
                        value={row[key]}
                        onChange={(e) => update(key, e.target.value)}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </React.Fragment>
          )
        })}
      </div>
      {rows.length < 12 && (
        <button className="soft" type="button" onClick={add}>
          <Plus />
          新增場次
        </button>
      )}
      {compiled.error ? (
        <span role="alert">{compiled.error}</span>
      ) : (
        <>
          <strong>
            {rows.length} 場考試 · 作答共 {compiled.total} 分鐘 · {rows.at(-1).end} 結束
          </strong>
          <small>
            {expired
              ? '這天的場次已結束。可修改日期後重用。'
              : now >= compiled.anchor
                ? '將直接接上目前進度，已過的場次不補響鈴。'
                : '將從 ' + day + ' ' + rows[0].start + ' 開始。請保持網頁開啟。'}
          </small>
        </>
      )}
      <div className="plannerActions">
        <button
          type="button"
          className="soft"
          disabled={!!compiled.error}
          onClick={() => {
            save('examDay', draft)
            tell(
              JSON.stringify(load('examDay', null)) === JSON.stringify(draft)
                ? '已存成這台裝置的範本，計時狀態不變。'
                : '瀏覽器無法儲存範本。',
            )
          }}
        >
          儲存範本
        </button>
        <button className="primary" disabled={!!compiled.error || expired}>
          <CalendarDays />
          啟用考程
        </button>
      </div>
      {notice && <small role="status">{notice}</small>}
      <a href="/exam-schedule/" target="_blank" rel="noopener">
        整日考程與段考投影教學
      </a>
    </form>
  )
}
