export function shuffled(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[k]] = [copy[k], copy[i]]
  }
  return copy
}

// Use row indices as IDs. Two students with the same name remain distinct.
export const parseList = (text) =>
  text
    .split(/[\n,，、]+/)
    .map((x) => x.trim())
    .filter(Boolean)
export const newList = (list = '') => ({
  list,
  chosen: [],
  teams: [],
  absent: [],
  seats: [],
  pins: [],
  flipped: false,
})

export function availableIds(names, absent, chosen = []) {
  const skip = new Set([...absent, ...chosen])
  return names.map((_, i) => i).filter((i) => !skip.has(i))
}

export function makeTeams(ids, count) {
  const teams = Array.from({ length: count }, () => [])
  shuffled(ids).forEach((id, i) => teams[i % count].push(id))
  return teams
}

export function makeSeats(count, cols, extra = false) {
  const size = (Math.ceil(count / cols) + Number(extra)) * cols
  return Array.from({ length: size }, (_, i) => (i < count ? i : null))
}

export function mixSeats(seats, pins) {
  const fixed = new Set(pins)
  const pool = shuffled(seats.filter((_, i) => !fixed.has(i)))
  return seats.map((id, i) => (fixed.has(i) ? id : pool.pop()))
}

export function csvText(rows) {
  // Quote all cells and neutralize spreadsheet formulas, including after whitespace.
  return (
    '\uFEFF' +
    rows
      .map((row) =>
        row
          .map((value) => {
            const s = String(value ?? '')
            const safe =
              typeof value === 'string' && /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(s) ? "'" + s : s
            return '"' + safe.replaceAll('"', '""') + '"'
          })
          .join(','),
      )
      .join('\r\n')
  )
}
export function downloadCsv(name, rows) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csvText(rows)], { type: 'text/csv;charset=utf-8' }))
  a.download = '時墨' + name + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
