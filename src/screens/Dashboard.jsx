import { MENU_CARDS, USERS } from '../data/plan'
import DayCard from '../components/DayCard'
import BackButton from '../components/BackButton'

// Ekran 2: główny panel – 3 karty dni treningowych
function Dashboard({ userId, onPickDay, onPickLegs, onChangeUser }) {
  const user = USERS.find((u) => u.id === userId)

  // Klata i Plecy otwierają trening od razu, Nogi najpierw pytają o wariant
  function handleClick(card) {
    if (card.day) onPickDay(card.day)
    else onPickLegs()
  }

  return (
    <div className="p-6">
      <BackButton onClick={onChangeUser} label="Zmień profil" />
      <h1 className="mb-6 text-3xl font-bold">Cześć, {user.name}!</h1>
      <div className="flex flex-col gap-4">
        {MENU_CARDS.map((card) => (
          <DayCard
            key={card.id}
            emoji={card.emoji}
            image={card.image}
            label={card.label}
            onClick={() => handleClick(card)}
          />
        ))}
      </div>
    </div>
  )
}

export default Dashboard
