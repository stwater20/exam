import React, { useId, memo } from 'react'

import Garden from './Garden'

export const illustrated = (id) => ['lake', 'lantern', 'garden'].includes(id)

// Wide scenery stretches with the screen. Each character and building lives in
// its own small viewport so it keeps its proportions even on a portrait phone.
function Duck({ x, y, scale, baby, delay }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="wake" style={{ animationDelay: delay }}>
        <ellipse cy="4" rx="67" ry="8" fill="none" stroke="white" strokeWidth="3" opacity=".85" />
        <ellipse cy="4" rx="46" ry="6" fill="#419d9a" opacity=".34" />
      </g>
      <g className="duck" style={{ animationDelay: delay }}>
        <path
          d="M-50-24Q-35-13-23-20Q7-36 30-22Q51-7 26 2Q5 6-25 2Q-45-3-50-24"
          fill={baby ? '#ffd052' : '#fff8df'}
        />
        <path d="M-52-29Q-28-15-17-21Q5-29 16-12Q10 4-22-2Q-44-6-52-29" fill={baby ? '#ffb845' : '#fffef6'} />
        <g className="duckHead">
          <path d="M11-20C1-66 61-70 61-35Q61-11 30-11Z" fill={baby ? '#ffdc62' : '#fffef6'} />
          <path d="M37-52Q21-72 26-51" fill={baby ? '#ffdc62' : '#fffef6'} />
          <path d="M58-36Q83-35 69-28Q63-26 57-29" fill="#ff8c30" />
          <circle className="blinkSpot" cx="46" cy="-39" r="3.7" fill="#543326" />
          <ellipse cx="39" cy="-30" rx="6" ry="3.4" fill="#ffada1" />
        </g>
      </g>
    </g>
  )
}

function Cabin() {
  return (
    <g>
      <path fill="#764b3d" d="M3 89H165V100H3ZM10 98h8v26h-8zm58 0h8v24h-8zm76 0h8v26h-8z" />
      <path fill="#ffdf9b" d="M30 91V50L70 5l65 33v53Z" />
      <path fill="#f7a366" d="M75 43h62v48H75Z" />
      <path fill="#b45237" d="M111 16V0h13v27Z" />
      <path fill="#ee6c48" d="M15 53 60 3h54l38 48H95L60 14 27 53Z" />
      <path fill="#ad4b3d" d="M13 52 60 0l41 51H91L60 14 25 54Z" />
      <path fill="#885138" d="M42 91V69a10 10 0 0 1 20 0v22Z" />
      <circle cx="59" cy="37" r="7" fill="#a96941" />
      {[85, 111].map((x) => (
        <g key={x}>
          <rect x={x} y="60" width="17" height="19" rx="2" fill="#98583d" />
          <rect x={x + 3} y="63" width="11" height="13" rx="1" fill="#ffed91" />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <circle
          className="chimney"
          key={i}
          cx="117"
          cy="-9"
          r="7"
          style={{ animationDelay: -3 * i + 's' }}
          fill="#fffdf4"
        />
      ))}
    </g>
  )
}

