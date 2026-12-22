import { useState } from 'react'
import { formatDate } from '../format'
import NumberInput from './NumberInput'

// Karta jednego ćwiczenia: nazwa i jedna para pól (kg oraz powtórzenia).
// "sets" to lista serii [{ kg, reps }], "last" to ostatni wynik { date, sets } albo null.
//
// Zwykle pola zmieniają wszystkie serie naraz (selected = null).
// Po dotknięciu „3 serie" widać listę serii. Po wybraniu jednej z nich pola przenoszą się
// do jej wiersza i zmieniają tylko ją (ponowne dotknięcie wraca do wszystkich).
// Ostatni wynik jest szarą podpowiedzią, a jego dotknięcie wpisuje go w całości.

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

// Wynik serii w wierszu listy, np. "60 kg × 8"
function setText({ kg, reps }) {
  if (reps === '') return kg === '' ? 'wpisz' : `${kg} kg, wpisz powtórzenia`
  return `${kg === '' ? 0 : kg} kg × ${reps}`
}

// Zmiana przyciskiem − lub +, zaokrąglona, żeby uniknąć wyników typu 82.49999
const addTo = (value, delta) => Math.max(0, Math.round((Number(value) + delta) * 100) / 100)

// Wspólna wartość pola we wszystkich seriach albo null, gdy serie się różnią
const shared = (sets, field) => (sets.every((s) => s[field] === sets[0][field]) ? sets[0][field] : null)

function ExerciseCard({ exercise, last, sets, onChange }) {
  // Różnych serii nie da się zwinąć, żeby zawsze było widać, że nie są takie same
  const allSame = shared(sets, 'kg') !== null && shared(sets, 'reps') !== null
  const empty = sets.every((s) => s.kg === '' && s.reps === '')
  const canFill = last !== null && empty

  // Różne serie na start są możliwe po powrocie do szkicu: wtedy od razu je pokazujemy
  const [open, setOpen] = useState(!allSame)
  // Numer wybranej serii albo null = wszystkie
  const [selected, setSelected] = useState(null)

  function toggle() {
    setOpen(!open)
    setSelected(null)
  }

  const isActive = (i) => selected === null || i === selected

  // Podmienia wszystkie serie. Gdy się różnią, od razu je pokazuje.
  function replaceSets(newSets) {
    if (newSets.some((s) => s.kg !== newSets[0].kg || s.reps !== newSets[0].reps)) setOpen(true)
    if (selected !== null && selected >= newSets.length) setSelected(null)
    onChange(newSets)
  }

  function typeValue(field, value) {
    onChange(sets.map((s, i) => (isActive(i) ? { ...s, [field]: value } : s)))
  }

  // Przycisk − lub + zmienia każdą aktywną serię o tyle samo, więc różnice zostają.
  // W pustym ćwiczeniu najpierw wpisuje ostatni wynik.
  function stepValue(field, delta) {
    const base = canFill ? last.sets.map((s) => ({ ...s })) : sets
    const active = selected !== null && selected < base.length ? selected : null
    const newSets = base.map((s, i) => {
      if (active !== null && i !== active) return s
      const start = s[field] === '' ? hintFor(field, i) : s[field]
      return { ...s, [field]: addTo(start, delta) }
    })
    replaceSets(newSets)
  }

  // Podpowiedź dla serii o numerze i (gdy serii jest więcej niż ostatnio, bierzemy ostatnią)
  function hintFor(field, i) {
    return last ? last.sets[Math.min(i, last.sets.length - 1)][field] : 0
  }

  // Co pokazać w polu: wartość wybranej serii albo wspólną dla wszystkich.
  // Gdy serie się różnią, pole jest puste z dopiskiem „różne".
  function fieldProps(field) {
    const value = selected === null ? shared(sets, field) : sets[selected][field]
    return {
      value: value ?? '',
      hint: value === null ? 'różne' : hintFor(field, selected ?? 0),
      onChange: (v) => typeValue(field, v),
      onStep: (delta) => stepValue(field, delta),
    }
  }

  // Nowa seria to kopia ostatniej i od razu jest wybrana
  function addSet() {
    onChange([...sets, { ...sets[sets.length - 1] }])
    setSelected(sets.length)
  }

  function removeSelected() {
    onChange(sets.filter((_, i) => i !== selected))
    setSelected(null)
  }

  // Jedna para pól: nad listą (wszystkie serie) albo w wierszu wybranej serii
  const fields = (
    <div className="flex gap-3">
      <NumberInput
        label={`${exercise.name} ciężar`}
        unit="kg"
        step={2.5}
        decimal
        {...fieldProps('kg')}
      />
      <NumberInput
        label={`${exercise.name} powtórzenia`}
        unit="powtórzeń"
        step={1}
        {...fieldProps('reps')}
      />
    </div>
  )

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
      {last ? (
        <button
          type="button"
          disabled={!canFill}
          onClick={() => replaceSets(last.sets.map((s) => ({ ...s })))}
          className="mb-1 min-h-11 text-left text-sm text-neutral-400"
        >
          Ostatnio:{' '}
          {/* Podkreślenie = można dotknąć i wpisać; znika, gdy coś już jest wpisane */}
          <span className={canFill ? 'text-beige-300 underline decoration-dotted underline-offset-4' : ''}>
            {formatSets(last.sets)}
          </span>{' '}
          ({formatDate(last.date)})
        </button>
      ) : (
        <p className="mb-3 text-sm text-neutral-400">Ostatnio: brak zapisanego wyniku</p>
      )}

      {selected === null && (
        <>
          {open && <p className="mb-2 text-sm font-semibold text-neutral-300">Wszystkie serie</p>}
          {fields}
        </>
      )}

      {open && (
        <ul className="mt-3 divide-y divide-neutral-800 border-t border-neutral-800">
          {sets.map((set, i) => {
            const isSelected = i === selected
            const isBlank = set.reps === ''
            return (
              <li key={i} className={isSelected ? 'pb-3' : ''}>
                <div className="flex items-center">
                  <button
                    type="button"
                    aria-expanded={isSelected}
                    onClick={() => setSelected(isSelected ? null : i)}
                    className="flex h-12 flex-1 items-center justify-between gap-3 text-left"
                  >
                    <span className={isSelected ? 'font-semibold text-beige-300' : 'text-neutral-400'}>
                      Seria {i + 1}
                      {isSelected && ' ▴'}
                    </span>
                    {!isSelected && (
                      <span className="flex items-center gap-3">
                        <span className={isBlank ? 'text-neutral-500' : 'font-semibold'}>{setText(set)}</span>
                        <span aria-hidden="true" className="text-xl text-neutral-500">
                          ›
                        </span>
                      </span>
                    )}
                  </button>
                  {isSelected && sets.length > 1 && (
                    <button type="button" onClick={removeSelected} className="h-12 pl-4 text-sm text-red-300">
                      Usuń
                    </button>
                  )}
                </div>
                {isSelected && fields}
              </li>
            )
          })}
          <li>
            <button type="button" onClick={addSet} className="h-12 w-full text-left font-semibold text-beige-300">
              + Dodaj serię
            </button>
          </li>
        </ul>
      )}
    </section>
  )
}

export default ExerciseCard
