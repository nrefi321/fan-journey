export const moments = ['ดูตอนจบพร้อมด้อม','ช่วยเทรนด์แท็ก','ทำแฟนอาร์ต','แจกของหน้าฮอลล์','ได้เพื่อนใหม่']
export const blank = () => ({ modes: {}, picks: [], star: '' })
// Overrides apply to the recap only. Never change the original check-in or its memory.
export function summarize(events, attendance, year, page = blank()) {
  const rows = events.filter(e => e.date.slice(0,4) === String(year)).map(e => ({ ...e, mode: page.modes[e.id] ?? (attendance[e.id] ? 'legacy' : '') }))
  const chosen = rows.filter(e => ['legacy','online','onsite'].includes(e.mode))
  const picks = moments.filter(m => page.picks.includes(m))
  const favorites = [...chosen.map(e => ({id:e.id,title:e.title})), ...picks.map(m => ({id:m,title:m}))]
  return { rows, picks, favorites, star: favorites.find(f => f.id === page.star)?.title || '', counts: ['onsite','online','legacy'].map(mode => chosen.filter(e => e.mode === mode).length) }
}
