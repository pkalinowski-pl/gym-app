// Zapis i odczyt treningów w localStorage.
// Każdy profil ma własny klucz ("gym-app:piotras", "gym-app:lukaszer").
//
// Format zapisu (wersja 1):
//   { version: 1, workouts: [ { id, date: "2026-12-19", day: "klata",
//       exercises: [ { id, name, sets: [{ kg, reps }] } ] } ] }
// Treningi są od najstarszego do najnowszego.
//
// Wersja 0 (stary format z Etapów 4-6) to była sama lista treningów, bez obiektu.
//
// JAK ZMIENIAĆ FORMAT W PRZYSZŁOŚCI (żeby nie stracić danych):
//   1. zwiększ CURRENT_VERSION,
//   2. dopisz na końcu MIGRATIONS funkcję, która zamienia dane z poprzedniej wersji na nową.
// Przy wczytywaniu stare dane przejdą przez wszystkie potrzebne migracje po kolei.

export const CURRENT_VERSION = 1

// MIGRATIONS[n] zamienia dane z wersji n na wersję n+1
const MIGRATIONS = [
  // 0 -> 1: sama lista treningów trafia do obiektu z numerem wersji
  (workouts) => ({ version: 1, workouts }),
]

const keyFor = (userId) => `gym-app:${userId}`

// Wczytuje dane profilu i w razie potrzeby przepuszcza je przez migracje.
// Zwraca { workouts, tooNew }. tooNew = dane zapisała nowsza wersja aplikacji,
// więc ich nie ruszamy (ani nie zapisujemy), żeby niczego nie zepsuć.
function readStore(userId) {
  const key = keyFor(userId)
  let raw = null
  try {
    raw = localStorage.getItem(key)
    if (raw === null) return { workouts: [], tooNew: false }

    const parsed = JSON.parse(raw)
    let version = Array.isArray(parsed) ? 0 : parsed.version
    if (!Number.isInteger(version)) throw new Error('Nieznany format danych')
    if (version > CURRENT_VERSION) return { workouts: [], tooNew: true }

    if (version === CURRENT_VERSION) return { workouts: parsed.workouts, tooNew: false }

    // Stare dane: migracje w pamięci...
    const oldVersion = version
    let data = parsed
    while (version < CURRENT_VERSION) {
      data = MIGRATIONS[version](data)
      version++
    }
    // ...a potem kopia oryginału (raz) i zapis nowego formatu. Jeśli zapis się nie uda
    // (np. brak miejsca), dane nadal są poprawne w pamięci, a stary zapis zostaje nietknięty.
    try {
      const backupKey = `${key}:backup-v${oldVersion}`
      if (localStorage.getItem(backupKey) === null) localStorage.setItem(backupKey, raw)
      localStorage.setItem(key, JSON.stringify(data))
    } catch {
      // celowo ignorujemy
    }
    return { workouts: data.workouts, tooNew: false }
  } catch {
    // Uszkodzone dane: zachowujemy kopię surowego tekstu (raz) i zaczynamy od pustej listy
    try {
      if (raw !== null && localStorage.getItem(`${key}:corrupt-backup`) === null) {
        localStorage.setItem(`${key}:corrupt-backup`, raw)
      }
    } catch {
      // brak miejsca albo zablokowany localStorage: nic więcej nie zrobimy
    }
    return { workouts: [], tooNew: false }
  }
}

// Kolejność chronologiczna: po dacie, potem po id
const byDate = (a, b) => a.date.localeCompare(b.date) || a.id - b.id

function writeStore(userId, workouts) {
  localStorage.setItem(keyFor(userId), JSON.stringify({ version: CURRENT_VERSION, workouts }))
}

// Wczytuje wszystkie treningi profilu. Przy braku danych lub błędzie zwraca pustą listę.
export function loadWorkouts(userId) {
  return readStore(userId).workouts
}

// Zapisuje trening. Bez "id" dodaje nowy, a z "id" zamienia
// wcześniej zapisany (poprawka tego samego treningu). Zwraca id albo null, jeśli się nie udało.
export function saveWorkout(userId, workout) {
  try {
    const store = readStore(userId)
    if (store.tooNew) return null
    const saved = { ...workout, id: workout.id ?? Date.now() }
    const exists = store.workouts.some((w) => w.id === saved.id)
    const workouts = exists
      ? store.workouts.map((w) => (w.id === saved.id ? saved : w))
      : [...store.workouts, saved]
    // Sortujemy, bo dokończony szkic może mieć wcześniejszą datę niż ostatni trening
    writeStore(userId, workouts.sort(byDate))
    return saved.id
  } catch {
    return null // np. brak miejsca albo zablokowany localStorage
  }
}

