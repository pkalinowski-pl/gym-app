import NumberInput from './NumberInput'

// Karta jednego ćwiczenia: nazwa i dwa pola (kg oraz powtórzenia).
// Wynik liczy się jako SETS_COUNT identycznych serii (patrz Workout.jsx).
// (Ostatni wynik jako punkt odniesienia dojdzie w Etapie 4.)
function ExerciseCard({ exercise, value, onChange, setsCount }) {
  return (
    <section className="rounded-2xl bg-neutral-900 p-3 ring-1 ring-neutral-800">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold">{exercise.name}</h2>
        <span className="shrink-0 text-sm text-neutral-500">{setsCount} serie</span>
      </div>

      <div className="flex gap-3">
        <NumberInput
          label={`${exercise.name} ciężar`}
          unit="kg"
          step={2.5}
          value={value.kg}
          onChange={(kg) => onChange({ ...value, kg })}
        />
        <NumberInput
          label={`${exercise.name} powtórzenia`}
          unit="powtórzeń"
          step={1}
          value={value.reps}
          onChange={(reps) => onChange({ ...value, reps })}
        />
      </div>
    </section>
  )
}

export default ExerciseCard
