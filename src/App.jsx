// Główny komponent aplikacji.
// Na razie to tylko ekran powitalny. W Etapie 2 będzie tu decydował,
// który ekran pokazać (wybór profilu, panel, trening, progres).
function App() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <span className="text-6xl">🏋️</span>
      <h1 className="text-3xl font-bold">Dziennik Treningowy</h1>
      <p className="text-neutral-400">Piotras &amp; Łukaszer</p>
      <p className="rounded-xl bg-neutral-900 px-4 py-2 text-sm text-emerald-400">
        Etap 1 gotowy ✅ React + Vite + Tailwind działają
      </p>
    </main>
  )
}

export default App