// Usuwa trening. Zwraca true, jeśli się udało.
export function deleteWorkout(userId, id) {
  try {
    const store = readStore(userId)
    if (store.tooNew) return false
    writeStore(userId, store.workouts.filter((w) => w.id !== id))
    return true
  } catch {
    return false
  }
}

// --- Szkice: niezapisane treningi, osobno dla każdego profilu i dnia ---
// Format: { date, savedId, values: { idĆwiczenia: [{ kg, reps }] } }
// savedId = id zapisanego treningu, jeśli szkic to jego poprawka (inaczej null).
const draftKey = (userId, dayId) => `gym-app:${userId}:draft:${dayId}`

export function loadDraft(userId, dayId) {
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey(userId, dayId)))
    return draft?.date && draft.values ? draft : null
  } catch {
    return null
  }
}

export function saveDraft(userId, dayId, draft) {
  try {
    localStorage.setItem(draftKey(userId, dayId), JSON.stringify(draft))
  } catch {
    // brak miejsca: trening nadal jest na ekranie, a błąd pokaże „Zapisz trening"
  }
}

export function clearDraft(userId, dayId) {
  try {
    localStorage.removeItem(draftKey(userId, dayId))
  } catch {
    // celowo ignorujemy
  }
}

// Dodaje treningi z importu. Treningi o id, które już istnieją, są pomijane,
// więc ten sam plik można zaimportować wiele razy bez dublowania.
// Zwraca { added, skipped } albo null, jeśli zapis się nie udał.
export function addWorkouts(userId, incoming) {
  try {
    const store = readStore(userId)
    if (store.tooNew) return null
    const existingIds = new Set(store.workouts.map((w) => w.id))
    const fresh = []
    for (const workout of incoming) {
      if (existingIds.has(workout.id)) continue
      existingIds.add(workout.id)
      fresh.push(workout)
    }
    // Zachowujemy kolejność chronologiczną (po dacie, potem po id)
    const merged = [...store.workouts, ...fresh].sort(byDate)
    writeStore(userId, merged)
    return { added: fresh.length, skipped: incoming.length - fresh.length }
  } catch {
    return null
  }
}

// Prosi przeglądarkę o trwały zapis, żeby nie czyściła danych przy braku miejsca.
// Zwraca true/false albo null, jeśli przeglądarka tego nie umie.
export async function requestPersistentStorage() {
  if (!navigator.storage?.persist) return null
  try {
    return (await navigator.storage.persisted()) || (await navigator.storage.persist())
  } catch {
    return null
  }
}

// Historia ćwiczenia pod wykres: jeden punkt na każdy trening, od najstarszego.
//   maxKg  – największy ciężar w treningu
//   volume – objętość = suma (kg × powtórzenia) po wszystkich seriach
export function getExerciseHistory(userId, exerciseId) {
  const points = []
  for (const workout of loadWorkouts(userId)) {
    const exercise = workout.exercises.find((e) => e.id === exerciseId)
    if (!exercise || exercise.sets.length === 0) continue
    points.push({
      date: workout.date,
      maxKg: Math.max(...exercise.sets.map((s) => s.kg)),
      volume: exercise.sets.reduce((sum, s) => sum + s.kg * s.reps, 0),
    })
  }
  return points
}

// Ostatni zapisany wynik ćwiczenia (z dowolnego dnia, więc np. przysiady
// z Wariantu 1 widać też w Wariancie 2). Zwraca { date, sets: [{ kg, reps }] } albo null.
// before: { date, id } treningu, który właśnie poprawiamy. Wtedy liczą się tylko wcześniejsze.
export function getLastResult(userId, exerciseId, before = null) {
  const all = loadWorkouts(userId).filter((w) => before === null || byDate(w, before) < 0)
  for (let i = all.length - 1; i >= 0; i--) {
    const exercise = all[i].exercises.find((e) => e.id === exerciseId)
    if (exercise && exercise.sets.length > 0) {
      return { date: all[i].date, sets: exercise.sets }
    }
  }
  return null
}
