import { useEffect, useState } from 'react'
import { DAYS } from '../data/plan'
import BackButton from '../components/BackButton'
import ExerciseCard from '../components/ExerciseCard'
import { formatDate } from '../format'
import {
  clearDraft,
  deleteWorkout,
  getLastResult,
  loadDraft,
  saveDraft,
  saveWorkout,
} from '../storage/storage'

// Tyle serii ma na start każde ćwiczenie (na karcie można dodać lub usunąć)
const DEFAULT_SETS = 3

// Dzisiejsza data jako "RRRR-MM-DD" w czasie lokalnym (toISOString dałby czas UTC)
function todayString() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const emptySets = () => Array.from({ length: DEFAULT_SETS }, () => ({ kg: '', reps: '' }))
const isEmpty = (sets) => sets.every((s) => s.kg === '' && s.reps === '')

// Serie na start: ze szkicu lub poprawianego treningu, a gdy ich nie ma, puste
function startValues(day, draft) {
  return Object.fromEntries(
    day.exercises.map((e) => {
      const sets = draft?.values[e.id]
      return [e.id, Array.isArray(sets) && sets.length > 0 ? sets : emptySets()]
    }),
  )
}

// Zapisany trening w tym samym układzie co szkic
const toDraft = (workout) => ({
  date: workout.date,
  savedId: workout.id,
  values: Object.fromEntries(workout.exercises.map((e) => [e.id, e.sets])),
})

// Ostatnie wyniki. Przy poprawianiu zapisanego treningu: tylko te sprzed niego.
const lastResultsFor = (userId, day, date, savedId) => {
  const before = savedId === null ? null : { date, id: savedId }
  return Object.fromEntries(day.exercises.map((e) => [e.id, getLastResult(userId, e.id, before)]))
}

