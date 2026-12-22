// "2026-12-19" -> "19.12.2026"
export function formatDate(iso) {
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}
