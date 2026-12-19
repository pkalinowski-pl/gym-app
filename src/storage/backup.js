// Kopia zapasowa: eksport/import JSON i eksport CSV (do Excela).
import { USERS } from '../data/plan'
import { CURRENT_VERSION, addWorkouts, loadWorkouts } from './storage'

// ---------- JSON ----------

// Buduje kopię zapasową wszystkich profili w jednym obiekcie
export function buildBackup() {
  const profiles = {}
  for (const user of USERS) profiles[user.id] = loadWorkouts(user.id)
  return {
    app: 'gym-app',
    schemaVersion: CURRENT_VERSION,
    exportedAt: new Date().toISOString(),
    profiles,
  }
}

const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

// Sprawdza, czy pojedynczy trening ma poprawny kształt (nie ufamy plikom z zewnątrz)
function isValidWorkout(w) {
  return (
    w !== null &&
    typeof w === 'object' &&
    (w.id === undefined || isNum(w.id)) &&
    isDate(w.date) &&
    typeof w.day === 'string' &&
    w.day !== '' &&
    Array.isArray(w.exercises) &&
    w.exercises.every(
      (e) =>
        e !== null &&
        typeof e === 'object' &&
        typeof e.id === 'string' &&
        typeof e.name === 'string' &&
        Array.isArray(e.sets) &&
        e.sets.every((s) => s && isNum(s.kg) && s.kg >= 0 && isNum(s.reps) && s.reps > 0),
    )
  )
}

// Czyta tekst pliku JSON i zwraca { profiles: { piotras: [...], ... } } albo { error }.
// Nic nie zapisuje: sprawdza tylko, czy plik nadaje się do importu.
export function parseBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    return { error: 'To nie jest poprawny plik JSON.' }
  }
  if (!data || data.app !== 'gym-app' || typeof data.profiles !== 'object' || data.profiles === null) {
    return { error: 'To nie jest kopia zapasowa z tej aplikacji.' }
  }
  if (!Number.isInteger(data.schemaVersion) || data.schemaVersion > CURRENT_VERSION) {
    return { error: 'Ta kopia pochodzi z nowszej wersji aplikacji. Odśwież aplikację i spróbuj ponownie.' }
  }

  const profiles = {}
  for (const user of USERS) {
    const list = data.profiles[user.id]
    if (list === undefined) continue
    if (!Array.isArray(list) || !list.every(isValidWorkout)) {
      return { error: `Dane profilu ${user.name} są uszkodzone. Import przerwany, nic nie zostało zmienione.` }
    }
    // Brakującym id nadajemy nowe, żeby można je było odróżnić
    profiles[user.id] = list.map((w, i) => ({ ...w, id: w.id ?? Date.now() + i }))
  }
  return { profiles }
}

// Dołącza treningi z kopii do istniejących (bez dublowania). Zwraca podsumowanie albo { error }.
export function importBackup(parsedProfiles) {
  const summary = {}
  for (const user of USERS) {
    const list = parsedProfiles[user.id]
    if (!list) continue
    const result = addWorkouts(user.id, list)
    if (!result) return { error: 'Nie udało się zapisać danych (brak miejsca lub nowsza wersja danych).' }
    summary[user.id] = result
  }
  return { summary }
}

// ---------- CSV ----------

// Pole CSV w cudzysłowie, jeśli zawiera średnik, cudzysłów lub nowy wiersz
function csvField(value) {
  const text = String(value)
  return /[;"\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

// Polski Excel: separator to średnik, a liczby dziesiętne mają przecinek (102,5)
const plNumber = (n) => String(n).replace('.', ',')

// Jeden wiersz = jedna seria. Zwraca tekst CSV (z nagłówkiem).
export function buildCsv() {
  const rows = [['Data', 'Profil', 'Dzień', 'Ćwiczenie', 'Seria', 'Kg', 'Powtórzenia', 'Objętość']]
  for (const user of USERS) {
    for (const workout of loadWorkouts(user.id)) {
      for (const exercise of workout.exercises) {
        exercise.sets.forEach((set, index) => {
          rows.push([
            workout.date,
            user.name,
            workout.day,
            exercise.name,
            index + 1,
            plNumber(set.kg),
            set.reps,
            plNumber(set.kg * set.reps),
          ])
        })
      }
    }
  }
  return rows.map((row) => row.map(csvField).join(';')).join('\r\n')
}

// ---------- Zapis pliku na urządzeniu ----------

// Zapisuje tekst jako plik. Na telefonie otwiera systemowe okno „Udostępnij"
// (stąd można zapisać do plików, na Dysk albo wysłać sobie), na komputerze pobiera plik.
export async function saveTextFile(filename, text, mime) {
  // BOM na początku CSV sprawia, że Excel poprawnie czyta polskie znaki
  const content = mime.startsWith('text/csv') ? '\uFEFF' + text : text
  const file = new File([content], filename, { type: mime })

  const isTouch = window.matchMedia?.('(pointer: coarse)').matches
  if (isTouch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename })
      return
    } catch (error) {
      if (error.name === 'AbortError') return // użytkownik zamknął okno
      // inny błąd: spróbujemy zwykłego pobrania poniżej
    }
  }

  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
