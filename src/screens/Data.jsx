import { useEffect, useRef, useState } from 'react'
import { USERS } from '../data/plan'
import { loadWorkouts, requestPersistentStorage } from '../storage/storage'
import { buildBackup, buildCsv, importBackup, parseBackup, saveTextFile } from '../storage/backup'

// Dzisiejsza data "RRRR-MM-DD" (czas lokalny) do nazw plików
function todayString() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const buttonClass =
  'h-14 w-full rounded-xl bg-neutral-800 text-lg font-medium ring-1 ring-neutral-700 active:bg-neutral-700'

// Zakładka „Dane": kopia zapasowa, import, eksport do Excela i stan zapisu
function Data() {
  const [message, setMessage] = useState(null) // { type: 'ok' | 'error', text }
  const [persisted, setPersisted] = useState(null) // true / false / null (nieznane)
  const fileInput = useRef(null)

  // Przy wejściu na ekran prosimy przeglądarkę o trwały zapis
  useEffect(() => {
    requestPersistentStorage().then(setPersisted)
  }, [])

  async function handleExportJson() {
    await saveTextFile(`gym-app-kopia-${todayString()}.json`, JSON.stringify(buildBackup(), null, 2), 'application/json')
    setMessage({ type: 'ok', text: 'Kopia zapasowa gotowa. Zachowaj plik w bezpiecznym miejscu.' })
  }

  async function handleExportCsv() {
    await saveTextFile(`gym-app-treningi-${todayString()}.csv`, buildCsv(), 'text/csv;charset=utf-8')
    setMessage({ type: 'ok', text: 'Plik CSV gotowy. Otwórz go w Excelu lub Arkuszach Google.' })
  }

  // Wczytanie pliku JSON: najpierw sprawdzamy go w całości, dopiero potem cokolwiek zapisujemy
  async function handleImport(event) {
    const file = event.target.files[0]
    event.target.value = '' // pozwala wybrać ten sam plik ponownie
    if (!file) return

    const parsed = parseBackup(await file.text())
    if (parsed.error) {
      setMessage({ type: 'error', text: parsed.error })
      return
    }
    const result = importBackup(parsed.profiles)
    if (result.error) {
      setMessage({ type: 'error', text: result.error })
      return
    }
    const lines = USERS.filter((u) => result.summary[u.id]).map(
      (u) => `${u.name}: dodano ${result.summary[u.id].added}, pominięto ${result.summary[u.id].skipped} (już były)`,
    )
    // Ustawienie komunikatu odświeża też liczniki treningów na ekranie
    setMessage({ type: 'ok', text: `Import zakończony. ${lines.join('. ')}.` })
  }

  return (
    <div className="p-3 pb-24">
      <h1 className="mb-4 text-3xl font-bold">Dane</h1>

      {/* Ile treningów jest zapisanych */}
      <section className="mb-4 rounded-2xl bg-neutral-900 p-4 ring-1 ring-neutral-800">
        <h2 className="mb-2 text-lg font-semibold">Zapisane treningi</h2>
        {USERS.map((user) => (
          <p key={user.id} className="text-neutral-300">
            {user.name}: <span className="font-semibold">{loadWorkouts(user.id).length}</span>
          </p>
        ))}
        <p className="mt-3 text-sm text-neutral-500">
          Dane są w tej przeglądarce na tym urządzeniu. Telefon i komputer mają osobne historie, dlatego
          rób kopie zapasowe.
        </p>
      </section>

      <section className="mb-4 flex flex-col gap-3 rounded-2xl bg-neutral-900 p-4 ring-1 ring-neutral-800">
        <h2 className="text-lg font-semibold">Kopia zapasowa</h2>
        <button type="button" className={buttonClass} onClick={handleExportJson}>
          Zapisz kopię (JSON)
        </button>
        <button type="button" className={buttonClass} onClick={() => fileInput.current.click()}>
          Wczytaj kopię (JSON)
        </button>
        <input ref={fileInput} type="file" accept=".json,application/json" className="hidden" onChange={handleImport} />
        <p className="text-sm text-neutral-500">
          Wczytanie dopisuje brakujące treningi i niczego nie usuwa. Ten sam plik można wczytać wiele razy.
        </p>
      </section>

      <section className="mb-4 flex flex-col gap-3 rounded-2xl bg-neutral-900 p-4 ring-1 ring-neutral-800">
        <h2 className="text-lg font-semibold">Analiza w Excelu</h2>
        <button type="button" className={buttonClass} onClick={handleExportCsv}>
          Eksportuj do CSV
        </button>
        <p className="text-sm text-neutral-500">Jeden wiersz to jedna seria, z obiema osobami w jednym pliku.</p>
      </section>

      {message && (
        <p
          className={`mb-4 rounded-xl p-3 text-center text-sm ${
            message.type === 'ok' ? 'bg-emerald-950 text-emerald-300' : 'bg-red-950 text-red-300'
          }`}
        >
          {message.text}
        </p>
      )}

      <p className="text-sm text-neutral-500">
        Trwały zapis:{' '}
        {persisted === null ? 'niedostępny w tej przeglądarce' : persisted ? 'włączony ✓' : 'nie przyznany (przeglądarka może wyczyścić dane przy braku miejsca)'}
      </p>
    </div>
  )
}

export default Data