function Lake() {
  return (
    <>
      <svg width="100%" height="100%" viewBox="0 0 1440 860" preserveAspectRatio="none">
        <path
          fill="#c9e2ce"
          d="M0 480Q110 512 201 604T380 665Q550 685 683 725Q855 680 1040 656T1270 569T1440 469V860H0Z"
        />
        <path
          fill="#91c9bc"
          d="M0 576Q68 525 172 643T409 715L705 754H931Q1042 664 1119 679T1254 622T1440 526V860H0Z"
        />
        <path
          fill="#61ad9c"
          d="M0 593Q80 608 119 668T280 727L463 760H942Q1030 711 1187 700T1440 584V791H0Z"
        />
        <path fill="#398e83" d="M0 668Q99 678 190 740L491 764H1127Q1306 709 1440 674V811H0Z" />
        <path fill="#92ded9" d="M0 740H1440V860H0Z" />
        <path fill="#6fcac2" d="M0 770Q279 801 539 774T1012 780T1440 759V860H0Z" />
        <path fill="#48ada8" d="M0 842Q190 795 455 839T1055 828T1440 811V860H0Z" />
        {Array.from({ length: 38 }, (_, i) => (
          <rect
            className="shine"
            key={i}
            x={(i * 157) % 1440}
            y={744 + ((i * 29) % 114)}
            width={16 + ((i * 7) % 54)}
            height="4"
            rx="3"
            fill="#e3fff4"
            style={{ animationDelay: -i * 0.63 + 's' }}
          />
        ))}
      </svg>
      <svg x="78%" y="51%" width="22%" height="36%" viewBox="0 0 320 310" preserveAspectRatio="xMaxYMax meet">
        {[3, 5, 7, 8, 9].map((a, i) => (
          <g key={a} transform={`translate(${a * 34 - 7} 302) scale(${0.65 + i * 0.15})`}>
            <path
              fill={i % 2 ? '#206e67' : '#348375'}
              d="M-4 0v-45h-44l27-50h-17l24-49h-11L0-208l26 64H14l25 49H21l28 50H5V0Z"
            />
            <path fill="#7fb38c" d="M0-208v162h-47l27-49h-17l23-49h-11Z" />
          </g>
        ))}
        <g transform="translate(21 180)">
          <Cabin />
        </g>
        <path fill="#397f6d" d="M177 310Q180 284 202 289T236 276Q250 240 278 265T320 245V310Z" />
      </svg>
      <g className="birds">
        <svg
          x="5.5%"
          y="68%"
          width="21%"
          height="28%"
          viewBox="0 0 335 157"
          preserveAspectRatio="xMinYMax meet"
        >
          <g className="flock">
            <Duck x={199} y={85} scale={1.14} delay="0s" />
            <Duck x={91} y={108} scale={0.58} baby delay="-1.2s" />
            <Duck x={25} y={90} scale={0.44} baby delay="-2.5s" />
          </g>
        </svg>
      </g>
      {[0, 1].map((side) => (
        <svg
          key={side}
          x={side ? '82%' : 0}
          y="76%"
          width="18%"
          height="24%"
          viewBox="0 0 240 175"
          preserveAspectRatio={side ? 'xMaxYMax meet' : 'xMinYMax meet'}
        >
          <g transform={side ? 'translate(240 0) scale(-1 1)' : ''}>
            <path
              d="M0 175V41Q31 66 52 139Q48 74 72 54Q81 101 70 154Q106 100 140 104L100 175Z"
              fill="#307966"
            />
            {[18, 56, 102].map((x, i) => (
              <g
                key={x}
                className="reed"
                style={{ animationDelay: -i * 2 + 's' }}
                transform={`rotate(${i * 12 - 8} ${x} 175)`}
              >
                <path d={`M${x} 175V${32 + i * 25}`} stroke="#366155" strokeWidth="4" />
                <rect x={x - 7} y={i * 25} width="14" height="44" rx="7" fill="#a7603d" />
              </g>
            ))}
            <ellipse cx="129" cy="165" rx="57" ry="10" fill="#92ce71" />
            <path
              fill="#ff8c83"
              d="M132 164Q111 164 102 143Q121 142 125 150Q123 135 135 126Q147 137 144 149Q157 141 168 144Q156 166 132 164"
            />
            <path fill="#ffc3ae" d="M134 164Q119 160 134 139Q151 160 134 164" />
          </g>
        </svg>
      ))}
      <svg className="dawn" x="76%" y="18%" width="21%" height="23%" viewBox="0 0 270 170">
        <circle cx="157" cy="83" r="76" fill="#fff9c3" opacity=".55" />
        <circle cx="157" cy="83" r="53" fill="#ffcb66" />
        <path
          fill="#fffdf2"
          className="skyCloud"
          d="M42 128q-31-5-6-18l24-2q8-34 45-24q12-41 58-23q21 13 20 43l36 3q34 8 0 20Z"
        />
      </svg>
      <svg x="3%" y="22%" width="16%" height="18%" viewBox="0 0 230 148">
        <g className="skyCloud" fill="none" stroke="#458386" strokeWidth="6" strokeLinecap="round">
          <path d="M43 40q16-6 27 12Q85 30 100 35M137 89q11-4 19 7q9-14 20-11M4 111q13-1 17 9q7-10 17-12" />
        </g>
      </svg>
    </>
  )
}

