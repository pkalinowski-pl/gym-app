// Zapis i odczyt treningów w localStorage.
// Każdy profil ma własny klucz ("gym-app:piotras", "gym-app:lukaszer"),
// a pod nim lista treningów (od najstarszego do najnowszego):
//   [ { id, date: "2026-12-19", day: "klata", exercises: [ { id, name, sets: [{ kg, reps }] } ] } ]

const keyFor = (userId) => `gym-app:${userId}`

// Wczytuje wszystkie treningi profilu. Przy braku danych lub błędzie zwraca pustą listę.
export function loadWorkouts(userId) {
  try {
    const raw = localStorage.getItem(keyFor(userId))
    const data = raw ? JSON.parse(raw) : []
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

// Dopisuje nowy trening na koniec listy. Zwraca true, jeśli się udało.
export function saveWorkout(userId, workout) {
  try {
    const all = loadWorkouts(userId)
    all.push({ id: Date.now(), ...workout })
    localStorage.setItem(keyFor(userId), JSON.stringify(all))
    return true
  } catch {
    return false // np. brak miejsca albo zablokowany localStorage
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
// z Wariantu 1 widać też w Wariancie 2). Zwraca { date, kg, reps, sets } albo null.
export function getLastResult(userId, exerciseId) {
  const all = loadWorkouts(userId)
  for (let i = all.length - 1; i >= 0; i--) {
    const exercise = all[i].exercises.find((e) => e.id === exerciseId)
    if (exercise && exercise.sets.length > 0) {
      const first = exercise.sets[0]
      return { date: all[i].date, kg: first.kg, reps: first.reps, sets: exercise.sets.length }
    }
  }
  return null
}
