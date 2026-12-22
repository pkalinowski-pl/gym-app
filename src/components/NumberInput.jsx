import { useState } from 'react'

// Wpisany tekst -> liczba albo "" (puste pole). Przecinek działa tak samo jak kropka.
function parse(text) {
  const normalized = text.replace(',', '.')
  return normalized === '' || normalized === '.' ? '' : Number(normalized)
}

// Pole liczbowe z dużymi przyciskami − i + (wygodne kciukiem na siłowni).
// value: liczba albo "" (puste pole), step: o ile zmieniają przyciski.
// hint: szara podpowiedź w pustym polu (nie jest wpisaną wartością).
// decimal: czy wolno wpisać ułamek, np. 17,5 (kg tak, powtórzenia nie).
// onChange(liczba) = wpisanie z klawiatury, onStep(zmiana) = przycisk − lub +.
function NumberInput({ value, onChange, onStep, step = 1, hint = 0, decimal = false, label, unit }) {
  // Tekst w trakcie pisania. Bez niego „17," od razu zamieniłoby się w 17
  // i nie dałoby się dopisać części po przecinku.
  const [text, setText] = useState(null)
  // Gdy wartość zmieniła się inaczej (przycisk +, inna seria), pokazujemy wartość, a nie stary tekst
  const shown = text !== null && parse(text) === value ? text : String(value)

  // Przyjmujemy tylko cyfry i (dla kg) jeden przecinek lub kropkę
  function handleType(e) {
    const typed = e.target.value
    const allowed = decimal ? /^\d*[.,]?\d*$/ : /^\d*$/
    if (!allowed.test(typed)) return
    setText(typed)
    onChange(parse(typed))
  }

  const buttonClass =
    'flex h-12 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-800 ' +
    'text-2xl font-bold active:bg-neutral-700'

  return (
    <div className="flex flex-1 flex-col items-center gap-1">
      <div className="flex w-full items-center gap-0.5">
        <button type="button" aria-label={`${label} minus`} className={buttonClass} onClick={() => onStep(-step)}>
          −
        </button>
        <input
          // Nie type="number": przeglądarki gubią w nim niedokończone „17,"
          type="text"
          inputMode={decimal ? 'decimal' : 'numeric'}
          autoComplete="off"
          aria-label={label}
          value={shown}
          onChange={handleType}
          onFocus={(e) => e.target.select()}
          onBlur={() => setText(null)}
          placeholder={hint}
          className="h-12 w-full min-w-0 rounded-xl bg-neutral-950 px-0 text-center text-lg font-semibold
                     ring-1 ring-neutral-700 placeholder:font-normal placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-beige-300"
        />
        <button type="button" aria-label={`${label} plus`} className={buttonClass} onClick={() => onStep(step)}>
          +
        </button>
      </div>
      <span className="text-xs text-neutral-500">{unit}</span>
    </div>
  )
}

export default NumberInput