function House({ x, y, w, tone }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height="170" fill={['#645379', '#d67361', '#814c69', '#453f68'][tone % 4]} />
      <path d={`M-8 2l12-18h${w - 8}l12 18Z`} fill="#312d53" />
      <path d={`M-6 0h${w + 12}`} stroke="#ff9c70" strokeWidth="3" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          x={10 + ((i % 3) * w) / 3.55}
          y={15 + Math.floor(i / 3) * 34}
          rx="2"
          width={w * 0.15}
          height="19"
          fill={(i + tone) % 3 ? '#ffc777' : '#482f55'}
        />
      ))}
    </g>
  )
}

function Kitten() {
  return (
    <g transform="translate(110 179)">
      <path
        d="M42 0C111 5 55-47 91-56"
        className="catTail"
        fill="none"
        stroke="#ffbd74"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <path fill="#ffbd74" d="M-42 2Q-46-37-23-60H23Q46-37 42 2Z" />
      <ellipse fill="#ffefd3" cx="0" cy="-12" rx="26" ry="28" />
      <g className="catHead">
        <path
          d="M-53-66Q-54-78-48-89L-48-119Q-47-131-36-122L-15-107Q0-110 15-107L36-122Q48-131 48-119L48-89Q54-78 53-66Q48-33 0-35Q-48-33-53-66"
          fill="#ffca82"
        />
        <path
          fill="#e38b62"
          d="M-41-96v-19l16 13ZM41-96v-19l-16 13ZM-5-108l5 21 6-21ZM-19-106l6 14 2-16ZM19-106l-6 14-2-16Z"
        />
        {[-1, 1].map((x) => (
          <g key={x}>
            <ellipse className="blinkSpot" cx={x * 23} cy="-75" rx="4.6" ry="6.2" fill="#392842" />
            <ellipse cx={x * 33} cy="-63" rx="8" ry="4" fill="#f48776" />
          </g>
        ))}
        <path
          fill="none"
          stroke="#5b3541"
          strokeWidth="3.5"
          strokeLinecap="round"
          d="M0-68q-4 10-10 4M0-68q4 10 10 4"
        />
      </g>
      <ellipse cx="-29" cy="0" rx="13" ry="9" fill="#ffeac2" />
      <ellipse cx="29" cy="0" rx="13" ry="9" fill="#ffeac2" />
    </g>
  )
}

