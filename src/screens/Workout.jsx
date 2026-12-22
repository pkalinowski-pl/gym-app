import { useState } from 'react'
import { DAYS } from '../data/plan'
import BackButton from '../components/BackButton'
import ExerciseCard from '../components/ExerciseCard'
import { getLastResult, saveWorkout } from '../storage/storage'

// Tyle serii ma na start każde ćwiczenie (na karcie można dodać lub usunąć)
const DEFAULT_SETS = 3

// Dzisiejsza data jako "RRRR-MM-DD" w czasie lokalnym (toISOString dałby czas UTC)
function todayString() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Ekran 4: trening wybranego dnia.
// Stan "values": id ćwiczenia -> lista serii, np. { "rdl": [{ kg: 60, reps: 8 }, ...] }
function Workout({ userId, dayId, onBack }) {
  const day = DAYS[dayId]

  // Ostatnie wyniki z poprzednich treningów (punkt odniesienia). Wczytujemy raz,
  // przy wejściu na ekran, więc po zapisie nadal widać wynik sprzed tego treningu.
  const [lastResults] = useState(() =>
    Object.fromEntries(day.exercises.map((e) => [e.id, getLastResult(userId, e.id)])),
  )

  const [values, setValues] = useState(() =>
    Object.fromEntries(
      day.exercises.map((e) => [e.id, Array.from({ length: DEFAULT_SETS }, () => ({ kg: '', reps: '' }))]),
    ),
  )
  // Komunikat po kliknięciu „Zapisz trening"
  const [message, setMessage] = useState(null)

  function changeSets(exerciseId, newSets) {
    setValues((prev) => ({ ...prev, [exerciseId]: newSets }))
    setMessage(null)
  }

  // Zbiera trening i zapisuje go w localStorage.
  // Pomijamy serie bez powtórzeń oraz ćwiczenia, w których nie została żadna seria.
  function handleSave() {
    const exercises = day.exercises
      .map((e) => ({
        id: e.id,
        name: e.name,
        sets: values[e.id]
          .filter((s) => Number(s.reps) > 0)
          .map((s) => ({ kg: Number(s.kg) || 0, reps: Number(s.reps) })),
      }))
      .filter((e) => e.sets.length > 0)

    if (exercises.length === 0) {
      setMessage({ type: 'error', text: 'Wpisz powtórzenia przynajmniej przy jednym ćwiczeniu.' })
      return
    }

    const workout = { date: todayString(), day: dayId, exercises }
    if (saveWorkout(userId, workout)) {
      setMessage({ type: 'ok', text: `Zapisano trening ✓ (ćwiczenia: ${exercises.length})` })
    } else {
      setMessage({ type: 'error', text: 'Nie udało się zapisać (localStorage niedostępny).' })
    }
  }

  return (
    <div className="p-3 pb-8">
      <BackButton onClick={onBack} />
      <h1 className="mb-4 text-3xl font-bold">{day.name}</h1>

      <div className="flex flex-col gap-4">
        {day.exercises.map((exercise) => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            last={lastResults[exercise.id]}
            sets={values[exercise.id]}
            onChange={(newSets) => changeSets(exercise.id, newSets)}
          />
        ))}
      </div>

      {message && (
        <p
          className={`mt-6 rounded-xl p-3 text-center text-sm ${
            message.type === 'ok' ? 'bg-beige-950 text-beige-300' : 'bg-red-950 text-red-300'
          }`}
        >
          {message.text}
        </p>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={message?.type === 'ok'} // po zapisie blokada, żeby nie zapisać dwa razy
        className="mt-4 h-14 w-full rounded-2xl bg-beige-300 text-lg font-bold
                   text-neutral-900 active:bg-beige-400 disabled:opacity-50"
      >
        {message?.type === 'ok' ? 'Zapisano ✓' : 'Zapisz trening'}
      </button>
    </div>
  )
}

export default Workout
