import React, { useState, useLayoutEffect, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Play, Pause, Pencil, Plus, Trash2, Clock3 } from 'lucide-react'
import { Icon, Dialog, Switch, load, save } from './shared'
import { wallTime } from './time'
const samples = ['中場休息', '請保持安靜', '歡迎入座', '考試結束，請停筆', '下課囉！', '請關閉手機鈴聲']
const initial = {
  slides: [{ title: '中場休息', sub: '', time: '' }],
  delay: 10,
  clock: true,
  autoplay: false,
}

function Fit({ text }) {
  const box = useRef()
  useLayoutEffect(() => {
    const el = box.current
    function fit() {
      let lo = 8,
        hi = Math.min(innerHeight * 0.38, innerWidth * 0.24)
      while (hi - lo > 1) {
        const mid = (hi + lo) / 2
        el.style.fontSize = mid + 'px'
        if (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth) hi = mid
        else lo = mid
      }
      el.style.fontSize = lo + 'px'
    }
    fit()
    let mounted = true
    document.fonts.ready.then(() => {
      if (mounted) fit()
    })
    const resize = new ResizeObserver(fit)
    resize.observe(el)
    return () => {
      mounted = false
      resize.disconnect()
    }
  }, [text])
  return (
    <h1 ref={box}>
      <span>{text}</span>
    </h1>
  )
}

function Editor({ config, apply, cancel, current }) {
  const [draft, set] = useState(config)
  const [idx, pick] = useState(current)
  const slide = draft.slides[idx]
  const change = (obj) => set({ ...draft, ...obj })
  const edit = (obj) => change({ slides: draft.slides.map((s, i) => (i === idx ? { ...s, ...obj } : s)) })
  const remove = () => {
    change({ slides: draft.slides.filter((_, i) => i !== idx) })
    pick(Math.max(0, idx - 1))
  }
  return (
    <Dialog title="編輯文字放映" close={cancel}>
      <div className="chips">
        {draft.slides.map((s, i) => (
          <button key={i} aria-pressed={i === idx} onClick={() => pick(i)}>
            第 {i + 1} 張
          </button>
        ))}
        {draft.slides.length < 12 && (
          <button
            onClick={() => {
              change({ slides: [...draft.slides, { title: '', sub: '', time: '' }] })
              pick(draft.slides.length)
            }}
          >
            <Plus />
            新增
          </button>
        )}
        {draft.slides.length > 1 && <Icon label="刪除這張" icon={Trash2} onClick={remove} />}
      </div>
      <label>
        放映文字
        <textarea
          maxLength={100}
          rows="2"
          placeholder="輸入想讓大家看到的文字"
          value={slide.title}
          onChange={(e) =>
            edit({
              title: e.target.value
                .replace(/\n{3,}/g, '\n\n')
                .split('\n')
                .slice(0, 6)
                .join('\n'),
            })
          }
        />
      </label>
      <div className="chips">
        {samples.map((title) => (
          <button key={title} onClick={() => edit({ title })}>
            {title}
          </button>
        ))}
      </div>
      <label>
        補充說明（選填）
        <input
          maxLength={48}
          value={slide.sub}
          placeholder="請於鈴響前回到座位"
          onChange={(e) => edit({ sub: e.target.value })}
        />
      </label>
      <div className="entry">
        回場時間
        <input
          aria-label="回場時間"
          type="time"
          value={slide.time}
          onChange={(e) => edit({ time: e.target.value })}
        />
        <button className="soft" onClick={() => edit({ time: '' })}>
          清除
        </button>
      </div>
      <Switch label="顯示現在時間" checked={draft.clock} onChange={(clock) => change({ clock })} />
      {draft.slides.length > 1 && (
        <>
          <Switch label="自動換頁" checked={draft.autoplay} onChange={(autoplay) => change({ autoplay })} />
          <label>
            換頁間隔
            <select value={draft.delay} onChange={(e) => change({ delay: +e.target.value })}>
              {[5, 10, 15, 30, 60, 120].map((v) => (
                <option key={v} value={v}>
                  {v} 秒
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {draft.slides.some((s) => !s.title.trim()) && <small>請為每一張填入放映文字。</small>}
      <button
        className="primary"
        disabled={draft.slides.some((s) => !s.title.trim())}
        onClick={() =>
          apply({ ...draft, slides: draft.slides.map((s) => ({ ...s, title: s.title.trim() })) }, idx)
        }
      >
        儲存並放映
      </button>
    </Dialog>
  )
}
export default function Display({ now, big, locked, panel, open }) {
  const [config, set] = useState(() => load('display', initial))
  const [idx, pick] = useState(0)
  const slide = config.slides[idx],
    count = config.slides.length
  const step = (n) => pick((i) => (i + n + count) % count)
  const play = () => set({ ...config, autoplay: !config.autoplay })
  useEffect(() => save('display', config), [config])
  useEffect(() => {
    if (panel || !config.autoplay || count < 2) return
    const id = setTimeout(() => step(1), config.delay * 1000)
    return () => clearTimeout(id)
  }, [panel, config, idx])
  useEffect(() => {
    const key = (e) => {
      if (locked || panel || e.repeat) return
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <main className="broadcast">
      <div className="poster" key={idx}>
        <Fit text={slide.title} />
        {slide.sub && <p>{slide.sub}</p>}
        <div className="returnAt">
          {config.clock && (
            <span>
              <Clock3 />
              {wallTime(now)}
            </span>
          )}
          {slide.time && <b>{slide.time} 回場</b>}
        </div>
      </div>
      <div className="slideActions chrome" inert={big}>
        {count > 1 && (
          <>
            <Icon label="上一張" icon={ChevronLeft} onClick={() => step(-1)} />
            <b>
              {idx + 1} / {count}
            </b>
            <Icon label="下一張" icon={ChevronRight} onClick={() => step(1)} />
            <Icon
              label={config.autoplay ? '暫停換頁' : '自動換頁'}
              icon={config.autoplay ? Pause : Play}
              onClick={play}
            />
          </>
        )}
        <button className="start" onClick={() => open('edit')}>
          <span>
            <Pencil />
            編輯文字
          </span>
        </button>
      </div>
      {panel === 'edit' && (
        <Editor
          config={config}
          current={idx}
          cancel={() => open('')}
          apply={(value, i) => {
            set(value)
            pick(i)
            open('')
          }}
        />
      )}
    </main>
  )
}
