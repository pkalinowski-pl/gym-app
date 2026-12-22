import { DAYS } from '../data/plan'
import { formatDate } from '../format'
import { loadWorkouts } from '../storage/storage'

// 1 ćwiczenie, 2-4 ćwiczenia, 5 i więcej ćwiczeń
function exercisesLabel(count) {
  if (count === 1) return '1 ćwiczenie'
  return count < 5 ? `${count} ćwiczenia` : `${count} ćwiczeń`
}

// Lista zapisanych treningów od najnowszego (zakładka Progres).
// Dotknięcie treningu otwiera go do poprawienia.
function History({ userId, onEdit }) {
  const workouts = [...loadWorkouts(userId)].reverse()

  if (workouts.length === 0) {
    return (
      <p className="rounded-2xl bg-neutral-900 p-6 text-center text-neutral-400">
        Brak zapisanych treningów. Zapisz trening, a pojawi się tutaj.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {workouts.map((workout) => (
        <button
          key={workout.id}
          type="button"
          onClick={() => onEdit(workout)}
          disabled={!DAYS[workout.day]} // dnia nie ma już w planie, więc nie ma czego otworzyć
          className="flex min-h-16 w-full items-center justify-between gap-3 rounded-2xl bg-neutral-900
                     px-4 py-3 text-left ring-1 ring-neutral-800 active:bg-neutral-800"
        >
          <span>
            <span className="block text-lg font-semibold">{DAYS[workout.day]?.name ?? workout.day}</span>
            <span className="block text-sm text-neutral-400">
              {formatDate(workout.date)} · {exercisesLabel(workout.exercises.length)}
            </span>
          </span>
          <span aria-hidden="true" className="text-2xl text-neutral-500">
            ›
          </span>
        </button>
      ))}
    </div>
  )
}

export default History
