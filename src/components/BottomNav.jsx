// Dolny pasek nawigacji: przełączanie między treningiem a progresem.
// Przyklejony do dołu ekranu, żeby był pod kciukiem.
const TABS = [
  { id: 'trening', label: 'Trening', emoji: '🏋️' },
  { id: 'progres', label: 'Progres', emoji: '📈' },
  { id: 'dane', label: 'Dane', emoji: '💾' },
]

function BottomNav({ active, onChange }) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-10 flex border-t border-neutral-800 bg-neutral-950"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          aria-current={active === tab.id ? 'page' : undefined}
          className={`flex h-16 flex-1 flex-col items-center justify-center gap-0.5 text-sm font-medium ${
            active === tab.id ? 'text-emerald-400' : 'text-neutral-500'
          }`}
        >
          <span className="text-xl">{tab.emoji}</span>
          {tab.label}
        </button>
      ))}
    </nav>
  )
}

export default BottomNav
