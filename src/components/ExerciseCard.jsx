import { useState } from 'react'
import { formatDate } from '../format'
import NumberInput from './NumberInput'

// Karta jednego ćwiczenia: nazwa i jedna para pól (kg oraz powtórzenia).
// "sets" to lista serii [{ kg, reps }], "last" to ostatni wynik { date, sets } albo null.
//
// Zwykle pola zmieniają wszystkie serie naraz (selected = null).
// Po dotknięciu „3 serie" widać poszczególne serie. Po wybraniu jednej z nich
// te same pola zmieniają tylko ją.

// 1 seria, 2-4 serie, 5 i więcej serii
function setsLabel(count) {
  if (count === 1) return '1 seria'
  return count < 5 ? `${count} serie` : `${count} serii`
}

// Ten sam ciężar: "60 kg × 8, 8, 6". Różne ciężary: "60×8, 65×6".
function formatSets(sets) {
  if (sets.every((s) => s.kg === sets[0].kg)) {
    return `${sets[0].kg} kg × ${sets.map((s) => s.reps).join(', ')}`
  }
  return sets.map((s) => `${s.kg}×${s.reps}`).join(', ')
}

// Napis na przycisku serii; kreska oznacza brak wartości
function chipText({ kg, reps }) {
  if (kg === '' && reps === '') return '–'
  return `${kg === '' ? 0 : kg}×${reps === '' ? '–' : reps}`
}

function ExerciseCard({ exercise, last, sets, onChange }) {
  // Różnych serii nie da się zwinąć, bo wspólne pola nadpisałyby je jedną wartością
  const allSame = sets.every((s) => s.kg === sets[0].kg && s.reps === sets[0].reps)

  // Różne serie na start są możliwe po powrocie do szkicu: wtedy od razu je pokazujemy
  const [open, setOpen] = useState(!allSame)
  // Numer wybranej serii albo null = wszystkie
  const [selected, setSelected] = useState(allSame ? null : sets.length - 1)
  const current = sets[selected ?? 0]

  function toggle() {
    setOpen(!open)
    setSelected(null)
  }

  function changeCurrent(patch) {
    onChange(sets.map((s, i) => (selected === null || i === selected ? { ...s, ...patch } : s)))
  }

  // Nowa seria to kopia ostatniej i od razu jest wybrana
  function addSet() {
    onChange([...sets, { ...sets[sets.length - 1] }])
    setSelected(sets.length)
  }

  function removeSelected() {
    onChange(sets.filter((_, i) => i !== selected))
    setSelected(Math.min(selected, sets.length - 2))
  }

  const chipClass = 'h-11 min-w-11 rounded-xl px-3 text-sm font-semibold active:bg-neutral-700'

  return (
    <section className="rounded-2xl bg-neutral-900 p-3 ring-1 ring-neutral-800">
      <div className="mb-1 flex items-start justify-between gap-2">
        <h2 className="pt-2 text-lg font-semibold">{exercise.name}</h2>
        <button
          type="button"
          onClick={toggle}
          disabled={!allSame}
          aria-expanded={open}
          className="h-11 shrink-0 px-2 text-sm text-neutral-400"
        >
          {setsLabel(sets.length)}
          {allSame && (open ? ' ▴' : ' ▾')}
        </button>
      </div>

      {/* Ostatni wynik jako punkt odniesienia */}
      <p className="mb-3 text-sm text-neutral-400">
        {last
          ? `Ostatnio: ${formatSets(last.sets)} (${formatDate(last.date)})`
          : 'Ostatnio: brak zapisanego wyniku'}
      </p>

      {open && (
        <div className="mb-3 flex flex-wrap gap-2">
          {sets.map((set, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Seria ${i + 1}: ${chipText(set)}`}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
              className={`${chipClass} bg-neutral-800 ${
                i === selected ? 'text-beige-300 ring-2 ring-beige-300' : 'text-neutral-300'
              }`}
            >
              {chipText(set)}
            </button>
          ))}
          <button
            type="button"
            aria-label="Dodaj serię"
            onClick={addSet}
            className={`${chipClass} text-neutral-400 ring-1 ring-neutral-700`}
          >
            +
          </button>
        </div>
      )}

      <div className="flex gap-3">
        <NumberInput
          label={`${exercise.name} ciężar`}
          unit="kg"
          step={2.5}
          value={current.kg}
          onChange={(kg) => changeCurrent({ kg })}
        />
        <NumberInput
          label={`${exercise.name} powtórzenia`}
          unit="powtórzeń"
          step={1}
          value={current.reps}
          onChange={(reps) => changeCurrent({ reps })}
        />
      </div>

      {open && selected !== null && sets.length > 1 && (
        <button
          type="button"
          onClick={removeSelected}
          className="mt-1 ml-auto block h-11 px-2 text-sm text-neutral-400"
        >
          Usuń serię {selected + 1}
        </button>
      )}
    </section>
  )
}

export default ExerciseCard
