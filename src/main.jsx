import React, { useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Hourglass,
  Timer,
  Clock3,
  LayoutGrid,
  Volume2,
  VolumeX,
  Settings2,
  Settings,
  Maximize,
  Minimize,
  Play,
  Pause,
  RotateCcw,
  Pencil,
  Flag,
  Image,
  Share2,
  LockKeyhole,
  Coffee,
  CircleHelp,
  StepForward,
  Bell,
  Presentation,
  CalendarDays,
} from 'lucide-react'
import {
  minute,
  basic,
  ready,
  elapsed,
  inspect,
  toggle,
  adjust,
  advance,
  duration,
  wallTime,
  endLabel,
  milestones,
  pad,
} from './time'
import { load, save, Dialog, Icon, chime, enableAudio, hub, coffee, views } from './shared'
import { Themes, Settings as Preferences, Guide, Share, Subject, Plan } from './Panels'
import { pomodoro, reportPlan } from './plans'
import { downloadCsv } from './roster'
import Classroom, { classroomData, rosterTools } from './Classroom'
import { Scene, Ornament } from './Scene'
import Display from './Display'
import { appPages, modeForPath, updateMetadata } from './seo'
import { dateKey, scheduleLabel } from './schedule'
import Schedule from './Schedule.jsx'
import '@fontsource-variable/chiron-goround-tc'
import './style.css'
import './extras.css'

