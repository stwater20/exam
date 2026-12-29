import React, { useEffect, useId, useRef } from 'react'
import { X, ChevronLeft } from 'lucide-react'

export const coffee = 'https://sectools.tw/support'
export const hub = 'https://sectools.tw/tools/?utm_source=exam&utm_medium=referral&utm_campaign=classroom'
export const views = [
  ['meadow', '暖陽草地'],
  ['train', '森林小火車'],
  ['sea', '鯨魚泡泡'],
  ['dream', '晚安星球'],
  ['lake', '晨光鴨鴨湖'],
  ['lantern', '山城天燈'],
  ['garden', '兔兔風車花園'],
  ['paper', '奶油白'],
  ['black', '黑底白字'],
]
export function Icon({ label, icon: Glyph, className = '', ...props }) {
  return (
    <button type="button" className={'icon ' + className} aria-label={label} title={label} {...props}>
      <Glyph aria-hidden="true" />
    </button>
  )
}
export function Dialog({ title, back, close, children, action, wide = false, visible = true }) {
  const ref = useRef()
  const titleId = useId()
  useEffect(() => {
    if (!visible) return
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [visible])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={wide ? 'wide' : ''}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="sheet">
        <header>
          {back && <Icon label="返回" icon={ChevronLeft} onClick={back} />}
          <h2 id={titleId}>{title}</h2>
          {action}
          <Icon icon={X} label="關閉" onClick={close} />
        </header>
        <div className="sheetBody">{children}</div>
      </div>
    </dialog>
  )
}
export function Switch({ label, checked, onChange }) {
  return (
    <label className="switch">
      {label}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('shimo:' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, value) {
  try {
    localStorage.setItem('shimo:' + key, JSON.stringify(value))
  } catch {
    /* Private browsing can disallow storage. */
  }
}
let audio
export function enableAudio() {
  if (!window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume().catch(() => {})
}
export function chime(type = 'bell', long = false, volume = 0.5) {
  if (!audio || audio.state !== 'running') return
  const seq = type === 'wood' ? [440, 554, 659] : type === 'beep' ? [850, 850, 850] : [659, 988, 1318]
  for (const [i, f] of seq.slice(0, long ? 3 : 1).entries()) {
    const tone = audio.createOscillator(),
      amp = audio.createGain(),
      start = audio.currentTime + i * 0.34
    tone.frequency.value = f
    tone.type = type === 'wood' ? 'triangle' : 'sine'
    amp.gain.setValueAtTime(0, start)
    amp.gain.linearRampToValueAtTime(volume * 0.32, start + 0.015)
    amp.gain.exponentialRampToValueAtTime(0.0001, start + (type === 'bell' ? 1.9 : 0.3))
    tone.connect(amp).connect(audio.destination)
    tone.start(start)
    tone.stop(start + 2)
  }
}
