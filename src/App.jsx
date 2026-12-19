import { useState } from 'react'
import UserSelect from './screens/UserSelect'
import Dashboard from './screens/Dashboard'
import LegVariant from './screens/LegVariant'
import Workout from './screens/Workout'

// Główny komponent: decyduje, który ekran pokazać.
// Zamiast routera trzymamy w stanie dwie rzeczy:
//   userId – kto trenuje (null = jeszcze nie wybrano)
//   screen – "dashboard" | "legs" | "workout"
function App() {
  const [userId, setUserId] = useState(null)
  const [screen, setScreen] = useState('dashboard')
  const [dayId, setDayId] = useState(null) // np. "klata", "nogi-1"

  // Krok 1: wybór profilu
  if (!userId) {
    return <UserSelect onSelect={setUserId} />
  }

  // Krok 4: trening wybranego dnia. Wstecz wraca do wyboru wariantu (nogi) lub panelu
  if (screen === 'workout') {
    const isLegs = dayId.startsWith('nogi')
    return <Workout userId={userId} dayId={dayId} onBack={() => setScreen(isLegs ? 'legs' : 'dashboard')} />
  }

  // Krok 3: wybór wariantu nóg
  if (screen === 'legs') {
    return (
      <LegVariant
        onPick={(id) => {
          setDayId(id)
          setScreen('workout')
        }}
        onBack={() => setScreen('dashboard')}
      />
    )
  }

  // Krok 2: panel główny
  return (
    <Dashboard
      userId={userId}
      onPickDay={(id) => {
        setDayId(id)
        setScreen('workout')
      }}
      onPickLegs={() => setScreen('legs')}
      onChangeUser={() => setUserId(null)}
    />
  )
}

export default App
