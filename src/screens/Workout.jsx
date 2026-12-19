import { DAYS } from '../data/plan'
import BackButton from '../components/BackButton'

// Ekran 4: widok treningu wybranego dnia.
// W Etapie 2 tylko lista ćwiczeń. Serie, kg i powtórzenia dojdą w Etapie 3.
function Workout({ dayId, onBack }) {
  const day = DAYS[dayId]

  return (
    <div className="p-6">
      <BackButton onClick={onBack} />
      <h1 className="mb-6 text-3xl font-bold">{day.name}</h1>
      <ol className="flex flex-col gap-3">
        {day.exercises.map((exercise, index) => (
          <li
            key={exercise.id}
            className="flex items-center gap-4 rounded-2xl bg-neutral-900 p-4 ring-1 ring-neutral-800"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-800 font-bold">
              {index + 1}
            </span>
            <span className="text-lg">{exercise.name}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default Workout
