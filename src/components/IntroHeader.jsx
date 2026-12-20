import { useEffect, useState } from 'react'
import logo from '../assets/intro/logo.png'
import piotri from '../assets/intro/piotri.png'
import lukasz from '../assets/intro/lukasz.png'
import gogisSheet from '../assets/intro/gogis-sheet.webp'

// Nagłówek ekranu startowego: logo PurrGainz, po bokach awatary Piotri i Łukasza,
// a pośrodku przerażony Gogiś, który rozgląda się w obie strony.
// Przy uruchomieniu aplikacji (animate = true) awatary wsuwają się z boków, Gogiś się
// pojawia i rozgląda (~1,2 s). Animacja niczego nie blokuje, a dotknięcie nagłówka
// kończy ją od razu. Style ruchu są w index.css.

// Gogiś to arkusz 15 klatek (5 kolumn × 3 rzędy), pokazywany klatka po klatce
const SHEET_COLS = 5
const SHEET_ROWS = 3
const FRAMES = SHEET_COLS * SHEET_ROWS
const FRAME_MS = 80 // 15 klatek × 80 ms = 1,2 s
const REST_FRAME = FRAMES - 1 // po animacji Gogiś patrzy przed siebie

// Postacie są ucięte przez krawędź obrazka, więc dół i boki zanikają miękko
const FADE = 'radial-gradient(ellipse 55% 80% at 50% 38%, #000 62%, transparent 100%)'
const maskStyle = { maskImage: FADE, WebkitMaskImage: FADE }

function IntroHeader({ animate }) {
  const [skipped, setSkipped] = useState(false)
  const [frame, setFrame] = useState(animate ? 0 : REST_FRAME)
  const play = animate && !skipped

  // Przełączanie klatek Gogisia; po ostatniej zostaje na pozie spoczynkowej
  useEffect(() => {
    if (!play) {
      setFrame(REST_FRAME)
      return undefined
    }
    // Przy włączonym "ogranicz animacje" pokazujemy od razu pozę końcową
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFrame(REST_FRAME)
      return undefined
    }
    let current = 0
    setFrame(0)
    const timer = setInterval(() => {
      current += 1
      if (current >= REST_FRAME) clearInterval(timer)
      setFrame(Math.min(current, REST_FRAME))
    }, FRAME_MS)
    return () => clearInterval(timer)
  }, [play])

  // Pozycja klatki w arkuszu (w procentach, bo arkusz jest skalowany do kontenera)
  const col = frame % SHEET_COLS
  const row = Math.floor(frame / SHEET_COLS)
  const gogisStyle = {
    ...maskStyle,
    backgroundImage: `url(${gogisSheet})`,
    backgroundSize: `${SHEET_COLS * 100}% ${SHEET_ROWS * 100}%`,
    backgroundPosition: `${(col / (SHEET_COLS - 1)) * 100}% ${(row / (SHEET_ROWS - 1)) * 100}%`,
  }

  return (
    <div className="mb-4 flex flex-col items-center" onClick={() => setSkipped(true)}>
      <img src={logo} alt="PurrGainz" className={`mb-1 w-56 ${play ? 'intro-logo' : ''}`} />
      <div className="flex w-full max-w-xs items-end justify-center">
        <img
          src={piotri}
          alt="Piotri"
          className={`aspect-square w-[30%] object-contain ${play ? 'intro-left' : ''}`}
          style={maskStyle}
        />
        <div
          role="img"
          aria-label="Gogiś"
          className={`aspect-square w-[40%] bg-no-repeat ${play ? 'intro-pop' : ''}`}
          style={gogisStyle}
        />
        <img
          src={lukasz}
          alt="Łukasz"
          className={`aspect-square w-[30%] object-contain ${play ? 'intro-right' : ''}`}
          style={maskStyle}
        />
      </div>
    </div>
  )
}

export default IntroHeader
