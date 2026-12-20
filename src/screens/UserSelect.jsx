import { useEffect, useState } from 'react'
import { USERS } from '../data/plan'
import DayCard from '../components/DayCard'
import IntroHeader from '../components/IntroHeader'

// Animacja gra tylko raz na uruchomienie aplikacji (nie po "Zmień profil").
// Zmienna poza komponentem zostaje w pamięci, dopóki aplikacja jest otwarta.
let introPlayed = false

// Ekran 1: wybór profilu (bez hasła)
function UserSelect({ onSelect }) {
  const [animate] = useState(() => !introPlayed)
  useEffect(() => {
    introPlayed = true
  }, [])

  return (
    <div className="flex min-h-dvh flex-col justify-center gap-4 p-6">
      <IntroHeader animate={animate} />
      <h1 className="mb-4 text-center text-3xl font-bold">Kto trenuje?</h1>
      {USERS.map((user) => (
        <DayCard
          key={user.id}
          emoji={user.emoji}
          image={user.avatar}
          label={user.name}
          onClick={() => onSelect(user.id)}
        />
      ))}
    </div>
  )
}

export default UserSelect
