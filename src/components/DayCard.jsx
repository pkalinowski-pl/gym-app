// Duża karta (przycisk) z grafiką i podpisem.
// Używana na panelu głównym, przy wyborze wariantu nóg i przy wyborze profilu.
// Grafika to emoji albo (gdy podano "image") zdjęcie w kolorze tła karty.
// "note" to opcjonalny mały dopisek pod podpisem, np. „w trakcie".
function DayCard({ emoji, image, label, note, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-2xl bg-neutral-900 p-5 text-left
                 ring-1 ring-neutral-800 transition active:scale-[0.98] active:bg-neutral-800"
    >
      {image ? (
        // Tło zdjęć ma dokładnie kolor karty (neutral-900), więc zdjęcie zlewa się z przyciskiem
        <span className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
          <img src={image} alt="" className="h-full w-full object-cover" />
        </span>
      ) : (
        <span className="text-5xl">{emoji}</span>
      )}
      <span>
        <span className="block text-2xl font-bold">{label}</span>
        {note && <span className="block text-sm text-beige-300">{note}</span>}
      </span>
    </button>
  )
}

export default DayCard