const defaults = {
  theme: 'lake',
  rotate: false,
  delay: 60,
  playlist: views.slice(0, -2).map(([id]) => id),
  warnings: [5, 1],
  sound: true,
  tone: 'bell',
  volume: 0.55,
  times: true,
  motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  awake: true,
  hide: true,
  sans: false,
}
const params = new URLSearchParams(location.search)
const fromLink = Number(params.get('seconds'))
const initial = load('timer', ready())
const linked = !inspect(initial, Date.now()).active && !initial.paused
function initialPanel(suggested) {
  if (suggested) return 'edit'
  const tool = params.get('tool')
  if (rosterTools.includes(tool)) return tool
  return ['report', 'tools', 'schedule'].find((key) => params.has(key)) || ''
}
const blankWatch = { anchor: null, offset: 0, laps: [] }
const nav = [
  ['timer', Hourglass, '倒數計時'],
  ['watch', Timer, '碼錶'],
  ['clock', Clock3, '時鐘'],
  ['display', Presentation, '文字放映'],
  ['tools', LayoutGrid, '課堂工具'],
]
const titles = {
  plan: '計時設定',
  report: '報告計時設定',
  schedule: '整日考程表',
  leaveDay: '結束考程投影',
  subject: '考試名稱與公告',
  theme: '選擇場景',
  settings: '偏好設定',
  guide: '使用指南',
  share: '分享時墨',
  laps: '分圈紀錄',
  reset: '重設計時器',
  replace: '套用新的計時設定',
}
function Digits({ value, fine }) {
  return (
    <span aria-label={value} className={'digits ' + (value.length > 5 ? 'long ' : '') + (fine ? 'fine' : '')}>
      {Array.from(value, (v, i) =>
        v === ':' ? (
          <span key={i} aria-hidden className="colon">
            <i />
            <i />
          </span>
        ) : (
          <span aria-hidden key={i}>
            {v}
          </span>
        ),
      )}
      {fine && <small>.{fine}</small>}
    </span>
  )
}
function ClockFace({ now }) {
  const t = new Date(now)
  return (
    <svg className="clockFace" viewBox="-106 -106 212 212" aria-label={wallTime(now)}>
      <circle r="103" fill="var(--surface)" stroke="var(--gold)" strokeWidth="2" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          transform={'rotate(' + i * 6 + ')'}
          stroke="currentColor"
          strokeWidth={i % 5 ? 1 : 2}
          d={i % 5 ? 'M0-98v4' : 'M0-98v8'}
        />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <text
          key={i}
          fill="currentColor"
          x={78 * Math.sin((i * Math.PI) / 6)}
          y={-78 * Math.cos((i * Math.PI) / 6) + 5}
          textAnchor="middle"
        >
          {i || 12}
        </text>
      ))}
      {[
        (t.getHours() % 12) * 30 + t.getMinutes() / 2,
        t.getMinutes() * 6 + t.getSeconds() / 10,
        t.getSeconds() * 6,
      ].map((a, i) => (
        <path
          key={i}
          d={'M0 9V-' + [46, 66, 87][i]}
          stroke={i === 2 ? 'var(--accent)' : 'currentColor'}
          transform={'rotate(' + a + ')'}
          strokeWidth={[5, 3, 1][i]}
          strokeLinecap="round"
        />
      ))}
      <circle r="4" fill="var(--accent)" />
    </svg>
  )
}
function App() {
  const [, tick] = useState(Date.now)
  const now = Date.now()
  const [prefs, setPrefs] = useState(() => {
    const v = { ...defaults, ...load('prefs', {}) }
    if (views.some(([id]) => id === params.get('theme'))) v.theme = params.get('theme')
    if (!views.some(([id]) => id === v.theme)) v.theme = defaults.theme
    return v
  })
  const [timer, setTimer] = useState(() =>
    linked && params.has('focus')
      ? ready(pomodoro())
      : linked && Number.isInteger(fromLink) && fromLink > 0 && fromLink <= 86400
        ? ready(basic(fromLink * 1000))
        : initial,
  )
  const [watch, setWatch] = useState(() => load('watch', blankWatch))
  const [mode, choose] = useState(() => modeForPath(location.pathname))
  function select(next) {
    const path = appPages[next].path
    if (location.pathname !== path) history.pushState(null, '', path)
    choose(next)
  }
  useEffect(() => {
    const sync = () => {
      choose(modeForPath(location.pathname))
      open('')
      lock(false)
    }
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  const [face, analog] = useState(false)
  const [subject, setName] = useState(() => load('subject', '期中考試'))
  const [announcement, setNote] = useState(() => load('note', ''))
  const [suggested, suggest] = useState(() => {
    const minutes = Number(params.get('break'))
    return mode === 'display' && [5, 10, 15, 20, 30].includes(minutes) ? minutes : null
  })
  const [panel, open] = useState(() => initialPanel(suggested))
  useEffect(() => {
    if (panel !== 'edit') suggest(null)
  }, [panel])
  const [locked, lock] = useState(false)
  const [full, project] = useState(false)
  const [idle, hide] = useState(false)
  const [snack, say] = useState('')
  const [warning, warn] = useState('')
  const pending = useRef(),
    unlock = useRef(),
    toastHandle = useRef(),
    warnHandle = useRef(),
    room = useRef(classroomData())
  const close = () => open('')
  const isTimer = mode === 'timer',
    isWatch = mode === 'watch',
    clock = mode === 'clock',
    display = mode === 'display'
  const s = inspect(timer, now),
    p = timer.plan
  const name = p.activity?.name ?? subject
  const note = p.activity?.note ?? announcement
  const multi = p.stages.length > 1
  const scheduled = isTimer && p.schedule
  const session = scheduled && scheduleLabel(s, p)
  const resting = !!p.stages[s.index].rest
  const showWarning = !resting && milestones(timer, now, prefs.warnings).length > 0
  const update = (obj) => setPrefs((current) => ({ ...current, ...obj }))
  const msg = (txt) => {
    say(txt)
    clearTimeout(toastHandle.current)
    toastHandle.current = setTimeout(() => say(''), 2400)
  }
  const go = () => {
    const t = Date.now()
    if (clock || locked || display || scheduled) return
    if (isTimer) setTimer(toggle(timer, t))
    else setWatch((w) => ({ ...w, anchor: w.anchor ? null : t, offset: elapsed(w, t) }))
    tick(t)
  }
  const reset = () => {
    if (locked || clock || display) return
    if (scheduled) return open('leaveDay')
    if ((isTimer && (s.active || timer.paused)) || (isWatch && (watch.anchor || watch.offset))) open('reset')
    else if (isTimer) setTimer(ready(p))
  }
  const begin = (newPlan, start) => {
    if (newPlan.schedule) {
      save('examDay', newPlan.schedule)
      if (JSON.stringify(load('examDay', null)) !== JSON.stringify(newPlan.schedule))
        msg('已啟用，瀏覽器無法儲存範本')
    }
    setTimer(ready(newPlan, start))
    select('timer')
    close()
  }
  const apply = (newPlan, start = null) => {
    if (s.active || timer.paused) {
      pending.current = { newPlan, start }
      open('replace')
    } else begin(newPlan, start)
  }
  const sound = () => {
    if (!prefs.sound) {
      enableAudio()
      chime(prefs.tone, false, prefs.volume)
    }
    update({ sound: !prefs.sound })
    msg(prefs.sound ? '已靜音' : '已開啟提示音')
  }
  const amount = (ms) => {
    if (!scheduled && !s.waiting && !s.mainOver && isTimer && (ms >= 0 || s.left > -ms)) {
      if (s.ready && !multi && !p.parallel.length)
        setTimer(ready(basic(Math.min(86400000, Math.max(1000, s.span + ms)))))
      else setTimer((t) => adjust(t, Date.now(), ms))
    }
  }
  const toggleFull = async () => {
    if (full) {
      project(false)
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {})
    } else {
      project(true)
      try {
        await document.documentElement.requestFullscreen()
      } catch {
        msg('已切換投影模式')
      }
    }
  }
  useEffect(() => {
    if (location.search) history.replaceState(null, '', location.pathname)
    const audio = () => enableAudio()
    const changed = () => project(!!document.fullscreenElement)
    document.addEventListener('pointerdown', audio)
    document.addEventListener('keydown', audio)
    document.addEventListener('fullscreenchange', changed)
    return () => {
      document.removeEventListener('pointerdown', audio)
      document.removeEventListener('keydown', audio)
      document.removeEventListener('fullscreenchange', changed)
    }
  }, [])
  useEffect(() => {
    const id = setInterval(() => tick(Date.now()), isWatch && watch.anchor ? 40 : 200)
    const sync = () => tick(Date.now())
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [isWatch, watch.anchor])
  useEffect(() => save('timer', timer), [timer])
  useEffect(() => save('watch', watch), [watch])
  useEffect(() => save('prefs', prefs), [prefs])
  useEffect(() => {
    if (!prefs.rotate || prefs.playlist.length < 2 || panel === 'theme') return
    const id = setTimeout(() => {
      const next = prefs.playlist[(prefs.playlist.indexOf(prefs.theme) + 1) % prefs.playlist.length]
      update({ theme: next })
    }, prefs.delay * 1000)
    return () => clearTimeout(id)
  }, [prefs.rotate, prefs.delay, prefs.playlist, prefs.theme, panel === 'theme'])
  useEffect(() => {
    save('subject', subject)
    save('note', announcement)
  }, [subject, announcement])
  const awake = prefs.awake && (s.active || !!watch.anchor || full || clock || display)
  useEffect(() => {
    if (!awake || !navigator.wakeLock) return
    let ended = false,
      wake
    async function request() {
      if (document.hidden) return
      try {
        const current = await navigator.wakeLock.request('screen')
        if (ended) current.release()
        else wake = current
      } catch {
        /* The device may decline wake locks in low power mode. */
      }
    }
    request()
    document.addEventListener('visibilitychange', request)
    return () => {
      ended = true
      wake?.release()
      document.removeEventListener('visibilitychange', request)
    }
  }, [awake])
  useEffect(() => {
    let handle
    function reveal() {
      hide(false)
      clearTimeout(handle)
      if (full && !panel && prefs.hide) handle = setTimeout(() => hide(true), 3300)
    }
    reveal()
    const signals = ['pointermove', 'pointerdown', 'keydown', 'focusin']
    signals.forEach((v) => window.addEventListener(v, reveal))
    return () => {
      clearTimeout(handle)
      signals.forEach((v) => window.removeEventListener(v, reveal))
    }
  }, [full, panel, prefs.hide, locked])
  const last = useRef({ s, timer })
  useEffect(() => {
    const prev = last.current.s
    const same = timer === last.current.timer
    last.current = { s, timer }
    if (!same) {
      warn('')
      return
    }
    if (!prev.active) return
    let text = '',
      long = false
    if (s.done) {
      text = '時間到'
      long = true
    } else if (prev.waiting && !s.waiting && s.index === 0) {
      text = '計時開始'
      long = true
    } else if (s.index !== prev.index) {
      text = resting ? '請停筆，中場休息' : p.stages[s.index].name + (p.schedule ? '開考' : '開始')
      long = true
    } else if (s.mainOver && !prev.mainOver) {
      text = '主計時結束'
      long = true
    } else {
      const group = s.groups.find((g, i) => prev.groups[i].left && !g.left)
      const n = !resting && milestones(timer, now, prefs.warnings).find((m) => prev.left > m * minute)
      if (group) {
        text = group.name + '時間到'
        long = true
      } else if (n) text = '剩餘 ' + n + ' 分鐘'
    }
    if (text) {
      if (prefs.sound) chime(prefs.tone, long, prefs.volume)
      warn(text)
      clearTimeout(warnHandle.current)
      warnHandle.current = setTimeout(() => warn(''), 5200)
    }
  }, [now, timer])
  useEffect(() => {
    const key = (e) => {
      if (panel || locked || e.ctrlKey || e.altKey || e.metaKey || e.repeat || e.isComposing) return
      const k = e.key.toLowerCase()
      if (k === ' ' && e.target.matches('button:focus-visible:not(.controls .start),a:focus-visible')) return
      const fn = {
        ' ': go,
        r: reset,
        f: toggleFull,
        m: sound,
        l: () => lock(true),
        '?': () => open('guide'),
        '+': () => amount(minute),
        '=': () => amount(minute),
        '-': () => amount(-minute),
        escape: () => project(false),
      }[k]
      if (fn) {
        e.preventDefault()
        fn()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const value = isTimer
    ? duration(s.waiting ? -s.played : s.left)
    : isWatch
      ? duration(elapsed(watch, now), false)
      : wallTime(now)
  const page = appPages[mode]
  useEffect(() => updateMetadata(page), [page])
  useEffect(() => {
    document.title = isTimer && !s.ready ? value + ' · ' + (session?.heading || name) + '｜時墨' : page.title
  }, [page, isTimer, session?.heading, value, name, s.ready])
  const deadline = s.waiting ? timer.anchor : s.projected
  const deadlineText =
    scheduled && dateKey(deadline) !== dateKey(now)
      ? scheduled.day.slice(5).replace('-', '/') + ' ' + wallTime(deadline, false)
      : endLabel(deadline, now)
  const active = isTimer ? s.active && !s.waiting : watch.anchor
  const label = isTimer
    ? s.waiting
      ? '立即開始'
      : s.done
        ? '再次開始'
        : s.active
          ? '暫停計時'
          : timer.paused
            ? '繼續計時'
            : '開始計時'
    : watch.anchor
      ? '暫停碼錶'
      : watch.offset
        ? '繼續計時'
        : '開始碼錶'
  const paused = isTimer ? timer.paused : isWatch && !watch.anchor && watch.offset > 0
  const title = session
    ? session.heading
    : isTimer
      ? s.waiting
        ? '距離開考'
        : s.done
          ? multi
            ? '計時結束'
            : '時間到，請停筆'
          : s.mainOver
            ? '主計時結束'
            : multi
              ? p.stages[s.index].name
              : name
      : clock
        ? new Intl.DateTimeFormat('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' }).format(now)
        : '正向計時'
  const big = idle || locked
  const plain = ['paper', 'black'].includes(prefs.theme)
  return (
    <div
      className={
        'app ' +
        (big ? 'clean ' : '') +
        (prefs.sans ? 'sans ' : '') +
        (isTimer && (s.mainOver || showWarning) ? 'warning ' : '') +
        (full ? 'project ' : '') +
        (prefs.motion ? '' : 'still ')
      }
      data-theme={prefs.theme}
    >
      <Scene
        theme={prefs.theme}
        animate={prefs.motion && !plain}
        quiet={big || (isTimer && s.active) || (isWatch && !!watch.anchor)}
      />
      <header className="topbar chrome" inert={big}>
        <button className="brand" onClick={() => open('guide')} title="關於時墨">
          <img src="/mark.svg" alt="" />
          <span>時墨</span>
        </button>
        <nav aria-label="計時模式">
          {nav.map(([id, Glyph, title]) => (
            <button
              key={id}
              aria-pressed={mode === id}
              onClick={() => (id === 'tools' ? open('tools') : select(id))}
            >
              <Glyph />
              {title}
            </button>
          ))}
        </nav>
        <div className="utils">
          <Icon
            label={prefs.sound ? '關閉音效' : '開啟音效'}
            icon={prefs.sound ? Volume2 : VolumeX}
            onClick={sound}
          />
          <Icon label="選擇場景" icon={Image} onClick={() => open('theme')} />
          <Icon label="偏好設定" icon={Settings} onClick={() => open('settings')} />
          <Icon
            label={full ? '離開全螢幕' : '全螢幕投影'}
            icon={full ? Minimize : Maximize}
            onClick={toggleFull}
          />
        </div>
      </header>
      {display ? (
        <Display suggested={suggested} now={now} big={big} locked={locked} panel={panel} open={open} />
      ) : (
        <main
          className={
            'stage ' +
            ((multi || scheduled) && isTimer ? 'sequence ' : '') +
            (isTimer && !scheduled && (note || s.groups.length) ? 'compact ' : '') +
            (clock ? 'clock ' : '') +
            (isWatch ? 'watch ' : '')
          }
        >
          <h1>
            <Ornament />
            <button
              className={title.length > 12 ? 'lengthy' : ''}
              disabled={!isTimer || locked}
              onClick={() => open(scheduled ? 'schedule' : 'subject')}
            >
              {paused ? (
                <span className="pauseLabel">
                  <Pause fill="currentColor" />
                  已暫停
                </span>
              ) : null}
              {title}
              {isTimer && !big && !s.done && <Pencil />}
            </button>
            <Ornament />
          </h1>
          {session && (
            <button className="stageCount" disabled={locked} onClick={() => open('schedule')}>
              {session.detail}
            </button>
          )}
          {multi && isTimer && !scheduled && !s.done && (
            <button disabled={locked} className="stageCount" onClick={() => open('subject')}>
              {name} · 第 {s.index + 1} / {p.stages.length} 段
            </button>
          )}
          {clock && face ? (
            <ClockFace now={now} />
          ) : (
            <button
              className="display"
              disabled={!isTimer || locked}
              aria-label={scheduled ? '查看考程 ' + value : isTimer ? '設定倒數時間 ' + value : value}
              onClick={() => open(scheduled ? 'schedule' : 'plan')}
            >
              <Digits value={value} fine={isWatch ? pad(Math.floor(elapsed(watch, now) / 10) % 100) : ''} />
            </button>
          )}
          {isTimer && (
            <>
              <div
                className="progress"
                role="progressbar"
                aria-label="剩餘比例"
                aria-valuenow={Math.round((s.left / s.span) * 100)}
              >
                <div style={{ width: (s.left / s.span) * 100 + '%' }} />
              </div>
              {prefs.times && (
                <div className="timing">
                  <span>
                    <Clock3 />
                    現在時間 <b>{wallTime(now)}</b>
                  </span>
                  <i />
                  <span>
                    <Flag />
                    {s.waiting || resting
                      ? '開考時間'
                      : s.ready || timer.paused
                        ? '預計結束'
                        : '結束時間'}{' '}
                    <b>{deadlineText}</b>
                  </span>
                </div>
              )}
              {s.groups.length > 0 && (
                <div className="parallel">
                  {s.groups.map((g, i) => (
                    <span key={i}>
                      {g.name} <b>{g.left ? duration(g.left) : '時間到'}</b>
                    </span>
                  ))}
                </div>
              )}
              {!scheduled && note && <div className="note">{note}</div>}
            </>
          )}
          {isWatch && watch.laps.length > 0 && (
            <button className="note" disabled={locked} onClick={() => open('laps')}>
              第 {watch.laps.length} 圈 · {duration(watch.laps.at(-1), false)}　查看紀錄
            </button>
          )}
          {clock && (
            <div className="chips chrome" inert={big}>
              <button aria-pressed={!face} onClick={() => analog(false)}>
                數位時鐘
              </button>
              <button aria-pressed={face} onClick={() => analog(true)}>
                指針時鐘
              </button>
            </div>
          )}
          {scheduled && (
            <div className="presets scheduleControls chrome" inert={big}>
              <button onClick={() => open('schedule')}>
                <CalendarDays />
                考程表
              </button>
              <button onClick={() => lock(true)}>
                <LockKeyhole />
                鎖定
              </button>
              <button onClick={reset}>結束考程</button>
            </div>
          )}
          {!clock && !scheduled && (
            <div className="controls chrome" inert={big}>
              <Icon label="重設" icon={RotateCcw} onClick={reset} />
              <button className="start" onClick={go}>
                <span>
                  {active ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                  {label}
                </span>
              </button>
              {isTimer ? (
                <Icon label="計時設定" icon={Settings2} onClick={() => open('plan')} />
              ) : (
                <Icon
                  label="記錄分圈"
                  icon={Flag}
                  disabled={!watch.anchor}
                  onClick={() => setWatch({ ...watch, laps: [...watch.laps, elapsed(watch, Date.now())] })}
                />
              )}
            </div>
          )}
          {isTimer && !scheduled && (
            <div className="presets chrome" inert={big}>
              {s.ready || s.done ? (
                <>
                  {[10, 25, 50, 60, 90].map((n) => (
                    <button
                      key={n}
                      aria-pressed={!multi && !p.parallel.length && s.span === n * minute}
                      onClick={() => apply(basic(n * minute))}
                    >
                      {n}
                      <span> 分</span>
                    </button>
                  ))}
                  <button onClick={() => open('plan')}>自訂</button>
                  <button className="dayShortcut" onClick={() => open('schedule')}>
                    <CalendarDays />
                    考程表
                  </button>
                </>
              ) : (
                <>
                  {s.waiting ? (
                    <button onClick={reset}>取消預約</button>
                  ) : (
                    !s.mainOver && (
                      <>
                        {[-5, -1, 1, 5].map((n) => (
                          <button
                            key={n}
                            disabled={n < 0 && s.left <= -n * minute}
                            onClick={() => amount(n * minute)}
                          >
                            {n > 0 ? '+' : ''}
                            {n} 分
                          </button>
                        ))}
                        {s.index < p.stages.length - 1 && (
                          <button onClick={() => setTimer(advance(timer, Date.now()))}>
                            <StepForward />
                            下一段
                          </button>
                        )}
                      </>
                    )
                  )}
                  <button onClick={() => lock(true)}>
                    <LockKeyhole />
                    鎖定
                  </button>
                </>
              )}
            </div>
          )}
        </main>
      )}
      <footer className="chrome" inert={big}>
        <a href={coffee} target="_blank" rel="noopener" className="coffee" aria-label="小額贊助">
          <Coffee />
          小額贊助
        </a>
        <div className="links">
          <button onClick={() => open('guide')}>
            <CircleHelp />
            使用說明
          </button>
          <button onClick={() => open('share')}>
            <Share2 />
            分享
          </button>
          <a href={hub} target="_blank" rel="noopener">
            SecTools.tw
          </a>
        </div>
      </footer>
      {locked && (
        <button
          className="unlock"
          onPointerDown={() => {
            unlock.current = setTimeout(() => lock(false), 1000)
          }}
          onKeyDown={(e) => {
            if (!e.repeat && [' ', 'Enter'].includes(e.key))
              unlock.current = setTimeout(() => lock(false), 1000)
          }}
          onKeyUp={() => clearTimeout(unlock.current)}
          onPointerUp={() => clearTimeout(unlock.current)}
          onPointerCancel={() => clearTimeout(unlock.current)}
          onPointerLeave={() => clearTimeout(unlock.current)}
        >
          <LockKeyhole />
          長按解鎖
        </button>
      )}
      <div role="status" aria-live="polite" className={'toast ' + (snack || warning ? 'visible' : '')}>
        {warning && <Bell />}
        {warning || snack}
      </div>
      <Dialog title={titles.guide} visible={panel === 'guide'} close={close}>
        <Guide page={page} />
      </Dialog>
      {panel &&
        panel !== 'guide' &&
        panel !== 'edit' &&
        (titles[panel] ? (
          <Dialog key={panel} title={titles[panel]} close={close}>
            {['plan', 'report'].includes(panel) && (
              <Plan
                plan={panel === 'report' ? reportPlan() : p}
                apply={apply}
                schedule={() => open('schedule')}
              />
            )}
            {panel === 'schedule' && <Schedule current={p.schedule} apply={apply} />}
            {panel === 'leaveDay' && (
              <>
                <p>停止本日的自動換場並回到一般倒數。考程範本會保留在這台裝置。</p>
                <div className="entry">
                  <button className="soft" onClick={close}>
                    取消
                  </button>
                  <button className="primary" onClick={() => begin(basic(), null)}>
                    確認結束
                  </button>
                </div>
              </>
            )}
            {panel === 'subject' && (
              <Subject
                name={name}
                note={note}
                apply={(n, v) => {
                  if (p.activity) setTimer({ ...timer, plan: { ...p, activity: { name: n, note: v } } })
                  else {
                    setName(n)
                    setNote(v)
                  }
                  select('timer')
                  close()
                }}
              />
            )}
            {panel === 'theme' && <Themes prefs={prefs} update={update} />}
            {panel === 'settings' && (
              <Preferences
                prefs={prefs}
                update={update}
                lock={() => {
                  close()
                  lock(true)
                }}
                help={() => open('guide')}
              />
            )}
            {panel === 'share' && <Share timer={timer} theme={prefs.theme} page={page} />}
            {panel === 'laps' && (
              <button
                className="soft"
                onClick={() =>
                  downloadCsv('分圈紀錄', [
                    ['圈數', '單圈秒數', '累計秒數'],
                    ...watch.laps.map((t, i) => [
                      i + 1,
                      ((t - (watch.laps[i - 1] || 0)) / 1000).toFixed(2),
                      (t / 1000).toFixed(2),
                    ]),
                  ])
                }
              >
                下載分圈 CSV
              </button>
            )}
            {panel === 'laps' &&
              watch.laps.map((t, i) => (
                <div className="lap" key={i}>
                  第 {i + 1} 圈
                  <b>
                    {duration(t, false)}.{pad(Math.floor(t / 10) % 100)}
                  </b>
                  +{((t - (watch.laps[i - 1] || 0)) / 1000).toFixed(2)} 秒
                </div>
              ))}
            {['reset', 'replace'].includes(panel) && (
              <>
                <p>
                  {panel === 'replace'
                    ? '目前的倒數將會停止，並改用新設定。'
                    : isWatch
                      ? '清除碼錶與所有分圈紀錄？'
                      : '結束本次計時並回到原始時長？'}
                </p>
                <div className="entry">
                  <button className="soft" onClick={close}>
                    取消
                  </button>
                  <button
                    className="primary"
                    onClick={() => {
                      if (panel === 'replace') {
                        begin(pending.current.newPlan, pending.current.start)
                      } else if (isWatch) setWatch(blankWatch)
                      else setTimer(ready(p))
                      close()
                    }}
                  >
                    {panel === 'replace' ? '確認套用' : '確認重設'}
                  </button>
                </div>
              </>
            )}
          </Dialog>
        ) : (
          <Classroom
            key={panel}
            tool={panel}
            store={room}
            select={open}
            close={close}
            plan={() => apply(pomodoro())}
            edit={() => open('subject')}
          />
        ))}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  navigator.serviceWorker.register('/sw.js').catch(() => {})
