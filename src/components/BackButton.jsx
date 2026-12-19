// Przycisk „Wstecz" na górze ekranu (duży, łatwy do trafienia kciukiem)
function BackButton({ onClick, label = 'Wstecz' }) {
  return (
    <button
      onClick={onClick}
      className="mb-4 rounded-xl bg-neutral-900 px-4 py-3 text-base font-medium
                 text-neutral-300 ring-1 ring-neutral-800 active:bg-neutral-800"
    >
      ← {label}
    </button>
  )
}

export default BackButton
