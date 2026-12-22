import { DAYS } from '../data/plan'
import DayCard from '../components/DayCard'
import BackButton from '../components/BackButton'
import { loadDraft } from '../storage/storage'
import wariant1Icon from '../assets/menu/wariant1.png'
import wariant2Icon from '../assets/menu/wariant2.png'

// Ekran 3 (tylko dla nóg): wybór wariantu 1 lub 2
function LegVariant({ userId, onPick, onBack }) {
  const note = (dayId) => (loadDraft(userId, dayId) ? 'w trakcie' : null)

  return (
    <div className="p-6">
      <BackButton onClick={onBack} />
      <h1 className="mb-6 text-3xl font-bold">Nogi: wybierz wariant</h1>
      <div className="flex flex-col gap-4">
        <DayCard
          emoji="1️⃣"
          image={wariant1Icon}
          label="Wariant 1"
          note={note('nogi-1')}
          onClick={() => onPick('nogi-1')}
        />
        <DayCard
          emoji="2️⃣"
          image={wariant2Icon}
          label="Wariant 2"
          note={note('nogi-2')}
          onClick={() => onPick('nogi-2')}
        />
      </div>

      {/* Podgląd, co jest w którym wariancie */}
      <div className="mt-8 space-y-4 text-sm text-neutral-400">
        {['nogi-1', 'nogi-2'].map((id) => (
          <p key={id}>
            <span className="font-semibold text-neutral-300">{DAYS[id].name}:</span>{' '}
            {DAYS[id].exercises.map((e) => e.name).join(', ')}
          </p>
        ))}
      </div>
    </div>
  )
}

export default LegVariant
