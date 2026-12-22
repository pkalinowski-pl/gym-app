import { useState } from 'react'
import UserSelect from './screens/UserSelect'
import Dashboard from './screens/Dashboard'
import LegVariant from './screens/LegVariant'
import Workout from './screens/Workout'
import Progress from './screens/Progress'
import Data from './screens/Data'
import BottomNav from './components/BottomNav'

// Główny komponent: decyduje, który ekran pokazać.
// Zamiast routera trzymamy w stanie kilka rzeczy:
//   userId – kto trenuje (null = jeszcze nie wybrano)
//   tab    – "trening" | "progres" | "dane" (dolny pasek)
//   screen – w zakładce Trening: "dashboard" | "legs" | "workout"
//   dayId  – wybrany dzień, np. "klata", "nogi-1"
function App() {
  const [userId, setUserId] = useState(null)
  const [tab, setTab] = useState('trening')
  const [screen, setScreen] = useState('dashboard')
  const [dayId, setDayId] = useState(null)
  // Zakładka Progres: „wykres" | „historia" oraz trening z historii otwarty do poprawienia
  const [progressView, setProgressView] = useState('wykres')
  const [editing, setEditing] = useState(null)

  // Krok 1: wybór profilu
  if (!userId) {
    return <UserSelect onSelect={setUserId} />
  }

  // Poprawianie treningu z historii (bez dolnego paska, jak przy zwykłym treningu)
  if (editing) {
    return (
      <Workout userId={userId} dayId={editing.day} editing={editing} onBack={() => setEditing(null)} />
    )
  }

  // Zakładki Progres (wykresy, historia) i Dane (kopia zapasowa, eksport)
  if (tab === 'progres' || tab === 'dane') {
    return (
      <>
        {tab === 'progres' ? (
          <Progress userId={userId} view={progressView} onViewChange={setProgressView} onEdit={setEditing} />
        ) : (
          <Data />
        )}
        <BottomNav active={tab} onChange={setTab} />
      </>
    )
  }

  // Trening wybranego dnia. Dolnego paska tu nie pokazujemy, żeby nie wyjść
  // przez pomyłkę z niezapisanego treningu. Wstecz wraca do wyboru wariantu (nogi) lub panelu.
  if (screen === 'workout') {
    const isLegs = dayId.startsWith('nogi')
    return (
      <Workout userId={userId} dayId={dayId} onBack={() => setScreen(isLegs ? 'legs' : 'dashboard')} />
    )
  }

  // Wybór wariantu nóg albo panel główny (z dolnym paskiem)
  return (
    <>
      <div className="pb-20">
        {screen === 'legs' ? (
          <LegVariant
            userId={userId}
            onPick={(id) => {
              setDayId(id)
              setScreen('workout')
            }}
            onBack={() => setScreen('dashboard')}
          />
        ) : (
          <Dashboard
            userId={userId}
            onPickDay={(id) => {
              setDayId(id)
              setScreen('workout')
            }}
            onPickLegs={() => setScreen('legs')}
            onChangeUser={() => {
              setUserId(null)
              setTab('trening')
            }}
          />
        )}
      </div>
      <BottomNav active={tab} onChange={setTab} />
    </>
  )
}

export default App
