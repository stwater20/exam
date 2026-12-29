import React, { memo } from 'react'
import { Landscape } from './Landscapes'

function Sun() {
  return (
    <svg className="sunny" viewBox="0 0 112 112">
      <g stroke="#ffbc43" strokeWidth="6" strokeLinecap="round">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} transform={'rotate(' + i * 36 + ' 56 56)'} d="M56 4v9" />
        ))}
      </g>
      <circle cx="56" cy="56" r="35" fill="#ffd364" />
      <g fill="#623f31" className="eyes">
        <ellipse cx="42" cy="55" rx="3.2" ry="4.5" />
        <ellipse cx="70" cy="55" rx="3.2" ry="4.5" />
      </g>
      <path d="M51 60q5 8 10 0" fill="none" stroke="#623f31" strokeLinecap="round" strokeWidth="3.4" />
      <g fill="#ff9a7e">
        <ellipse cx="34" cy="63" rx="6" ry="3.8" />
        <ellipse cx="78" cy="63" rx="6" ry="3.8" />
      </g>
    </svg>
  )
}
function Cloud({ id }) {
  return (
    <svg className={'cloud cloud-' + id} viewBox="0 0 160 70">
      <path
        fill="white"
        d="M24 65C-5 64-3 30 27 31 30 12 46 10 60 17 84-15 125 6 123 32 159 24 167 65 137 65Z"
      />
    </svg>
  )
}
function Bee() {
  return (
    <svg className="bee" viewBox="0 0 180 135">
      <path
        d="M-5 116c81 3 72-59 51-44-26 18 6 56 69 2"
        fill="none"
        stroke="#dbb778"
        strokeDasharray="6 8"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <g className="hoverBee">
        <g className="wings" fill="#c0e7e7">
          <ellipse cx="131" cy="34" rx="10" ry="19" transform="rotate(-34 131 34)" />
          <ellipse cx="145" cy="32" rx="9" ry="17" transform="rotate(12 145 32)" />
        </g>
        <g transform="rotate(-18 139 58)">
          <rect x="111" y="42" width="56" height="33" rx="17" fill="#fabe43" />
          <path d="M125 42h9v33h-9z" fill="#79503a" />
          <circle cx="155" cy="56" r="3" fill="#553025" />
          <circle cx="150" cy="63" r="3" fill="#f18a6d" />
        </g>
      </g>
    </svg>
  )
}
function Fish() {
  return (
    <svg viewBox="0 0 120 70" className="school">
      {[
        [6, 10],
        [44, 42],
        [74, 0],
      ].map(([x, y]) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ')'} fill="#40bec5">
          <ellipse cx="15" cy="12" rx="15" ry="10" />
          <path className="tail" d="M26 12 38 2v20Z" />
          <circle cx="9" cy="11" r="2" fill="#0e667d" />
        </g>
      ))}
    </svg>
  )
}
export const Scene = memo(function Scene({ theme, animate, quiet }) {
  const plain = theme === 'paper' || theme === 'black'
  if (plain) return null
  return (
    <div
      className={'scene ' + (animate ? '' : 'static ') + (quiet ? ' quiet' : '')}
      aria-hidden="true"
      key={theme}
    >
      {theme === 'lake' || theme === 'lantern' ? (
        <Landscape theme={theme} />
      ) : (
        <>
          <picture>
            <img alt="" fetchPriority="high" src={'/art/' + theme + '.webp'} />
          </picture>
          <div className="effects">
            {theme === 'meadow' && (
              <>
                <Sun />
                <Bee />
                <Cloud id="a" />
                <Cloud id="b" />
              </>
            )}
            {theme === 'sea' && <Fish />}
            {theme === 'dream' && (
              <>
                <i className="comet" />
                <div className="sleep">
                  z<sup>z</sup>
                </div>
              </>
            )}
            {theme === 'train' && (
              <>
                {[0, 1, 2].map((i) => (
                  <i key={i} className="puff" style={{ animationDelay: -3 * i + 's' }} />
                ))}
              </>
            )}
            {Array.from({ length: theme === 'dream' ? 25 : 12 }, (_, i) => (
              <i
                key={i}
                className={'drift ' + theme}
                style={{
                  left: (i % 2 ? 80 + ((i * 29) % 18) : 2 + ((i * 29) % 18)) + '%',
                  top: ((i * 13.7) % 57) + 16 + '%',
                  animationDuration: (theme === 'train' ? 11 : 5) + (i % 7) + 's',
                  animationDelay: -2.67 * i + 's',
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
})

export function Ornament() {
  return (
    <svg
      className="ornament"
      viewBox="0 0 45 42"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="5.3"
      strokeLinecap="round"
    >
      <path d="M13 5 26 15M5 23l16 2m-5 13 9-4" />
    </svg>
  )
}
