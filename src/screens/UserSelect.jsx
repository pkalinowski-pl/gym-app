import { USERS } from '../data/plan'
import DayCard from '../components/DayCard'

// Ekran 1: wybór profilu (bez hasła)
function UserSelect({ onSelect }) {
  return (
    <div className="flex min-h-dvh flex-col justify-center gap-4 p-6">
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
