// Pole liczbowe z dużymi przyciskami − i + (wygodne kciukiem na siłowni).
// value: liczba albo "" (puste pole), step: o ile zmieniają przyciski.
function NumberInput({ value, onChange, step = 1, label, unit }) {
  // Zaokrąglamy, żeby uniknąć wyników typu 82.49999
  const round = (n) => Math.round(n * 100) / 100

  function change(delta) {
    const next = Math.max(0, round((Number(value) || 0) + delta))
    onChange(next)
  }

  // Wpisywanie z klawiatury: puste pole zostaje puste, reszta zamieniana na liczbę
  function handleType(e) {
    const text = e.target.value.replace(',', '.')
    onChange(text === '' ? '' : Math.max(0, Number(text)))
  }

  const buttonClass =
    'flex h-12 w-11 shrink-0 items-center justify-center rounded-xl bg-neutral-800 ' +
    'text-2xl font-bold active:bg-neutral-700'

  return (
    <div className="flex flex-1 flex-col items-center gap-1">
      <div className="flex w-full items-center gap-0.5">
        <button type="button" aria-label={`${label} minus`} className={buttonClass} onClick={() => change(-step)}>
          −
        </button>
        <input
          type="number"
          inputMode="decimal"
          aria-label={label}
          value={value}
          onChange={handleType}
          onFocus={(e) => e.target.select()}
          placeholder="0"
          className="h-12 w-full min-w-0 rounded-xl bg-neutral-950 px-0 text-center text-lg font-semibold
                     ring-1 ring-neutral-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <button type="button" aria-label={`${label} plus`} className={buttonClass} onClick={() => change(step)}>
          +
        </button>
      </div>
      <span className="text-xs text-neutral-500">{unit}</span>
    </div>
  )
}

export default NumberInput
