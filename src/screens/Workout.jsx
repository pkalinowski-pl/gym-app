import { useState } from 'react'
import { DAYS } from '../data/plan'
import BackButton from '../components/BackButton'
import ExerciseCard from '../components/ExerciseCard'

// Każde ćwiczenie to zawsze tyle samo identycznych serii
const SETS_COUNT = 3

// Ekran 4: trening wybranego dnia.
// Przy każdym ćwiczeniu wpisujemy tylko kg i powtórzenia (jedna para wartości).
// Stan "values": id ćwiczenia -> { kg, reps }, np. { "rdl": { kg: 60, reps: 8 } }
function Workout({ dayId, onBack }) {
  const day = DAYS[dayId]

  const [values, setValues] = useState(() =>
    Object.fromEntries(day.exercises.map((e) => [e.id, { kg: '', reps: '' }])),
  )
  // Komunikat po kliknięciu „Zapisz trening"
  const [message, setMessage] = useState(null)

  function changeValue(exerciseId, newValue) {
    setValues((prev) => ({ ...prev, [exerciseId]: newValue }))
    setMessage(null)
  }

  // Zbiera trening w formacie, który w Etapie 4 zapiszemy do localStorage.
  // Każde wypełnione ćwiczenie dostaje SETS_COUNT identycznych serii.
  // Pomijamy ćwiczenia bez powtórzeń.
  function handleSave() {
    const exercises = day.exercises
      .filter((e) => Number(values[e.id].reps) > 0)
      .map((e) => {
        const set = { kg: Number(values[e.id].kg) || 0, reps: Number(values[e.id].reps) }
        return { id: e.id, name: e.name, sets: Array.from({ length: SETS_COUNT }, () => ({ ...set })) }
      })

    if (exercises.length === 0) {
      setMessage({ type: 'error', text: 'Wpisz powtórzenia przynajmniej przy jednym ćwiczeniu.' })
      return
    }

    const workout = { date: new Date().toISOString().slice(0, 10), day: dayId, exercises }
    console.log('Trening do zapisu:', workout) // Etap 4: tu zapiszemy do localStorage
    setMessage({
      type: 'ok',
      text: `Trening gotowy (wypełnione ćwiczenia: ${exercises.length}). Trwały zapis dodamy w Etapie 4.`,
    })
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
            value={values[exercise.id]}
            onChange={(newValue) => changeValue(exercise.id, newValue)}
            setsCount={SETS_COUNT}
          />
        ))}
      </div>

      {message && (
        <p
          className={`mt-6 rounded-xl p-3 text-center text-sm ${
            message.type === 'ok' ? 'bg-emerald-950 text-emerald-300' : 'bg-red-950 text-red-300'
          }`}
        >
          {message.text}
        </p>
      )}

      <button
        type="button"
        onClick={handleSave}
        className="mt-4 h-14 w-full rounded-2xl bg-emerald-600 text-lg font-bold
                   text-white active:bg-emerald-700"
      >
        Zapisz trening
      </button>
    </div>
  )
}

export default Workout