// Ekran 4: trening wybranego dnia.
// Każda zmiana od razu trafia do szkicu, więc wyjście z ekranu nie kasuje wpisanych liczb.
// "editing" = trening z historii do poprawienia (albo null). Wtedy nie używamy szkicu:
// zmiany wchodzą w życie dopiero po „Zapisz zmiany".
// Stan "values": id ćwiczenia -> lista serii, np. { "rdl": [{ kg: 60, reps: 8 }, ...] }
function Workout({ userId, dayId, editing = null, onBack }) {
  const day = DAYS[dayId]

  // Ostatnie wyniki z poprzednich treningów (punkt odniesienia). Wczytujemy raz,
  // przy wejściu na ekran, więc po zapisie nadal widać wynik sprzed tego treningu.
  const [draft] = useState(() => (editing ? toDraft(editing) : loadDraft(userId, dayId)))
  const [lastResults, setLastResults] = useState(() =>
    lastResultsFor(userId, day, draft?.date, draft?.savedId ?? null),
  )
  const [values, setValues] = useState(() => startValues(day, draft))
  // Data treningu (null = nic jeszcze nie wpisano) i id, jeśli trening jest już zapisany
  const [date, setDate] = useState(draft?.date ?? null)
  const [savedId, setSavedId] = useState(draft?.savedId ?? null)
  // Zmiana tej liczby tworzy karty ćwiczeń od nowa (po „Zacznij od nowa")
  const [resetCount, setResetCount] = useState(0)
  // Komunikat po kliknięciu „Zapisz trening"
  const [message, setMessage] = useState(null)
  // Czy przy poprawianiu są niezapisane zmiany
  const [dirty, setDirty] = useState(false)

  // Nowy ekran zaczynamy od góry, nawet gdy lista była przewinięta
  useEffect(() => {
    window.scrollTo(0, 0) // w klamrach, bo efekt nie może zwracać wyniku scrollTo
  }, [])

  function changeSets(exerciseId, newSets) {
    const newValues = { ...values, [exerciseId]: newSets }
    if (editing) {
      setValues(newValues)
      setDirty(true)
      setMessage(null)
      return
    }

    // Ekran został otwarty od zapisanego treningu z innego dnia: to już nowy trening
    const isNewDay = message?.type === 'ok' && date !== todayString()
    const newDate = isNewDay ? todayString() : (date ?? todayString())
    const newSavedId = isNewDay ? null : savedId
    if (isNewDay) setLastResults(lastResultsFor(userId, day, null, null))

    setValues(newValues)
    setDate(newDate)
    setSavedId(newSavedId)
    setMessage(null)

    // Pustego treningu nie trzymamy jako szkicu
    if (Object.values(newValues).every((sets) => isEmpty(sets) && sets.length === DEFAULT_SETS)) {
      clearDraft(userId, dayId)
      if (newSavedId === null) setDate(null)
    } else {
      saveDraft(userId, dayId, { date: newDate, savedId: newSavedId, values: newValues })
    }
  }

  function startOver() {
    if (!window.confirm('Usunąć niezapisane liczby i zacząć od nowa?')) return
    clearDraft(userId, dayId)
    setValues(startValues(day, null))
    setLastResults(lastResultsFor(userId, day, null, null))
    setDate(null)
    setSavedId(null)
    setMessage(null)
    setResetCount((n) => n + 1)
  }

  function changeDate(newDate) {
    if (newDate === '' || newDate > todayString()) return
    setDate(newDate)
    setLastResults(lastResultsFor(userId, day, newDate, savedId))
    setDirty(true)
    setMessage(null)
  }

  function handleBack() {
    if (dirty && !window.confirm('Porzucić niezapisane zmiany?')) return
    onBack()
  }

  // Szkic poprawki tego samego treningu byłby już nieaktualny i mógłby cofnąć zmiany z historii
  function clearDraftOfEdited() {
    if (loadDraft(userId, dayId)?.savedId === editing.id) clearDraft(userId, dayId)
  }

  function handleDelete() {
    if (!window.confirm(`Usunąć trening ${day.name} z ${formatDate(editing.date)}? Tego nie da się cofnąć.`)) return
    if (deleteWorkout(userId, editing.id)) {
      clearDraftOfEdited()
      onBack()
    } else {
      setMessage({ type: 'error', text: 'Nie udało się usunąć treningu.' })
    }
  }

  // Zbiera trening i zapisuje go w localStorage.
  // Pomijamy serie bez powtórzeń oraz ćwiczenia, w których nie została żadna seria.
  function handleSave() {
    // Ciężar bez powtórzeń to zwykle przeoczenie, więc przypominamy zamiast pomijać
    const incomplete = day.exercises.filter((e) => values[e.id].some((s) => s.kg !== '' && s.reps === ''))
    if (incomplete.length > 0) {
      setMessage({ type: 'error', text: `Brakuje powtórzeń: ${incomplete.map((e) => e.name).join(', ')}.` })
      return
    }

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

    const workout = { date: date ?? todayString(), day: dayId, exercises }
    if (savedId !== null) workout.id = savedId // poprawka już zapisanego treningu
    // Ćwiczeń, których nie ma już w planie, nie widać na ekranie, ale ich nie gubimy
    if (editing) {
      exercises.push(...editing.exercises.filter((e) => !day.exercises.some((p) => p.id === e.id)))
    }
    const id = saveWorkout(userId, workout)
    if (id !== null) {
      setSavedId(id)
      setDirty(false)
      if (editing) clearDraftOfEdited()
      else clearDraft(userId, dayId)
      setMessage({ type: 'ok', text: `${editing ? 'Zapisano zmiany' : 'Zapisano trening'} ✓ (ćwiczenia: ${exercises.length})` })
    } else {
      setMessage({ type: 'error', text: 'Nie udało się zapisać (localStorage niedostępny).' })
    }
  }

  return (
    <div className="p-3 pb-8">
      <BackButton onClick={handleBack} />
      <h1 className="mb-4 text-3xl font-bold">{day.name}</h1>

      {editing && (
        <label className="mb-4 flex items-center justify-between gap-3 text-neutral-400">
          Data treningu
          <input
            type="date"
            value={date}
            max={todayString()}
            onChange={(e) => changeDate(e.target.value)}
            className="h-12 rounded-xl bg-neutral-900 px-3 text-lg text-neutral-100 ring-1 ring-neutral-700
                       focus:outline-none focus:ring-2 focus:ring-beige-300"
          />
        </label>
      )}

      {/* Szkic z wcześniejszego dnia: zapisze się ze swoją datą albo można go odrzucić */}
      {!editing && date !== null && date !== todayString() && message?.type !== 'ok' && (
        <div className="mb-4 flex items-center justify-between gap-2 rounded-xl bg-beige-950 px-3 text-sm text-beige-300">
          <span className="py-3">Niezapisany trening z {formatDate(date)}</span>
          <button type="button" onClick={startOver} className="h-11 shrink-0 px-1 font-semibold underline">
            Zacznij od nowa
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {day.exercises.map((exercise) => (
          <ExerciseCard
            key={`${exercise.id}-${resetCount}`}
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
        {message?.type === 'ok' ? 'Zapisano ✓' : editing ? 'Zapisz zmiany' : 'Zapisz trening'}
      </button>

      {editing && (
        <button type="button" onClick={handleDelete} className="mt-4 h-12 w-full text-sm text-red-300">
          Usuń trening
        </button>
      )}
    </div>
  )
}

export default Workout
