// Duża karta (przycisk) z grafiką z emoji i podpisem.
// Używana na panelu głównym oraz przy wyborze wariantu nóg.
function DayCard({ emoji, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-2xl bg-neutral-900 p-5 text-left
                 ring-1 ring-neutral-800 transition active:scale-[0.98] active:bg-neutral-800"
    >
      <span className="text-5xl">{emoji}</span>
      <span className="text-2xl font-bold">{label}</span>
    </button>
  )
}

export default DayCard
