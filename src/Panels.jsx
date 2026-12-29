import React, { useState } from 'react'
import { Check, Plus, Trash2, AudioLines, Copy, Coffee, BookOpen } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { minute, wallTime, nextTime, basic, duration } from './time'
import { Icon, Switch, views, enableAudio, chime, coffee, hub } from './shared'
import { Landscape } from './Landscapes'
import { timerPage, appPages } from './seo'

export function Subject({ name, note, apply }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        apply(e.target.titleText.value.trim() || '考試倒數', e.target.message.value.trim())
      }}
    >
      <label>
        考試科目或活動名稱
        <input name="titleText" maxLength="30" defaultValue={name} placeholder="例：微積分期中考" />
      </label>
      <label>
        投影公告（選填）
        <textarea
          name="message"
          maxLength="80"
          rows="3"
          defaultValue={note}
          placeholder="請填寫姓名與學號，並將手機關機。"
        />
      </label>
      <button className="primary">儲存並顯示</button>
    </form>
  )
}

const tabs = ['倒數時長', '指定結束', '分段計時', '多組計時']
export function Plan({ timer, apply, schedule }) {
  const plan = timer.plan
  const [tab, setTab] = useState(plan.stages.length > 1 ? 2 : plan.parallel.length ? 3 : 0)
  const [stages, setStages] = useState(
    plan.stages.length > 1
      ? plan.stages
      : [
          { name: '讀題', ms: 5 * minute },
          { name: '作答', ms: 50 * minute },
          { name: '檢查', ms: 5 * minute },
        ],
  )
  const [groups, setGroups] = useState(
    plan.parallel.length
      ? plan.parallel
      : [{ name: '延長組', ms: Math.ceil((plan.stages[0].ms * 1.25) / 1000) * 1000 }],
  )
  const [length, setLength] = useState(plan.stages[0].ms)
  const [later, setLater] = useState(false)
  const [time, setTime] = useState(wallTime(Date.now() + minute * 5, false))
  const [until, setUntil] = useState(wallTime(Date.now() + length, false))
  const [err, error] = useState('')
  const submit = (e) => {
    e.preventDefault()
    const now = Date.now()
    const start = later && tab !== 1 ? nextTime(time, now) : null
    const value =
      tab === 2
        ? { stages, parallel: [] }
        : tab === 3
          ? { ...basic(length), parallel: groups }
          : basic(tab === 1 ? nextTime(until, now) - now : length)
    if (
      [...value.stages, ...value.parallel].some(
        (x) => !Number.isFinite(x.ms) || x.ms < 1000 || x.ms > 86400000,
      ) ||
      value.stages.reduce((n, x) => n + x.ms, 0) > 86400000
    )
      return error('每段至少 1 秒，總長最多 24 小時。')
    apply(value, tab === 1 ? now : start)
  }
  function rows(values, change, isGroup) {
    return (
      <>
        {values.map((item, i) => {
          const update = (edit) => change(values.map((v, j) => (i === j ? { ...v, ...edit } : v)))
          return (
            <div className="entry" key={i}>
              <input
                aria-label={'名稱 ' + (i + 1)}
                required
                maxLength={14}
                placeholder="名稱"
                value={item.name}
                onChange={(e) => update({ name: e.target.value })}
              />
              <input
                aria-label={'分鐘 ' + (i + 1)}
                type="number"
                required
                min="0.1"
                max="1440"
                step="any"
                value={item.ms ? +(item.ms / minute).toFixed(3) : ''}
                onChange={(e) => update({ ms: Math.round(Number(e.target.value) * 60) * 1000 })}
              />
              分
              <Icon
                label="刪除此列"
                icon={Trash2}
                disabled={values.length <= (isGroup ? 1 : 2)}
                onClick={() => change(values.filter((_, j) => j !== i))}
              />
            </div>
          )
        })}
        {values.length < (isGroup ? 3 : 12) && (
          <button
            type="button"
            className="soft"
            onClick={() => change([...values, { name: '', ms: 5 * minute }])}
          >
            <Plus />
            新增{isGroup ? '組別' : '階段'}
          </button>
        )}
      </>
    )
  }
  return (
    <form onSubmit={submit}>
      <div className="tabs">
        {tabs.map((t, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={tab === i}
            onClick={() => {
              setTab(i)
              error('')
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {(tab === 0 || tab === 3) && (
        <>
          <div className="duration">
            {['時', '分', '秒'].map((v, i) => {
              const unit = [3600000, 60000, 1000][i],
                n = Math.floor(length / unit) % (i ? 60 : 100)
              return (
                <label key={i}>
                  <input
                    type="number"
                    aria-label={v}
                    min="0"
                    max={i ? 59 : 24}
                    required
                    value={Number.isFinite(n) ? n : ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setLength(length + (Number(e.target.value) - n) * unit)}
                  />
                  {v}
                </label>
              )
            })}
          </div>
          <div className="chips">
            {[1, 5, 10, 15, 25, 30, 45, 50, 60, 90, 120].map((v) => (
              <button
                type="button"
                key={v}
                aria-pressed={v * minute === length}
                onClick={() => setLength(v * minute)}
              >
                {v} 分
              </button>
            ))}
          </div>
        </>
      )}
      {tab === 1 && (
        <label>
          倒數到
          <input type="time" required value={until} onChange={(e) => setUntil(e.target.value)} />
          <small>套用後立即開始，已過的時間視為明天。</small>
        </label>
      )}
      {tab === 2 && (
        <>
          <div className="chips">
            <button
              type="button"
              onClick={() =>
                setStages([
                  { name: '讀題', ms: 5 * minute },
                  { name: '作答', ms: 50 * minute },
                  { name: '檢查', ms: 5 * minute },
                ])
              }
            >
              考試流程
            </button>
            <button
              type="button"
              onClick={() =>
                setStages(
                  Array.from({ length: 8 }, (_, i) => ({
                    name: i % 2 ? '休息' : '專注',
                    ms: (i % 2 ? 5 : 25) * minute,
                  })),
                )
              }
            >
              番茄鐘 × 4
            </button>
          </div>
          {rows(stages, setStages, false)}
          <small>共 {duration(stages.reduce((n, s) => n + s.ms, 0))}，依序自動換段。</small>
        </>
      )}
      {tab === 3 && (
        <>
          <strong>其他組別的總時長</strong>
          <small>和主計時器同時開始，分別交卷。可快速設定第一組延長比例。</small>
          <div className="chips">
            {[10, 25, 50].map((n) => (
              <button
                type="button"
                key={n}
                onClick={() =>
                  setGroups([
                    { ...groups[0], ms: Math.round((length * (1 + n / 100)) / 1000) * 1000 },
                    ...groups.slice(1),
                  ])
                }
              >
                +{n}%
              </button>
            ))}
          </div>
          {rows(groups, setGroups, true)}
        </>
      )}
      {tab !== 1 && (
        <>
          <Switch label="預約自動開始" checked={later} onChange={setLater} />
          {later && (
            <label>
              開考時間
              <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
              <small>已過的時間視為明天。請保持網頁開啟。</small>
            </label>
          )}
        </>
      )}
      {err && <span role="alert">{err}</span>}
      <button className="primary">{tab === 1 ? '立即倒數' : later ? '預約開始' : '套用設定'}</button>
      <button type="button" className="soft" onClick={schedule}>
        整日考程表 · 自動切換科目與休息
      </button>
    </form>
  )
}

export function Settings({ prefs, update, lock, help }) {
  const link = (key) => ({ checked: prefs[key], onChange: (v) => update({ [key]: v }) })
  const [extra, setExtra] = useState('')
  const w = prefs.warnings
  const toggle = (m) => update({ warnings: w.includes(m) ? w.filter((x) => x !== m) : [...w, m] })
  return (
    <>
      <strong>剩餘時間提醒</strong>
      <div className="chips">
        {[...new Set([1, 3, 5, 10, 15, 30, ...w])]
          .sort((a, b) => a - b)
          .map((n) => (
            <button key={n} aria-pressed={w.includes(n)} onClick={() => toggle(n)}>
              {n} 分
            </button>
          ))}
      </div>
      <form
        className="entry"
        onSubmit={(e) => {
          e.preventDefault()
          if (!w.includes(+extra)) toggle(+extra)
          setExtra('')
        }}
      >
        <input
          type="number"
          required
          min="1"
          max="1439"
          placeholder="自訂分鐘"
          aria-label="自訂分鐘"
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
        />
        <button className="soft">
          <Plus />
          新增提醒
        </button>
      </form>
      <Switch label="提醒與結束鈴聲" {...link('sound')} />
      <div className="entry">
        <select aria-label="提示音" value={prefs.tone} onChange={(e) => update({ tone: e.target.value })}>
          <option value="bell">清鈴</option>
          <option value="wood">木琴</option>
          <option value="beep">短嗶聲</option>
        </select>
        <button
          className="soft"
          onClick={() => {
            enableAudio()
            chime(prefs.tone, true, prefs.volume)
          }}
        >
          <AudioLines />
          試聽
        </button>
      </div>
      <label className="volume">
        音量
        <input
          type="range"
          min="0.05"
          max="1"
          step=".05"
          value={prefs.volume}
          onChange={(e) => update({ volume: +e.target.value })}
        />
        {Math.round(prefs.volume * 100)}%
      </label>
      <Switch label="顯示現在與結束時間" {...link('times')} />
      <Switch label="動態插畫與特效" {...link('motion')} />
      <Switch label="計時或全螢幕時保持螢幕喚醒" {...link('awake')} />
      <Switch label="全螢幕自動隱藏操作列" {...link('hide')} />
      <Switch label="高對比無襯線數字" {...link('sans')} />
      <button onClick={lock} className="soft">
        鎖定操作（長按鎖頭解除）
      </button>
      <button onClick={help} className="soft">
        使用指南、快捷鍵與關於
      </button>
    </>
  )
}

export function Themes({ prefs, update }) {
  const list = prefs.playlist
  const toggle = (id) => {
    const playlist = list.includes(id) ? list.filter((v) => v !== id) : [...list, id]
    update({
      playlist,
      theme: playlist.includes(prefs.theme) ? prefs.theme : playlist[0],
      rotate: playlist.length > 1,
    })
  }
  return (
    <>
      <Switch label="動態插畫與特效" checked={prefs.motion} onChange={(motion) => update({ motion })} />
      <Switch
        label="自動輪播場景"
        checked={prefs.rotate}
        onChange={(rotate) =>
          update({ rotate, playlist: list.length >= 2 ? list : views.slice(0, -2).map(([id]) => id) })
        }
      />
      {prefs.rotate && (
        <>
          <label>
            切換間隔
            <select value={prefs.delay} onChange={(e) => update({ delay: +e.target.value })}>
              {[10, 30, 60, 180, 300, 600, 900, 1800].map((v) => (
                <option key={v} value={v}>
                  {v >= 60 ? v / 60 + ' 分鐘' : v + ' 秒'}
                </option>
              ))}
            </select>
          </label>
          <small>勾選要輪播的場景，關閉視窗後播放。只留一景會停止輪播。</small>
        </>
      )}
      <div className="themes">
        {views.map(([id, title]) => (
          <div key={id} className="choice">
            <button
              aria-pressed={id === prefs.theme}
              onClick={() =>
                update({
                  theme: id,
                  ...(prefs.rotate && !list.includes(id) ? { playlist: [...list, id] } : {}),
                })
              }
            >
              {id === 'lake' || id === 'lantern' ? (
                <span>
                  <Landscape theme={id} />
                </span>
              ) : (
                <span
                  style={{
                    backgroundImage: ['paper', 'black'].includes(id) ? 'none' : 'url(/art/' + id + '.webp)',
                    backgroundColor: id === 'paper' ? '#fff9ea' : '#101214',
                  }}
                />
              )}
              {title}
              {id === prefs.theme && <Check />}
            </button>
            {prefs.rotate && (
              <input
                type="checkbox"
                aria-label={'輪播' + title}
                checked={list.includes(id)}
                onChange={() => toggle(id)}
              />
            )}
          </div>
        ))}
      </div>
      <small>計時與投影時減少動態，讓畫面保持清楚。</small>
    </>
  )
}

export function Share({ timer, theme, page }) {
  const [copied, set] = useState(false)
  const single =
    page === timerPage &&
    !timer.plan.schedule &&
    timer.plan.stages.length === 1 &&
    !timer.plan.parallel.length
  const link =
    location.origin +
    page.path +
    '?theme=' +
    theme +
    (single ? '&seconds=' + Math.round(timer.plan.stages[0].ms / 1000) : '')
  return (
    <div className="center">
      <QRCodeSVG size={210} marginSize={3} value={link} bgColor="#fff" />
      <p>{single ? '分享主題與倒數時長。' : '分享網站與主題。'}不含公告、名單或計時進度。</p>
      <input aria-label="分享網址" readOnly value={link} onFocus={(e) => e.target.select()} />
      <button
        className="primary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link)
            set(true)
          } catch {
            set('manual')
          }
        }}
      >
        <Copy />
        {copied === 'manual' ? '請選取上方網址複製' : copied ? '已複製' : '複製連結'}
      </button>
    </div>
  )
}

export const Guide = React.memo(function Guide({ page }) {
  return (
    <>
      <strong>{page.heading}</strong>
      <p>{page.description}</p>
      <p>{page.help}移動滑鼠或輕觸螢幕即可叫回操作列。</p>
      <div className="keys">
        {[
          ['Space', '開始、暫停或繼續'],
          ['R', '重設'],
          ['F', '全螢幕投影'],
          ['M', '切換鈴聲'],
          ['L', '鎖定操作'],
          ['+ / −', '增減 1 分鐘'],
          ['?', '使用指南'],
        ].map(([k, v]) => (
          <div key={k}>
            <kbd>{k}</kbd>
            {v}
          </div>
        ))}
      </div>
      <p>
        計時使用裝置時間。重新整理後可接續計時，請先確認時間正確。裝置休眠或網頁重新載入可能影響鈴聲，考前請先試聽，投影期間請保持網頁在前景。
      </p>
      {Object.values(appPages)
        .filter((item) => item !== page)
        .map((item) => (
          <a key={item.path} href={item.path} target="_blank" rel="noopener">
            <BookOpen /> {item.heading}
          </a>
        ))}
      <a href="/exam-schedule/" target="_blank" rel="noopener">
        <BookOpen /> 整日考程與段考投影
      </a>
      <a href="/break-timer/" target="_blank" rel="noopener">
        <BookOpen /> 中場休息與回場倒數
      </a>
      <a href="/exam-timer/" target="_blank" rel="noopener">
        <BookOpen /> 監考投影與延長作答時間
      </a>
      <a href="/classroom/" target="_blank" rel="noopener">
        <BookOpen /> 課堂隨機抽籤、點名與分組
      </a>
      <a href="/pomodoro/" target="_blank" rel="noopener">
        <BookOpen /> 線上番茄鐘與讀書計時
      </a>
      <small>
        時墨由 SecTools.tw 製作。計時、公告與偏好存在此瀏覽器，課堂名單只留在本頁記憶體，重新整理即清除。
      </small>
      <a href={hub} target="_blank" rel="noopener">
        探索 SecTools.tw 免費工具
      </a>
      <a href={coffee} target="_blank" rel="noopener">
        <Coffee /> 小額贊助
      </a>
    </>
  )
})
