// Feature: opening-hours · owner 2415599
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export function parseHours(text) {
  const parts = String(text).split(/\s*[-–]\s*/)
  if (parts.length !== 2) return null
  const times = parts.map(part => {
    const m = /^(\d{1,2}):([0-5]\d)\s*(am|pm)?$/i.exec(part.trim())
    if (!m) return null
    let h = Number(m[1])
    if (m[3]) {
      if (h < 1 || h > 12) return null
      h = h % 12 + (m[3].toLowerCase() === 'pm' ? 12 : 0)
    }
    return h < 24 ? String(h).padStart(2, '0') + ':' + m[2] : null
  })
  return times.every(Boolean) ? times : null
}

export function isOpen(shop, date = new Date()) {
  if (!shop || shop.isOpen === false) return false
  const times = parseHours(shop.openHours)
  if (!times) return shop.isOpen === true
  const [start, end] = times
  const now = clock.format(date)
  return start === end || (start < end ? start <= now && now < end : now >= start || now < end)
}

export function orderBlock(shop, item, date) {
  if (!item || item.available === false) return 'Sold out'
  return isOpen(shop, date) ? '' : 'Shop closed'
}
