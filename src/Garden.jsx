import React from 'react'

function Mill() {
  return (
    <g transform="translate(138 132)">
      <path d="M-48 117 -29 -9H29L48 117Z" fill="#fff4d5" />
      <path d="M24 -8 39 118H53L31-5Z" fill="#eeb494" />
      <path d="M-48-7Q0-92 48-7V3H-48Z" fill="#e26e5e" />
      <path d="M-14 115V86a14 14 0 0 1 28 0v29Z" fill="#ae6648" />
      <path d="M-8 54V38a8 8 0 0 1 16 0v16Z" fill="#88bec2" />
      <g className="sails">
        {[0, 90, 180, 270].map((angle) => (
          <g key={angle} transform={'rotate(' + angle + ')'}>
            <path d="M-4 0V-102Q-4-107 1-107H4V0Z" fill="#995a40" />
            <path d="M4-106H29Q34-106 33-101L17-29H4Z" fill="#feac65" />
            <path d="M4-98H32L30-88H4ZM4-61H24L22-52H4Z" fill="#fff2be" />
          </g>
        ))}
      </g>
      <circle r="15" fill="#f7cd74" />
      <circle r="7" fill="#995a40" />
    </g>
  )
}
function Bunny() {
  return (
    <g transform="translate(137 175)">
      <ellipse cy="64" rx="77" ry="11" fill="#569777" opacity=".62" />
      <circle cx="49" cy="40" r="16" fill="#fff3e2" />
      <ellipse cx="2" cy="22" rx="48" ry="46" fill="#fff2df" />
      <ellipse cx="-29" cy="58" rx="22" ry="11" fill="#fffaf0" />
      <ellipse cx="27" cy="58" rx="22" ry="11" fill="#fffaf0" />
      <g className="bunnyNod">
        {[-1, 1].map((side) => (
          <g key={side} transform={'translate(' + side * 23 + ' -64) rotate(' + side * 13 + ')'}>
            <g className="bunnyEar" style={{ animationDelay: side === 1 ? '-.33s' : '0s' }}>
              <ellipse cy="-20" rx="17" ry="47" fill="#fffdf5" />
              <ellipse cy="-19" rx="9" ry="33" fill="#ffbfbe" />
            </g>
          </g>
        ))}
        <path d="M-63-27Q-58-77 0-77T61-22Q67 21-5 21T-63-27" fill="#fffdf5" />
        <g fill="#feb4a1">
          <ellipse cx="-46" cy="-11" rx="10" ry="6" />
          <ellipse cx="28" cy="-11" rx="10" ry="6" />
        </g>
        <g fill="#603e39" className="blinkSpot">
          <ellipse cx="-33" cy="-23" rx="4" ry="5.5" />
          <ellipse cx="18" cy="-23" rx="4" ry="5.5" />
        </g>
        <path
          d="M-15-12Q-11-6-8-13Q-5-6-1-12"
          stroke="#603e39"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M-14-17Q-9-19-4-17L-9-12Z" fill="#df7e6c" />
      </g>
      <g transform="rotate(36 -16 26)">
        <path d="M-16 19Q-40 14-28-10Q-16-4-16 13Q-15-10-4-12Q4 9-16 19" fill="#609a5a" />
        <path d="M-34 26C-34 9 3 9 2 26Q-6 69-17 71Q-26 69-34 26Z" fill="#ff9350" />
        <path d="M-32 33h12m8 11h9" stroke="#db6832" strokeWidth="3" />
      </g>
      <ellipse cx="-37" cy="25" rx="13" ry="12" fill="#fffdf5" />
      <ellipse cx="6" cy="28" rx="14" ry="12" fill="#fffdf5" />
    </g>
  )
}

function Bloom({ x, y, s, color }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="reed">
        <path d="M-2 0Q-3-38-23-32Q-23-11-2-9V-57H2V-14Q10-38 22-34Q25-17 2-8V0Z" fill="#327665" />
        <g transform="translate(0 -56)">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cy="-11" rx="9" ry="12" transform={`rotate(${a})`} fill={color} />
          ))}
          <circle r="7.5" fill="#ffc24c" />
        </g>
      </g>
    </g>
  )
}

export default function Garden() {
  return (
    <>
      <svg width="100%" height="100%" viewBox="0 0 1440 860" preserveAspectRatio="none">
        <path d="M0 492Q112 478 244 620T640 726Q1103 749 1213 606Q1320 477 1440 498V860H0Z" fill="#f9cca9" />
        <path d="M0 575Q147 554 299 697T1016 761Q1111 751 1226 700T1440 569V860H0Z" fill="#b4d8b1" />
        <path d="M0 593Q213 612 317 727T811 783T1279 684Q1381 611 1440 637V860H0Z" fill="#8fc99e" />
        <path d="M0 695Q201 675 396 800T989 827Q1268 718 1440 734V860H0Z" fill="#63ac8d" />
      </svg>
      {[0, 1].map((side) => (
        <svg
          key={side}
          x={side ? '79%' : '2%'}
          y={side ? '23%' : '29%'}
          width="18%"
          height="12%"
          viewBox="0 0 230 90"
        >
          <path
            className="skyCloud"
            d="M14 70Q-4 53 36 47Q34 20 70 28C95-10 149-3 162 43Q202 29 200 56Q236 60 219 70Z"
            fill="#fffdf4"
          />
        </svg>
      ))}
      {[3, 10, 17, 82, 89, 96].map((x, i) => (
        <g key={x} className="gardenPetal" style={{ animationDelay: -3 * i - 1 + 's' }}>
          <svg x={x + '%'} y="7%" width="1.5%" height="3%" viewBox="0 0 24 24">
            <path d="M2 19Q-1 6 18 1L17 6 22 5Q19 23 2 19" fill="#f38b93" />
          </svg>
        </g>
      ))}
      <svg
        x="1.4%"
        y="44%"
        width="22%"
        height="38%"
        viewBox="0 0 320 283"
        preserveAspectRatio="xMinYMax meet"
      >
        <Mill />
        <path d="M-32 233Q95 209 222 260L285 286H-32Z" fill="#8fc99e" />
      </svg>
      <g className="bunny">
        <svg
          x="77%"
          y="49%"
          width="21%"
          height="39%"
          viewBox="0 0 294 265"
          preserveAspectRatio="xMaxYMax meet"
        >
          <Bunny />
        </svg>
      </g>
      {[false, true].map((right) => (
        <svg
          key={String(right)}
          x={right ? '72%' : '0%'}
          y="79%"
          width="28%"
          height="21%"
          viewBox="0 0 410 180"
          preserveAspectRatio={right ? 'xMaxYMax meet' : 'xMinYMax meet'}
        >
          <g transform={right ? 'translate(410 0) scale(-1 1)' : ''}>
            {[
              [23, 108, 1.2],
              [76, 146, 0.95],
              [153, 179, 0.72],
              [228, 154, 1.25],
              [289, 182, 0.86],
              [355, 162, 0.61],
            ].map(([x, y, s], i) => (
              <Bloom
                key={x}
                x={x}
                y={y}
                s={s}
                color={['#fff9e3', '#ff9c89', '#feda78'][(i + Number(right)) % 3]}
              />
            ))}
            <path d="M0 115Q70 116 113 176Q177 136 261 176Q295 160 351 185H0Z" fill="#408e79" />
          </g>
        </svg>
      ))}
    </>
  )
}