function Night({ glow }) {
  return (
    <>
      <svg width="100%" height="100%" viewBox="0 0 1440 860" preserveAspectRatio="none">
        <path fill="#715b91" d="M0 513Q110 554 262 665T530 734Q759 659 870 713T1192 610T1440 526V860H0Z" />
        <path fill="#514477" d="M0 596Q166 625 360 742T778 759Q1015 696 1112 697T1440 566V860H0Z" />
        <path fill="#302f59" d="M0 701Q186 630 428 749T941 793T1440 631V860H0Z" />
        {Array.from({ length: 29 }, (_, i) => (
          <House
            key={i}
            x={i * 52 - 18}
            y={690 + Math.sin(i * 0.113) * 141 + Math.sin(i * 7) * 22}
            w={54}
            tone={i}
          />
        ))}
        {Array.from({ length: 17 }, (_, i) => (
          <House
            key={i}
            x={i * 91 - 13}
            y={744 + Math.sin(i * 0.19) * 128 + Math.cos(i * 4) * 20}
            w={94}
            tone={i + 2}
          />
        ))}
        <path fill="#282447" d="M0 781Q179 758 412 838T1144 821Q1330 770 1440 775V860H0Z" />
      </svg>
      <g className="cat">
        <svg
          x="80%"
          y="61%"
          width="19%"
          height="34%"
          viewBox="0 0 264 226"
          preserveAspectRatio="xMaxYMax meet"
        >
          <Kitten />
          <rect y="186" width="264" height="40" rx="5" fill="#3a294a" />
          <path d="M0 184H264" stroke="#ed9976" strokeWidth="7" />
          <path d="M0 201H264" stroke="#754260" strokeWidth="8" strokeDasharray="18 8" />
        </svg>
      </g>
      <svg x="0" y="15%" width="25%" height="33%" viewBox="0 0 310 290" preserveAspectRatio="xMinYMin meet">
        <path d="M0 12Q102 116 225 61" stroke="#232039" strokeWidth="4" fill="none" />
        {[
          [25, 34, 1.12],
          [103, 70, 0.85],
          [180, 75, 0.55],
        ].map(([x, y, k]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
            <g className="sway" style={{ animationDelay: -x / 10 + 's' }}>
              <path d="M0 0v136" stroke="#ffbf69" strokeWidth="5" />
              <circle cy="63" r="74" fill={glow} />
              <rect x="-18" y="21" width="36" height="87" fill="#8c3a46" rx="6" />
              <rect x="-33" y="30" width="66" height="69" fill="#ff704c" rx="28" />
              <ellipse rx="19" ry="35" cy="64" fill="#ff9c51" />
              <ellipse rx="7" ry="35" cy="64" fill="#ffdd76" />
              <circle cy="117" r="6" fill="#f46948" />
            </g>
          </g>
        ))}
      </svg>
      <svg className="moon" x="79%" y="19%" width="15%" height="18%" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r="75" fill={glow} />
        <path d="M92 22A56 56 0 1 0 127 95A51 51 0 0 1 92 22" fill="#ffeda7" />
        <path d="M114 37l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#fff3cb" />
      </svg>
      {Array.from({ length: 60 }, (_, i) => {
        const x = (i * 257) % 1440
        const y = 23 + ((i * 101) % 555)
        if (x > 310 && x < 1130 && y > 125) return null
        return (
          <circle
            key={i}
            className="shine"
            cx={x / 14.4 + '%'}
            cy={y / 8.6 + '%'}
            r={(1 + (i % 3)) * 0.15 + '%'}
            fill="#ffedb8"
            style={{ animationDelay: -i * 1.73 + 's' }}
          />
        )
      })}
      {[7, 15, 82, 92].map((x, i) => (
        <g key={x} className="skyLight" style={{ animationDelay: -i * 6 - 4 + 's' }}>
          <svg x={x + '%'} y="62%" width={i % 2 ? '5%' : '3.7%'} height="10%" viewBox="0 0 75 90">
            <circle cx="37" cy="43" r="38" fill={glow} />
            <path d="M15 21Q34 10 60 21L56 52 48 67H27L19 52Z" fill="#ff9250" />
            <path d="M29 18Q38 14 46 18L43 65H31Z" fill="#ffcb67" />
            <ellipse cx="37" cy="67" rx="11" ry="3" fill="#fff8a6" />
          </svg>
        </g>
      ))}
    </>
  )
}

export const Landscape = memo(function Landscape({ theme }) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const night = theme === 'lantern'
  const colors =
    theme === 'garden'
      ? ['#ffd6d2', '#fff8e9', '#ffe5a4']
      : night
        ? ['#19244d', '#3f407e', '#f19894']
        : ['#c6edf2', '#fff8df', '#ffc78e']
  return (
    <svg className="world" width="100%" height="100%" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'sky'} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={colors[0]} />
          <stop offset=".59" stopColor={colors[1]} />
          <stop offset="1" stopColor={colors[2]} />
        </linearGradient>
        <radialGradient id={id + 'glow'}>
          <stop stopColor="#ffc666" stopOpacity=".53" />
          <stop offset="1" stopColor="#ffb346" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}sky)`} />
      {theme === 'garden' ? <Garden /> : night ? <Night glow={`url(#${id}glow)`} /> : <Lake />}
    </svg>
  )
})
